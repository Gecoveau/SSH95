import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Desktop } from "../src/frontend/Desktop";
import type { AppId, Session } from "../src/frontend/bridge";
import type { Entry } from "../src/files";
import "../src/frontend/desktop.css";
import "../src/frontend/display.css";

const hosts = [
  { id: "1", name: "atlas", ip: "192.0.2.10", username: "alex", port: 22 },
  { id: "2", name: "orion", ip: "192.0.2.11", username: "sam", port: 22 },
];
const folders: Record<string, string[]> = {
  "/": ["etc", "home", "srv", "var", "opt", "usr"],
  "/srv": [
    "backups",
    "media",
    "sites",
    "stacks",
    "compose.yml",
    "readme.txt",
    ".env.example",
  ],
  "/etc": ["hostname", "os-release"],
  "/home": ["alex"],
  "/home/alex": ["notes.txt"],
  "/var": ["log"],
  "/var/log": ["boot.log"],
  "/srv/backups": ["latest.txt"],
  "/srv/media": ["music", "photos"],
  "/srv/sites": ["index.html"],
  "/srv/stacks": ["proxy.yml"],
  "/opt": [],
  "/usr": ["share"],
  "/usr/share": [],
  "/srv/media/music": [],
  "/srv/media/photos": [],
};
const notes: Record<string, string> = {
  "compose.yml":
    "services:\n  web:\n    image: nginx:alpine\n    ports:\n      - '8080:80'\n  redis:\n    image: redis:alpine",
  "readme.txt":
    "Welcome to Atlas!\n\nWeb root    /srv/sites\nBackups     /srv/backups\nStacks      /srv/stacks",
  ".env.example": "PORT=8080",
  "notes.txt": "Check the nightly backups.",
  "latest.txt": "02:00   Backup complete",
  "index.html": "<h1>Hello, world!</h1>",
  "proxy.yml": "services:\n  proxy:\n    image: caddy:alpine",
  "boot.log": "Reached target Multi-User System.",
  "os-release": "NAME=Debian",
  hostname: "atlas",
};
const initial = { id: "terminal1", type: "terminal", label: "alex@atlas" };
function Demo() {
  const [sessions, set] = useState<Session[]>([initial]);
  const [active, select] = useState(initial.id);
  const tab = sessions.find((t) => t.id === active);
  function launch(type: AppId | "plugins", host = hosts[0]) {
    const id = type + host.id;
    const label =
      type === "terminal"
        ? host.username + "@" + host.name
        : type === "docker"
          ? "Docker - " + host.name
          : type === "files"
            ? "File Manager"
            : "Plugins";
    set((old) =>
      old.some((s) => s.id === id) ? old : [...old, { id, type, label }],
    );
    select(id);
  }
  const stage =
    tab?.type === "terminal" ? (
      <div
        style={{
          flex: 1,
          background: "#080808",
          color: "#eee",
          padding: 14,
          font: "16px/1.48 Consolas,monospace",
        }}
      >
        <span style={{ color: "#61ff99" }}>{tab.label}</span>:/srv$ ls
        <br />
        backups&nbsp; media&nbsp; sites&nbsp; stacks&nbsp; compose.yml&nbsp;
        readme.txt
        <br />
        <span style={{ color: "#61ff99" }}>{tab.label}</span>:/srv$ docker ps
        --format &quot;{"{{.Names}}"}&quot;
        <br />
        web
        <br />
        redis
        <br />
        worker
        <br />
        <span style={{ color: "#61ff99" }}>{tab.label}</span>:/srv$ ▊
      </div>
    ) : (
      <div style={{ padding: 18 }}>
        {tab?.type === "docker" && (
          <p>
            web · nginx:alpine
            <br />
            redis · redis:alpine
            <br />
            worker · python:slim
          </p>
        )}
        {tab?.label} opens in Termix when installed.
      </div>
    );
  return (
    <Desktop
      demo
      hosts={hosts}
      loading={false}
      reload={() => {}}
      lookup={async (host, path, action) => {
        if (action === "preview")
          return { text: notes[path.split("/").at(-1)!] || "" };
        if (path === "/slow")
          await new Promise((resolve) => setTimeout(resolve, 300));
        const files =
          host.id === "2" && path === "/" ? ["opt", "var"] : folders[path];
        if (!Array.isArray(files)) return { problem: "Folder not found." };
        return {
          entries: files.map((name): Entry =>
            Object.hasOwn(notes, name)
              ? { name, type: "file", size: notes[name].length }
              : { name, type: "directory" },
          ),
        };
      }}
      launch={(app, h) =>
        launch(
          app,
          hosts.find((host) => host.id === h.id),
        )
      }
      available={() => true}
      sessions={sessions}
      active={active}
      select={select}
      close={(id) => {
        const next = sessions.filter((t) => t.id !== id);
        set(next);
        select(next.at(-1)?.id || "");
      }}
      plugins={() => launch("plugins")}
      logout={() => {}}
      stage={stage}
      settings={
        <div>
          SSH95 · Sample desktop
          <br />
          Layout selection is available inside Termix.
        </div>
      }
      palette={false}
      dismiss={() => {}}
    />
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);

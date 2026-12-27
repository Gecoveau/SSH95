import { useState, useEffect, useRef, type ReactNode } from "react";
import { Icon, type Glyph } from "./Icon";
import { Brand } from "./Brand";
import { Display, Saver, ShutDown, useSaver } from "./Display";
import { Window, type WindowId } from "./Window";
import {
  Explorer,
  Preview,
  home,
  move,
  type Place,
  type LocationHistory,
} from "./Explorer";
import { type Bridge, type Host, type AppId, label } from "./bridge";

const names = { terminal: "Terminal", files: "File Manager", docker: "Docker" };
function sessionTitle(type: string, label: string) {
  const name =
    type === "terminal" || type === "files" || type === "docker"
      ? names[type]
      : "";
  return name && !label.toLowerCase().startsWith(name.toLowerCase())
    ? name + " - " + label
    : label;
}
const glyph = (type: string): Glyph =>
  type === "terminal"
    ? "sh"
    : type === "files"
      ? "folder"
      : type === "docker"
        ? "box"
        : "gear";
const titles = {
  explorer: "Explorer",
  preview: "Notepad",
  settings: "Display Properties",
  session: "SSH95",
  picker: "Choose a server",
  help: "Help",
};
function Clock() {
  const [now, set] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => set(new Date()), 10000);
    return () => clearInterval(t);
  }, []);
  return (
    <time title={now.toLocaleDateString()}>
      {now.toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit",
      })}
    </time>
  );
}

export function Desktop(api: Bridge) {
  const [history, setHistory] = useState<LocationHistory>({
    places: api.demo
      ? [home, { hostId: "1", path: "/" }, { hostId: "1", path: "/srv" }]
      : [home],
    index: api.demo ? 2 : 0,
  });
  const here = history.places[history.index];
  const current = api.hosts.find((h) => h.id === here.hostId);
  const [file, setFile] = useState<Place>();
  const [order, setOrder] = useState<WindowId[]>(["explorer"]);
  const [min, setMin] = useState<WindowId[]>([]);
  const [menu, setMenu] = useState(false);
  const [quitting, confirmQuit] = useState(false);
  const [closed, closeDemo] = useState(false);
  const saver = useSaver(api.idleSeconds, quitting || closed);
  const [pick, setPick] = useState<AppId>();
  const [query, setQuery] = useState("");
  const start = useRef<HTMLDivElement>(null);
  const active = api.sessions.find((t) => t.id === api.active);
  const top = order.at(-1);
  function show(id: WindowId) {
    setMenu(false);
    setMin((old) => (old.includes(id) ? old.filter((k) => k !== id) : old));
    setOrder((old) =>
      old.at(-1) === id ? old : [...old.filter((k) => k !== id), id],
    );
  }
  function hide(id: WindowId, keep = false) {
    setOrder((old) => old.filter((k) => k !== id));
    setMin((old) =>
      keep ? [...old.filter((k) => k !== id), id] : old.filter((k) => k !== id),
    );
    if (id === "picker" && api.palette) api.dismiss();
  }
  function toggle(id: WindowId) {
    if (top === id) hide(id, true);
    else show(id);
  }
  useEffect(() => {
    if (active) show("session");
    else hide("session");
  }, [active?.id]);
  useEffect(() => {
    if (api.palette) {
      setPick(undefined);
      setQuery("");
      show("picker");
    }
  }, [api.palette]);
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!start.current?.contains(e.target as Node)) setMenu(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        if (!menu && (top === "picker" || top === "help")) hide(top);
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  });
  function navigate(next: Place) {
    setHistory((old) => move(old, next));
    show("explorer");
  }
  function launch(app: AppId, host?: Host, data?: Record<string, string>) {
    if (!host || !api.available(app)) {
      setPick(app);
      setQuery("");
      show("picker");
      return;
    }
    hide("picker");
    api.launch(app, host, data);
    if (active) show("session");
  }
  const plugins = () => {
    hide("picker");
    api.plugins();
    if (active) show("session");
  };
  function native(action: () => void) {
    hide("picker");
    action();
    if (active) show("session");
  }
  const shortcuts: [Glyph, string, () => void][] = [
    ["pc", "My Server", () => navigate(home)],
    ["box", "Containers", () => launch("docker", current)],
    ["sh", "Terminal", () => launch("terminal", current)],
    ["folder", "Explorer", () => show("explorer")],
  ];
  if (api.manage) shortcuts.push(["net", "Servers", () => native(api.manage!)]);
  const items: [Glyph, string, () => void][] = [
    ...shortcuts,
    ["folder", "File Manager", () => launch("files", current)],
    ["gear", "Display Properties", () => show("settings")],
    ["net", "Plugins", plugins],
  ];
  if (api.newHost)
    items.unshift(["pc", "Add Server…", () => native(api.newHost!)]);
  if (api.preferences)
    items.push(["gear", "Control Panel", () => native(api.preferences!)]);
  items.push(["help", "Help", () => show("help")]);
  function panel(
    id: WindowId,
    title: string,
    icon: Glyph,
    children: ReactNode,
  ) {
    const open = order.includes(id);
    if (!open && !min.includes(id) && id !== "session") return null;
    return (
      <Window
        key={id}
        id={id}
        title={title}
        icon={icon}
        z={order.indexOf(id) + 1}
        front={id === top}
        hidden={!open}
        large={id === "session" && (!api.demo || active?.type !== "terminal")}
        onFocus={() => show(id)}
        onMin={() => hide(id, true)}
        onClose={() => {
          if (id === "session" && active) {
            api.close(active.id);
            return;
          }
          if (id === "preview") setFile(undefined);
          hide(id);
        }}
      >
        {children}
      </Window>
    );
  }
  const task = (id: WindowId, icon: Glyph) =>
    order.includes(id) || min.includes(id) ? (
      <button
        className="s95-bevel"
        key={id}
        aria-pressed={top === id}
        onClick={() => toggle(id)}
      >
        <Icon name={icon} />
        <span>{titles[id]}</span>
      </button>
    ) : null;
  const match = (s: string) => s.toLowerCase().includes(query.toLowerCase());
  if (closed)
    return (
      <div className="ssh95 s95-off">
        <Brand size={120} />
        <p>It’s now safe to close this tab.</p>
        <button className="s95-bevel" onClick={() => closeDemo(false)}>
          Restart SSH95 demo
        </button>
      </div>
    );
  return (
    <div className="ssh95">
      <main className="s95-desk">
        <div className="s95-shortcuts">
          {shortcuts.map(([icon, name, fn]) => (
            <button key={name} onClick={fn}>
              <Icon name={icon} size={32} />
              <span>{name}</span>
            </button>
          ))}
        </div>
        {panel(
          "explorer",
          "Explorer - " +
            (current ? label(current) + "  " + here.path : "My Server"),
          "folder",
          <Explorer
            api={{
              ...api,
              newHost: api.newHost ? () => native(api.newHost!) : undefined,
            }}
            history={history}
            setHistory={setHistory}
            help={() => show("help")}
            open={launch}
            preview={(p) => {
              setFile(p);
              show("preview");
            }}
          />,
        )}
        {panel(
          "session",
          active ? sessionTitle(active.type, active.label) : "SSH95",
          glyph(active?.type || ""),
          <div className="s95-native">{api.stage}</div>,
        )}
        {file &&
          panel(
            "preview",
            "Notepad - " + file.path.split("/").at(-1),
            "doc",
            <Preview api={api} place={file} open={launch} />,
          )}
        {panel(
          "settings",
          "Display Properties",
          "gear",
          <Display
            saver={saver}
            appearance={api.settings}
            close={() => hide("settings")}
            visible={order.includes("settings")}
          />,
        )}
        {panel(
          "help",
          "SSH95 Help",
          "help",
          <div className="s95-help">
            <h2>
              <Brand size={40} /> Getting connected
            </h2>
            <ol>
              <li>
                <b>Add a server.</b> Enter its address. In <b>SSH connection</b>
                , choose how to sign in and enter your server username.
              </li>
              <li>
                <b>Open Terminal.</b> On your first visit, compare the
                fingerprint with a trusted record for that server. Only accept
                an exact match.
              </li>
              <li>
                <b>Browse files.</b> Click the server in Explorer. Click a text
                file to preview it. Use File Manager to transfer or edit files.
              </li>
            </ol>
            <h3>Having trouble?</h3>
            {api.desktop && (
              <p>
                <b>Key expired?</b> If you use the Windows shortcut{" "}
                <b>SSH95 with SSH Agent</b>, open it again to load your key for
                one hour. Click Reconnect in Terminal or Try again in Explorer.
              </p>
            )}
            <p>
              <b>Docker missing?</b> In Servers, select the host, turn on
              Advanced and choose Docker. Enable Docker only on servers where
              you have access.
            </p>
            <p>
              <b>Lost a window?</b> Click its name on the taskbar to bring it
              back. Double-click a title bar to fill the desktop.
            </p>
            <div className="s95-actions">
              {api.newHost && (
                <button
                  className="s95-bevel"
                  onClick={() => native(api.newHost!)}
                >
                  Add Server…
                </button>
              )}
              {api.manage && (
                <button
                  className="s95-bevel"
                  onClick={() => native(api.manage!)}
                >
                  Manage Servers
                </button>
              )}
              <button className="s95-bevel" onClick={() => hide("help")}>
                Done
              </button>
            </div>
          </div>,
        )}
        {panel(
          "picker",
          pick ? names[pick] + " - Choose a server" : "Quick Launch",
          "pc",
          <div className="s95-pick">
            {pick && !api.available(pick) ? (
              <>
                <p>
                  Enable the {names[pick]} plugin and check your Termix
                  permissions.
                </p>
                <button className="s95-bevel" onClick={plugins}>
                  Open Plugins
                </button>
              </>
            ) : (
              <>
                <input
                  aria-label="Find"
                  placeholder={
                    pick ? "Find a server" : "Find a server or program"
                  }
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {!pick &&
                  items
                    .filter(([, name]) => match(name))
                    .map(([icon, name, fn]) => (
                      <button
                        key={name}
                        onClick={() => {
                          hide("picker");
                          fn();
                        }}
                      >
                        <Icon name={icon} />
                        {name}
                      </button>
                    ))}
                {api.hosts
                  .filter((h) => match(label(h)) || match(h.ip))
                  .map((h) => (
                    <button
                      key={h.id}
                      onClick={() => {
                        hide("picker");
                        if (pick) launch(pick, h);
                        else navigate({ hostId: h.id, path: "/" });
                      }}
                    >
                      <Icon name="pc" />
                      {label(h)}
                    </button>
                  ))}
                {query &&
                  !api.hosts.some((h) => match(label(h)) || match(h.ip)) &&
                  (pick || !items.some(([, name]) => match(name))) && (
                    <p>No matches. Try a different name or address.</p>
                  )}
                {pick &&
                  !api.hosts.length &&
                  (api.newHost ? (
                    <button
                      className="s95-bevel"
                      onClick={() => native(api.newHost!)}
                    >
                      <Icon name="pc" />
                      Add Server…
                    </button>
                  ) : (
                    <p>Add a host in Classic to connect.</p>
                  ))}
              </>
            )}
          </div>,
        )}
      </main>
      <div className="s95-bar">
        <div ref={start}>
          <button
            className="s95-bevel s95-start"
            aria-expanded={menu}
            onClick={() => setMenu((v) => !v)}
          >
            <Icon name="start" size={21} />
            Start
          </button>
          {menu && (
            <div className="s95-menu">
              <div className="s95-band" aria-hidden="true">
                <Brand size={40} />
                <span>
                  SSH<b>95</b>
                </span>
              </div>
              <section>
                {items.map(([icon, name, fn]) => (
                  <button
                    key={name}
                    className={
                      name === "File Manager" || name === "Display Properties"
                        ? "s95-divider"
                        : undefined
                    }
                    onClick={() => {
                      setMenu(false);
                      fn();
                    }}
                  >
                    <Icon name={icon} size={24} />
                    {name}
                  </button>
                ))}
                {(api.quit || api.demo) && (
                  <button
                    className="s95-end"
                    onClick={() => {
                      setMenu(false);
                      confirmQuit(true);
                    }}
                  >
                    <Icon name="power" size={24} />
                    Shut Down…
                  </button>
                )}
                {!api.demo && !api.desktop && (
                  <button onClick={() => api.logout()}>
                    <Icon name="pc" size={24} />
                    Log Off…
                  </button>
                )}
              </section>
            </div>
          )}
        </div>
        <div className="s95-tasks">
          {task("explorer", "folder")}
          {api.sessions.map((t) => (
            <button
              className="s95-bevel"
              key={t.id}
              title={sessionTitle(t.type, t.label)}
              aria-pressed={top === "session" && t.id === api.active}
              onClick={() => {
                if (api.active === t.id) toggle("session");
                else {
                  api.select(t.id);
                  show("session");
                }
              }}
            >
              <Icon name={glyph(t.type)} />
              <span>{sessionTitle(t.type, t.label)}</span>
            </button>
          ))}
          {task("preview", "doc")}
          {task("settings", "gear")}
          {task("picker", "pc")}
          {task("help", "help")}
        </div>
        <div className="s95-tray">
          <Icon name="net" />
          {api.demo && <span>Demo</span>}
          <Clock />
        </div>
      </div>
      {quitting && (
        <ShutDown
          cancel={() => confirmQuit(false)}
          quit={
            api.quit ??
            (async () => {
              confirmQuit(false);
              closeDemo(true);
            })
          }
        />
      )}
      {saver.active && (
        <Saver mode={saver.active} stop={() => saver.preview(undefined)} />
      )}
    </div>
  );
}

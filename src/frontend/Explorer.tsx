import { useEffect, useState, useRef, type FormEvent } from "react";
import {
  ancestors,
  formatSize,
  join,
  parent,
  type Entry,
  type Result,
} from "../files";
import { Icon, type Glyph } from "./Icon";
import { Brand } from "./Brand";
import { label, type Host, type Bridge, type AppId } from "./bridge";

export interface Place {
  hostId: string;
  path: string;
}
export const home: Place = { hostId: "", path: "/" };
export type LocationHistory = { places: Place[]; index: number };
export function move(h: LocationHistory, next: Place) {
  const current = h.places[h.index];
  if (current.hostId === next.hostId && current.path === next.path) return h;
  const places = [...h.places.slice(0, h.index + 1), next].slice(-100);
  return { places, index: places.length - 1 };
}
type Launch = (app: AppId, host?: Host, data?: Record<string, string>) => void;
export function useRemote(
  api: Bridge,
  host: Host | undefined,
  path: string,
  action: "list" | "preview",
  rev = 0,
) {
  const key = JSON.stringify([
    host?.id,
    host?.connectionOrigin,
    path,
    action,
    rev,
  ]);
  const [record, set] = useState<{ key: string; value: Result }>();
  const request = useRef({ api, host });
  request.current = { api, host };
  useEffect(() => {
    let live = true;
    const { api, host } = request.current;
    if (!host) {
      set(undefined);
      return;
    }
    api
      .lookup(host, path, action)
      .then((value) => {
        if (live) set({ key, value });
      })
      .catch(() => {
        if (live)
          set({
            key,
            value: {
              problem:
                "Cannot reach Explorer. Check the SSH95 browse permission and your connection.",
            },
          });
      });
    return () => {
      live = false;
    };
  }, [key]);
  return host && record?.key === key ? record.value : undefined;
}
function Tool({
  glyph,
  text,
  fn,
  disabled = false,
}: {
  glyph: Glyph;
  text: string;
  fn: () => void;
  disabled?: boolean;
}) {
  return (
    <button aria-label={text} title={text} disabled={disabled} onClick={fn}>
      <Icon name={glyph} />
      <span>{text}</span>
    </button>
  );
}
export function Explorer({
  api,
  history,
  setHistory,
  help,
  open,
  preview,
}: {
  api: Bridge;
  history: LocationHistory;
  setHistory: (h: LocationHistory) => void;
  help: () => void;
  open: Launch;
  preview: (p: Place) => void;
}) {
  const { index, places } = history,
    place = places[index];
  const { path, hostId } = place;
  const host = api.hosts.find((h) => h.id === hostId);
  const [list, setList] = useState(false),
    [rev, refresh] = useState(0);
  const [address, setAddress] = useState(path);
  const [dots, setDots] = useState(false);
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const filter = query.trim().toLowerCase();
  useEffect(() => {
    setAddress(path);
    setQuery("");
  }, [path, hostId]);
  const response = useRemote(api, host, path, "list", rev);
  const all = response && "entries" in response ? response.entries : [];
  const visible = all
    .filter((e) => dots || !e.name.startsWith("."))
    .sort(
      (a, b) =>
        Number(b.type === "directory") - Number(a.type === "directory") ||
        a.name.localeCompare(b.name, undefined, { numeric: true }),
    );
  const entries = visible.filter((e) => e.name.toLowerCase().includes(filter));
  const go = (next: string, id = hostId) =>
    setHistory(move(history, { hostId: id, path: next }));
  const jump = (e: FormEvent) => {
    e.preventDefault();
    if (address.startsWith("/")) {
      const next = address.replace(/[/]+$/, "") || "/";
      setAddress(next);
      go(next);
    }
  };
  const openEntry = (entry: Entry) => {
    const full = join(path, entry.name);
    if (entry.type === "directory") go(full);
    else if (entry.type === "link") open("files", host, { initialPath: path });
    else preview({ hostId, path: full });
  };
  const hosts = api.hosts
    .filter(
      (h) =>
        label(h).toLowerCase().includes(filter) ||
        h.ip.toLowerCase().includes(filter),
    )
    .map((h) => (
      <button
        key={h.id}
        onClick={() => go("/", h.id)}
        title={h.ip}
        aria-current={h.id === hostId ? "location" : undefined}
      >
        <Icon name="pc" size={32} />
        <span>{label(h)}</span>
        {list && <small>{h.ip}</small>}
      </button>
    ));
  const current = host ? ancestors(path) : [];
  const status = host
    ? response
      ? "problem" in response
        ? "Unable to browse"
        : (filter ? entries.length + " of " + visible.length : visible.length) +
          (visible.length === 1 ? " item" : " items") +
          (visible.length !== all.length
            ? " (" + (all.length - visible.length) + " hidden)"
            : "")
      : "Connecting…"
    : api.loading
      ? "Loading…"
      : hosts.length + (hosts.length === 1 ? " server" : " servers");
  const noMatch = (
    <div className="s95-notice" role="status">
      <strong>No matching {host ? "files or folders" : "servers"}</strong>
      <button
        className="s95-bevel"
        onClick={() => {
          setQuery("");
          search.current?.focus();
        }}
      >
        Clear search
      </button>
    </div>
  );
  return (
    <div
      className="s95-browser"
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
          e.preventDefault();
          search.current?.focus();
          search.current?.select();
        }
      }}
    >
      <div className="s95-tools">
        <Tool
          glyph="back"
          text="Back"
          fn={() => setHistory({ ...history, index: index - 1 })}
          disabled={!index}
        />
        <Tool
          glyph="next"
          text="Forward"
          fn={() => setHistory({ ...history, index: index + 1 })}
          disabled={index === places.length - 1}
        />
        <Tool
          glyph="up"
          text="Up"
          fn={() => (path === "/" ? go("/", "") : go(parent(path)))}
          disabled={!hostId}
        />
        <Tool glyph="pc" text="Server" fn={() => go("/", "")} />
        <Tool glyph="box" text="Docker" fn={() => open("docker", host)} />
        <Tool glyph="sh" text="Terminal" fn={() => open("terminal", host)} />
        <Tool
          glyph="list"
          text={list ? "Icons" : "List"}
          fn={() => setList(!list)}
        />
        <Tool
          glyph="refresh"
          text="Refresh"
          fn={() => (host ? refresh((n) => n + 1) : api.reload())}
        />
        <Tool glyph="help" text="Help" fn={help} />
      </div>
      <div className="s95-address">
        <form className="s95-location" onSubmit={jump}>
          <label htmlFor="ssh95-location">Location</label>
          <div>
            <Icon name={host ? "folder" : "pc"} />
            {host && <b>{label(host)}:</b>}
            <input
              id="ssh95-location"
              readOnly={!host}
              value={host ? address : "My Server"}
              onChange={(e) => setAddress(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setAddress(path);
              }}
              pattern="/.*"
              title="Absolute path starting with /"
              spellCheck={false}
              autoComplete="off"
            />
            {host && (
              <button type="submit" aria-label="Go to path">
                <Icon name="next" />
              </button>
            )}
          </div>
        </form>
        <label className="s95-find">
          <Icon name="find" />
          <input
            type="search"
            aria-label={host ? "Find in this folder" : "Find a server"}
            placeholder={host ? "Find in this folder" : "Find a server"}
            ref={search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
          />
        </label>
      </div>
      <div className="s95-panes">
        <nav aria-label="Folder tree">
          <button onClick={() => go("/", "")}>
            <Icon name="pc" />
            My Server
          </button>
          {api.hosts.map((h) => (
            <div className="s95-branch" key={h.id}>
              <button onClick={() => go("/", h.id)}>
                <Icon name="net" />
                {label(h)}
              </button>
              {h.id === hostId && (
                <>
                  <div className="s95-branch">
                    <button onClick={() => open("docker", h)}>
                      <Icon name="box" />
                      Containers
                    </button>
                  </div>
                  {current.map((part, i) => (
                    <div
                      className="s95-branch"
                      key={part}
                      style={{ marginLeft: 12 + 12 * Math.min(i, 6) }}
                    >
                      <button
                        aria-current={part === path ? "location" : undefined}
                        onClick={() => go(part)}
                      >
                        <Icon name="folder" />
                        {part.split("/").at(-1) || "/"}
                      </button>
                    </div>
                  ))}
                  {visible
                    .filter((e) => e.type === "directory")
                    .map((e) => (
                      <div
                        key={e.name}
                        className="s95-branch"
                        style={{
                          marginLeft: 12 + 12 * Math.min(current.length, 6),
                        }}
                      >
                        <button onClick={() => go(join(path, e.name))}>
                          <Icon name="folder" />
                          {e.name}
                        </button>
                      </div>
                    ))}
                </>
              )}
            </div>
          ))}
        </nav>
        <div
          key={hostId + ":" + path}
          className={"s95-items " + (list ? "s95-list" : "")}
          aria-label="Contents"
        >
          {!host ? (
            api.hosts.length ? (
              hosts.length ? (
                hosts
              ) : (
                noMatch
              )
            ) : !api.loading && api.newHost ? (
              <div className="s95-welcome">
                <Brand size={80} />
                <strong>Welcome to SSH95</strong>
                <span>
                  Add your server address and sign-in details. Then open
                  Terminal to check your first connection.
                </span>
                <button className="s95-bevel" onClick={api.newHost}>
                  Add Server…
                </button>
                <button className="s95-help-link" onClick={help}>
                  How do I connect?
                </button>
              </div>
            ) : (
              <p>
                {api.loading
                  ? "Loading hosts…"
                  : "No SSH hosts found. Add a host in Classic, then switch back to SSH95."}
              </p>
            )
          ) : !response ? (
            <p>Connecting to {label(host)}…</p>
          ) : "problem" in response ? (
            <div className="s95-notice" role="alert">
              <strong>Couldn’t open this folder</strong>
              <p>{response.problem}</p>
              <p>
                First connection? Open Terminal and verify the server
                fingerprint. Then return here and try again.
              </p>
              <div className="s95-actions">
                <button
                  className="s95-bevel"
                  onClick={() => refresh((n) => n + 1)}
                >
                  <Icon name="refresh" />
                  Try again
                </button>
                <button
                  className="s95-bevel"
                  onClick={() => open("terminal", host)}
                >
                  <Icon name="sh" />
                  Open Terminal
                </button>
                <button className="s95-bevel" onClick={help}>
                  Help
                </button>
              </div>
            </div>
          ) : filter && !entries.length ? (
            noMatch
          ) : !entries.length ? (
            <p>
              {all.length ? "All items are hidden." : "This folder is empty."}
            </p>
          ) : (
            entries.map((e) => (
              <button
                key={e.name}
                onClick={() => openEntry(e)}
                title={
                  e.type === "link"
                    ? "Open containing folder in File Manager"
                    : e.name
                }
              >
                <Icon
                  name={
                    e.type === "directory"
                      ? "folder"
                      : e.type === "link"
                        ? "link"
                        : "doc"
                  }
                  size={list ? 16 : 32}
                />
                <span>{e.name}</span>
                {list && (
                  <small>
                    {e.type === "file"
                      ? formatSize(e.size)
                      : e.type === "link"
                        ? "Shortcut"
                        : "Folder"}
                  </small>
                )}
              </button>
            ))
          )}
        </div>
      </div>
      <footer className="s95-status">
        <span aria-live="polite">{status}</span>
        {!host && api.hosts.length > 0 && api.newHost && (
          <button onClick={api.newHost}>
            <Icon name="pc" />
            Add Server…
          </button>
        )}
        {host && (
          <>
            <label>
              <input
                type="checkbox"
                checked={dots}
                onChange={(e) => setDots(e.target.checked)}
              />{" "}
              Hidden files
            </label>
            <button onClick={() => open("files", host, { initialPath: path })}>
              <Icon name="folder" />
              File Manager
            </button>
          </>
        )}
      </footer>
    </div>
  );
}
export function Preview({
  api,
  place,
  open,
}: {
  api: Bridge;
  place: Place;
  open: Launch;
}) {
  const host = api.hosts.find((h) => h.id === place.hostId);
  const data = useRemote(api, host, place.path, "preview");
  return (
    <>
      <pre className="s95-text">
        {!host
          ? "Host unavailable"
          : !data
            ? "Loading…"
            : "problem" in data
              ? data.problem
              : "text" in data
                ? data.text
                : ""}
      </pre>
      <footer className="s95-status">
        <span>Read only</span>
        <button
          disabled={!host}
          onClick={() => open("files", host, { initialFilePath: place.path })}
        >
          Open in File Manager
        </button>
      </footer>
    </>
  );
}

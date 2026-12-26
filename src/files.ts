export interface Entry {
  name: string;
  type: "directory" | "file" | "link";
  size?: number;
}
export type BrowseRequest = {
  hostId: number;
  path: string;
  action: "list" | "preview";
};
export type Result =
  { entries: Entry[] } | { text: string } | { problem: string };
export const limit = 64 * 1024;

export function validRequest(data: unknown): data is BrowseRequest {
  if (!data || typeof data !== "object") return false;
  const { hostId, path, action } = data as Partial<BrowseRequest>;
  return (
    typeof hostId === "number" &&
    Number.isSafeInteger(hostId) &&
    hostId > 0 &&
    typeof path === "string" &&
    path.startsWith("/") &&
    path.length <= 4096 &&
    !path.includes("\0") &&
    (action === "list" || action === "preview")
  );
}

export function parent(path: string) {
  return path.slice(0, path.lastIndexOf("/")) || "/";
}
export function join(path: string, name: string) {
  return (path === "/" ? "" : path) + "/" + name;
}
export function ancestors(path: string) {
  const out: string[] = ["/"];
  for (const part of path.split("/").filter(Boolean))
    out.push(join(out.at(-1)!, part));
  return out;
}
export function safeEntry(e: Entry) {
  return (
    !!e &&
    typeof e.name === "string" &&
    !!e.name &&
    e.name !== "." &&
    e.name !== ".." &&
    !e.name.includes("/") &&
    !e.name.includes("\0") &&
    ["file", "directory", "link"].includes(e.type)
  );
}
export function formatSize(n?: number) {
  if (n === undefined) return "—";
  if (n < 1024) return n + " B";
  const i = Math.min(4, Math.floor(Math.log(n) / Math.log(1024)));
  return (n / 1024 ** i).toFixed(1) + " " + ["B", "KB", "MB", "GB", "TB"][i];
}

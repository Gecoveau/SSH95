import type { PluginContext } from "@termix-ssh/plugin-sdk/backend";
import {
  limit,
  safeEntry,
  validRequest,
  type Result,
  type Entry,
} from "../files.ts";

// Only the read side of File Manager's files.sftp v1 service is used.
export interface Reader {
  list(host: number, path: string): Promise<Entry[]>;
  stat(
    host: number,
    path: string,
  ): Promise<{ size: number; isDirectory: boolean }>;
  read(host: number, path: string, maxBytes: number): Promise<string>;
}
type Context = Pick<PluginContext, "currentActor" | "hosts" | "services">;
export async function browse(ctx: Context, body: unknown): Promise<Result> {
  if (!ctx.currentActor()) return { problem: "Sign in to Termix first." };
  if (!validRequest(body))
    return { problem: "Choose a saved host and an absolute path." };
  const { hostId, path, action } = body;
  try {
    if (!(await ctx.hosts.checkAccess(hostId, "connect")).hasAccess)
      return { problem: "You do not have access to this server." };
    const files = await ctx.services.get<Reader>("files.sftp");
    if (action === "list")
      return { entries: (await files.list(hostId, path)).filter(safeEntry) };
    const info = await files.stat(hostId, path);
    if (info.isDirectory) return { problem: "This path is a folder." };
    if (info.size > limit)
      return {
        problem:
          "Preview is limited to 64 KB. Open File Manager for larger files.",
      };
    const text = await files.read(hostId, path, limit);
    if (text.includes("\0") || text.includes("\uFFFD"))
      return { problem: "Preview supports UTF-8 text only." };
    return { text };
  } catch {
    return {
      problem:
        "SFTP unavailable. Check the path, host access and File Manager permissions. For interactive sign-in, open File Manager.",
    };
  }
}

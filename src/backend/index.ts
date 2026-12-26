import type { Router } from "express";
import type { PluginContext } from "@termix-ssh/plugin-sdk/backend";
import { browse } from "./browse.ts";

export function activate(ctx: PluginContext) {
  const router = ctx.http.router<Router>();
  router.use(ctx.rbac.require("browse") as never);
  /**
   * @openapi
   * /plugin-api/ssh95/browse:
   *   post:
   *     summary: List an SFTP directory or preview a small text file
   *     responses:
   *       200:
   *         description: Directory entries, plain text or a displayable problem
   */
  router.post("/browse", async (req, res) => {
    res.set("Cache-Control", "no-store");
    res.json(await browse(ctx, req.body));
  });
}
export function deactivate() {}

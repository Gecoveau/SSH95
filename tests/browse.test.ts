import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createMockCtx } from "@termix-ssh/plugin-sdk/testing";
import { browse, type Reader } from "../src/backend/browse.ts";
import { ancestors, parent, limit } from "../src/files.ts";

function context(files: Partial<Reader>) {
  const manifest = JSON.parse(readFileSync("manifest.json", "utf8"));
  return createMockCtx({
    pluginId: "ssh95",
    manifest,
    capabilities: manifest.capabilities,
    sandbox: true,
    actor: "alice",
    hosts: [
      {
        id: 1,
        name: "atlas",
        username: "alice",
        userId: "alice",
        ip: "192.0.2.10",
        port: 22,
        folder: null,
        tags: null,
        authType: "key",
      },
    ],
    services: { "files.sftp": files },
  }).ctx;
}
const request = { hostId: 1, path: "/srv", action: "list" };
const preview = { ...request, action: "preview", path: "/srv/example.txt" };
test("rejects missing access, invalid paths and unknown operations before SFTP", async () => {
  let called = false;
  const ctx = context({
    async list() {
      called = true;
      return [];
    },
  });
  for (const fields of [
    { hostId: 2 },
    { hostId: -1 },
    { path: "etc" },
    { path: "/a\0b" },
    { action: "write" },
  ]) {
    assert.ok("problem" in (await browse(ctx, { ...request, ...fields })));
  }
  assert.equal(called, false);
});
test("uses the service with the acting user's host and filters malformed entries", async () => {
  const ctx = context({
    async list(id, path) {
      assert.equal(id, 1);
      assert.equal(path, "/srv");
      return [".", "..", "a/b", "<hello>.txt"].map((name) => ({
        name,
        type: "file",
      }));
    },
  });
  assert.deepEqual(await browse(ctx, request), {
    entries: [{ name: "<hello>.txt", type: "file" }],
  });
});
test("bounds reads even if the remote size changes", async () => {
  const ctx = context({
    async stat() {
      return { isDirectory: false, size: 30 };
    },
    async read(id, path, max) {
      assert.equal(max, limit);
      assert.equal(id, 1);
      assert.equal(path, preview.path);
      return "<script>sample</script>";
    },
  });
  assert.deepEqual(await browse(ctx, preview), {
    text: "<script>sample</script>",
  });
});
test("rejects large and binary previews, keeps service diagnostics private", async () => {
  let calls = 0;
  for (const size of [limit + 1, 1, -1]) {
    const ctx = context({
      async stat() {
        return { isDirectory: false, size };
      },
      async read() {
        calls++;
        if (size < 0) throw Error("private");
        return "\0";
      },
    });
    const result = await browse(ctx, preview);
    assert.ok("problem" in result);
    assert.doesNotMatch(result.problem, /private/);
  }
  assert.equal(calls, 2);
});
test("path navigation stays at root and preserves spaces", () => {
  assert.equal(parent("/"), "/");
  assert.deepEqual(ancestors("/srv/my site"), ["/", "/srv", "/srv/my site"]);
});

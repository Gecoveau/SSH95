import test from "node:test";
import assert from "node:assert/strict";
import { createMockCtx } from "@termix-ssh/plugin-sdk/testing";
import { readFileSync } from "node:fs";
import { activate } from "../dist/backend.js";
const manifest = JSON.parse(readFileSync("manifest.json", "utf8"));

function load(permissions) {
  let guard, route;
  const router = {
    use(fn) {
      guard = fn;
    },
    post(path, fn) {
      assert.equal(path, "/browse");
      route = fn;
    },
  };
  const mock = createMockCtx({
    manifest,
    pluginId: manifest.id,
    actor: "alice",
    capabilities: manifest.capabilities,
    permissions,
    sandbox: true,
    router: () => router,
    hosts: [
      {
        id: 3,
        userId: "alice",
        name: "atlas",
        ip: "192.0.2.1",
        port: 22,
        username: "alex",
        authType: "key",
        folder: null,
        tags: null,
      },
    ],
    services: {
      "files.sftp": {
        async list() {
          return [{ name: "srv", type: "directory" }];
        },
      },
    },
  });
  activate(mock.ctx);
  return { guard, route };
}
test("built plugin protects its HTTP route", () => {
  const { guard } = load([]);
  let status, body;
  guard(
    {},
    {
      status(n) {
        status = n;
        return this;
      },
      json(result) {
        body = result;
      },
    },
    () => assert.fail("guard allowed a denied request"),
  );
  assert.equal(status, 403);
  assert.equal(body.required, "ssh95.browse");
});
test("built plugin serves an authorized directory without caching", async () => {
  const { guard, route } = load(["ssh95.browse"]);
  let allowed = false,
    body,
    cache;
  guard({}, {}, () => {
    allowed = true;
  });
  assert.ok(allowed);
  await route(
    { body: { action: "list", hostId: 3, path: "/" } },
    {
      set(k, v) {
        if (k === "Cache-Control") cache = v;
      },
      json(result) {
        body = result;
      },
    },
  );
  assert.equal(cache, "no-store");
  assert.deepEqual(body, { entries: [{ name: "srv", type: "directory" }] });
});

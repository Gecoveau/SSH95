// From the verified upstream portable archive use only runtime components and official plugins.
const fs = require("node:fs"),
  path = require("node:path");
const official = path.resolve(process.argv[2], "resources"),
  classic = path.resolve(process.argv[3]);
const from = path.join(official, "app.asar.unpacked/dist/plugins");
const dest = path.resolve("dist/plugins");
const copy = (a, b) => fs.cpSync(a, b, { recursive: true });
copy(path.join(official, "plugin-runtime"), ".plugin-runtime/win32-x64");
copy(
  path.join(__dirname, "plugin-runtime.lock.json"),
  "electron/plugin-runtime.lock.json",
);
const index = JSON.parse(
  fs.readFileSync(path.join(from, "bundled-index.json")),
);
const include = [
  "classic-layout",
  "classic-themes",
  "credential-tools",
  "docker",
  "file-manager",
  "host-metrics",
  "host-status",
  "import-export",
  "ssh-terminal",
  "tunnels",
];
for (const id of Object.keys(index.plugins))
  if (!include.includes(id)) delete index.plugins[id];
for (const id of include) {
  const dir = path.join(dest, id);
  if (id === "classic-layout") {
    for (const file of [
      "manifest.json",
      "dist",
      "locales",
      "LICENSE",
      "README.md",
      "CHANGELOG.md",
    ])
      copy(path.join(classic, file), path.join(dir, file));
    fs.copyFileSync(
      path.join(__dirname, "NOTICE.txt"),
      path.join(dir, "NOTICE"),
    );
  } else copy(path.join(from, id), dir);
  for (const file of fs
    .readdirSync(dir)
    .filter((f) => /^(LICENSE|NOTICE)/i.test(f)))
    copy(
      path.join(dir, file),
      path.join("notices95", id + "-" + file + ".txt"),
    );
}
fs.writeFileSync(
  path.join(dest, "bundled-index.json"),
  JSON.stringify(index, null, 2),
);
if (!fs.existsSync("dist/backend/backend/starter.js"))
  throw Error("Backend not built");

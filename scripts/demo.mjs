import { build } from "vite";
import { readFile, writeFile } from "node:fs/promises";

// A self-contained sample for opening from disk. The Termix entry point is never imported.
const builds = await build({
  root: "demo",
  configFile: false,
  build: {
    write: false,
    lib: { entry: "main.tsx", formats: ["iife"], name: "SSH95Demo" },
    minify: true,
  },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
});
const output = (Array.isArray(builds) ? builds[0] : builds).output;
const js = output.find((x) => x.type === "chunk").code;
const css = output.find((x) => x.fileName.endsWith(".css")).source;
const license = await readFile("node_modules/react/LICENSE", "utf8");
const shell = await readFile("demo/index.html", "utf8");
const page = shell.replace(
  '<script type="module" src="/main.tsx"></script>',
  () =>
    "<style>" +
    css +
    "</style><!-- React and React DOM\n" +
    license +
    "--><script>" +
    js.replaceAll(/<\/script/gi, "<\\/script") +
    "</script>",
);
await writeFile("SSH95-demo.html", page);

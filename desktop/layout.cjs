// Compose the Classic host editor and settings with the SSH95 shell.
const fs = require("node:fs"),
  path = require("node:path");
const root = path.resolve(__dirname, "..");
const mark =
  "// Modified by Gecoveau for SSH95 Desktop. See desktop/NOTICE.txt.\n";
const read = (file) => fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n");
function modify(file, source, target) {
  const original = read(file);
  if (original.startsWith(mark)) return;
  if (!original.includes(source)) throw Error("Unexpected source: " + file);
  fs.writeFileSync(file, mark + original.replace(source, target));
}
const src = path.join(root, "src");
if (
  path.resolve("src") === src ||
  JSON.parse(read("manifest.json")).id !== "classic-layout"
)
  throw Error("Run this in the disposable Classic Layout checkout.");
fs.cpSync(src, "src/ssh95", { recursive: true });
fs.rmSync("src/ssh95/backend/index.ts");
modify(
  "src/ssh95/frontend/index.tsx",
  'label: "layout.name",',
  'label: "ssh95.name",',
);
modify(
  "src/frontend/index.tsx",
  "export function activate(app: TermixApp): void {",
  'import {activate as startSSH95} from "../ssh95/frontend/index";\nexport function activate(app: TermixApp): void {\n  startSSH95(app);',
);
modify(
  "src/backend/index.ts",
  "const router = ctx.http.router<Router>();",
  'const router = ctx.http.router<Router>();\n  const {browse}=await import("../ssh95/backend/browse");\n  router.post("/browse",ctx.rbac.require("browse") as never,async(req: Request,res: Response)=>{res.set("Cache-Control","no-store");res.json(await browse(ctx,req.body))});',
);
modify(
  "src/backend/branding.ts",
  'BRANDING_DEFAULT_APP_NAME = "Termix"',
  'BRANDING_DEFAULT_APP_NAME = "SSH95"',
);
const manifest = JSON.parse(read("manifest.json"));
const ssh = JSON.parse(read(path.join(root, "manifest.json")));
if (!manifest.capabilities.includes("hosts:read")) {
  manifest.name = "SSH95 Desktop and Classic";
  manifest.description =
    "Modified by Gecoveau for SSH95 Desktop. Includes Classic host management.";
  manifest.capabilities.push("hosts:read");
  manifest.requires = ssh.requires;
  manifest.contributes.permissions.push(...ssh.contributes.permissions);
  manifest.contributes.layouts[0].default = false;
  manifest.contributes.layouts.unshift({
    id: "ssh95",
    label: "ssh95.name",
    description: "ssh95.description",
    default: true,
  });
  fs.writeFileSync("manifest.json", JSON.stringify(manifest, null, 2));
}
const locale = JSON.parse(read("locales/en.json"));
const text = JSON.parse(read(path.join(root, "locales/en.json")));
Object.assign(locale, { ssh95: text.layout, browse: text.browse });
locale.plugin.name = manifest.name;
locale.plugin.description = manifest.description;
fs.writeFileSync("locales/en.json", JSON.stringify(locale, null, 2));

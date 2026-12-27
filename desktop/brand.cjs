// SSH95 desktop fork. Run only against a fresh, disposable source checkout.
const fs = require("node:fs"),
  path = require("node:path");
const root = process.cwd();
const { version } = require("../package.json");
const mark = "// Modified by Gecoveau for SSH95 Desktop " + version + ".\n";
function edit(file, changes) {
  let body = fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n");
  for (const [a, b] of changes) {
    if (!body.includes(a)) throw Error(file + ": upstream changed near " + a);
    body = body.replace(a, b);
  }
  fs.writeFileSync(file, /\.(cjs|js|ts|tsx)$/.test(file) ? mark + body : body);
}
edit("electron/preload.js", [
  [
    'contextBridge.exposeInMainWorld("electronAPI", {',
    `contextBridge.exposeInMainWorld("ssh95Desktop", {
      quit: () => ipcRenderer.invoke("ssh95:quit"),
      idleSeconds: () => ipcRenderer.invoke("ssh95:idle"),
    });
    contextBridge.exposeInMainWorld("electronAPI", {`,
  ],
]);
edit("electron/main.cjs", [
  [
    'ipc.handle("get-app-version", () => {',
    `// Only the guarded, top-level app frame gets the local tray Quit action.
    ipc.handle("ssh95:quit", () => {
      if (isQuitting) return;
      isQuitting = true;
      setImmediate(() => quitApp(app, mainWindow));
    });
    ipc.handle("ssh95:idle", () => mainWindow?.isFocused()
      ? require("electron").powerMonitor.getSystemIdleTime() : 0);
    ipc.handle("get-app-version", () => {`,
  ],
  [
    'ELECTRON_EMBEDDED: "true",',
    `ELECTRON_EMBEDDED: "true",
          // The optional launcher can renew the agent after a normal launch.
          ...(!process.env.SSH_AUTH_SOCK && process.env.LOCALAPPDATA &&
            fs.existsSync(path.join(process.env.LOCALAPPDATA, "SSH95 Launcher", "SSH95-Agent.ps1"))
              ? { SSH_AUTH_SOCK: path.join(process.env.LOCALAPPDATA, "SSH95 Launcher", "agent.sock") }
              : {}),`,
  ],
  ["process.env.TERMIX_DATA_DIR", "process.env.SSH95_DATA_DIR"],
  ['"com.karmaa.termix"', '"com.gecoveau.ssh95"'],
  ['tray.setToolTip("Termix")', 'tray.setToolTip("SSH95")'],
  ['title: "Termix"', 'title: "SSH95"'],
  ['serviceName: "Termix backend"', 'serviceName: "SSH95 backend"'],
  [
    "VERSION: app.getVersion(),",
    'VERSION: "26.12.2", // plugin engine compatibility',
  ],
  [
    "  registerLinkScheme();",
    "  // Keep termix:// links owned by the upstream client.",
  ],
  [
    "  startAppUpdater();",
    "  // SSH95 updates ship through Gecoveau/SSH95 releases.",
  ],
]);
edit("src/ui/onboarding/startup.ts", [
  [
    "if (isEmbeddedAuthFrame()) return none;",
    "if (isElectron() || isEmbeddedAuthFrame()) return none;",
  ],
]);
edit("src/ui/onboarding/OnboardingHost.tsx", [
  [
    "if (needsFullFlow(onboarding)) return;",
    "if (isElectron() || needsFullFlow(onboarding)) return;",
  ],
]);
edit("src/ui/contexts/BrandingContext.tsx", [
  ['DEFAULT_APP_NAME = "Termix"', 'DEFAULT_APP_NAME = "SSH95"'],
]);
edit("src/backend/database/routes/branding-settings.ts", [
  ['DEFAULT_APP_NAME = "Termix"', 'DEFAULT_APP_NAME = "SSH95"'],
]);
edit("index.html", [
  [
    "<title>Termix</title>",
    "<!-- Modified for SSH95 Desktop -->\n    <title>SSH95</title>",
  ],
  ['content="Termix"', 'content="SSH95"'],
]);
const origin = JSON.parse(fs.readFileSync("electron-builder.json"));
const config = {
  appId: "com.gecoveau.ssh95",
  productName: "SSH95",
  copyright: "SSH95 by Gecoveau. Includes Termix by Luke Gustafson.",
  directories: { output: "release95" },
  files: origin.files,
  asar: true,
  asarUnpack: origin.asarUnpack,
  extraResources: origin.extraResources,
  extraFiles: [{ from: "notices95", to: "licenses" }],
  extraMetadata: {
    ...origin.extraMetadata,
    name: "ssh95",
    version,
    description: "SSH95 desktop for remote servers",
    author: { name: "Gecoveau" },
  },
  npmRebuild: false,
  nodeGypRebuild: false,
  buildDependenciesFromSource: false,
  electronFuses: origin.electronFuses,
  afterPack: origin.afterPack,
  win: {
    target: ["nsis", "msi"],
    icon: "public/icon.ico",
    executableName: "SSH95",
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    perMachine: false,
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    shortcutName: "SSH95",
    artifactName: "SSH95-" + version + "-x64-Setup.exe",
    deleteAppDataOnUninstall: false,
  },
  msi: {
    artifactName: "SSH95-" + version + "-x64.msi",
    oneClick: false,
    perMachine: false,
    additionalLightArgs: ["-sice:ICE57"],
  },
  compression: "normal",
  publish: null,
};
fs.writeFileSync("ssh95-builder.json", JSON.stringify(config, null, 2));
fs.mkdirSync("notices95", { recursive: true });
fs.copyFileSync("LICENSE", "notices95/Termix-LICENSE.txt");
fs.copyFileSync(path.join(__dirname, "NOTICE.txt"), "notices95/NOTICE.txt");
if (fs.existsSync("NOTICE"))
  fs.copyFileSync("NOTICE", "notices95/Termix-NOTICE.txt");
console.log("Prepared SSH95 desktop sources in", root);

# Building SSH95 Desktop on Windows

The fork is tracked here as source changes applied to two upstream checkouts. This keeps the plugin and desktop using the same Explorer, desktop shell and browse code. There is no separate GitHub fork or automatic pull from a moving branch.

## Requirements

Use Windows x64, PowerShell 7.4+, Git, Node 24, npm 11 and Windows tar. Use a short, new path with several GB free. The build downloads pinned sources, npm dependencies, the official Windows archive and Electron packaging tools.

From the repository root run

```powershell
pwsh -NoProfile -File .\desktop\build.ps1 -WorkDir C:\build\ssh95-020
```

Omit `-WorkDir` to create a fresh directory in the system temp folder. The script retains both source trees for review. Find the unsigned EXE and MSI in `core\release95`. Run only one installer. The build does not install the app or publish a release.

## How the build works

- [Termix 26.12.2](https://github.com/Termix-SSH/Termix/tree/74c6f6644c47549ff854e636fe52d4fddc0c7431) supplies the Electron client, embedded local session, backend and plugin runtime contract. `brand.cjs` sets the app identity and removes upstream desktop auto-update, the Termix link association and first-run onboarding. `icon.cjs` draws the pixel computer icon.
- [Classic Layout 1.3.0](https://github.com/Termix-SSH/Plugin-Classic-Layout/tree/c74ab0a8d2144a832e02a1b285492e3205aa87f1) supplies management screens. `layout.cjs` adds the SSH95 shell as its default layout and registers the shared browse handler on the combined plugin's authenticated router. The embedded permission is `classic-layout.browse`. The standalone web plugin uses `ssh95.browse`.
- `stage.cjs` copies the selected official plugin bundles and runtime from the checksum-verified [Windows portable archive](https://github.com/Termix-SSH/Termix/releases/tag/v26.12.2). The runtime lock comes from that same distribution. Build from a fresh archive and empty working directory. Never use an installed profile as a packaging source.
- Electron Builder produces both Windows packages. Upstream licenses and notices are included in the installed licenses directory. SSH95 keeps its own profile. Do not install the web plugin on top of the built-in layout.

## Release checks

Run the repository checks and browser tests, inspect both installer payloads, and launch the packaged client with a clean profile. Verify Start, Explorer and Add Server. Test against disposable hosts before production use. Keep addresses, keys, logs, profiles and local databases out of release assets. See [NOTICE.txt](NOTICE.txt) for attribution.

<p align="center"><img src="docs/ssh95.png" width="120" height="120" alt="SSH95"></p>

# SSH95

**A Windows 95 desktop for your Linux servers.** Browse files over SFTP, open a terminal beside Explorer, and jump into Docker from the same taskbar. SSH95 runs on your PC. Your server only needs SSH for the terminal and SFTP for Explorer.

[![SSH95 release 0.4.0](docs/buttons/release.svg)](https://github.com/Gecoveau/SSH95/releases/tag/v0.4.0)
[![Download the Windows setup EXE](docs/buttons/setup.svg)](https://github.com/Gecoveau/SSH95/releases/download/v0.4.0/SSH95-0.4.0-x64-Setup.exe)
[![Download the Windows MSI](docs/buttons/msi.svg)](https://github.com/Gecoveau/SSH95/releases/download/v0.4.0/SSH95-0.4.0-x64.msi)
[![Download the offline demo](docs/buttons/demo.svg)](https://github.com/Gecoveau/SSH95/releases/download/v0.4.0/SSH95-demo.html)
[![Buy me a coffee](docs/buttons/coffee.svg)](https://www.buymeacoffee.com/gecoveau)

![SSH95 showing the rainbow Start menu, a remote folder and a terminal in the offline demo](docs/start-menu.png)

## Get started on Windows

Choose **one** Windows x64 installer. The [setup EXE](https://github.com/Gecoveau/SSH95/releases/download/v0.4.0/SSH95-0.4.0-x64-Setup.exe) walks you through installation. The [MSI](https://github.com/Gecoveau/SSH95/releases/download/v0.4.0/SSH95-0.4.0-x64.msi) is for Windows Installer. If you're updating, quit SSH95 first and use the same installer type as before.

These builds are unsigned, so Windows may display a publisher warning. [Check the SHA-256 hashes](https://github.com/Gecoveau/SSH95/releases/download/v0.4.0/SHA256SUMS.txt). Updates are manual.

1. Open **Add Server**. Enter the address, username and sign-in method under **SSH connection**.
2. Open **Terminal**. On the first connection, compare the host fingerprint with a trusted record before accepting it.
3. Open **My Server**, choose your host and browse. To edit a file or transfer it, open **File Manager**.
4. For Docker, open **Servers**, select the host and enable **Advanced → Docker**. Your account needs Docker access on that host.

The Windows app runs its own local [Termix](https://github.com/Termix-SSH/Termix) backend. You don't need a Termix account or a separate server application. Protect your unlocked Windows profile because anyone using it can access this session.

### Reconnect in one click

Set up the [optional Windows launcher](desktop/README.md#optional-windows-launcher) if you use Git for Windows and an unencrypted default Ed25519 key. Select **SSH connection → SSH Agent** in the server editor and leave the socket path blank. Opening **SSH95 with SSH Agent** makes the key available for one hour. Use the shortcut again to renew it, then click **Reconnect** or refresh Explorer.

## Explore the desktop

![Explorer showing a folder tree and files, with a terminal open alongside it using sample data](docs/layout-preview.png)

- **Explorer** supports folder history, search, hidden files, an address bar and icon or list views. **Notepad** previews up to 64 KiB of UTF-8 text. Both views are read-only.
- **Terminal**, **Containers** and **File Manager** open Termix tabs. Switch between them on the taskbar. Explorer shows the host filesystem. Container filesystems stay separate.
- **Ctrl+K** opens Quick Launch. Drag title bars to move windows, double-click to maximize or restore, and drag the bottom-right corner to resize. Minimize keeps your session open.
- **Start → Shut Down…** asks before quitting SSH95 on Windows. Open sessions disconnect. Servers and containers keep running.

### Screen savers

[![Display Properties showing the idle timer and live preview](docs/display-properties.png)](docs/display-properties.png) | [![Animated 3D Pipes running inside SSH95](docs/pipes.png)](docs/pipes.png)
:---:|:---:
Display Properties | 3D Pipes

Open **Start → Display Properties → Screen Saver** and preview **3D Pipes**, **Starfield**, **Mystify** or **Flying SSH95**. Move the mouse, tap or press a key to return. The screen saver keeps sessions open and doesn't lock the computer.

Automatic start is off by default. Check **Start after**, choose 1–60 idle minutes and click **OK** to enable it.

## Phones and the offline demo

For live connections on a phone, install the layout on a separately hosted Termix instance and use its authenticated web interface over a trusted network. Tap icons to open them and use the taskbar to switch full-screen windows. The Windows build serves only the local client. It does not provide a phone endpoint. There is no native iOS or Android build.

Download [SSH95-demo.html](https://github.com/Gecoveau/SSH95/releases/download/v0.4.0/SSH95-demo.html) for a standalone sample. It works offline with simulated folders and terminal output. It cannot connect to a server or run commands.

## Install in Termix

1. Start with Termix 26.12.2 or later supporting plugin API 2.9. In Classic, configure a saved SSH host and verify it works in File Manager. Enable **File Manager** for SFTP, **SSH Terminal** for shells and **Docker** for containers. Enable Docker on each host that needs it.
2. Download [**ssh95-0.4.0.tmxplug**](https://github.com/Gecoveau/SSH95/releases/download/v0.4.0/ssh95-0.4.0.tmxplug) or build it below. Review the plugin before enabling it. A [community layout](https://docs.termix.site/develop/layouts/) runs in the application page with access to the signed-in session.
3. As an administrator on the test instance, enable **Plugin developer mode** in Settings → General for local installation. Enable **Community layouts and themes** in Plugins → Registries. These settings apply to the instance.
4. In Plugins choose **Install from file**, select the package and enable SSH95. Reload Termix. Select **SSH95** in Settings → Appearance → Layout.
5. Open **My Server** and choose a host. The first folder is `/`. Enter an absolute path such as `/srv` in Location and press Enter.

To return to Classic, use **Start → Display Properties → Appearance**. If the desktop fails to load, open the Termix base URL with `?safe-layout=1` and restore Classic. Keep Classic enabled for the host editor and advanced settings.

## Access and troubleshooting

The plugin requests `ui:layout` for the shell, `network:serve` for its authenticated browse endpoint, and `hosts:read` to check connect access. Requests require `ssh95.browse`, File Manager's `file-manager.use` permission and permission to connect to the selected host. Directory listings and previews use the acting user's [File Manager](https://docs.termix.site/plugins/file-manager/) service (`files.sftp` v1). The standalone layout plugin has no credential store, SSH client, persistent file cache or Docker socket.

If a directory will not open, verify the path and permissions in the official File Manager. Use that app for hosts requiring interactive login or elevation. Docker and terminal actions depend on the corresponding Termix plugins and host configuration.

## Development

Use Node.js 24 and npm. Dependencies are locked, including the Termix SDK.

```sh
npm ci --ignore-scripts
npm run check
npx playwright install chromium
npm run test:ui
npm run pack
```

`npm run check` checks TypeScript, tests the browse service, builds and validates the Termix plugin, tests its bundled route, and generates the standalone demo. Run `npm run dev` for a loopback-only Vite preview. If Chrome is installed, set `CHROME_CHANNEL=chrome` to use it for browser tests. Set `CAPTURE_PREVIEW=1` to refresh the README screenshots from sample data.

The Termix adapter lives in `src/frontend/index.tsx`. The demo uses the same desktop components with an in-memory adapter. Only the plugin source and its metadata enter the installable package.

### Release practice

Publish coherent, tested milestones. Keep the version in the manifest, package metadata, release button and changelog aligned. Include the plugin and offline demo with the same tag. Before marking a release stable, verify host selection, SFTP browsing, a real terminal, Docker, tab close confirmation and layout recovery in Termix.

## Project and support

SSH95 is an independent project by Gecoveau. The [desktop build](desktop/README.md) applies a source overlay to pinned versions of Termix and Classic Layout. The Windows app includes the layout. Install the separate plugin only on an existing Termix instance.

Termix and Classic Layout are licensed under Apache 2.0. See the [desktop notices](desktop/NOTICE.txt) for attribution. The [SSH95 manifest](manifest.json) marks the original layout as `UNLICENSED`. Third-party components retain their own licenses. SSH95 is independent of Microsoft and the Termix project.

[Buy me a coffee](https://www.buymeacoffee.com/gecoveau) · [Report an issue](https://github.com/Gecoveau/SSH95/issues) · [Changelog](CHANGELOG.md)

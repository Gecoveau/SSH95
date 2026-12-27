# SSH95

SSH95 is a Windows 95 inspired SSH client built on [Termix](https://github.com/Termix-SSH/Termix). Open a Linux server in Explorer, read a configuration file in Notepad and keep a shell beside it. The server needs no graphical session.

## Windows desktop preview

Download **one** Windows x64 installer from [v0.2.0](https://github.com/Gecoveau/SSH95/releases/tag/v0.2.0).

- [EXE setup](https://github.com/Gecoveau/SSH95/releases/download/v0.2.0/SSH95-0.2.0-x64-Setup.exe) for an interactive install.
- [MSI package](https://github.com/Gecoveau/SSH95/releases/download/v0.2.0/SSH95-0.2.0-x64.msi) for Windows Installer.

These are unsigned preview builds. Windows may display an unverified publisher warning. The release includes SHA-256 checksums. Updates are manual.

Launch **SSH95 → Add Server**. Enter your server address, then configure the username and authentication under **SSH connection**. Use **Servers** for saved hosts and credentials and **Start → Control Panel** for settings. The app starts its own local Termix backend and opens SSH95 automatically. No Termix account or separate server installation is required. Anyone using your unlocked Windows profile can access this session.

The desktop fork ships as a [source overlay](desktop/README.md) on pinned versions of Termix and Classic Layout. It keeps a separate local profile and starts with no hosts. The built-in layout already includes SSH95. The plugin download below is for existing Termix installations.

### Reconnect in one click

If you use the [optional Windows launcher](desktop/README.md#optional-windows-launcher), open **SSH95 with SSH Agent** from your desktop or Start menu. This makes your local key available for an hour. You can use the shortcut again while SSH95 is running. Click **Reconnect** in the terminal or refresh Explorer if a connection already failed.

In the server editor, choose **SSH connection → SSH Agent** and leave the socket path empty. On your first connection, open Terminal and compare the fingerprint with a trusted record before accepting it. To use Docker, select the host in **Servers**, turn on **Advanced**, and enable **Docker**.

![SSH95 desktop with Explorer browsing /srv and an overlapping terminal. Sample data.](docs/layout-preview.png)

### Screen savers and Shut Down (0.4.0 builds)

Open **Start → Display Properties → Screen Saver** to try 3D Pipes, Starfield, Mystify or Flying SSH95. Select **Preview** to fill the app window. Move the mouse, tap or press a key to return. Your sessions stay open.

Automatic start is off by default. Check **Start after**, choose 1–60 idle minutes and click **OK** to enable it. The screen saver runs inside SSH95 and doesn't lock the computer.

On Windows, **Start → Shut Down…** asks before quitting SSH95. It disconnects local sessions and leaves servers and containers running.

## Phones and the offline demo

For live connections on a phone, install the layout on a separately hosted Termix instance and use its authenticated web interface over a trusted network. Tap icons to open them and use the taskbar to switch full-screen windows. The Windows build serves only the local client. It does not provide a phone endpoint. There is no native iOS or Android build.

Download [SSH95-demo.html](https://github.com/Gecoveau/SSH95/releases/download/v0.2.0/SSH95-demo.html) for a standalone sample. It works offline with simulated folders and terminal output. It cannot connect to a server or run commands.

## Install in Termix

1. Start with Termix 26.12.2 or later supporting plugin API 2.9. In Classic, configure a saved SSH host and verify it works in File Manager. Enable **File Manager** for SFTP, **SSH Terminal** for shells and **Docker** for containers. Enable Docker on each host that needs it.
2. Download **ssh95-0.2.0.tmxplug** from the [preview release](https://github.com/Gecoveau/SSH95/releases/tag/v0.2.0) or build it below. Review the plugin before enabling it. A [community layout](https://docs.termix.site/develop/layouts/) runs in the application page with access to the signed-in session.
3. As an administrator on the test instance, enable **Plugin developer mode** in Settings → General for local installation. Enable **Community layouts and themes** in Plugins → Registries. These settings apply to the instance.
4. In Plugins choose **Install from file**, select the package and enable SSH95. Reload Termix. Select **SSH95** in Settings → Appearance → Layout.
5. Open **My Server** and choose a host. The first folder is `/`. Enter an absolute path such as `/srv` in Location and press Enter.

To return to Classic, use **Start → Display Properties**. If the desktop fails to load, open the Termix base URL with `?safe-layout=1` and restore Classic. Keep Classic enabled for the host editor and advanced settings.

## Using the desktop

- Click once to open an icon. Drag a window by the title bar. Drag the lower-right grip to resize. Double-click a title bar to maximize or restore. On phones, use the taskbar to switch full-screen windows.
- Explorer has folder history, a tree, hidden files, address entry, and icon and list views. Notepad previews UTF-8 text up to 64 KiB. Links and edits go through the official File Manager. SSH95 does not write files.
- **Terminal** (called **Shell** in 0.2.0) opens the current host's terminal in its default directory. **Containers** launches the official Docker tab on that host. The native apps share one window with a taskbar button per Termix tab. Explorer and Notepad stay independent. Container filesystems are not mounted inside Explorer.
- **Start** opens programs, layout settings, plugin management and logoff. Ctrl+K opens Quick Launch. Minimize keeps a session open. Close asks Termix to close the active tab.

## Access and troubleshooting

The plugin requests `ui:layout` for the shell, `network:serve` for its authenticated browse endpoint, and `hosts:read` to check connect access. Requests require `ssh95.browse`, File Manager's `file-manager.use` permission and permission to connect to the selected host. Directory listings and previews use the acting user's [File Manager](https://docs.termix.site/plugins/file-manager/) service (`files.sftp` v1). SSH95 has no credential store, SSH client, persistent file cache or Docker socket.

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

`npm run check` checks TypeScript, tests the browse service, builds and validates the Termix plugin, tests its bundled route, and generates the standalone demo. Run `npm run dev` for a loopback-only Vite preview. If Chrome is installed, set `CHROME_CHANNEL=chrome` to use it for browser tests. Set `CAPTURE_PREVIEW=1` to refresh the screenshot from sample data.

The Termix adapter lives in `src/frontend/index.tsx`. The demo uses the same desktop components with an in-memory adapter. Only the plugin source and its metadata enter the installable package.

## Release practice

Publish coherent, tested milestones. Keep the version in the manifest, package metadata and changelog aligned. Include the plugin and offline demo with the same tag. Before marking a release stable, verify host selection, SFTP browsing, a real terminal, Docker, tab close confirmation and layout recovery in Termix.

SSH95 is independent of Microsoft and the Termix project.

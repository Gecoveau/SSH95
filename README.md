# SSH95

A Windows 95 inspired desktop for [Termix](https://github.com/Termix-SSH/Termix). Open a saved SSH host in Explorer, read a configuration file in Notepad, and keep a shell beside it. The desktop runs in the Termix client. The Linux host needs no graphical session.

![SSH95 desktop with Explorer browsing /srv and an overlapping terminal. Sample data.](docs/layout-preview.png)

## Try the preview

Download **SSH95-demo.html** from the [first preview](https://github.com/Gecoveau/SSH95/releases/tag/v0.1.0) and open it in a browser. It works offline with sample folders and illustrative terminal output. It cannot connect to a server or run commands.

**Version 0.1.0 is an unsigned developer preview.** The build, SDK permission tests and browser tests use simulated hosts. A live Termix installation with SSH and Docker still needs verification. Use a test instance first.

## Install in Termix

1. Start with Termix 26.12.2 or later supporting plugin API 2.9. In Classic, configure a saved SSH host and verify it works in File Manager. Enable **File Manager** for SFTP, **SSH Terminal** for shells and **Docker** for containers. Enable Docker on each host that needs it.
2. Download **ssh95-0.1.0.tmxplug** from the [preview release](https://github.com/Gecoveau/SSH95/releases/tag/v0.1.0) or build it below. Review the plugin before enabling it. A [community layout](https://docs.termix.site/develop/layouts/) runs in the application page with access to the signed-in session.
3. As an administrator on the test instance, enable **Plugin developer mode** in Settings → General for local installation. Enable **Community layouts and themes** in Plugins → Registries. These settings apply to the instance.
4. In Plugins choose **Install from file**, select the package and enable SSH95. Reload Termix. Select **SSH95** in Settings → Appearance → Layout.
5. Open **My Server** and choose a host. The first folder is `/`. Enter an absolute path such as `/srv` in Location and press Enter.

To return to Classic, use **Start → Display Properties**. If the desktop fails to load, open the Termix base URL with `?safe-layout=1` and restore Classic. Manage hosts, credentials and advanced settings in Classic.

## Using the desktop

- Click once to open an icon. Drag a window by the title bar. Drag the lower-right grip to resize. Double-click a title bar to maximize or restore. On phones, use the taskbar to switch full-screen windows.
- Explorer has folder history, a tree, hidden files, address entry, and icon and list views. Notepad previews UTF-8 text up to 64 KiB. Links and edits go through the official File Manager. SSH95 does not write files.
- **Shell** opens the current host's terminal in its default directory. **Containers** launches the official Docker tab on that host. The native apps share one window with a taskbar button per Termix tab. Explorer and Notepad stay independent. Container filesystems are not mounted inside Explorer.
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

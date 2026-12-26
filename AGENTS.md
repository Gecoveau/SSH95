# SSH95

Keep the Windows 95 desktop and Explorer consistent with docs/layout-preview.png.
Use pixel-aligned icons and scope all chrome styles to SSH95. Leave Termix's native tab content alone.

Use the installed Termix SDK contract. Run npm run check and npm run test:ui before publishing.
Keep fixture hosts and fake shell output inside demo/. Never add credentials to fixtures, logs or releases.
File browsing uses the current actor and the official files.sftp service.

Group related changes into complete, tested milestones. Do not push each individual edit.

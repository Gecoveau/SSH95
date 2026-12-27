# Opt-in, per-user launcher for the standard Git for Windows installation.
# Install once with -Install. No administrator privileges or service changes.
[CmdletBinding()]
param([switch]$Install, [switch]$Check, [int]$ExistingApp, [string]$ExistingSocket)

$ErrorActionPreference = 'Stop'
$homeDir = Join-Path $env:LOCALAPPDATA 'SSH95 Launcher'
$scriptFile = Join-Path $homeDir 'SSH95-Agent.ps1'
$exe = Join-Path $env:LOCALAPPDATA 'Programs\SSH95\SSH95.exe'
$bin = Join-Path $env:ProgramFiles 'Git\usr\bin'
$identity = Join-Path $env:USERPROFILE '.ssh\id_ed25519'
$socket = Join-Path $homeDir 'agent.sock'
$transition = Join-Path $homeDir 'current-session.json'
$name = 'SSH95 with SSH Agent'
$failure = 'Could not start SSH95. Please try again.'
$lock = $null
try {
    $failure = 'Install SSH95 for your Windows account first.'
    if (!(Test-Path -LiteralPath $exe -PathType Leaf)) { throw $failure }
    $failure = 'This shortcut needs Git for Windows installed in Program Files.'
    foreach ($tool in 'cygpath.exe','ssh-agent.exe','ssh-add.exe') {
        if (!(Test-Path -LiteralPath "$bin\$tool" -PathType Leaf)) { throw $failure }
    }
    $failure = 'No default Ed25519 key pair was found. Use the regular SSH95 shortcut to choose a different sign-in method.'
    if (!(Test-Path -LiteralPath $identity) -or !(Test-Path -LiteralPath "$identity.pub")) { throw $failure }

    if ($Install) {
        $failure = 'Windows could not create the SSH95 shortcuts.'
        New-Item -Path $homeDir -ItemType Directory -Force | Out-Null
        if ($PSCommandPath -ne $scriptFile) { Copy-Item -LiteralPath $PSCommandPath -Destination $scriptFile }
        # Keep an existing test session working until that specific app quits.
        if ($ExistingApp -and $ExistingSocket) {
            $current = Get-Process -Id $ExistingApp
            if ($current.Path -ne $exe -or $ExistingSocket -notmatch '^agent-[a-f0-9]{8}\.sock$') { throw $failure }
            @{app=$ExistingApp; started=$current.StartTime.ToFileTimeUtc().ToString(); file=$ExistingSocket} |
                ConvertTo-Json | Set-Content -LiteralPath $transition -Encoding ascii
        }
        $shell = New-Object -ComObject WScript.Shell
        foreach ($folder in 'Programs','DesktopDirectory') {
            $location = [Environment]::GetFolderPath($folder)
            $link = $shell.CreateShortcut((Join-Path $location "$name.lnk"))
            $link.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
            $link.Arguments = '-NoLogo -NoProfile -NonInteractive -WindowStyle Hidden -File "' + $scriptFile + '"'
            $link.WorkingDirectory = $homeDir
            $link.IconLocation = "$exe,0"
            $link.Description = 'Open SSH95 and make your local SSH key available for one hour.'
            $link.Save()
        }
        return
    }

    # Serialize rapid double-clicks. Never remove an unrecognized socket.
    $failure = 'The SSH launcher is busy. Wait a few seconds and try again.'
    $lock = [IO.File]::Open((Join-Path $homeDir 'launch.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
    if (Test-Path -LiteralPath $transition) {
        $previous = Get-Content -LiteralPath $transition -Raw | ConvertFrom-Json
        $current = Get-Process -Id $previous.app -ErrorAction SilentlyContinue
        if ($current -and $current.Path -eq $exe -and $current.StartTime.ToFileTimeUtc().ToString() -eq $previous.started -and $previous.file -match '^agent-[a-f0-9]{8}\.sock$') {
            $socket = Join-Path "$env:LOCALAPPDATA\SSH95-test" $previous.file
        }
    }
    $env:SSH_AUTH_SOCK = & "$bin\cygpath.exe" -u $socket
    if ($LASTEXITCODE -ne 0 -or !$env:SSH_AUTH_SOCK) { throw $failure }
    $env:SSH_ASKPASS_REQUIRE = 'never'
    $failure = 'Could not start the local SSH agent. Try signing out of Windows and opening the shortcut again.'
    $agents = @(Get-CimInstance Win32_Process -Filter "Name='ssh-agent.exe'" | Where-Object {
        $_.ExecutablePath -eq "$bin\ssh-agent.exe" -and $_.CommandLine.Contains($env:SSH_AUTH_SOCK)
    })
    if ($agents.Count -eq 0) {
        if (Test-Path -LiteralPath $socket) {
            $entry = Get-Item -LiteralPath $socket -Force
            if ($entry.PSIsContainer -or $entry.Length -gt 256 -or
                ($entry.Attributes -band [IO.FileAttributes]::ReparsePoint) -or
                !([IO.File]::ReadAllText($socket).StartsWith('!<socket >'))) { throw $failure }
            Remove-Item -LiteralPath $socket -Force
        }
        $proc = Start-Process -FilePath "$bin\ssh-agent.exe" -ArgumentList @('-D','-t','3600','-a',('"' + $env:SSH_AUTH_SOCK + '"')) -WindowStyle Hidden -PassThru
        for ($n=0; $n -lt 60 -and !(Test-Path -LiteralPath $socket); $n++) {
            if ($proc.HasExited) { throw $failure }
            Start-Sleep -Milliseconds 100
        }
        if ($proc.HasExited -or !(Test-Path -LiteralPath $socket)) { throw $failure }
    }
    $failure = 'Could not load your SSH key. For a key with a passphrase, use the regular SSH95 shortcut and choose SSH Key in the server settings.'
    # Add again even if present, so every explicit launch gives a fresh hour.
    & "$bin\ssh-add.exe" -q -t 3600 $identity *> $null
    if ($LASTEXITCODE -ne 0) { throw $failure }
    & "$bin\ssh-add.exe" -T "$identity.pub" *> $null
    if ($LASTEXITCODE -ne 0) { throw $failure }
    if ($Check) { Write-Output 'SSH agent ready. Key verified.'; return }
    $failure = 'Your key is ready, but Windows could not open SSH95.'
    $env:SSH_AUTH_SOCK = $socket
    Start-Process -FilePath $exe -WorkingDirectory (Split-Path $exe) -WindowStyle Normal
} catch {
    if ($Install -or $Check) { throw $failure }
    Add-Type -AssemblyName System.Windows.Forms
    [void][System.Windows.Forms.MessageBox]::Show($failure, $name)
    exit 1
} finally {
    if ($lock) { $lock.Dispose() }
}

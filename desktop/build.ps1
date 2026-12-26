#requires -Version 7.4
[CmdletBinding()]
param([string]$WorkDir = (Join-Path ([IO.Path]::GetTempPath()) ("ssh95-" + [guid]::NewGuid().ToString("N").Substring(0,8))))

$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $true
if (!$IsWindows -or $env:PROCESSOR_ARCHITECTURE -ne "AMD64") { throw "Use Windows x64." }
if (Test-Path -LiteralPath $WorkDir) { throw "Choose a new, empty build path." }
$work = (New-Item -ItemType Directory -Path $WorkDir).FullName
$core = Join-Path $work "core"
$classic = Join-Path $work "classic"
$archive = Join-Path $work "termix.zip"
$official = Join-Path $work "runtime"
$base = "https://github.com/Termix-SSH"
Write-Host "Build directory: $work"
function Get-PinnedSource($repo, $tag, $sha, $dest) {
    git clone --depth 1 --branch $tag "$base/$repo.git" $dest
    if ((git -C $dest rev-parse HEAD) -ne $sha) { throw "Source mismatch for $repo" }
    Push-Location $dest
    try { npm.cmd ci --ignore-scripts --no-audit --no-fund }
    finally { Pop-Location }
}

Get-PinnedSource "Termix" "v26.12.2" "74c6f6644c47549ff854e636fe52d4fddc0c7431" $core
Get-PinnedSource "Plugin-Classic-Layout" "v1.3.0" "c74ab0a8d2144a832e02a1b285492e3205aa87f1" $classic
Invoke-WebRequest -Uri "$base/Termix/releases/download/v26.12.2/termix_windows_x64_portable.zip" -OutFile $archive
if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne "60a094232839ca2a31509a9a5b339776242a6eb52f4435aa956fadc429fb4def") {
    throw "Upstream archive hash mismatch"
}
New-Item -ItemType Directory -Path $official | Out-Null
tar.exe -xf $archive -C $official

Push-Location $classic
try {
    node "$PSScriptRoot/layout.cjs"
    npm.cmd run build
    npm.cmd run validate
} finally { Pop-Location }

Push-Location $core
$previous = @($env:TERMIX_DESKTOP_BUILD, $env:NODE_OPTIONS, $env:CSC_IDENTITY_AUTO_DISCOVERY)
try {
    node "$PSScriptRoot/brand.cjs"
    node "$PSScriptRoot/icon.cjs" $classic
    npm.cmd run postinstall
    node scripts/drop-cpu-features.cjs
    $env:TERMIX_DESKTOP_BUILD = "true"
    $env:NODE_OPTIONS = "--max-old-space-size=7168"
    npm.cmd run build:sdk
    ./node_modules/.bin/vite.cmd build
    npm.cmd run build:frame
    node scripts/stamp-sw-build-info.cjs
    ./node_modules/.bin/tsc.cmd -p tsconfig.node.json
    Copy-Item -LiteralPath src/backend/package.json -Destination dist/backend/package.json
    node "$PSScriptRoot/stage.cjs" $official $classic
    $env:CSC_IDENTITY_AUTO_DISCOVERY = "false"
    ./node_modules/.bin/electron-builder.cmd --win nsis msi --x64 --config ssh95-builder.json --publish never
    Get-ChildItem release95 -File -Include *.exe,*.msi -Recurse -Depth 0 | Get-FileHash -Algorithm SHA256
    Write-Host "Installers: $core/release95"
} finally {
    $env:TERMIX_DESKTOP_BUILD, $env:NODE_OPTIONS, $env:CSC_IDENTITY_AUTO_DISCOVERY = $previous
    Pop-Location
}

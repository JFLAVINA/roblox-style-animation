param([string]$Project = '', [switch]$Immersion, [switch]$Still, [switch]$Preview, [ValidateRange(1,600)][int]$Seconds = 10)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$config = Get-Content -Raw -LiteralPath (Join-Path $root '.runtime/config.json') | ConvertFrom-Json
if (-not $Project) { $Project = Join-Path $root 'assets/block-template' }
$Project = (Resolve-Path -LiteralPath $Project).Path
$env:CHROME_PATH = $config.chrome
$env:FFMPEG_PATH = $config.ffmpeg
$env:PUPPETEER_CACHE_DIR = $config.chrome_cache
$env:RENDER_SECONDS = [string]$Seconds
if ($Preview -and -not $Immersion) { throw 'Use -Still for a Standard template preview.' }
if ($Still -and $Immersion) { throw 'Use -Preview for an Immersion preview.' }
$entry = if ($Immersion) { 'capture-immersion.mjs' } else { 'capture.mjs' }
$options = @()
if ($Still) { $options += '--still' }
if ($Preview) { $options += '--preview' }
Push-Location $Project
try {
    & $config.node (Join-Path $Project "render3d/$entry") @options
    if ($LASTEXITCODE -ne 0) { throw "Render failed: $LASTEXITCODE" }
} finally { Pop-Location }

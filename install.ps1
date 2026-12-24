param([string]$ModelSource = '')
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
if ($env:OS -ne 'Windows_NT' -or -not [Environment]::Is64BitOperatingSystem) {
    throw 'The automatic installer currently supports Windows x64.'
}
$root = $PSScriptRoot
$runtime = Join-Path $root '.runtime'
$downloads = Join-Path $runtime 'downloads'
New-Item -ItemType Directory -Force -Path $downloads | Out-Null

function Get-VerifiedFile($Url, $Path, $Hash) {
    if ((Test-Path -LiteralPath $Path) -and (Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash -eq $Hash) { return }
    $partial = "$Path.part"
    & curl.exe --fail --location --retry 3 --silent --show-error --output $partial $Url
    if ($LASTEXITCODE -ne 0) { throw "Download failed for $Url" }
    if ((Get-FileHash -LiteralPath $partial -Algorithm SHA256).Hash -ne $Hash) { throw "Checksum mismatch for $Url" }
    Move-Item -LiteralPath $partial -Destination $Path -Force
}
function Invoke-Checked([string]$Exe, [string[]]$Arguments) {
    & $Exe @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Exe failed with exit code $LASTEXITCODE" }
}

$nodeVersion = '24.24.0'
$nodeZip = Join-Path $downloads "node-v$nodeVersion-win-x64.zip"
Get-VerifiedFile "https://nodejs.org/dist/v$nodeVersion/node-v$nodeVersion-win-x64.zip" $nodeZip '97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc'
$nodeDir = Join-Path $runtime "node-v$nodeVersion-win-x64"
if (-not (Test-Path -LiteralPath "$nodeDir/node.exe")) { Expand-Archive -LiteralPath $nodeZip -DestinationPath $runtime -Force }
$uvZip = Join-Path $downloads 'uv-x86_64-pc-windows-msvc.zip'
Get-VerifiedFile 'https://github.com/astral-sh/uv/releases/download/0.14.0/uv-x86_64-pc-windows-msvc.zip' $uvZip '4599e5fcab7f4eb1c1524c2ead0a95f825971b5d32015cdc22477193b4b7e27f'
$uvDir = Join-Path $runtime 'uv'
if (-not (Test-Path -LiteralPath "$uvDir/uv.exe")) {
    Expand-Archive -LiteralPath $uvZip -DestinationPath $uvDir -Force
}
$uv = Get-ChildItem -LiteralPath $uvDir -Filter 'uv.exe' -File -Recurse | Select-Object -First 1 -ExpandProperty FullName
if (-not $uv) { throw 'uv executable missing from archive' }
$env:UV_PYTHON_INSTALL_DIR = Join-Path $runtime 'python'
$env:UV_CACHE_DIR = Join-Path $runtime 'uv-cache'
$venv = Join-Path $runtime 'venv'
if (-not (Test-Path -LiteralPath "$venv/Scripts/python.exe")) {
    Invoke-Checked $uv @('venv','--managed-python','--python','3.12.12',$venv)
}
$python = Join-Path $venv 'Scripts/python.exe'
Invoke-Checked $uv @('pip','install','--python',$python,'--requirement',(Join-Path $root 'requirements.lock'))

$template = Join-Path $root 'assets/block-template'
$env:PUPPETEER_CACHE_DIR = Join-Path $runtime 'chrome-cache'
$env:PUPPETEER_SKIP_CHROME_HEADLESS_SHELL_DOWNLOAD = 'true'
$env:PATH = "$nodeDir;$env:PATH"
$npm = Join-Path $nodeDir 'node_modules/npm/bin/npm-cli.js'
Invoke-Checked "$nodeDir/node.exe" @($npm,'ci','--ignore-scripts','--prefix',$template)
Push-Location $template
try {
    Invoke-Checked "$nodeDir/node.exe" @('node_modules/puppeteer/install.mjs')
    Invoke-Checked "$nodeDir/node.exe" @('node_modules/ffmpeg-static/install.js')
    $chrome = & "$nodeDir/node.exe" -e "require('puppeteer').executablePath().then(console.log).catch(e=>{console.error(e);process.exit(1)})"
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $chrome)) { throw 'Chrome installation failed' }
    $ffmpeg = & "$nodeDir/node.exe" -p "require('ffmpeg-static')"
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $ffmpeg)) { throw 'FFmpeg installation failed' }
} finally { Pop-Location }

$hashes = @{
    'voice-language.gguf' = '75806a47e11d48499a9ebcb9c0ca0750117975d08364043ecf7229625aaa160d'
    'voice-acoustic.gguf' = '3c075e9b867fe0a43294c0d0880f72b2646b051faa01dca298f5e12c1826539b'
    'voice-reference.wav' = '082bd750066073c76f248efa63548e1c8662c086360eccc15cdcf8ae27209d50'
}
if ($ModelSource) { $modelDir = (Resolve-Path -LiteralPath $ModelSource).Path }
else { $modelDir = Join-Path $runtime 'qnvoice'; New-Item -ItemType Directory -Force -Path $modelDir | Out-Null }
$revision = '87f3d9dffcea97c195755a171da6802bc841ecfc'
foreach ($name in $hashes.Keys) {
    $file = Join-Path $modelDir $name
    if ($ModelSource) {
        if (-not (Test-Path -LiteralPath $file) -or (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $hashes[$name]) { throw "Invalid cached model file $file" }
    } else {
        Get-VerifiedFile "https://huggingface.co/CholoAsis/qnvoice-filipino-voxcpm2-gguf/resolve/$revision/$name" $file $hashes[$name]
    }
}
$whisper = Join-Path $runtime 'whisper-base'
Invoke-Checked $python @((Join-Path $root 'scripts/download-whisper.py'),$whisper)
$cli = Join-Path $root 'vendor/windows-x64/voxcpm2-cli.exe'
if ((Get-FileHash -LiteralPath $cli -Algorithm SHA256).Hash -ne '208f80fa247f74b7c7cee33908c6e265f0102eee4cb07998d83a323a7b7deea7') { throw 'Voice runtime checksum mismatch' }
@{ node="$nodeDir/node.exe"; python=$python; chrome=$chrome; ffmpeg=$ffmpeg; model_dir=$modelDir; whisper_dir=$whisper; cli=$cli; chrome_cache=$env:PUPPETEER_CACHE_DIR } |
    ConvertTo-Json | Set-Content -LiteralPath (Join-Path $runtime 'config.json') -Encoding UTF8
Invoke-Checked $python @((Join-Path $root 'scripts/doctor.py'))
Write-Host 'Setup complete. Restart Codex if the skill is not listed yet.'

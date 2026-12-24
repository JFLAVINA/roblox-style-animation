param([Parameter(Mandatory=$true)][string]$Destination)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$template = Join-Path $root 'assets/block-template'
$target = [IO.Path]::GetFullPath($Destination)
if (Test-Path -LiteralPath $target) { throw "Destination already exists: $target" }
New-Item -ItemType Directory -Path $target | Out-Null
Get-ChildItem -LiteralPath $template -Force | Where-Object { $_.Name -ne 'node_modules' -and $_.Name -ne 'output' } |
    Copy-Item -Destination $target -Recurse -Force
New-Item -ItemType Junction -Path (Join-Path $target 'node_modules') -Target (Join-Path $template 'node_modules') | Out-Null
Write-Host $target

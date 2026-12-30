$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$planetiler = Join-Path $root 'tools\planetiler\planetiler.exe'
$output = Join-Path $root 'assets\packages\islamabad-streets.mbtiles'

if (-not (Test-Path $planetiler)) {
  throw "Planetiler was not found at $planetiler. Download the Windows launcher from https://github.com/onthegomap/planetiler/releases"
}

New-Item -ItemType Directory -Force -Path (Split-Path $output) | Out-Null

& $planetiler openmaptiles `
  --area=pakistan `
  --bounds=72.90,33.48,73.25,33.82 `
  --maxzoom=14 `
  --output=$output `
  --force

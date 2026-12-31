$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$planetiler = Join-Path $root 'tools\planetiler\planetiler.exe'
$outputDir = Join-Path $root 'assets\packages'

if (-not (Test-Path $planetiler)) {
  throw "Planetiler was not found at $planetiler. Download the Windows launcher from https://github.com/onthegomap/planetiler/releases"
}

New-Item -ItemType Directory -Force -Path $outputDir | Out-Null

$cities = @(
  @{ Name = 'islamabad'; Bounds = '72.90,33.48,73.25,33.82' },
  @{ Name = 'lahore'; Bounds = '74.15,31.40,74.50,31.65' },
  @{ Name = 'karachi'; Bounds = '66.90,24.75,67.20,25.05' }
)

foreach ($city in $cities) {
  $output = Join-Path $outputDir "$($city.Name)-streets.mbtiles"
  Write-Host "Generating $($city.Name) street tiles..."
  & $planetiler openmaptiles `
    --area=pakistan `
    --bounds=$($city.Bounds) `
    --maxzoom=14 `
    --output=$output `
    --force
}

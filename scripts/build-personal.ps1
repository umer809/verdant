# Build with your own credentials baked in, without ever putting them in git.
#
#   1. .secrets/proxy.url     -> URL of your deployed Worker (server/worker.js).
#      The key stays on the server, never in the APK, and the web build works
#      too. This is the only safe option for an app other people install.
#      When this file exists, .secrets/plantnet.key is ignored entirely.
#
#   2. .secrets/plantnet.key  -> your identification key, used directly by the
#      app. The key is XOR-obfuscated with a random per-build salt, but anyone
#      running the app can still recover it. Only for your own private phone,
#      so this path now requires the -AllowEmbeddedKey switch.
#
# Values are injected into the *Android copy* of the web assets only. The
# tracked www/js/key.injected.js stays empty.
#
# Usage:  powershell -ExecutionPolicy Bypass -File scripts\build-personal.ps1
#         powershell ... -AllowEmbeddedKey   (private builds without a proxy)

param(
  [switch]$AllowEmbeddedKey
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$keyFile = Join-Path $root ".secrets\plantnet.key"
$proxyFile = Join-Path $root ".secrets\proxy.url"
$jdk = "C:\Users\kk\AppData\Local\Programs\jdk17"

$key = ""
if (Test-Path $keyFile) { $key = (Get-Content $keyFile -Raw).Trim() }
$proxy = ""
if (Test-Path $proxyFile) { $proxy = (Get-Content $proxyFile -Raw).Trim() }

if (-not $key -and -not $proxy) {
  throw "Need $keyFile (Pl@ntNet key) or $proxyFile (Worker URL). Add one of them."
}
if ($key -and $key.Length -lt 8) { throw "The key in $keyFile looks too short." }
if ($proxy -and $proxy -notmatch '^https://') { throw "The URL in $proxyFile must start with https://" }

if ($proxy) {
  if ($key) { Write-Host "Proxy configured: the Pl@ntNet key will NOT be baked into the app." -ForegroundColor Green }
} elseif (-not $AllowEmbeddedKey) {
  throw "Refusing to embed the key. Deploy server/worker.js, save its URL to .secrets/proxy.url, then rebuild. For a private phone-only build, add -AllowEmbeddedKey."
}

Set-Location $root
Write-Host "Syncing web assets..." -ForegroundColor Cyan
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw "cap sync failed" }

# Inject after sync, into the generated Android asset only.
$target = Join-Path $root "android\app\src\main\assets\public\js\key.injected.js"
$lines = @()
if ($key -and -not $proxy) {
  # XOR the key with a fresh random salt, then base64 both. This keeps the
  # literal key out of the bundle and out of `strings` output. The app rebuilds
  # it at runtime (see www/js/config.js).
  $salt = New-Object byte[] 16
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($salt)
  $plain = [Text.Encoding]::UTF8.GetBytes($key)
  $xor = New-Object byte[] $plain.Length
  for ($i = 0; $i -lt $plain.Length; $i++) { $xor[$i] = $plain[$i] -bxor $salt[$i % $salt.Length] }
  $blob = '{"d":"' + [Convert]::ToBase64String($xor) + '","k":"' + [Convert]::ToBase64String($salt) + '"}'
  $lines += "window.__VERDANT_KEY_BLOB__ = $blob;"
}
if ($proxy) {
  $lines += "window.__VERDANT_PROXY_URL__ = " + ($proxy | ConvertTo-Json -Compress) + ";"
}
$js = ($lines -join "`n") + "`n"
[IO.File]::WriteAllText($target, $js, (New-Object Text.UTF8Encoding($false)))

# Fail closed: the shipped asset must contain a proxy URL and no key material.
$check = Get-Content $target -Raw
if ($proxy -and $check -notmatch "__VERDANT_PROXY_URL__") {
  throw "Proxy URL did not make it into the build. Aborting."
}
if ($check -match "__VERDANT_KEY_BLOB__") {
  if ($proxy) { throw "Key blob found in a proxy build. Aborting." }
  Write-Host "WARNING: this APK contains a key that can be extracted. Do not distribute it." -ForegroundColor Red
}

# AdMob: public test IDs by default. A real .secrets/admob.json replaces them
# in the Android build only. See docs/admob.example.json.
$adsFile = Join-Path $root ".secrets\admob.json"
$ads = @{
  enabled = $true; testing = $false;
  appId = "ca-app-pub-3940256099942544~3347511713";
  bannerId = "ca-app-pub-3940256099942544/6300978111";
  interstitialId = "ca-app-pub-3940256099942544/1033173712";
  npa = $true; minGapMs = 120000; maxPerSession = 2
}
if (Test-Path $adsFile) {
  $custom = Get-Content $adsFile -Raw | ConvertFrom-Json
  foreach ($prop in @("enabled","testing","appId","bannerId","interstitialId","npa","minGapMs","maxPerSession")) {
    if ($custom.PSObject.Properties.Name -contains $prop) { $ads[$prop] = $custom.$prop }
  }
}
$adsTarget = Join-Path $root "android\app\src\main\assets\public\js\ads.injected.js"
$adsJs = "window.__VERDANT_ADS_CONFIG__ = " + ($ads | ConvertTo-Json -Compress) + ";`n"
[IO.File]::WriteAllText($adsTarget, $adsJs, (New-Object Text.UTF8Encoding($false)))
$appIdSafe = [System.Security.SecurityElement]::Escape([string]$ads.appId)
$adsRes = "<?xml version=`"1.0`" encoding=`"utf-8`"?>`n<resources>`n    <string name=`"admob_app_id`">$appIdSafe</string>`n</resources>`n"
[IO.File]::WriteAllText((Join-Path $root "android\app\src\main\res\values\admob.xml"), $adsRes, (New-Object Text.UTF8Encoding($false)))
if (Test-Path $adsFile) { Write-Host "AdMob IDs injected from .secrets/admob.json." -ForegroundColor Green }
else { Write-Host "AdMob using Google test IDs (no revenue). Add .secrets/admob.json before launch." -ForegroundColor Yellow }

if ($proxy) { Write-Host "Build uses your secure proxy; the APK contains no key." -ForegroundColor Green }
else { Write-Host "Key obfuscated and injected into the Android build (private use only)." -ForegroundColor Yellow }

if (Test-Path $jdk) {
  $env:JAVA_HOME = $jdk
  $env:Path = "$jdk\bin;$env:Path"
}

Push-Location (Join-Path $root "android")
try {
  Write-Host "Building debug APK + signed release APK/AAB..." -ForegroundColor Cyan
  .\gradlew.bat assembleDebug assembleRelease bundleRelease --no-daemon --console=plain
  if ($LASTEXITCODE -ne 0) { throw "Gradle build failed" }
} finally {
  Pop-Location
}

$debugApk = Join-Path $root "android\app\build\outputs\apk\debug\app-debug.apk"
$releaseApk = Join-Path $root "android\app\build\outputs\apk\release\app-release.apk"
$aab = Join-Path $root "android\app\build\outputs\bundle\release\app-release.aab"
Write-Host ""
Write-Host "Done." -ForegroundColor Green
if (Test-Path $debugApk) { Write-Host "Debug APK: $debugApk" }
if (Test-Path $releaseApk) { Write-Host "Signed APK: $releaseApk" }
if (Test-Path $aab) { Write-Host "AAB (upload this to Play): $aab" }

param(
  [string]$Version = "",
  [string]$GithubRepo = "",
  [string]$MirrorBaseUrl = "",
  [string]$OutputExe = ""
)
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$distDir = Join-Path $root "dist"
$stageDir = Join-Path $distDir "_win_stage"
$payloadZip = Join-Path $distDir "_payload.zip"

New-Item -ItemType Directory -Path $distDir -Force | Out-Null

# 1. Read or update release-config.json (without mutating personal dev state if empty)
$cfgPath = Join-Path $root "release-config.json"
$cfg = @{ version = "1.0.0"; githubRepo = ""; mirrorBaseUrl = "" }
if (Test-Path -LiteralPath $cfgPath) {
  $parsed = Get-Content -LiteralPath $cfgPath -Raw -Encoding UTF8 | ConvertFrom-Json
  if ($parsed.version) { $cfg.version = "$($parsed.version)".TrimStart('v','V') }
  if ($parsed.githubRepo) { $cfg.githubRepo = "$($parsed.githubRepo)" }
  if ($parsed.mirrorBaseUrl) { $cfg.mirrorBaseUrl = "$($parsed.mirrorBaseUrl)" }
}
if (-not [string]::IsNullOrWhiteSpace($Version)) { $cfg.version = $Version.TrimStart('v','V') }
if (-not [string]::IsNullOrWhiteSpace($GithubRepo)) { $cfg.githubRepo = $GithubRepo.Trim() }
if (-not [string]::IsNullOrWhiteSpace($MirrorBaseUrl)) { $cfg.mirrorBaseUrl = $MirrorBaseUrl.Trim() }

if ([string]::IsNullOrWhiteSpace($OutputExe)) {
  $OutputExe = Join-Path $distDir "TotoSunny-Setup.exe"
}

# 2. Compile fresh TotoSunny.exe into staging dir so running process isn't locked
if (Test-Path -LiteralPath $stageDir) { Remove-Item -LiteralPath $stageDir -Recurse -Force }
New-Item -ItemType Directory -Path $stageDir -Force | Out-Null

$stagedExe = Join-Path $stageDir "TotoSunny.exe"
powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $root "build.ps1") -OutputPath $stagedExe
if ($LASTEXITCODE -ne 0) { throw "编译 TotoSunny.exe 失败" }

# 3. Copy ONLY clean runtime binaries + web assets (ZERO personal data, ZERO src/log/tools)
foreach ($file in @(
  "Microsoft.Web.WebView2.Core.dll",
  "Microsoft.Web.WebView2.WinForms.dll",
  "WebView2Loader.dll",
  "WebView2-LICENSE.txt",
  "weather.ico"
)) {
  $srcFile = Join-Path $root $file
  if (-not (Test-Path -LiteralPath $srcFile)) { throw "缺少运行时文件: $srcFile" }
  Copy-Item -LiteralPath $srcFile -Destination $stageDir -Force
}

Copy-Item -LiteralPath (Join-Path $root "web") -Destination (Join-Path $stageDir "web") -Recurse -Force

# Write release-config.json for this release build
$cfgJson = $cfg | ConvertTo-Json -Depth 4
[IO.File]::WriteAllText((Join-Path $stageDir "release-config.json"), $cfgJson, (New-Object System.Text.UTF8Encoding($false)))

# 4. Pack payload.zip (Optimal compression)
if (Test-Path -LiteralPath $payloadZip) { Remove-Item -LiteralPath $payloadZip -Force }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::CreateFromDirectory($stageDir, $payloadZip, [IO.Compression.CompressionLevel]::Optimal, $false)

# 5. Compile single-file TotoSunny-Setup.exe embedding payload.zip
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path -LiteralPath $csc)) { throw "找不到 .NET Framework csc.exe: $csc" }

& $csc /nologo /target:winexe `
  "/win32icon:$(Join-Path $root 'weather.ico')" `
  /optimize+ /platform:x64 `
  /reference:System.Windows.Forms.dll `
  /reference:System.Drawing.dll `
  /reference:System.IO.Compression.dll `
  /reference:System.IO.Compression.FileSystem.dll `
  "/resource:$payloadZip,TotoSunny.payload.zip" `
  "/out:$OutputExe" `
  (Join-Path $PSScriptRoot "SetupProgram.cs")

if ($LASTEXITCODE -ne 0) { throw "编译 TotoSunny-Setup.exe 失败 (ExitCode=$LASTEXITCODE)" }

# Clean temporary staging artifacts
Remove-Item -LiteralPath $stageDir -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath $payloadZip -Force -ErrorAction SilentlyContinue

$fi = Get-Item -LiteralPath $OutputExe
$mb = [math]::Round($fi.Length / 1MB, 2)
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Windows 单文件安装程序打包成功！" -ForegroundColor Green
Write-Host "文件: $($fi.FullName)" -ForegroundColor Green
Write-Host "版本: v$($cfg.version)   体积: $mb MB" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan

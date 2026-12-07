param([string]$OutputPath = "$PSScriptRoot\TotoSunny.exe")
$ErrorActionPreference = 'Stop'
$OutputPath = [IO.Path]::GetFullPath($OutputPath)

$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path -LiteralPath $csc)) {
  throw "找不到 .NET Framework csc.exe: $csc"
}

& $csc /nologo /target:winexe `
  "/win32icon:$PSScriptRoot\weather.ico" `
  "/win32manifest:$PSScriptRoot\src\app.manifest" `
  /optimize+ /platform:x64 `
  /reference:System.Windows.Forms.dll `
  /reference:System.Drawing.dll `
  /reference:System.Net.Http.dll `
  /reference:System.Web.Extensions.dll `
  /reference:System.Web.dll `
  /reference:System.Security.dll `
  /reference:System.IO.Compression.dll `
  /reference:System.IO.Compression.FileSystem.dll `
  /reference:Microsoft.CSharp.dll `
  "/reference:$PSScriptRoot\Microsoft.Web.WebView2.Core.dll" `
  "/reference:$PSScriptRoot\Microsoft.Web.WebView2.WinForms.dll" `
  "/out:$OutputPath" `
  "$PSScriptRoot\src\Models.cs" `
  "$PSScriptRoot\src\WeatherService.cs" `
  "$PSScriptRoot\src\GoogleService.cs" `
  "$PSScriptRoot\src\LocalCalendarService.cs" `
  "$PSScriptRoot\src\UpdateService.cs" `
  "$PSScriptRoot\src\MainForm.cs" `
  "$PSScriptRoot\src\Program.cs"

if ($LASTEXITCODE -ne 0) { throw "TotoSunny 编译失败 (ExitCode=$LASTEXITCODE)" }
Write-Host "Build succeeded: $OutputPath" -ForegroundColor Green

# Export 60fps MP4 with Zero-After-Effects Motion Blur
# Usage:
#   .\export_mp4_motionblur.ps1                       # Default: 60fps with GLSL Camera-Velocity Motion Blur
#   .\export_mp4_motionblur.ps1 -Mode subframe        # 60fps with 4x adaptive Sub-Frame Accumulation (Cycles-grade)
#   .\export_mp4_motionblur.ps1 -Mode tmix            # 120fps capture -> FFmpeg tmix -> 60fps

param(
  [ValidateSet("velocity", "subframe", "tmix")]
  [string]$Mode = "velocity",
  [int]$Fps = 60,
  [int]$Port = 8766,
  [int]$Samples = 4
)

$ErrorActionPreference = "Stop"
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$framesDir = Join-Path $dir "captured_frames"
$audioPath = Join-Path $dir "audio\vo_12s.mp3"
$outMp4 = Join-Path $dir "out_12s_${Fps}fps_motionblur.mp4"

if (Test-Path $framesDir) { Remove-Item -Recurse -Force $framesDir }
New-Item -ItemType Directory -Force -Path $framesDir | Out-Null

$captureFps = if ($Mode -eq "tmix") { $Fps * 2 } else { $Fps }
$mbSamples = if ($Mode -eq "subframe") { $Samples } else { 1 }
$url = "http://127.0.0.1:$Port/index.html?capture=1&fps=$captureFps&mbSamples=$mbSamples"

Write-Host "Capturing frames ($Mode mode, fps=$captureFps, mbSamples=$mbSamples) from $url ..."
$nodeScript = @"
const puppeteer = require('C:/Users/Administrator/AppData/Roaming/npm/node_modules/hyperframes/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js');
(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 540, height: 960, deviceScaleFactor: 1 });
  await page.goto('$url', { waitUntil: 'networkidle0', timeout: 60000 });
  await page.waitForFunction(() => document.title.startsWith('EXPORT_COMPLETE_'), { timeout: 600000 });
  console.log(await page.title());
  await browser.close();
})();
"@
$tmpJs = Join-Path $dir "_export_frames.cjs"
Set-Content -Path $tmpJs -Value $nodeScript -Encoding UTF8
node $tmpJs
Remove-Item -Force $tmpJs

$ffmpeg = "C:\ffmpeg\ffmpeg.exe"
if (-not (Test-Path $ffmpeg)) { $ffmpeg = "ffmpeg" }

if ($Mode -eq "tmix") {
  Write-Host "Muxing ${captureFps}fps -> ${Fps}fps with FFmpeg tmix shutter blend..."
  & $ffmpeg -y -framerate $captureFps -i "$framesDir\frame_%04d.png" -i $audioPath `
    -vf "tmix=frames=3:weights='1 2 1',fps=$Fps,format=yuv420p" `
    -c:v libx264 -crf 17 -preset medium -r $Fps -c:a aac -b:a 192k -shortest $outMp4
} else {
  Write-Host "Muxing ${Fps}fps PNGs -> MP4 ($outMp4)..."
  & $ffmpeg -y -framerate $Fps -i "$framesDir\frame_%04d.png" -i $audioPath `
    -vf "format=yuv420p" `
    -c:v libx264 -crf 17 -preset medium -r $Fps -c:a aac -b:a 192k -shortest $outMp4
}

Write-Host "DONE! Exported 60fps MP4: $outMp4"

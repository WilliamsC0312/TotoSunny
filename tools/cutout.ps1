param(
  [Parameter(Mandatory=$true)][string]$InputPath,
  [Parameter(Mandatory=$true)][string]$OutputPath,
  [int]$CropX = -1,
  [int]$CropY = -1,
  [int]$CropW = -1,
  [int]$CropH = -1,
  [int]$TargetHeight = 360
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$code = @"
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class SpriteCutout
{
    public static void Process(string srcPath, string dstPath, int cx, int cy, int cw, int ch, int targetH)
    {
        using (var orig = new Bitmap(srcPath))
        {
            Rectangle crop = (cw > 0 && ch > 0)
                ? new Rectangle(Math.Max(0, cx), Math.Max(0, cy), Math.Min(cw, orig.Width - Math.Max(0, cx)), Math.Min(ch, orig.Height - Math.Max(0, cy)))
                : new Rectangle(0, 0, orig.Width, orig.Height);

            using (var bmp = new Bitmap(crop.Width, crop.Height, PixelFormat.Format32bppArgb))
            {
                using (var g = Graphics.FromImage(bmp))
                {
                    g.DrawImage(orig, new Rectangle(0, 0, crop.Width, crop.Height), crop, GraphicsUnit.Pixel);
                }

                int w = bmp.Width;
                int h = bmp.Height;
                var rect = new Rectangle(0, 0, w, h);
                var data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
                int bytesLen = Math.Abs(data.Stride) * h;
                byte[] buf = new byte[bytesLen];
                Marshal.Copy(data.Scan0, buf, 0, bytesLen);
                int stride = data.Stride;

                bool[] bg = new bool[w * h];
                var q = new Queue<int>();

                Func<int, int, bool> isNearWhite = (x, y) =>
                {
                    int idx = y * stride + x * 4;
                    int b = buf[idx], g = buf[idx + 1], r = buf[idx + 2];
                    int minC = Math.Min(r, Math.Min(g, b));
                    int maxC = Math.Max(r, Math.Max(g, b));
                    return minC >= 232 && (maxC - minC) <= 22;
                };

                Action<int, int> enqueue = (x, y) =>
                {
                    int p = y * w + x;
                    if (!bg[p] && isNearWhite(x, y))
                    {
                        bg[p] = true;
                        q.Enqueue(p);
                    }
                };

                for (int x = 0; x < w; x++) { enqueue(x, 0); enqueue(x, h - 1); }
                for (int y = 0; y < h; y++) { enqueue(0, y); enqueue(w - 1, y); }

                int[] dx = { 1, -1, 0, 0 };
                int[] dy = { 0, 0, 1, -1 };
                while (q.Count > 0)
                {
                    int p = q.Dequeue();
                    int x = p % w, y = p / w;
                    for (int k = 0; k < 4; k++)
                    {
                        int nx = x + dx[k], ny = y + dy[k];
                        if (nx >= 0 && nx < w && ny >= 0 && ny < h)
                        {
                            int np = ny * w + nx;
                            if (!bg[np] && isNearWhite(nx, ny))
                            {
                                bg[np] = true;
                                q.Enqueue(np);
                            }
                        }
                    }
                }

                // 清除背景并平滑柔化与背景相邻的 1px 浅白抗锯齿边缘（彻底避免深色模式白边）
                int minX = w, minY = h, maxX = -1, maxY = -1;
                for (int y = 0; y < h; y++)
                {
                    for (int x = 0; x < w; x++)
                    {
                        int p = y * w + x;
                        int idx = y * stride + x * 4;
                        if (bg[p])
                        {
                            buf[idx + 3] = 0;
                        }
                        else
                        {
                            bool touchesBg = false;
                            for (int k = 0; k < 4; k++)
                            {
                                int nx = x + dx[k], ny = y + dy[k];
                                if (nx >= 0 && nx < w && ny >= 0 && ny < h && bg[ny * w + nx])
                                {
                                    touchesBg = true;
                                    break;
                                }
                            }
                            if (touchesBg)
                            {
                                int b = buf[idx], g = buf[idx + 1], r = buf[idx + 2];
                                int lum = (r * 299 + g * 587 + b * 114) / 1000;
                                if (lum > 185)
                                {
                                    int alpha = Math.Max(0, Math.Min(255, (245 - lum) * 4));
                                    buf[idx + 3] = (byte)alpha;
                                }
                            }
                            if (buf[idx + 3] > 16)
                            {
                                if (x < minX) minX = x;
                                if (x > maxX) maxX = x;
                                if (y < minY) minY = y;
                                if (y > maxY) maxY = y;
                            }
                        }
                    }
                }

                Marshal.Copy(buf, 0, data.Scan0, bytesLen);
                bmp.UnlockBits(data);

                if (maxX <= minX || maxY <= minY)
                {
                    minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
                }

                int pad = 6;
                int bx = Math.Max(0, minX - pad);
                int by = Math.Max(0, minY - pad);
                int bw = Math.Min(w - bx, (maxX - minX + 1) + pad * 2);
                int bh = Math.Min(h - by, (maxY - minY + 1) + pad * 2);

                int outH = targetH > 0 ? targetH : bh;
                int outW = Math.Max(1, (int)Math.Round(bw * (outH / (double)bh)));

                using (var finalBmp = new Bitmap(outW, outH, PixelFormat.Format32bppArgb))
                {
                    using (var g = Graphics.FromImage(finalBmp))
                    {
                        g.Clear(Color.Transparent);
                        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                        g.SmoothingMode = SmoothingMode.HighQuality;
                        g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                        g.DrawImage(bmp, new Rectangle(0, 0, outW, outH), new Rectangle(bx, by, bw, bh), GraphicsUnit.Pixel);
                    }
                    finalBmp.Save(dstPath, ImageFormat.Png);
                }
            }
        }
    }
}
"@

Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing
$dir = Split-Path -Parent $OutputPath
if ($dir) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
[SpriteCutout]::Process($InputPath, $OutputPath, $CropX, $CropY, $CropW, $CropH, $TargetHeight)
Write-Host "Cutout OK: $OutputPath"

# Regenerates the favicon, Apple touch icon and social preview card from the approved logo files
# in public/brand (D-35, D-37). Windows PowerShell 5.1 + System.Drawing; no packages needed.
#
#   powershell -ExecutionPolicy Bypass -File scripts/make-brand-images.ps1
#
# Output (committed): public/brand/favicon-32.png, apple-touch-icon.png (180x180), social-card.png (1200x630).
# Rerun after the client supplies a vector logo or approves a change to the logo.
Add-Type -AssemblyName System.Drawing

$brand = Join-Path $PSScriptRoot '..\public\brand' | Resolve-Path
$tarmac = [System.Drawing.ColorTranslator]::FromHtml('#26292B')
$plate = [System.Drawing.ColorTranslator]::FromHtml('#F6C400')

function New-Canvas([int]$w, [int]$h) {
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.Clear($tarmac)
  return @($bmp, $g)
}

# Draws $img centred inside the box (x, y, w, h), keeping its aspect ratio.
function Draw-Fit($g, $img, [double]$x, [double]$y, [double]$w, [double]$h) {
  $scale = [Math]::Min($w / $img.Width, $h / $img.Height)
  $dw = $img.Width * $scale; $dh = $img.Height * $scale
  $g.DrawImage($img, [float]($x + ($w - $dw) / 2), [float]($y + ($h - $dh) / 2), [float]$dw, [float]$dh)
}

$mark = [System.Drawing.Image]::FromFile((Join-Path $brand 'mark-light.png'))
$logo = [System.Drawing.Image]::FromFile((Join-Path $brand 'logo-light.png'))
try {
  foreach ($icon in @(@{ Size = 32; Pad = 2; File = 'favicon-32.png' }, @{ Size = 180; Pad = 18; File = 'apple-touch-icon.png' })) {
    $s = $icon.Size; $p = $icon.Pad
    $bmp, $g = New-Canvas $s $s
    Draw-Fit $g $mark $p $p ($s - 2 * $p) ($s - 2 * $p)
    $bmp.Save((Join-Path $brand $icon.File), [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $bmp.Dispose()
  }

  # Social card: logo on tarmac with the yellow plate stripe along the bottom.
  $bmp, $g = New-Canvas 1200 630
  Draw-Fit $g $logo 150 70 900 450
  $brush = New-Object System.Drawing.SolidBrush $plate
  $g.FillRectangle($brush, 0, 590, 1200, 40)
  $brush.Dispose()
  $bmp.Save((Join-Path $brand 'social-card.png'), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
} finally {
  $mark.Dispose(); $logo.Dispose()
}
Get-ChildItem $brand -Filter *.png | Select-Object Name, Length

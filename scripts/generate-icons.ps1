# Generates all Android, iOS, and PWA icon & splash PNG assets matching public/icons/icon.svg
param()

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$Root = Split-Path -Parent $PSScriptRoot

function Get-SvgArcParams {
    param(
        [double]$x1, [double]$y1,
        [double]$x2, [double]$y2,
        [double]$r,
        [int]$largeArc,
        [int]$sweep
    )
    # Exact W3C SVG F.6.5 endpoint-to-center parameterization for circular arc (rx = ry = r)
    $dx2 = ($x1 - $x2) / 2.0
    $dy2 = ($y1 - $y2) / 2.0
    $d2 = $dx2 * $dx2 + $dy2 * $dy2
    $r2 = $r * $r
    if ($d2 -gt $r2) {
        $r = [Math]::Sqrt($d2)
        $r2 = $d2
    }
    $num = [Math]::Max(0.0, ($r2 - $d2) / $d2)
    $coef = [Math]::Sqrt($num)
    if ($largeArc -eq $sweep) { $coef = -$coef }
    $cxp = $coef * $dy2
    $cyp = -$coef * $dx2
    $cx = $cxp + ($x1 + $x2) / 2.0
    $cy = $cyp + ($y1 + $y2) / 2.0

    $startAngle = [Math]::Atan2($y1 - $cy, $x1 - $cx) * 180.0 / [Math]::PI
    $endAngle = [Math]::Atan2($y2 - $cy, $x2 - $cx) * 180.0 / [Math]::PI
    $sweepAngle = $endAngle - $startAngle
    if ($sweep -eq 1 -and $sweepAngle -lt 0) { $sweepAngle += 360.0 }
    if ($sweep -eq 0 -and $sweepAngle -gt 0) { $sweepAngle -= 360.0 }

    return @{
        cx = $cx; cy = $cy; r = $r
        startAngle = $startAngle; sweepAngle = $sweepAngle
    }
}

function New-RoundedRectPath {
    param([float]$x, [float]$y, [float]$w, [float]$h, [float]$radius)
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    if ($radius -le 0.5) {
        $path.AddRectangle([System.Drawing.RectangleF]::new($x, $y, $w, $h))
        return $path
    }
    $d = $radius * 2.0
    $path.AddArc($x, $y, $d, $d, 180, 90)
    $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
    $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

function Draw-LogoEmblem {
    param(
        [System.Drawing.Graphics]$g,
        [float]$offsetX,
        [float]$offsetY,
        [float]$size,
        [string]$mode = 'rounded' # 'rounded' | 'square' | 'circle' | 'foreground'
    )
    $scale = $size / 512.0
    $state = $g.Save()
    $g.TranslateTransform($offsetX, $offsetY)
    $g.ScaleTransform($scale, $scale)

    if ($mode -ne 'foreground') {
        $bgRect = [System.Drawing.RectangleF]::new(0, 0, 512, 512)
        $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
            [System.Drawing.PointF]::new(0, 0),
            [System.Drawing.PointF]::new(512, 512),
            [System.Drawing.Color]::FromArgb(255, 0xD4, 0x3B, 0x3B),
            [System.Drawing.Color]::FromArgb(255, 0xA8, 0x24, 0x24)
        )
        if ($mode -eq 'circle') {
            $clipPath = New-Object System.Drawing.Drawing2D.GraphicsPath
            $clipPath.AddEllipse(0, 0, 512, 512)
            $g.FillPath($bgBrush, $clipPath)
            $clipPath.Dispose()
        } elseif ($mode -eq 'rounded') {
            $clipPath = New-RoundedRectPath -x 0 -y 0 -w 512 -h 512 -radius 120
            $g.FillPath($bgBrush, $clipPath)
            $clipPath.Dispose()
        } else {
            $g.FillRectangle($bgBrush, $bgRect)
        }
        $bgBrush.Dispose()
    }

    # Subtle white orbital ring (cx=256, cy=256, r=144, opacity=0.18)
    $ringPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(46, 255, 255, 255), 2.5)
    $g.DrawEllipse($ringPen, 112.0, 112.0, 288.0, 288.0)
    $ringPen.Dispose()

    # Exact SVG crescent moon: M294 146 a114 114 0 1 0 84 188 a92 92 0 1 1 -84 -188 z
    $arc1 = Get-SvgArcParams -x1 294 -y1 146 -x2 378 -y2 334 -r 114 -largeArc 1 -sweep 0
    $arc2 = Get-SvgArcParams -x1 378 -y1 334 -x2 294 -y2 146 -r 92 -largeArc 1 -sweep 1

    $moonPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $moonPath.AddArc(
        [float]($arc1.cx - $arc1.r), [float]($arc1.cy - $arc1.r),
        [float]($arc1.r * 2), [float]($arc1.r * 2),
        [float]$arc1.startAngle, [float]$arc1.sweepAngle
    )
    $moonPath.AddArc(
        [float]($arc2.cx - $arc2.r), [float]($arc2.cy - $arc2.r),
        [float]($arc2.r * 2), [float]($arc2.r * 2),
        [float]$arc2.startAngle, [float]$arc2.sweepAngle
    )
    $moonPath.CloseFigure()

    $moonBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        [System.Drawing.PointF]::new(165, 140),
        [System.Drawing.PointF]::new(380, 365),
        [System.Drawing.Color]::FromArgb(255, 0xFF, 0xF9, 0xEB),
        [System.Drawing.Color]::FromArgb(255, 0xFD, 0xE6, 0x8A)
    )
    $g.FillPath($moonBrush, $moonPath)
    $moonBrush.Dispose()
    $moonPath.Dispose()

    # Golden star orb (cx=322, cy=204, r=16, opacity=0.95)
    $dotBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(242, 0xFD, 0xE6, 0x8A))
    $g.FillEllipse($dotBrush, 306.0, 188.0, 32.0, 32.0)
    $dotBrush.Dispose()

    $g.Restore($state)
}

function Save-IconPng {
    param(
        [string]$OutPath,
        [int]$Size,
        [string]$Mode = 'rounded',
        [float]$InnerRatio = 1.0
    )
    $dir = Split-Path -Parent $OutPath
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }

    # 2x supersampling for ultra-crisp anti-aliased edges
    $ss = [Math]::Max($Size * 2, 256)
    $hiBmp = New-Object System.Drawing.Bitmap($ss, $ss, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($hiBmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.Clear([System.Drawing.Color]::Transparent)

    $drawSize = [float]($ss * $InnerRatio)
    $pad = [float](($ss - $drawSize) / 2.0)
    Draw-LogoEmblem -g $g -offsetX $pad -offsetY $pad -size $drawSize -mode $Mode
    $g.Dispose()

    $finalBmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $gf = [System.Drawing.Graphics]::FromImage($finalBmp)
    $gf.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $gf.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $gf.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $gf.DrawImage($hiBmp, 0, 0, $Size, $Size)
    $gf.Dispose()
    $hiBmp.Dispose()

    $finalBmp.Save($OutPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $finalBmp.Dispose()
}

function Save-SplashPng {
    param(
        [string]$OutPath,
        [int]$Width,
        [int]$Height
    )
    $dir = Split-Path -Parent $OutPath
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }

    $bmp = New-Object System.Drawing.Bitmap($Width, $Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

    # Warm Vietnamese paper cream background (#F5F4F0 -> #ECE8DE)
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        [System.Drawing.PointF]::new(0, 0),
        [System.Drawing.PointF]::new($Width, $Height),
        [System.Drawing.Color]::FromArgb(255, 0xF7, 0xF5, 0xF0),
        [System.Drawing.Color]::FromArgb(255, 0xEC, 0xE8, 0xDE)
    )
    $g.FillRectangle($bgBrush, 0, 0, $Width, $Height)
    $bgBrush.Dispose()

    # Centered emblem (26% of shorter dimension, crisp and refined on both phones & tablets)
    $shortSide = [Math]::Min($Width, $Height)
    $logoSize = [float][Math]::Round($shortSide * 0.25)
    $lx = [float](($Width - $logoSize) / 2.0)
    $ly = [float](($Height - $logoSize) / 2.0)

    # Subtle soft drop shadow under the emblem
    $shadowPath = New-RoundedRectPath -x ($lx + $logoSize * 0.02) -y ($ly + $logoSize * 0.05) -w ($logoSize * 0.96) -h ($logoSize * 0.96) -radius ($logoSize * 120.0 / 512.0)
    $shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(30, 0x7A, 0x16, 0x16))
    $g.FillPath($shadowBrush, $shadowPath)
    $shadowBrush.Dispose()
    $shadowPath.Dispose()

    Draw-LogoEmblem -g $g -offsetX $lx -offsetY $ly -size $logoSize -mode 'rounded'

    $g.Dispose()
    $bmp.Save($OutPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
}

# 1. Android Mipmap Icons (Legacy + Foreground fallback)
$androidDensities = @(
    @{ dir = 'mipmap-mdpi';    icon = 48;  fg = 108 },
    @{ dir = 'mipmap-hdpi';    icon = 72;  fg = 162 },
    @{ dir = 'mipmap-xhdpi';   icon = 96;  fg = 216 },
    @{ dir = 'mipmap-xxhdpi';  icon = 144; fg = 324 },
    @{ dir = 'mipmap-xxxhdpi'; icon = 192; fg = 432 }
)

foreach ($d in $androidDensities) {
    $base = Join-Path $Root "android\app\src\main\res\$($d.dir)"
    Save-IconPng -OutPath (Join-Path $base 'ic_launcher.png') -Size $d.icon -Mode 'rounded' -InnerRatio 0.92
    Save-IconPng -OutPath (Join-Path $base 'ic_launcher_round.png') -Size $d.icon -Mode 'circle' -InnerRatio 0.94
    Save-IconPng -OutPath (Join-Path $base 'ic_launcher_foreground.png') -Size $d.fg -Mode 'foreground' -InnerRatio (78.0 / 108.0)
}

# 2. Android Splash Screens (Portrait & Landscape for phones + tablets)
$androidSplashes = @(
    @{ path = 'drawable\splash.png';                w = 480;  h = 320  },
    @{ path = 'drawable-land-mdpi\splash.png';      w = 480;  h = 320  },
    @{ path = 'drawable-land-hdpi\splash.png';      w = 800;  h = 480  },
    @{ path = 'drawable-land-xhdpi\splash.png';     w = 1280; h = 720  },
    @{ path = 'drawable-land-xxhdpi\splash.png';    w = 1600; h = 960  },
    @{ path = 'drawable-land-xxxhdpi\splash.png';   w = 1920; h = 1280 },
    @{ path = 'drawable-port-mdpi\splash.png';      w = 320;  h = 480  },
    @{ path = 'drawable-port-hdpi\splash.png';      w = 480;  h = 800  },
    @{ path = 'drawable-port-xhdpi\splash.png';     w = 720;  h = 1280 },
    @{ path = 'drawable-port-xxhdpi\splash.png';    w = 960;  h = 1600 },
    @{ path = 'drawable-port-xxxhdpi\splash.png';   w = 1280; h = 1920 }
)

foreach ($s in $androidSplashes) {
    Save-SplashPng -OutPath (Join-Path $Root "android\app\src\main\res\$($s.path)") -Width $s.w -Height $s.h
}

# 3. iOS AppIcon (1024x1024 full-bleed, opaque as required by Apple) & Splash (2732x2732 for iPad Pro & iPhone)
Save-IconPng -OutPath (Join-Path $Root 'ios\App\App\Assets.xcassets\AppIcon.appiconset\AppIcon-512@2x.png') -Size 1024 -Mode 'square' -InnerRatio 1.0
foreach ($name in @('splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png')) {
    Save-SplashPng -OutPath (Join-Path $Root "ios\App\App\Assets.xcassets\Splash.imageset\$name") -Width 2732 -Height 2732
}

# 4. Web / PWA / iPad & iPhone Safari apple-touch-icon PNGs
Save-IconPng -OutPath (Join-Path $Root 'public\icons\apple-touch-icon.png') -Size 180 -Mode 'square' -InnerRatio 1.0
Save-IconPng -OutPath (Join-Path $Root 'public\icons\icon-192.png') -Size 192 -Mode 'rounded' -InnerRatio 1.0
Save-IconPng -OutPath (Join-Path $Root 'public\icons\icon-512.png') -Size 512 -Mode 'rounded' -InnerRatio 1.0
Save-IconPng -OutPath (Join-Path $Root 'public\icons\icon-maskable-512.png') -Size 512 -Mode 'square' -InnerRatio 1.0

Write-Host "Generated all Android, iOS, and PWA icons & splash screens cleanly!"

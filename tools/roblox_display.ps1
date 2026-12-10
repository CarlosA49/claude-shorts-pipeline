# Display helper for Roblox capture (no admin needed).
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools/roblox_display.ps1 get
#   ... portrait   rotate the primary display to portrait and maximize Studio (saves the old state)
#   ... restore    put the display and the Studio window back exactly as saved
#   ... studio     print Studio's window rect
# Uses the documented Win32 ChangeDisplaySettingsEx (DM_DISPLAYORIENTATION). It changes the whole
# screen while a take is captured, so only run "portrait" with the user's standing consent
# (recorded in docs/ROBLOX_STUDIO_SETUP.md). "restore" is always safe to run.
param([string]$mode = "get")
$ErrorActionPreference = "Stop"
$state = Join-Path $PSScriptRoot "..\runs\_display_state.json"
Add-Type @"
using System; using System.Runtime.InteropServices;
public class D {
  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Ansi)]
  public struct DEVMODE {
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst=32)] public string dmDeviceName;
    public short dmSpecVersion, dmDriverVersion, dmSize, dmDriverExtra; public int dmFields;
    public int dmPositionX, dmPositionY; public int dmDisplayOrientation, dmDisplayFixedOutput;
    public short dmColor, dmDuplex, dmYResolution, dmTTOption, dmCollate;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst=32)] public string dmFormName;
    public short dmLogPixels; public int dmBitsPerPel, dmPelsWidth, dmPelsHeight, dmDisplayFlags, dmDisplayFrequency;
    public int dmICMMethod, dmICMIntent, dmMediaType, dmDitherType, dmReserved1, dmReserved2, dmPanningWidth, dmPanningHeight; }
  [DllImport("user32.dll")] public static extern bool EnumDisplaySettings(string d, int m, ref DEVMODE dm);
  [DllImport("user32.dll")] public static extern int ChangeDisplaySettingsEx(string d, ref DEVMODE dm, IntPtr h, int f, IntPtr p);
  [StructLayout(LayoutKind.Sequential)] public struct R { public int L, T, Rr, B; }
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out R r);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int cx, int cy, uint f);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware(); }
"@
[D]::SetProcessDPIAware() | Out-Null
function Get-Mode { $dm = New-Object D+DEVMODE; $dm.dmSize = [Runtime.InteropServices.Marshal]::SizeOf($dm); [D]::EnumDisplaySettings([NullString]::Value, -1, [ref]$dm) | Out-Null; $dm }
function Get-Studio { (Get-Process RobloxStudioBeta -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1).MainWindowHandle }
function Get-Rect($h) { $r = New-Object D+R; [D]::GetWindowRect($h, [ref]$r) | Out-Null; $r }
function Set-Orientation($o, $flags = 0) {
  $dm = Get-Mode
  if ((($dm.dmDisplayOrientation % 2) -ne ($o % 2))) { $w = $dm.dmPelsWidth; $dm.dmPelsWidth = $dm.dmPelsHeight; $dm.dmPelsHeight = $w }
  $dm.dmDisplayOrientation = $o; $dm.dmFields = 0x00000080 -bor 0x00080000 -bor 0x00100000
  $rc = [D]::ChangeDisplaySettingsEx([NullString]::Value, [ref]$dm, [IntPtr]::Zero, $flags, [IntPtr]::Zero)
  if ($rc -ne 0) { throw "ChangeDisplaySettingsEx returned $rc" }
}
$dm = Get-Mode; $h = Get-Studio
switch ($mode) {
  "get" { "display $($dm.dmPelsWidth)x$($dm.dmPelsHeight) orientation=$($dm.dmDisplayOrientation) (0=landscape,1=portrait)"; if ($h) { $r = Get-Rect $h; "studio rect $($r.L),$($r.T) $($r.Rr-$r.L)x$($r.B-$r.T) zoomed=$([D]::IsZoomed($h))" } }
  "test" { Set-Orientation 1 2; "portrait accepted by the driver (CDS_TEST: nothing was changed)" }
  "studio" { $r = Get-Rect $h; "$($r.L),$($r.T),$($r.Rr-$r.L),$($r.B-$r.T)" }
  "portrait" {
    if (-not $h) { throw "Roblox Studio window not found" }
    $r = Get-Rect $h
    @{ orientation = $dm.dmDisplayOrientation; zoomed = [D]::IsZoomed($h); rect = @($r.L, $r.T, $r.Rr - $r.L, $r.B - $r.T) } | ConvertTo-Json | Set-Content -Encoding utf8 $state
    Set-Orientation 1; Start-Sleep -Milliseconds 1500; [D]::ShowWindow($h, 3) | Out-Null
    $m = Get-Mode; "portrait: $($m.dmPelsWidth)x$($m.dmPelsHeight)"
  }
  "restore" {
    $s = if (Test-Path $state) { Get-Content $state -Raw | ConvertFrom-Json } else { $null }
    $o = if ($s) { [int]$s.orientation } else { 0 }
    Set-Orientation $o; Start-Sleep -Milliseconds 1500
    if ($s -and $h) { if (-not $s.zoomed) { [D]::ShowWindow($h, 9) | Out-Null; [D]::SetWindowPos($h, [IntPtr]::Zero, $s.rect[0], $s.rect[1], $s.rect[2], $s.rect[3], 0x0014) | Out-Null } else { [D]::ShowWindow($h, 3) | Out-Null } }
    if (Test-Path $state) { Remove-Item $state }
    $m = Get-Mode; "restored: $($m.dmPelsWidth)x$($m.dmPelsHeight) orientation=$($m.dmDisplayOrientation)"
  }
}

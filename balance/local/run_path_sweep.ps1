# The path sweep (2026-12-09): every deck-and-path pairing at Doors IV, VII and XIV (balance/path_sweep.py).
# Finished cells are skipped, so it can be stopped and resumed. The report goes to balance/sweeps/paths_report.txt.
$ErrorActionPreference = "Stop"
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Root = (Resolve-Path (Join-Path $Here "..\..")).Path
try { Start-Transcript -Path (Join-Path $Here "run_path_sweep.log") -Force | Out-Null } catch {}

$Godot = $env:GODOT
if (-not $Godot -or -not (Test-Path $Godot)) {
	$places = @((Split-Path $Root -Parent), (Split-Path (Split-Path $Root -Parent) -Parent),
		(Join-Path $env:USERPROFILE "Downloads"), [Environment]::GetFolderPath("MyDocuments"), [Environment]::GetFolderPath("Desktop"),
		(Join-Path $env:USERPROFILE "Documents"), (Join-Path $env:USERPROFILE "Desktop"), "C:\Program Files", "C:\Godot") | Select-Object -Unique
	foreach ($p in $places) {
		if (-not $p -or -not (Test-Path $p)) { continue }
		$hit = Get-ChildItem -Path $p -Recurse -Depth 3 -Filter "Godot_v4.3-stable_win64_console.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
		if ($hit) { $Godot = $hit.FullName; break }
	}
}
if (-not $Godot) { Write-Host "Godot 4.3 console exe not found (run run_sims.bat once first, it unzips it)." -ForegroundColor Red; exit 1 }
$Py = $null
foreach ($c in @("py", "python", "python3")) {
	$cmd = Get-Command $c -ErrorAction SilentlyContinue
	if (-not $cmd) { continue }
	try { $v = (& $cmd.Source --version 2>&1 | Out-String).Trim() } catch { $v = "" }
	if ($v -match "^Python 3") { $Py = $cmd.Source; break }
}
if (-not $Py) { Write-Host "Python 3 not found (run: py install 3)." -ForegroundColor Red; exit 1 }

$workers = [Math]::Max(1, [Environment]::ProcessorCount - 2)
Write-Host "Godot: $Godot`nPython: $Py`nWorkers: $workers (2 cores left free)"
Set-Location $Root
$ErrorActionPreference = "Continue"
$t0 = Get-Date
& $Py balance/path_sweep.py run --workers "$workers" --godot $Godot 2>&1 | ForEach-Object { "$_" } | Out-Host
& $Py balance/path_sweep.py report 2>&1 | ForEach-Object { "$_" } | Set-Content (Join-Path $Root "balance\sweeps\paths_report.txt")
Write-Host ("Path sweep finished in {0:N1} minutes. Report: balance\sweeps\paths_report.txt" -f ((Get-Date) - $t0).TotalMinutes) -ForegroundColor Green

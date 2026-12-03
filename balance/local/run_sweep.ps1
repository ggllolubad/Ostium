# Runs the world sweep (balance/world_sweep.py) on this PC with the right Godot and Python found automatically.
# Usage: run_sweep.bat [extra world_sweep args]; defaults below match the request of 2026-12-02 (Door I, v7 after the calling changes).
param([string]$Door = "1", [string]$Runs = "9", [string]$Workers = "8", [string]$Out = "balance/sweeps/door1_v7")
$ErrorActionPreference = "Stop"
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Root = (Resolve-Path (Join-Path $Here "..\..")).Path
# everything this window prints also goes to run_sweep.log beside this script, so Claude can read it
try { Start-Transcript -Path (Join-Path $Here "run_sweep.log") -Force | Out-Null } catch {}

# Godot 4.3 console build, in the same places run_sims looks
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

# Python 3: the py launcher, python on PATH, or an Anaconda / Miniconda install
# each candidate must actually answer "Python 3.x" (the Microsoft Store stub and an empty install manager do not)
$Py = $null
foreach ($c in @("py", "python", "python3")) {
	$cmd = Get-Command $c -ErrorAction SilentlyContinue
	if (-not $cmd) { continue }
	try { $v = (& $cmd.Source --version 2>&1 | Out-String).Trim() } catch { $v = "" }
	if ($v -match "^Python 3") { $Py = $cmd.Source; Write-Host "Found $v"; break }
}
if (-not $Py) {
	foreach ($d in @("anaconda3", "miniconda3", "Anaconda3", "Miniconda3", "AppData\Local\anaconda3", "AppData\Local\miniconda3")) {
		$p = Join-Path $env:USERPROFILE "$d\python.exe"
		if (Test-Path $p) { $Py = $p; break }
	}
}
if (-not $Py) {
	Write-Host "Python 3 not found. If you just installed the Python install manager, open a terminal and run:  py install 3" -ForegroundColor Red
	Write-Host "then run this again."
	exit 1
}

Write-Host "Godot:  $Godot"
Write-Host "Python: $Py"
Write-Host "Sweep:  door $Door, $Runs runs, $Workers workers -> $Out"
Set-Location $Root
$t0 = Get-Date
$ErrorActionPreference = "Continue"   # Python's stderr must not stop the script
$prog = Join-Path $Here "run_sweep_progress.log"
& $Py balance/world_sweep.py run --door $Door --runs $Runs --workers $Workers --out $Out --godot $Godot 2>&1 | ForEach-Object { "$_" } | Tee-Object -FilePath $prog
& $Py balance/world_sweep.py report --out $Out 2>&1 | ForEach-Object { "$_" } | Tee-Object -FilePath $prog -Append
Write-Host ("Sweep finished in {0:N1} minutes." -f ((Get-Date) - $t0).TotalMinutes) -ForegroundColor Green

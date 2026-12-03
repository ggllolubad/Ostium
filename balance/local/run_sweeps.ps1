# Runs every sweep listed in sweeps.txt, one after another, on this PC (2026-12-02).
# Each line: "out folder | world_sweep.py arguments". Finished pairs are skipped, so it can be stopped and resumed.
$ErrorActionPreference = "Stop"
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Root = (Resolve-Path (Join-Path $Here "..\..")).Path
try { Start-Transcript -Path (Join-Path $Here "run_sweeps.log") -Force | Out-Null } catch {}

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
$prog = Join-Path $Here "run_sweeps_progress.log"
"" | Set-Content $prog
$t0 = Get-Date
foreach ($line in Get-Content (Join-Path $Here "sweeps.txt")) {
	$t = $line.Trim()
	if ($t -eq "" -or $t.StartsWith("#")) { continue }
	$f = $t.Split("|") | ForEach-Object { $_.Trim() }   # out | door | runs | extra descent args
	$out = $f[0]; $door = $f[1]; $runs = $f[2]; $extra = if ($f.Count -gt 3) { $f[3] } else { "" }; $worlds = if ($f.Count -gt 4) { $f[4] } else { "" }
	Write-Host ("[{0:N0} min] sweep {1}: door {2}, {3} runs {4}" -f ((Get-Date) - $t0).TotalMinutes, $out, $door, $runs, $extra) -ForegroundColor Cyan
	"=== $out | door $door | runs $runs | $extra" | Add-Content $prog
	$sw = @("balance/world_sweep.py", "run", "--out", $out, "--door", $door, "--runs", $runs, "--workers", "$workers", "--godot", $Godot)
	if ($extra -ne "") { $sw += @("--extra", $extra) }
	if ($worlds -ne "") { $sw += @("--worlds", $worlds) }
	& $Py @sw 2>&1 | ForEach-Object { "$_" } | Tee-Object -FilePath (Join-Path $Here "_sweep_out.txt") | Out-Host
	& $Py balance/world_sweep.py report --out $out 2>&1 | ForEach-Object { "$_" } | Add-Content $prog
	"=== done $out" | Add-Content $prog
}
Write-Host ("All sweeps finished in {0:N1} minutes." -f ((Get-Date) - $t0).TotalMinutes) -ForegroundColor Green

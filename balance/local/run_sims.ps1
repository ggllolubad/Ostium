# Ostium balance sims on your own PC (2026-12-02).
# Runs every job in jobs.txt in parallel, at below-normal priority, leaving 2 cores free so the PC stays usable.
# Results land in balance\runs_local\<name>.jsonl. Re-running skips jobs that already finished.
param(
	[string]$Godot = $env:GODOT,
	[int]$Workers = 0
)
$ErrorActionPreference = "Stop"
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Root = (Resolve-Path (Join-Path $Here "..\..")).Path
$Out = Join-Path $Root "balance\runs_local"
New-Item -ItemType Directory -Force -Path $Out | Out-Null

# --- find Godot 4.3 (the console build prints to this window)
if (-not $Godot -or -not (Test-Path $Godot)) {
	# Downloads, Documents and Desktop, including OneDrive-redirected ones, plus the folders around the repo
	$places = @((Split-Path $Root -Parent), (Split-Path (Split-Path $Root -Parent) -Parent),
		(Join-Path $env:USERPROFILE "Downloads"), [Environment]::GetFolderPath("MyDocuments"), [Environment]::GetFolderPath("Desktop"),
		(Join-Path $env:USERPROFILE "Documents"), (Join-Path $env:USERPROFILE "Desktop"), "C:\Program Files", "C:\Godot") | Select-Object -Unique
	foreach ($p in $places) {
		if (-not $p -or -not (Test-Path $p)) { continue }
		$hit = Get-ChildItem -Path $p -Recurse -Depth 3 -Filter "Godot_v4.3-stable_win64_console.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
		if ($hit) { $Godot = $hit.FullName; break }
	}
	# still zipped? unzip it next to the zip
	if (-not $Godot) {
		foreach ($p in $places) {
			if (-not $p -or -not (Test-Path $p)) { continue }
			$zip = Get-ChildItem -Path $p -Recurse -Depth 2 -Filter "Godot_v4.3-stable_win64.exe.zip" -ErrorAction SilentlyContinue | Select-Object -First 1
			if ($zip) {
				$dest = Join-Path $zip.DirectoryName "Godot_v4.3"
				Write-Host "Unzipping $($zip.FullName)..."
				Expand-Archive -Path $zip.FullName -DestinationPath $dest -Force
				$hit = Get-ChildItem -Path $dest -Recurse -Filter "Godot_v4.3-stable_win64_console.exe" | Select-Object -First 1
				if ($hit) { $Godot = $hit.FullName; break }
			}
		}
	}
}
if (-not $Godot -or -not (Test-Path $Godot)) {
	Write-Host "Could not find Godot_v4.3-stable_win64_console.exe." -ForegroundColor Red
	Write-Host "Unzip Godot 4.3 into Downloads, Documents or next to the ostium folder, then run this again."
	exit 1
}
Write-Host "Godot: $Godot"

# --- first run: import the project once (builds the .godot cache the sims need)
if (-not (Test-Path (Join-Path $Root ".godot\global_script_class_cache.cfg"))) {
	Write-Host "First run: importing the project (a few minutes, once only)..."
	# Start-Process, not &: Godot's warnings on stderr would otherwise stop the script under ErrorActionPreference=Stop
	Start-Process -FilePath $Godot -ArgumentList "--headless --path `"$Root`" --import" -WindowStyle Hidden -Wait
}

# --- jobs: one per line, "name | godot args"; lines starting with # are comments
$jobs = @()
foreach ($line in Get-Content (Join-Path $Here "jobs.txt")) {
	$t = $line.Trim()
	if ($t -eq "" -or $t.StartsWith("#")) { continue }
	$parts = $t.Split("|", 2)
	$name = $parts[0].Trim()
	if (Test-Path (Join-Path $Out "$name.done")) { continue }
	$jobs += [pscustomobject]@{ Name = $name; Args = $parts[1].Trim() }
}
if ($jobs.Count -eq 0) { Write-Host "Nothing to run: every job in jobs.txt has finished."; exit 0 }

$cores = [Environment]::ProcessorCount
if ($Workers -le 0) { $Workers = [Math]::Max(1, $cores - 2) }
Write-Host "$($jobs.Count) jobs, $Workers at a time ($cores cores, 2 left free), below-normal priority."
$t0 = Get-Date
$running = @()
$i = 0
$done = 0
$rootFwd = $Root -replace "\\", "/"
while ($i -lt $jobs.Count -or $running.Count -gt 0) {
	while ($running.Count -lt $Workers -and $i -lt $jobs.Count) {
		$j = $jobs[$i]; $i++
		$outFile = "$rootFwd/balance/runs_local/$($j.Name).jsonl"
		$argLine = "--headless --path `"$Root`" --script res://balance/usage.gd -- $($j.Args) out=$outFile"
		$p = Start-Process -FilePath $Godot -ArgumentList $argLine -WindowStyle Hidden -PassThru
		try { $p.PriorityClass = [System.Diagnostics.ProcessPriorityClass]::BelowNormal } catch {}
		$running += [pscustomobject]@{ Proc = $p; Name = $j.Name }
	}
	Start-Sleep -Milliseconds 500
	$still = @()
	foreach ($r in $running) {
		if ($r.Proc.HasExited) {
			$done++
			New-Item -ItemType File -Force -Path (Join-Path $Out "$($r.Name).done") | Out-Null
			$mins = ((Get-Date) - $t0).TotalMinutes
			Write-Host ("[{0}/{1}] {2} done ({3:N1} min)" -f $done, $jobs.Count, $r.Name, $mins)
		} else {
			$still += $r
		}
	}
	$running = $still
}
Write-Host ("All done in {0:N1} minutes. Results: {1}" -f ((Get-Date) - $t0).TotalMinutes, $Out) -ForegroundColor Green

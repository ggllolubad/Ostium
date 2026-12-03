# Running balance sims on your PC

1. Unzip Godot 4.3 (`Godot_v4.3-stable_win64.exe.zip`) into Downloads, Documents, or the folder that holds `ostium`.
2. Double-click `run_sims.bat` in this folder.

It runs every job in `jobs.txt` in parallel at below-normal priority and leaves 2 cores free, so the PC stays usable.
The first run imports the project once (a few minutes). Results go to `balance/runs_local/`; finished jobs are skipped
if you run it again. Claude writes new batches into `jobs.txt` and reads the results from `runs_local`.

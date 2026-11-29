import { spawnSync } from 'node:child_process';

function windowsProcessRows(query: string): string[] | undefined {
  const result = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', query], {
    encoding: 'utf8',
    timeout: 5_000,
    windowsHide: true,
  });
  if (result.status !== 0) return;
  return result.stdout.split(/\r?\n/).filter(Boolean);
}

/** Busiest process rows (PID, sampled CPU percent, name). A busy thread can use 100%. */
export function windowsBusyProcesses(): string[] | undefined {
  return windowsProcessRows(
    [
      'Get-CimInstance Win32_PerfFormattedData_PerfProc_Process -ErrorAction Stop',
      'Where-Object { $_.IDProcess -gt 0 -and $_.PercentProcessorTime -gt 0 }',
      'Sort-Object PercentProcessorTime -Descending',
      'Select-Object -First 12',
      "ForEach-Object { '{0} {1} {2}' -f $_.IDProcess, $_.PercentProcessorTime, $_.Name }",
    ].join(' | '),
  );
}

/** Playwright Chromium process rows (PID and command line), or undefined if CIM is unavailable. */
export function windowsChromiumProcesses(): string[] | undefined {
  // Match the executable path so an owner's Chrome or the PowerShell query itself cannot count.
  const query = [
    "Get-CimInstance Win32_Process -Filter \"Name = 'chrome.exe' OR Name = 'chrome-headless-shell.exe'\" -ErrorAction Stop",
    "Where-Object { $_.ExecutablePath -match '\\\\ms-playwright\\\\' }",
    "ForEach-Object { '{0} {1}' -f $_.ProcessId, $_.CommandLine }",
  ].join(' | ');
  return windowsProcessRows(query);
}

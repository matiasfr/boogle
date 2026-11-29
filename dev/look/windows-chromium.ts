import { spawnSync } from 'node:child_process';

/** Playwright Chromium process rows (PID and command line), or undefined if CIM is unavailable. */
export function windowsChromiumProcesses(): string[] | undefined {
  // Match the executable path so an owner's Chrome or the PowerShell query itself cannot count.
  const query = [
    "Get-CimInstance Win32_Process -Filter \"Name = 'chrome.exe' OR Name = 'chrome-headless-shell.exe'\" -ErrorAction Stop",
    "Where-Object { $_.ExecutablePath -match '\\\\ms-playwright\\\\' }",
    "ForEach-Object { '{0} {1}' -f $_.ProcessId, $_.CommandLine }",
  ].join(' | ');
  const result = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', query], {
    encoding: 'utf8',
    timeout: 5_000,
    windowsHide: true,
  });
  if (result.status !== 0) return;
  return result.stdout.split(/\r?\n/).filter(Boolean);
}

$ports = @(4002, 5173, 5174, 5175)
$lines = netstat -ano | Select-String "LISTENING"
$pidMap = @{}

foreach ($line in $lines) {
  $text = $line.ToString().Trim()
  foreach ($port in $ports) {
    if ($text -match "[:\.]$port\s+.*LISTENING\s+(\d+)$") {
      $processId = [int]$matches[1]
      if ($processId -gt 0) {
        $pidMap[$processId] = $true
      }
    }
  }
}

foreach ($processId in $pidMap.Keys) {
  try {
    $process = Get-Process -Id $processId -ErrorAction Stop
    if ($process.ProcessName -eq "node") {
      Stop-Process -Id $processId -Force -ErrorAction Stop
      Write-Output "Stopped node PID $processId"
    } else {
      Write-Output "Skipped PID $processId ($($process.ProcessName))"
    }
  } catch {
    Write-Output "Could not stop PID ${processId}: $($_.Exception.Message)"
  }
}

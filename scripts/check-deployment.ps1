# Proof of the deployment: which service runs on which machine, and is it healthy.
#   powershell -ExecutionPolicy Bypass -File scripts/check-deployment.ps1 -Gateway 192.168.1.10
# (default: localhost, for the one-machine docker-compose.yml)
param([string]$Gateway = "localhost")

$consul = "http://${Gateway}:8500"
Write-Host "Consul at $consul" -ForegroundColor Cyan
# (Windows PowerShell 5.1 returns a JSON array as ONE object: store it, then loop.)
$catalog = Invoke-RestMethod "$consul/v1/catalog/services"
$names = $catalog.PSObject.Properties.Name | Where-Object { $_ -ne "consul" }
$rows = foreach ($n in $names) {
  $entries = Invoke-RestMethod "$consul/v1/health/service/$n"
  foreach ($e in $entries) {
    $bad = @($e.Checks | Where-Object { $_.Status -ne "passing" }).Count
    [pscustomobject]@{
      Service = $n
      Id      = $e.Service.ID
      Machine = $e.Service.Address
      Port    = $e.Service.Port
      Health  = $(if ($bad -eq 0) { "passing" } else { "FAILING" })
    }
  }
}
$rows | Sort-Object Service, Id | Format-Table -AutoSize
$machines = ($rows | Select-Object -ExpandProperty Machine -Unique)
Write-Host "$($rows.Count) service instances on $($machines.Count) address(es): $($machines -join ', ')" -ForegroundColor Green

Write-Host "`nTraefik routers (http://${Gateway}:8080):" -ForegroundColor Cyan
$routers = Invoke-RestMethod "http://${Gateway}:8080/api/http/routers"
$routers | ForEach-Object { $_ } | Where-Object { $_.provider -eq "consulcatalog" } |
  Select-Object name, rule, status | Format-Table -AutoSize

Write-Host "Load balancing: 6 calls to /api/game/health through Traefik" -ForegroundColor Cyan
1..6 | ForEach-Object { (Invoke-RestMethod "http://${Gateway}/api/game/health").instance }

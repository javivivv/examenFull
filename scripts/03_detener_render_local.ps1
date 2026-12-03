# Detiene los contenedores de GameGo.
# Uso:  .\scripts\03_detener_render_local.ps1               (conserva los datos de PostgreSQL)
#       .\scripts\03_detener_render_local.ps1 -BorrarDatos  (tambien borra la base de datos)
param(
    [switch]$BorrarDatos
)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
Push-Location (Join-Path $raiz 'backend')
try {
    if ($BorrarDatos) {
        docker compose down -v
        Write-Host "Contenedores detenidos y base de datos borrada." -ForegroundColor Green
    }
    else {
        docker compose down
        Write-Host "Contenedores detenidos. Los datos de PostgreSQL se conservan." -ForegroundColor Green
    }
}
finally {
    Pop-Location
}

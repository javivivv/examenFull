$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot

Write-Host "LEVANTAR GAMEGO COMPLETO EN DOCKER" -ForegroundColor Cyan
Write-Host "(PostgreSQL + 5 microservicios + API Gateway + frontend)" -ForegroundColor Cyan
Write-Host "La primera vez tarda varios minutos: Docker descarga imagenes y Maven descarga dependencias." -ForegroundColor Yellow
Push-Location (Join-Path $raiz 'backend')
try {
    Write-Host "1/2 Construyendo imagenes y levantando contenedores..." -ForegroundColor Yellow
    docker compose up --build -d
    if ($LASTEXITCODE -ne 0) { throw "Docker Compose no logro levantar la solucion." }

    Write-Host "2/2 Estado de los contenedores:" -ForegroundColor Yellow
    docker compose ps
}
finally {
    Pop-Location
}

Write-Host "`nEspera 30-60 segundos a que Spring Boot termine de arrancar y luego abre:" -ForegroundColor Green
Write-Host "Tienda ............ http://localhost:3000"
Write-Host "API (productos) ... http://localhost:8080/api/v1/productos/"
Write-Host "Swagger ........... http://localhost:8080/swagger-ui.html"
Write-Host "Cuentas demo ...... demo@gmail.com / Demo1234 (CLIENTE)   admin@gmail.com / Admin1234 (ADMIN)"
Write-Host "`nVer logs:  cd backend; docker compose logs -f api-gateway" -ForegroundColor Gray
Write-Host "Detener:   .\scripts\03_detener_render_local.ps1   (agrega -BorrarDatos para vaciar la base de datos)" -ForegroundColor Gray

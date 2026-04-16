# LuxBuy dev runner — запускает backend и frontend в текущем терминале
# Использование: .\dev.ps1
# Остановить: Ctrl+C

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

Write-Host ""
Write-Host "================================" -ForegroundColor DarkYellow
Write-Host "  LuxBuy - Dev Servers" -ForegroundColor DarkYellow
Write-Host "================================" -ForegroundColor DarkYellow
Write-Host "  Frontend : http://localhost:5173" -ForegroundColor Cyan
Write-Host "  Backend  : http://localhost:8000" -ForegroundColor Cyan
Write-Host "  Swagger  : http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host "  Ctrl+C to stop both servers" -ForegroundColor Gray
Write-Host "================================" -ForegroundColor DarkYellow
Write-Host ""

# Start backend
$backend = Start-Process -NoNewWindow -PassThru -FilePath "$root\.venv\Scripts\uvicorn.exe" `
    -ArgumentList "main:app --reload --port 8000" `
    -WorkingDirectory $root

# Start frontend
$frontend = Start-Process -NoNewWindow -PassThru -FilePath "cmd.exe" `
    -ArgumentList "/c cd `"$root\frontend`" && npm run dev" `
    -WorkingDirectory "$root\frontend"

Write-Host "[Backend PID $($backend.Id)] [Frontend PID $($frontend.Id)]" -ForegroundColor DarkGray
Write-Host ""

try {
    # Stream output from both processes
    Wait-Process -Id $backend.Id, $frontend.Id
} finally {
    # On Ctrl+C — kill both
    if (!$backend.HasExited)  { Stop-Process -Id $backend.Id  -Force -ErrorAction SilentlyContinue }
    if (!$frontend.HasExited) { Stop-Process -Id $frontend.Id -Force -ErrorAction SilentlyContinue }
    Write-Host "`nServers stopped." -ForegroundColor Red
}

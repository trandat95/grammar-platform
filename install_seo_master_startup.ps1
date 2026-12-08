# Cài đặt tự khởi động GrammarPro Master SEO Agent PC Primary 24/7 cùng Windows
# Chạy 1 lần duy nhất bằng PowerShell: .\install_seo_master_startup.ps1

$StartupDir = [Environment]::GetFolderPath("Startup")
$ShortcutPath = Join-Path $StartupDir "GrammarPro_SEO_Master_PC.lnk"
$TargetBat = Join-Path $PSScriptRoot "start_seo_master_pc.bat"

$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = $TargetBat
$Shortcut.WorkingDirectory = $PSScriptRoot
$Shortcut.WindowStyle = 7  # Minimized
$Shortcut.Description = "GrammarPro Master SEO Agent 24/7 (PC Primary + Cloudflare Tunnel)"
$Shortcut.Save()

Write-Host "DA CAI DAT TU KHOI DONG THANH CONG:" -ForegroundColor Green
Write-Host "  Shortcut: $ShortcutPath"
Write-Host "  Target:   $TargetBat"

# Script PowerShell pour alterner entre les 2 identites Git
# Place ce fichier dans C:\medstack\medstack\
# Execution : .\switch-user.ps1

Write-Host "============================================"
Write-Host "  MedStack - Switch Git Identity"
Write-Host "============================================"
Write-Host ""
Write-Host "1. iliasharr (Proprietaire)"
Write-Host "2. ismailelmendili-svg (Collegue)"
Write-Host ""
$choice = Read-Host "Choisis qui va commit (1 ou 2)"

if ($choice -eq "1") {
    git config user.name "iliasharr"
    git config user.email "iliasharr@users.noreply.github.com"
    Write-Host ""
    Write-Host "[OK] Identite configuree pour iliasharr" -ForegroundColor Green
} elseif ($choice -eq "2") {
    $collegueName = Read-Host "Entre le vrai prenom/nom du collegue (ex: Ismail El Mendili)"
    $collegueEmail = Read-Host "Entre l'email GitHub du collegue"
    git config user.name "$collegueName"
    git config user.email "$collegueEmail"
    Write-Host ""
    Write-Host "[OK] Identite configuree pour le collegue" -ForegroundColor Green
} else {
    Write-Host "Choix invalide." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Verification :"
Write-Host "  Name : $(git config user.name)"
Write-Host "  Email: $(git config user.email)"
Write-Host ""
Write-Host "Tu peux maintenant faire tes modifications puis :"
Write-Host "  git add ."
Write-Host "  git commit -m \"feat: ta feature\""
Write-Host "  git push origin <ta-branche>"

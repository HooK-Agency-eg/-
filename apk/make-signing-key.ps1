# Makes ONE signing key for the Hook Android app (run it once, on Windows, in PowerShell).
# Every APK signed with the same key installs as an UPDATE over the old one: no uninstall, nothing lost.
#
#   powershell -ExecutionPolicy Bypass -File apk\make-signing-key.ps1
#
# It asks you for a password (type it yourself, it is never shown or saved in a file) and writes two files
# into a folder OUTSIDE the website (default: Documents\Hook signing key):
#   hook-release.p12          the key itself. Keep a copy somewhere safe (USB / Google Drive). If you lose it,
#                             phones must uninstall the app once before they can install a new version.
#   hook-release-base64.txt   the same key as text, to paste in GitHub
# Then in GitHub: Settings > Secrets and variables > Actions > New repository secret
#   ANDROID_KEYSTORE_BASE64   = everything inside hook-release-base64.txt
#   ANDROID_KEYSTORE_PASSWORD = the password you typed
# (ANDROID_KEY_ALIAS and ANDROID_KEY_PASSWORD are not needed for this key.)
# Never put these two files in the website folder or in the repository.

param([string]$OutDir = (Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Hook signing key'))
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$p12 = Join-Path $OutDir 'hook-release.p12'
if (Test-Path $p12) { throw "A key already exists: $p12  (keep using it; delete it only if you really want a new key)" }

$pw1 = Read-Host 'Choose a password for the key (8+ characters)' -AsSecureString
$pw2 = Read-Host 'Type the password again' -AsSecureString
$plain = { param($s) [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)) }
if ((& $plain $pw1) -ne (& $plain $pw2)) { throw 'The two passwords are different. Run the script again.' }
if ((& $plain $pw1).Length -lt 8) { throw 'The password must be at least 8 characters.' }

# RSA 2048 / SHA-256, valid for 30 years (Android checks that updates use the same key, so it must last)
$cert = New-SelfSignedCertificate -Subject 'CN=Hook, O=Hook Agency, C=EG' -KeyAlgorithm RSA -KeyLength 2048 -HashAlgorithm SHA256 `
  -KeyExportPolicy Exportable -KeyUsage DigitalSignature -CertStoreLocation 'Cert:\CurrentUser\My' -NotAfter (Get-Date).AddYears(30) -FriendlyName 'hook'
try {
  Export-PfxCertificate -Cert $cert -FilePath $p12 -Password $pw1 | Out-Null
} finally {
  Remove-Item -Path ("Cert:\CurrentUser\My\" + $cert.Thumbprint) -DeleteKey -ErrorAction SilentlyContinue  # the key stays only in the .p12 file
}
[Convert]::ToBase64String([IO.File]::ReadAllBytes($p12)) | Set-Content -Path (Join-Path $OutDir 'hook-release-base64.txt') -Encoding ascii -NoNewline
Write-Host ''
Write-Host "Done. Your key is in: $OutDir" -ForegroundColor Green
Write-Host 'Next: add ANDROID_KEYSTORE_BASE64 and ANDROID_KEYSTORE_PASSWORD in GitHub (see the top of this file).'
Write-Host 'Back up hook-release.p12 and remember the password.'

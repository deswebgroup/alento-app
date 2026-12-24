param(
  [string]$Sdk = "$env:LOCALAPPDATA\Android\Sdk",
  [string]$JavaHome = "$env:ProgramFiles\Android\Android Studio\jbr",
  [string]$KeyDir = "$env:USERPROFILE\AlentoMobileKeys"
)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$inputApk = Join-Path $PSScriptRoot 'alento-pizza-pilot-unsigned.apk'
$aligned = Join-Path $PSScriptRoot 'alento-pizza-pilot-aligned.apk'
$outputApk = Join-Path $PSScriptRoot 'alento-pizza-pilot.apk'
$keytool = Join-Path $JavaHome 'bin\keytool.exe'
$zipalign = Join-Path $Sdk 'build-tools\35.0.0\zipalign.exe'
$apksigner = Join-Path $Sdk 'build-tools\35.0.0\apksigner.bat'
foreach ($path in @($inputApk,$keytool,$zipalign,$apksigner,'SHA256SUMS.txt')) {
  if (!(Test-Path $path -PathType Leaf)) { throw "Falta $path. Instala/configura Android Studio y Build Tools 35.0.0." }
}
foreach ($line in Get-Content 'SHA256SUMS.txt') {
  if ($line -notmatch '^([a-fA-F0-9]{64})  (alento-pizza-pilot-unsigned\.apk|sign-pilot\.ps1|BUILD\.txt)$') { throw 'Lista de integridad invalida.' }
  $expected = $Matches[1]; $name = $Matches[2]
  if ((Get-FileHash $name -Algorithm SHA256).Hash -ne $expected) { throw "Integridad incorrecta: $name" }
}
$env:JAVA_HOME = $JavaHome
New-Item -ItemType Directory -Force $KeyDir | Out-Null
$key = Join-Path $KeyDir 'alento-customer-pilot.p12'
if (!(Test-Path $key)) {
  Write-Host 'Crea una contrasena exclusiva y guardala de forma segura. No la compartas.'
  & $keytool -genkeypair -storetype PKCS12 -keystore $key -alias alento-pilot -keyalg RSA -keysize 3072 -validity 3650 -dname 'CN=Alento Mobile Pilot'
  if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear la clave.' }
}
& $zipalign -P 16 -f 4 $inputApk $aligned
if ($LASTEXITCODE -ne 0) { throw 'Error zipalign.' }
& $apksigner sign --ks $key --ks-key-alias alento-pilot --out $outputApk $aligned
if ($LASTEXITCODE -ne 0) { throw 'No se pudo firmar.' }
$certs = & $apksigner verify --print-certs $outputApk
if ($LASTEXITCODE -ne 0) { throw 'Firma no valida.' }
$match = [regex]::Matches(($certs -join "`n"),'Signer #\d+ certificate SHA-256 digest:\s*([0-9a-fA-F]{64})')
if ($match.Count -ne 1) { throw 'Se esperaba un solo firmante.' }
$fingerprint = ($match[0].Groups[1].Value.ToUpper() -replace '(..)(?!$)','$1:')
$fingerprint | Set-Content -Encoding ascii 'PILOT-FINGERPRINT.txt'
$statement = @(@{relation=@('delegate_permission/common.handle_all_urls');target=@{namespace='android_app';package_name='com.alentopizza.mobile.customer.pilot';sha256_cert_fingerprints=@($fingerprint)}})
ConvertTo-Json -InputObject $statement -Depth 6 | Set-Content -Encoding ascii 'assetlinks-pilot-proposed.json'
Remove-Item $aligned -Force
Write-Host "APK firmado: $outputApk"
Write-Host 'Comparte solamente PILOT-FINGERPRINT.txt. No compartas el archivo de clave, ni la contrasena. No publiques el JSON hasta revisar el dominio.'

$ErrorActionPreference = 'Stop'
$mediaDir = Join-Path $PSScriptRoot '..\public\media'
$mediaDir = [System.IO.Path]::GetFullPath($mediaDir)

if (-not (Test-Path $mediaDir)) {
  throw "Folder media tidak ditemukan: $mediaDir"
}

$removed = Get-ChildItem -LiteralPath $mediaDir -File | Where-Object {
  $_.Extension -in @('.webp', '.mp3')
}
$removed | Remove-Item -Force
Write-Host "Menghapus $($removed.Count) file foto/audio plaintext dari public/media."
Write-Host 'Logo PNG tetap dipertahankan.'

$leftovers = Get-ChildItem -LiteralPath $mediaDir -File | Where-Object {
  $_.Extension -in @('.webp', '.mp3')
}
if ($leftovers.Count -gt 0) {
  throw 'Masih ada foto/audio plaintext yang tersisa.'
}
Write-Host 'Pemeriksaan selesai: tidak ada MP3/WebP plaintext di public/media.' -ForegroundColor Green

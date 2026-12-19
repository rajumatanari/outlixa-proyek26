param([string]$Base = 'http://localhost:8080')
# Smoke test backend_go via script; server harus hidup (default :8080, atau :3000 proxy Next)
$ErrorActionPreference = 'Continue'
$base = $Base
$script:ws = $null

$script:fail = 0

function Req($method, $urlPath, $bodyObj, $form) {
    $cargs = @('-sS','-o','-','-w',"`n[STATUS]%{http_code}",'-X',$method,
               '-b',$script:jar,'-c',$script:jar,'--max-time','20','-H','Expect:')
    if ($null -ne $bodyObj) {
        [System.IO.File]::WriteAllText($script:tmpBody, ($bodyObj | ConvertTo-Json -Compress -Depth 6))
        $cargs += @('-H','Content-Type: application/json','-d',"`"@$($script:tmpBody)`"")
    }
    if ($form -and $form.Count -gt 0) { $cargs += $form }
    $out = & curl.exe @cargs "$base$urlPath" 2>&1
    $out = ($out | Where-Object { $_ -is [string] }) -join "`n"
    $idx = $out.LastIndexOf("`n[STATUS]")
    $code = if ($idx -ge 0) { [int]($out.Substring($idx).Replace("`n[STATUS]","")) } else { 0 }
    $body = if ($idx -ge 0) { $out.Substring(0,$idx) } else { $out }
    return @{ code=$code; body=$body }
}

$script:jar = Join-Path $env:TEMP 'stronex_smoke_cookie.txt'
$script:tmpBody = Join-Path $env:TEMP 'stronex_smoke_body.json'
Remove-Item $script:jar -ErrorAction SilentlyContinue
Remove-Item $script:tmpBody -ErrorAction SilentlyContinue

function Check($name, $r, $expectCode, $expectOk) {
    $o = $null
    try { $o = $r.body | ConvertFrom-Json } catch {}
    $okFlag = $null
    if ($o -and $o.PSObject.Properties['ok']) { $okFlag = $o.ok }
    $pesan = ''
    if ($o -and $o.PSObject.Properties['pesan']) { $pesan = $o.pesan }
    $status = if ($r.code -eq $expectCode) { 'OK ' } else { 'FAIL' }
    if ($r.code -ne $expectCode) { $script:fail++ }
    if ($null -ne $expectOk -and $okFlag -ne $expectOk) { $status = 'FAIL'; $script:fail++ }
    Write-Host ("[$status] $name -> {0} ok={1} pesan='{2}'" -f $r.code, $okFlag, $pesan)
    return $o
}

# ---- 1 negatif: tanpa login  ----
Check 'satuan-unauth' (Req 'GET' '/api/satuan' $null) 401 $false

# ---- 2 register ----
$email = "smoke.$(Get-Date -Format 'HHmmss')@stronex.test"
$reg = @{ namaToko='Toko Smoke Go'; emailOwner=$email; namaLengkap='Pemilik Smoke'; password='rahasia123'; konfirmasiPassword='rahasia123' }
Check 'register' (Req 'POST' '/api/auth/register' $reg $null) 200 $true

# ---- 3 me  ----
$me = Check 'me' (Req 'GET' '/api/auth/me' $null) 200 $true
if ($me -and $me.data) { Write-Host ("      me: userId={0} slug={1} grup={2} role={3}" -f $me.data.userId, $me.data.slug, $me.data.grup, $me.data.role) }

# ---- 4 login salah password  ----
Check 'login-salah-password' (Req 'POST' '/api/auth/login' @{ email=$email; password='password-salah' }) 401 $false

# ---- 5 satuan CRUD  ----
Check 'satuan-post' (Req 'POST' '/api/satuan' @{ namaSatuan='Kotak' }) 200 $true
$s1 = Check 'satuan-get' (Req 'GET' '/api/satuan' $null) 200 $true
$kdSatuan = @($s1.data)[0].kdSatuan
Check 'satuan-patch' (Req 'PATCH' '/api/satuan' @{ kdSatuan=$kdSatuan; namaSatuan='Koli' }) 200 $true

# ---- 6 kategori CRUD  ----
Check 'kategori-post' (Req 'POST' '/api/kategori' @{ kategoriBarang='Minuman' }) 200 $true
$k1 = Check 'kategori-get' (Req 'GET' '/api/kategori' $null) 200 $true
$kdKat = @($k1.data)[0].kdKategoriBarang
Check 'kategori-patch' (Req 'PATCH' '/api/kategori' @{ kdKategoriBarang=$kdKat; kategoriBarang='Makanan' }) 200 $true

# ---- 7 supplier  ----
Check 'supplier-post' (Req 'POST' '/api/supplier' @{ namaSuplier='CV Uji Gores'; alamatSuplier='Jl. Test 1'; noTelpHp='0812345678' }) 200 $true
$sup1 = Check 'supplier-get' (Req 'GET' '/api/supplier' $null) 200 $true
$idSup = @($sup1.data)[0].id
Write-Host ("      supplier kd={0}" -f @($sup1.data)[0].kdSuplier)

# ---- 8 barang multipart foto  ----
$png = Join-Path $env:TEMP 'stronex_smoke.png'
[System.IO.File]::WriteAllBytes($png, [byte[]](0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A,0,0,0,13,0x49,0x48,0x44,0x52,0,0,0,1,0,0,0,1,8,6,0,0,0,0x1F,0x15,0xC4,0x89,0,0,0,10,0x49,0x44,0x41,0x54,0x78,0x9C,0x63,0,1,0,0,5,0,1,0x0D,0x0A,0x2D,0xB4,0,0,0,0,0x49,0x45,0x4E,0x44,0xAE,0x42,0x60,0x82))
$form = @('-F','namaBarang=Susu Uji Gores','-F','deskripsiBarang=testing','--form',"kdSatuan=$kdSatuan",'--form',"kdKategoriBarang=$kdKat",'--form','stokAwal=10','--form','hargaBarang=4500','--form','hargaModal=3000','--form',"foto=@$png")
Check 'barang-post' (Req 'POST' '/api/barang' $null $form) 200 $true
$b1 = Check 'barang-get' (Req 'GET' '/api/barang' $null) 200 $true
$b0 = @($b1.data)[0]
$idBrg = $b0.id
if ("$($b0.hargaJual)" -ne '4500.00') { Write-Host "[BAD] barang-get hargaJual=$($b0.hargaJual) (harap 4500.00)" ; $script:fail++ }
Write-Host ("      barang id={0} kd={1} fotoUrl={2} hargaJual={3} hargaModal={4}" -f $idBrg, $b0.kdBarang, $b0.fotoUrl, $b0.hargaJual, $b0.hargaModal)

# ---- 9 setting-harga  ----
Check 'setharga-put' (Req 'PUT' '/api/setting-harga' @{ idBarang=$idBrg; hargaBarang=5000; potongan=10 }) 200 $true
Check 'setharga-patch' (Req 'PATCH' '/api/setting-harga' @{ idBarang=$idBrg }) 200 $true
$sh = Check 'setharga-get' (Req 'GET' '/api/setting-harga' $null) 200 $true
Write-Host ("      hargaAktif={0} potongan={1}" -f @($sh.data)[0].hargaAktif, @($sh.data)[0].potonganAktif)

# ---- 10 penjualan  ----
$jual = Check 'penjualan-post' (Req 'POST' '/api/penjualan' @{ items=@(@{ idBarang=$idBrg; qty=2; disc=10 }); yangDibayar=10000; jenisPembayaran='TUNAI' }) 200 $true
if ($jual.data) { Write-Host ("      kode={0} subTotal={1} kembalian={2}" -f $jual.data.kode, $jual.data.subTotal, $jual.data.kembalian) }
$jg = Check 'penjualan-get' (Req 'GET' '/api/penjualan' $null) 200 $true
$j0 = @($jg.data)[0]
Write-Host ("      penjualan rows={0} kd={1}" -f @($jg.data).Count, $j0.kdTansaksiJual)
Check 'penjualan-delete' (Req 'DELETE' "/api/penjualan?id=$($j0.id)" $null) 200 $true

# ---- 11 penyetokkan  ----
Check 'penyetokkan-post' (Req 'POST' '/api/penyetokkan' @{ items=@(@{ idBarang=$idBrg; qty=5 }) }) 200 $true

# ---- 12 pembelian  ----
$beli = Check 'pembelian-post' (Req 'POST' '/api/pembelian' @{ idSuplier=$idSup; items=@(@{ idBarang=$idBrg; qty=3; hargaBeli=4000 }) }) 200 $true
if ($beli.data) { Write-Host ("      kode={0} subTotal={1}" -f $beli.data.kode, $beli.data.subTotal) }

# ---- 13 laporan  ----
$lap = Check 'laporan-penjualan' (Req 'GET' '/api/laporan/penjualan' $null) 200 $true
if ($lap.data) {
    Write-Host ("      ringkasan h/t/sel = {0}/{1}/{2} trenN={3} daftarN={4} dibuatPada={5}" -f $lap.data.ringkasan.harian, $lap.data.ringkasan.bulanan, $lap.data.ringkasan.seluruhnya, @($lap.data.trenBulanan).Count, @($lap.data.daftar).Count, $lap.data.dibuatPada)
}
Check 'laporan-salah-jenis' (Req 'GET' '/api/laporan/salak' $null) 400 $false

# ---- 14 histori-print  ----
Check 'histori-print-post' (Req 'POST' '/api/laporan/histori-print' @{ jenis='pemasukan'; dariTanggal='2026-11-01'; sampaiTanggal='2026-11-30' }) 200 $true
Check 'histori-print-get' (Req 'GET' '/api/laporan/histori-print?jenis=pemasukan' $null) 200 $true

# ---- 15 billing  ----
$bil = Check 'billing-get' (Req 'GET' '/api/billing' $null) 200 $true
if ($bil.data) {
    Write-Host ("      langganan.status={0} invoices={1} rekening={2} paket={3}" -f $bil.data.langganan.status, @($bil.data.invoices).Count, @($bil.data.rekening).Count, $bil.data.paketTerakhir.namaPaket)
}

# ---- 16 identitas  ----
Check 'identitas-get' (Req 'GET' '/api/identitas' $null) 200 $true
Check 'identitas-patch' (Req 'PATCH' '/api/identitas' @{ namatoko='Toko Smoke Go'; alamattoko='Jl. Uji 12'; nomortelptoko='021555'; nomorwaowner='081299999'; alamatemailowner=$email }) 200 $true

# ---- 17 pengguna + grup + hak akses + menu  ----
$kasirEmail = "kasir.$(Get-Date -Format 'HHmmss')@stronex.test"
Check 'pengguna-post' (Req 'POST' '/api/pengguna' @{ namaPengguna='kasiruji'; email=$kasirEmail; kataSandi='rahasia123'; namaLengkap='Kasir Uji'; grup='KASIR' }) 200 $true
$pg = Check 'pengguna-get' (Req 'GET' '/api/pengguna' $null) 200 $true
$idKasir = (@($pg.data) | Where-Object { $_.email -eq $kasirEmail }).id
Write-Host ("      pengguna rows={0} grups={1}" -f @($pg.data).Count, @($pg.grups).Count)
Check 'grup-get' (Req 'GET' '/api/grup' $null) 200 $true
Check 'grup-post' (Req 'POST' '/api/grup' @{ namaGrup='gudang uji' }) 200 $true
Check 'hak-akses-get' (Req 'GET' '/api/hak-akses?grup=KASIR' $null) 200 $true
Check 'menu-get' (Req 'GET' '/api/menu' $null) 200 $true
Check 'pengguna-patch-nonaktif' (Req 'PATCH' '/api/pengguna' @{ id=$idKasir; namaLengkap='Kasir Uji'; grup='KASIR'; statusUser='Nonaktif' }) 200 $true

# ---- 18 login pengguna nonaktif  ----
Check 'login-nonaktif' (Req 'POST' '/api/auth/login' @{ email=$kasirEmail; password='rahasia123' }) 403 $false

# ---- 18b ubah password endpoint terpisah + konsep induk/anak ----
Check 'pengguna-password-patch' (Req 'PATCH' '/api/pengguna/password' @{ id=$idKasir; kataSandiBaru='rahasia456'; konfirmasiKataSandi='rahasia456' }) 200 $true
Check 'pengguna-password-salah' (Req 'PATCH' '/api/pengguna/password' @{ id=$idKasir; kataSandiBaru='rahasia456'; konfirmasiKataSandi='beda123' }) 400 $false
Check 'pengguna-post-salah-confirm' (Req 'POST' '/api/pengguna' @{ namaPengguna='kasiruji2'; email="${kasirEmail}x"; kataSandi='rahasia123'; ulangiKataSandi='beda123'; namaLengkap='Kasir Uji Dua'; grup='KASIR' }) 400 $false
$idOwner = $me.data.userId
Check 'hapus-induk-ditolak' (Req 'DELETE' "/api/pengguna?id=$idOwner" $null) 403 $false
Check 'hapus-anak-boleh' (Req 'DELETE' "/api/pengguna?id=$idKasir" $null) 200 $true

# ---- 19 cron secret  ----
$secret = ''
foreach ($f in @('.env', '.env.development')) {
    foreach ($l in (Get-Content (Join-Path (Get-Location) $f) -ErrorAction SilentlyContinue)) {
        if ($secret -eq '' -and $l -match '^\s*CRON_SECRET\s*=\s*"?([^"\r]*)"?') { $secret = $Matches[1] }
    }
    if ($secret -ne '') { break }
}
Check 'cron-tanpa-secret' (Req 'POST' '/api/cron/kedaluwarsa' $null) 403 $false

# ---- 20 logout  ----
Check 'logout' (Req 'POST' '/api/auth/logout' $null) 200 $true
Check 'me-setelah-logout' (Req 'GET' '/api/auth/me' $null) 401 $false

Write-Host ""
if ($script:fail -eq 0) { Write-Host 'SEMUWA PASS' } else { Write-Host ("TOTAL FAIL: {0}" -f $script:fail) }


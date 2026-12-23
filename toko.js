let simpanUmum, objek;
function formulir(judul, isian, lama, simpan) {
  objek = lama; simpanUmum = simpan;
  $('uJudul').textContent = judul;
  $('uIsi').innerHTML = isian.map(([k, label, mode]) => `<label>${label}<input id="u_${k}" inputmode="${mode || 'text'}" value="${esc(lama?.[k])}"></label>`).join('');
  $('uHapus').hidden = !lama;
  $('umum').showModal();
}
const nilai = k => $('u_' + k).value.trim();
const rekam = (tabel, isi) => catat({ id: crypto.randomUUID(), dihapus: 0, ...objek, tabel, ...isi });

const formProduk = p => formulir(p ? 'Ubah produk' : 'Produk baru', [['nama', 'Nama produk'], ['harga', 'Harga (Rp)', 'numeric'], ['keterangan', 'Keterangan']], p, () => {
  if (!nilai('nama') || !angka(nilai('harga'))) return alert('Isi nama dan harga.');
  rekam('Produk', { nama: nilai('nama'), harga: angka(nilai('harga')), keterangan: nilai('keterangan') });
});
const formBahan = b => formulir(b ? 'Ubah bahan' : 'Bahan baru', [['nama', 'Nama bahan'], ['satuan', 'Satuan (rol, lembar, pak)'], ['stok_min', 'Ingatkan jika sisa', 'numeric']], b, () => {
  if (!nilai('nama')) return alert('Isi nama bahan.');
  rekam('Bahan', { nama: nilai('nama'), satuan: nilai('satuan'), stok_min: angka(nilai('stok_min')) });
});
const sisaStok = id => ada('StokLog').filter(s => s.bahan_id === id).reduce((n, s) => n + (s.arah === 'masuk' ? 1 : -1) * s.jumlah, 0);
const gerak = (b, arah) => formulir((arah === 'masuk' ? 'Stok masuk: ' : 'Stok terpakai: ') + b.nama, [['jumlah', 'Jumlah', 'numeric'], ['keterangan', 'Keterangan']], null, () => {
  const n = angka(nilai('jumlah'));
  if (!n || (arah === 'pakai' && n > sisaStok(b.id))) return alert('Jumlah tidak boleh kosong atau melebihi sisa stok.');
  rekam('StokLog', { bahan_id: b.id, tanggal: hariIni(), arah, jumlah: n, keterangan: nilai('keterangan') });
});

function tampilToko() {
  const produk = ada('Produk'), bahan = ada('Bahan');
  $('listProduk').innerHTML = produk.map(p => `<button class="item" data-produk="${esc(p.id)}"><span>${esc(p.nama)}<br><small>${esc(p.keterangan)}</small></span><b>${rp(Number(p.harga))}</b></button>`).join('') || '<div class="kosong">Belum ada produk. Tekan Tambah produk.</div>';
  $('listBahan').innerHTML = bahan.map(b => {
    const n = sisaStok(b.id), log = ada('StokLog').filter(s => s.bahan_id === b.id).sort((x, y) => y.diubah - x.diubah).slice(0, 5);
    return `<div class="kartu"><b>${esc(b.nama)}</b>: ${n} ${esc(b.satuan)} ${n <= b.stok_min ? '⚠️ menipis' : ''}<br><button data-masuk="${esc(b.id)}">+ Masuk</button> <button data-pakai="${esc(b.id)}">− Terpakai</button> <button data-bahan="${esc(b.id)}">Ubah</button>` +
      (log.length ? '<details><summary>Riwayat (tekan untuk menghapus yang salah)</summary>' + log.map(s => `<button class="item" data-log="${esc(s.id)}">${esc(s.tanggal)}, ${esc(s.arah)} ${Number(s.jumlah)}</button>`).join('') + '</details>' : '') + '</div>';
  }).join('') || '<div class="kosong">Belum ada bahan. Tekan Tambah bahan.</div>';
  const tipis = bahan.filter(b => sisaStok(b.id) <= b.stok_min).map(b => esc(b.nama));
  $('menipis').innerHTML = tipis.length ? `<p class="kartu">⚠️ Stok menipis: ${tipis.join(', ')}</p>` : '';
  if (!$('dp').open) $('produk').innerHTML = '<option value="">Isi harga sendiri</option>' + produk.map(p => `<option value="${esc(p.id)}">${esc(p.nama)} (${rp(Number(p.harga))})</option>`).join('');
}
$('produk').onchange = () => { const p = data[$('produk').value]; if (p) $('total').value = p.harga; };
document.addEventListener('click', e => {
  const d = e.target.closest('button')?.dataset; if (!d) return;
  if (d.produk) formProduk(data[d.produk]);
  if (d.bahan) formBahan(data[d.bahan]);
  if (d.masuk) gerak(data[d.masuk], 'masuk');
  if (d.pakai) gerak(data[d.pakai], 'pakai');
  if (d.log && confirm('Hapus riwayat stok ini?')) catat({ ...data[d.log], dihapus: 1 });
});
$('produkBaru').onclick = () => formProduk(null);
$('bahanBaru').onclick = () => formBahan(null);
$('uSimpan').onclick = () => { if (!objek || confirm('Simpan perubahan?')) simpanUmum(); };
$('uHapus').onclick = () => confirm('Hapus data ini?') && catat({ ...objek, dihapus: 1 });
$('uTutup').onclick = () => $('umum').close();
$('keHarga').onclick = () => halaman('harga');
$('keStok').onclick = () => halaman('stok');

const akar = document.documentElement;
akar.dataset.anim = muat('anim', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'mati' : 'nyala');
$('anim').onclick = () => { akar.dataset.anim = akar.dataset.anim === 'mati' ? 'nyala' : 'mati'; tulis('anim', akar.dataset.anim); alert('Animasi ' + akar.dataset.anim); };
function kelopak() {
  if (akar.dataset.anim === 'mati') return;
  for (let i = 0; i < 18; i++) {
    const k = Object.assign(document.createElement('span'), { className: 'kelopak', textContent: '🌸' });
    k.style.left = Math.random() * 95 + 'vw'; k.style.animationDelay = Math.random() * .6 + 's';
    document.body.append(k); setTimeout(() => k.remove(), 3000);
  }
}
// Kelopak jatuh saat pesanan baru saja selesai
const catatAsli = catat;
catat = t => {
  const jadi = t.tabel === 'Pesanan' && t.status === 'selesai' && data[t.id]?.status !== 'selesai';
  catatAsli(t);
  if (jadi) kelopak();
};
tampil();

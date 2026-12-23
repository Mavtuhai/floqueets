const STATUS = { baru: '🌰 Benih (baru)', diproses: '🌱 Tunas (diproses)', siap: '🌸 Mekar (siap)', selesai: '💐 Buket (selesai)', batal: 'Batal' };
let pes = null;
const ada = tabel => Object.values(data).filter(x => x.tabel === tabel && !x.dihapus);
const dibayar = id => Object.values(data).filter(t => !t.tabel && !t.dihapus && t.pesanan_id === id && t.jenis === 'masuk').reduce((s, t) => s + Number(t.nominal), 0);
const klien = p => data[p.pelanggan_id] || { nama: 'Klien', whatsapp: '' };
const angka = v => Number(String(v).replace(/\D/g, ''));
const nomor = v => String(v).replace(/\D/g, '').replace(/^0/, '62').replace(/^8/, '628');

function tenggat(tgl) {
  const n = Math.round((new Date(tgl) - new Date(hariIni())) / 864e5);
  return n < 0 ? `⚠️ Terlambat ${-n} hari` : n === 0 ? '⏰ Hari ini' : n === 1 ? '⏰ Besok' : n + ' hari lagi';
}
const kartu = p => {
  const sisa = p.total - dibayar(p.id);
  return `<button class="kartu ${esc(p.status)}" data-p="${esc(p.id)}"><b>Untuk ${esc(klien(p).nama)}</b><br>${esc(p.jenis_buket)}<br>${esc(p.tanggal_ambil)}${['selesai', 'batal'].includes(p.status) ? '' : ', ' + tenggat(p.tanggal_ambil)}<br>${STATUS[p.status]}<br>${sisa > 0 ? 'Sisa ' + rp(sisa) : sisa < 0 ? 'Lebih bayar ' + rp(-sisa) : 'Lunas'}</button>`;
};

function tampilPesanan() {
  const semua = ada('Pesanan').sort((a, b) => a.tanggal_ambil.localeCompare(b.tanggal_ambil));
  const aktif = semua.filter(p => !['selesai', 'batal'].includes(p.status));
  const kosong = '<div class="kosong">🌷<br>Belum ada pesanan. Buka menu Pesanan untuk menambah.</div>';
  $('dekat').innerHTML = aktif.slice(0, 4).map(kartu).join('') || kosong;
  $('semuaPesanan').innerHTML = [...aktif, ...semua.filter(p => !aktif.includes(p)).reverse()].map(kartu).join('') || kosong;
  const tgl = $('tglWisuda').value, n = tgl ? Math.round((new Date(tgl) - new Date(hariIni())) / 864e5) : -1;
  $('wisuda').innerHTML = n >= 0 && n <= 30 ? `<div class="saldo">🎓 Wisuda ${n} hari lagi. ${aktif.length} pesanan belum selesai. Cek bahan Anda.</div>` : '';
  $('orang').innerHTML = ada('Pelanggan').map(o => `<details class="kartu"><summary><b>${esc(o.nama)}</b> (${esc(o.whatsapp)})</summary><a href="https://wa.me/${nomor(o.whatsapp)}" target="_blank">Chat WhatsApp</a>${semua.filter(p => p.pelanggan_id === o.id).map(kartu).join('')}</details>`).join('') || '<div class="kosong">🦋<br>Pelanggan muncul otomatis setelah ada pesanan.</div>';
}

function bukaPesanan(p) {
  pes = p;
  const o = p ? klien(p) : {};
  const isi = { produk: p?.produk_id, nama: o.nama, wa: o.whatsapp, buket: p?.jenis_buket || 'Buket kertas skripsi', tangkai: p?.jumlah_tangkai, warna: p?.warna, ambil: p?.tanggal_ambil, total: p?.total, st: p?.status || 'baru', cat: p?.catatan };
  Object.entries(isi).forEach(([id, v]) => $(id).value = v || '');
  $('bayar').innerHTML = '';
  if (p) {
    const masuk = dibayar(p.id), sisa = p.total - masuk;
    const nota = `*Nota Buket*\nUntuk: ${o.nama}\n${p.jenis_buket}, ${p.jumlah_tangkai || '-'} tangkai, ${p.warna || '-'}\nAmbil: ${p.tanggal_ambil}\nTotal: ${rp(Number(p.total))}\nDibayar: ${rp(masuk)}\nSisa: ${rp(Math.max(0, sisa))}\nTerima kasih 🌷`;
    $('bayar').innerHTML = `<p>Total ${rp(Number(p.total))}, dibayar ${rp(masuk)}</p>` +
      (sisa > 0 && p.status !== 'batal' ? `<label>Terima pembayaran (Rp)<input id="uang" inputmode="numeric" value="${sisa}"></label><label>Metode<select id="cara"><option>Tunai</option><option>Transfer</option><option>QRIS</option><option>E-wallet</option></select></label><button class="utama" id="terima">Catat pembayaran</button>` : '') +
      `<p><a target="_blank" href="https://wa.me/${nomor(o.whatsapp)}?text=${encodeURIComponent(nota)}">Kirim nota lewat WhatsApp</a></p>`;
    if ($('terima')) $('terima').onclick = () => {
      const n = angka($('uang').value);
      if (!n || n > sisa) return alert('Isi nominal, maksimal ' + rp(sisa));
      if (!confirm('Catat pembayaran ' + rp(n) + '?')) return;
      catat({ id: crypto.randomUUID(), dihapus: 0, jenis: 'masuk', tanggal: hariIni(), nominal: n, metode: $('cara').value, kategori: p.jenis_buket, keterangan: (n < sisa ? 'DP ' : 'Pelunasan ') + o.nama, tipe_bayar: n < sisa ? 'DP' : 'Pelunasan', pesanan_id: p.id });
    };
  }
  $('dp').showModal();
}

$('simpanP').onclick = () => {
  const nama = $('nama').value.trim(), wa = nomor($('wa').value), total = angka($('total').value);
  if (!nama || wa.length < 10 || !total || !$('ambil').value) return alert('Isi nama, nomor WhatsApp, total, dan tanggal ambil.');
  const oid = 'wa-' + wa;
  const baru = { ...(pes || { id: crypto.randomUUID(), dihapus: 0 }), tabel: 'Pesanan', pelanggan_id: oid, produk_id: $('produk').value, jenis_buket: $('buket').value, jumlah_tangkai: angka($('tangkai').value), warna: $('warna').value, tanggal_ambil: $('ambil').value, total, status: $('st').value, catatan: $('cat').value };
  catat({ id: oid, tabel: 'Pelanggan', nama, whatsapp: wa, dihapus: 0 });
  catat(baru);
};
document.addEventListener('click', e => { const k = e.target.closest('[data-p]'); if (k) bukaPesanan(data[k.dataset.p]); });
$('baru').onclick = () => bukaPesanan(null);
$('tutupP').onclick = () => $('dp').close();
$('kePesanan').onclick = () => halaman('pesanan');
$('kePelanggan').onclick = () => halaman('pelanggan');
$('tglWisuda').value = muat('wisuda', '');
$('tglWisuda').onchange = () => { tulis('wisuda', $('tglWisuda').value); tampil(); };
tampil();

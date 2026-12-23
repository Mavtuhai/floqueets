const $ = id => document.getElementById(id);
const muat = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const tulis = (k, v) => localStorage.setItem(k, JSON.stringify(v));
let cfg = muat('cfg', null), data = muat('trx', {}), edit = null, foto = '', sibuk = false, galat = '';
const rp = n => (n < 0 ? '-' : '') + 'Rp' + Math.abs(n).toLocaleString('id-ID');
const hariIni = () => new Date().toLocaleDateString('sv');
const esc = s => String(s || '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const NAMA = { masuk: 'Pemasukan', keluar: 'Pengeluaran', prive: 'Pribadi', modal: 'Modal' };

function tampil() {
  $('pasang').hidden = !!cfg; $('app').hidden = !cfg;
  const semua = Object.values(data).filter(t => !t.dihapus);
  const pilih = semua.filter(t => t.tanggal.startsWith($('periode').value.slice(0, +$('mode').value)));
  const jml = (a, j) => a.filter(t => t.jenis === j).reduce((s, t) => s + Number(t.nominal), 0);
  $('saldo').textContent = rp(jml(semua, 'masuk') + jml(semua, 'modal') - jml(semua, 'keluar') - jml(semua, 'prive'));
  const m = jml(pilih, 'masuk'), k = jml(pilih, 'keluar');
  $('ring').innerHTML = [['Pemasukan', m], ['Pengeluaran', k], ['Pribadi', jml(pilih, 'prive')], ['Laba', m - k]]
    .map(([n, v]) => `<div>${n}<b>${rp(v)}</b></div>`).join('');
  $('daftar').innerHTML = pilih.sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.diubah - a.diubah).map(t =>
    `<button class="item ${esc(t.jenis)}" data-id="${esc(t.id)}"><span>${esc(t.kategori) || NAMA[t.jenis]}<br><small>${esc(t.tanggal)}, ${esc(t.metode)}${t.p ? ' ⏳' : ''}</small></span><b>${rp(Number(t.nominal))}</b></button>`
  ).join('') || '<div class="kosong">🌱<br>Belum ada catatan. Tekan + untuk menanam yang pertama.</div>';
  const n = Object.values(data).filter(t => t.p).length;
  $('status').textContent = galat || (n ? n + ' catatan menunggu dikirim' : 'Semua tersimpan di Spreadsheet');
}

const panggil = async isi => {
  const r = await (await fetch(cfg.url, { method: 'POST', body: JSON.stringify({ ...isi, kunci: cfg.kunci }) })).json();
  if (!r.ok) throw new Error(r.error === 'KUNCI_SALAH' ? 'Kunci salah' : r.error);
  return r;
};

async function sinkron() {
  if (!cfg || sibuk || !navigator.onLine) return tampil();
  sibuk = true; galat = '';
  try {
    const antre = Object.values(data).filter(t => t.p);
    for (let i = 0; i < antre.length; i += 3) {
      const kirim = antre.slice(i, i + 3);
      const r = await panggil({ aksi: 'sync', data: kirim });
      r.hasil.forEach(h => {
        const t = data[h.id];
        if (!h.ok) galat = 'Gagal kirim: ' + h.error;
        else if (t.diubah === kirim.find(x => x.id === h.id).diubah) { delete t.p; delete t.foto; }
      });
      tulis('trx', data);
    }
    (await panggil({ aksi: 'ambil' })).transaksi.forEach(s => {
      if (!data[s.id]?.p) data[s.id] = { ...s, dihapus: Number(s.dihapus) };
    });
    tulis('trx', data);
  } catch (e) {
    galat = e.message === 'Kunci salah' ? 'Kunci salah, sambungkan ulang' : 'Belum terkirim, akan dicoba lagi';
    if (e.message === 'Kunci salah') cfg = null;
  }
  sibuk = false; tampil();
}

function buka(t) {
  edit = t; foto = '';
  $('judul').textContent = t ? 'Ubah catatan' : 'Catat baru';
  ['jenis', 'nominal', 'tanggal', 'kategori', 'metode', 'keterangan'].forEach(k =>
    $(k).value = t ? t[k] : { jenis: 'masuk', tanggal: hariIni(), metode: 'Tunai' }[k] || '');
  $('foto').value = '';
  $('lihat').innerHTML = t?.foto_id ? `<a target="_blank" href="https://drive.google.com/file/d/${encodeURIComponent(t.foto_id)}/view">Lihat foto nota</a>` : '';
  $('hapus').hidden = !t;
  $('dlg').showModal();
}

function catat(t) {
  t.diubah = Math.max(Date.now(), (data[t.id]?.diubah || 0) + 1); t.p = 1;
  const lama = data[t.id];
  data[t.id] = t;
  try { tulis('trx', data); }
  catch { if (lama) data[t.id] = lama; else delete data[t.id]; return alert('Memori penuh. Sambungkan internet dulu.'); }
  $('dlg').close(); tampil(); sinkron();
}

$('foto').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  $('simpan').disabled = true;
  try {
    const img = await createImageBitmap(f), s = Math.min(1, 1000 / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement('canvas'), { width: img.width * s, height: img.height * s });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    foto = c.toDataURL('image/jpeg', 0.6);
  } catch { alert('Foto tidak bisa dibaca.'); e.target.value = ''; }
  $('simpan').disabled = false;
};
$('simpan').onclick = () => {
  const nominal = Number($('nominal').value.replace(/\D/g, ''));
  if (!nominal || !$('tanggal').value) return alert('Isi nominal dan tanggal.');
  if (edit && !confirm('Simpan perubahan catatan ini?')) return;
  const t = { ...(edit || { id: crypto.randomUUID(), dihapus: 0 }), nominal };
  ['jenis', 'tanggal', 'kategori', 'metode', 'keterangan'].forEach(k => t[k] = $(k).value);
  if (foto) t.foto = foto;
  catat(t);
};
$('hapus').onclick = () => confirm('Hapus catatan ini?') && catat({ ...edit, dihapus: 1 });
$('tambah').onclick = () => buka(null);
$('batal').onclick = () => $('dlg').close();
$('daftar').onclick = e => { const b = e.target.closest('[data-id]'); if (b) buka(data[b.dataset.id]); };
$('sambung').onclick = () => {
  const url = $('url').value.trim(), kunci = $('kunci').value.trim();
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url) || !kunci) return alert('Periksa alamat dan kunci.');
  cfg = { url, kunci }; tulis('cfg', cfg); tampil(); sinkron();
};
$('periode').value = hariIni(); $('mode').value = '7';
$('periode').onchange = $('mode').onchange = tampil;
addEventListener('online', sinkron);
addEventListener('visibilitychange', () => document.hidden || sinkron());
setInterval(sinkron, 60000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
tampil(); sinkron();

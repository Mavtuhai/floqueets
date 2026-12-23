// Animasi masuk, hover, dan tekan untuk kartu (Motion)
const KARTU = 'main .saldo, main .ring > div, main .item, main .kartu';
const hidup = () => window.Motion && akar.dataset.anim !== 'mati';
const per = { type: 'spring', stiffness: 350, damping: 22 };

function sambutKartu() {
  if (!hidup()) return;
  let urut = 0;
  document.querySelectorAll('main section:not([hidden]) :is(.saldo, .ring > div, .item, .kartu)').forEach(el => {
    Motion.inView(el, () => {
      if (!hidup()) return;
      Motion.animate(el, { opacity: [0, 1], y: [24, 0] }, { ...per, delay: Math.min(urut++, 6) * .05 })
        .then(() => el.style.opacity = '');
    });
  });
}

// Kartu dibuat ulang saat data berubah, jadi pasang lagi efeknya
function pasangSentuh() {
  if (!window.Motion) return;
  document.querySelectorAll(KARTU).forEach(el => {
    if (el.dataset.gerak) return;
    el.dataset.gerak = 1;
    const ke = skala => hidup() && Motion.animate(el, { scale: skala }, per);
    Motion.hover(el, () => { ke(1.03); return () => ke(1); });
    Motion.press(el, () => { ke(.96); return () => ke(1); });
  });
}
new MutationObserver(pasangSentuh).observe(document.querySelector('main'), { childList: true, subtree: true });
document.addEventListener('click', e => { if (/^ke/.test(e.target.closest('button')?.id || '')) sambutKartu(); });
pasangSentuh();
sambutKartu();

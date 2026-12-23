// Judul muncul per kata saat terlihat di layar
function judul() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.getAll().forEach(t => t.animation?.progress(1).kill() || t.kill());
  ScrollTrigger.getAll().forEach(t => t.kill());
  if (akar.dataset.anim === 'mati') return;
  document.querySelectorAll('main section:not([hidden]) :is(h1, h2)').forEach(h => {
    if (!h.querySelector('.kata')) h.innerHTML = h.textContent.trim().split(/\s+/).map(k => `<span class="kata">${esc(k)}</span>`).join(' ');
    gsap.fromTo(h.querySelectorAll('.kata'), { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: .4, stagger: .09, ease: 'back.out(1.7)', scrollTrigger: { trigger: h, start: 'top bottom-=80', once: true } });
  });
}
document.addEventListener('click', e => { if (/^(ke|anim)/.test(e.target.closest('button')?.id || '')) judul(); });
$('bulan').addEventListener('change', judul);
judul();

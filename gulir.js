// Gulir halus (Lenis). Sentuhan di HP tetap memakai gulir bawaan.
let lenis = null;
function aturGulir() {
  const nyala = window.Lenis && akar.dataset.anim !== 'mati';
  if (nyala && !lenis) {
    lenis = new Lenis({ autoRaf: true });
    lenis.on('scroll', () => window.ScrollTrigger?.update());
  } else if (!nyala && lenis) { lenis.destroy(); lenis = null; }
}
document.querySelectorAll('dialog').forEach(d => d.setAttribute('data-lenis-prevent', ''));
$('anim').addEventListener('click', aturGulir);
aturGulir();

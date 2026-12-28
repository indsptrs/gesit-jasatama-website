import { all, reducedMotion } from './motion';

// Monogram di halaman Tentang bergeser mengikuti penunjuk mouse.
if (!reducedMotion.matches)
  for (const hero of all('.mhero'))
    hero.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      hero.style.setProperty('--mx', (event.clientX / innerWidth - 0.5).toFixed(3));
      hero.style.setProperty('--my', (event.clientY / innerHeight - 0.5).toFixed(3));
    });

import { all, reducedMotion } from './motion';

// Kartu testimonial miring mengikuti penunjuk mouse.
if (!reducedMotion.matches)
  for (const card of all('.tilt')) {
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--rx', `${((0.5 - (event.clientY - box.top) / box.height) * 9).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${(((event.clientX - box.left) / box.width - 0.5) * 9).toFixed(2)}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  }

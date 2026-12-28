import { all } from './motion';

// Peta contoh kantor: geser dan perbesar.
for (const map of all('.omap')) {
  const view = map.querySelector<HTMLElement>('.oview')!;
  let x = 0;
  let y = 0;
  let zoom = 1;
  let grab: { x: number; y: number } | null = null;

  const limit = (value: number, size: number) => {
    const edge = (size * (zoom - 0.62)) / 2;
    return Math.max(-edge, Math.min(edge, value));
  };
  const apply = () => {
    x = limit(x, view.offsetWidth);
    y = limit(y, view.offsetHeight);
    view.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
    view.style.setProperty('--iz', String(1 / zoom));
  };
  for (const button of all('[data-zoom]', map))
    button.addEventListener('click', () => {
      const next = Math.max(1, Math.min(2.8, zoom * Number(button.dataset.zoom)));
      x *= next / zoom;
      y *= next / zoom;
      zoom = next;
      apply();
      view.classList.add('ease');
      setTimeout(() => view.classList.remove('ease'), 400);
    });
  map.addEventListener('pointerdown', (event) => {
    if ((event.target as Element).closest('button, .ocard')) return;
    grab = { x: event.clientX - x, y: event.clientY - y };
    map.setPointerCapture(event.pointerId);
  });
  map.addEventListener('pointermove', (event) => {
    if (!grab) return;
    x = event.clientX - grab.x;
    y = event.clientY - grab.y;
    apply();
  });
  for (const type of ['pointerup', 'pointercancel']) map.addEventListener(type, () => (grab = null));
}

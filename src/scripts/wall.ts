import { all, press, transition } from './motion';

// Dinding testimonial: geser, tombol, atau saring per divisi.
for (const wall of all('.wall')) {
  const track = wall.querySelector<HTMLElement>('.track')!;
  const cards = [...track.children] as HTMLElement[];
  const chips = all('.chip', wall);
  const [previous, next] = all<HTMLButtonElement>('.arr', wall) as [HTMLButtonElement, HTMLButtonElement];

  const shown = () => cards.filter((card) => !card.hidden);
  const middle = (card: HTMLElement) => card.offsetLeft + card.offsetWidth / 2;
  const current = () => {
    const x = track.scrollLeft + track.clientWidth / 2;
    const list = shown();
    return list.reduce(
      (best, card, i) => (Math.abs(middle(card) - x) < Math.abs(middle(list[best]!) - x) ? i : best),
      0,
    );
  };
  const go = (index: number, behavior: ScrollBehavior = 'auto') => {
    const list = shown();
    const card = list[Math.max(0, Math.min(list.length - 1, index))]!;
    track.scrollTo({ left: middle(card) - track.clientWidth / 2, behavior });
  };
  const updateArrows = () => {
    previous.disabled = current() === 0;
    next.disabled = current() === shown().length - 1;
  };
  const start = () => {
    go(innerWidth < 768 ? 0 : Math.min(2, shown().length >> 1), 'instant');
    updateArrows();
  };

  previous.addEventListener('click', () => go(current() - 1));
  next.addEventListener('click', () => go(current() + 1));
  track.addEventListener('scroll', updateArrows, { passive: true });
  for (const chip of chips)
    chip.addEventListener('click', () =>
      transition(() => {
        press(chips, chip);
        for (const card of cards)
          card.hidden = !!chip.dataset.division && card.dataset.division !== chip.dataset.division;
        start();
      }),
    );

  let grab: { x: number; left: number } | null = null;
  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse') return;
    grab = { x: event.clientX, left: track.scrollLeft };
    event.preventDefault();
  });
  addEventListener('pointermove', (event) => {
    if (!grab) return;
    track.classList.add('drag');
    track.scrollLeft = grab.left - (event.clientX - grab.x);
  });
  addEventListener('pointerup', () => {
    grab = null;
    track.classList.remove('drag');
  });

  let width = 0;
  new ResizeObserver(() => {
    if (track.clientWidth === width) return;
    width = track.clientWidth;
    start();
  }).observe(track);
}

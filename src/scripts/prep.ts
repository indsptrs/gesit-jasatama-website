import { all } from './motion';

// Data yang ditandai siap masuk ke uraian kebutuhan.
for (const section of all('.prep')) {
  const cards = all('.pcards button', section);
  const ready = () => cards.filter((card) => card.getAttribute('aria-pressed') === 'true');
  const status = section.querySelector('.pn')!;
  const bar = section.querySelector<HTMLElement>('.bar i')!;

  for (const card of cards)
    card.addEventListener('click', () => {
      card.setAttribute('aria-pressed', String(card.getAttribute('aria-pressed') !== 'true'));
      const count = ready().length;
      status.textContent = section.dataset
        .ready!.replace('{n}', String(count))
        .replace('{total}', String(cards.length));
      bar.style.scale = `${count / cards.length} 1`;
    });

  section.querySelector('.btn')!.addEventListener('click', () => {
    const detail = ready()
      .map((card) => `${card.dataset.name}: `)
      .join('\n');
    document.dispatchEvent(new CustomEvent('need', { detail }));
  });
}

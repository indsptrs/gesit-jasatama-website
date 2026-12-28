import { buildMessage, withMessage } from './inquiry';
import { all, press, transition } from './motion';

for (const faq of all('.faq')) {
  const rows = all<HTMLDetailsElement>('details', faq);
  const chips = all('.chip', faq);
  const glide = faq.querySelector<HTMLElement>('.glide')!;
  const hideGlide = () => (glide.style.opacity = '0');

  for (const chip of chips)
    chip.addEventListener('click', () =>
      transition(() => {
        press(chips, chip);
        for (const row of rows) row.hidden = !!chip.dataset.topic && row.dataset.topic !== chip.dataset.topic;
        hideGlide();
      }),
    );

  // sorotan mengikuti baris yang ditunjuk mouse
  for (const row of rows) {
    const summary = row.querySelector('summary')!;
    summary.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      if (row.open) {
        hideGlide();
        return;
      }
      glide.style.opacity = '1';
      glide.style.height = `${summary.offsetHeight}px`;
      glide.style.transform = `translateY(${row.offsetTop}px)`;
    });
    row.addEventListener('toggle', () => row.open && hideGlide());
  }
  faq.querySelector('.qs')!.addEventListener('pointerleave', hideGlide);
}

// Kotak tanya: pertanyaan langsung menjadi pesan WhatsApp.
for (const form of all<HTMLFormElement>('.askbox')) {
  const question = form.querySelector('textarea')!;
  const send = form.querySelector<HTMLAnchorElement>('.btn')!;
  const error = form.querySelector<HTMLElement>('.err')!;
  const { greeting, topicLabel, questionLabel } = form.dataset;
  const chat = send.href;
  const showError = (show: boolean) => {
    error.hidden = !show;
    question.setAttribute('aria-invalid', String(show));
  };
  const update = () => {
    const topic = form.querySelector<HTMLInputElement>(':checked')!.value;
    const rows = [
      { label: topicLabel!, value: topic },
      { label: questionLabel!, value: question.value },
    ];
    send.href = withMessage(chat, buildMessage(greeting!, rows));
    if (question.value.trim()) showError(false);
  };
  form.addEventListener('input', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  send.addEventListener('click', (event) => {
    if (question.value.trim()) return;
    event.preventDefault();
    showError(true);
    question.focus();
  });
  update();
}

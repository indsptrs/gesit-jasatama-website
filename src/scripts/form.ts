import { buildMessage, withMessage } from './inquiry';
import { all } from './motion';

type Field = HTMLInputElement | HTMLTextAreaElement;

// Formulir permintaan dan testimonial: isian menjadi pesan WhatsApp, tidak ada yang disimpan.
for (const form of all<HTMLFormElement>('form.gold')) {
  const send = form.querySelector<HTMLAnchorElement>('.go')!;
  const preview = form.querySelector('.prev');
  const consent = form.querySelector<HTMLInputElement>('[type=checkbox]');
  const division = form.querySelector<HTMLInputElement>('[type=radio]')!;
  const fields = all<Field>('[data-label]', form);
  const chat = send.href;

  const chosenDivision = () => form.querySelector<HTMLInputElement>('[type=radio]:checked')?.value ?? '';
  const required: { control: Field; filled: () => boolean }[] = [
    { control: division, filled: () => !!chosenDivision() },
    ...fields.filter((f) => f.required).map((f) => ({ control: f, filled: () => !!f.value.trim() })),
    ...(consent ? [{ control: consent, filled: () => consent.checked }] : []),
  ];
  const showError = (control: Field, show: boolean) => {
    const name = control === division ? 'division' : control.id;
    form.querySelector<HTMLElement>(`#error-${name}`)!.hidden = !show;
    if (control !== division) control.setAttribute('aria-invalid', String(show));
  };

  const update = () => {
    const rows = [
      { label: form.dataset.divisionLabel!, value: chosenDivision() },
      ...fields.filter((f) => f.required || f.value.trim()).map((f) => ({ label: f.dataset.label!, value: f.value })),
    ];
    const message = buildMessage(form.dataset.greeting!, rows, consent?.checked ? consent.value : undefined);
    if (preview) preview.textContent = message;
    send.href = withMessage(chat, message);

    // kartu pratinjau di formulir testimonial
    const values: Record<string, string> = { division: chosenDivision() };
    for (const field of fields) values[field.id] = field.value.trim();
    for (const slot of all('[data-slot]', form)) {
      const value = values[slot.dataset.slot!];
      slot.textContent = value || slot.dataset.placeholder!;
      slot.classList.toggle('empty', !value);
    }
  };

  form.addEventListener('input', () => {
    update();
    for (const item of required) if (item.filled()) showError(item.control, false);
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    send.click();
  });
  send.addEventListener('click', (event) => {
    update();
    const missing = required.filter((item) => !item.filled());
    for (const item of required) showError(item.control, missing.includes(item));
    if (missing[0]) {
      event.preventDefault();
      missing[0].control.focus();
      return;
    }
    const sent = form.querySelector<HTMLElement>('.sent');
    if (!sent) return;
    sent.hidden = false;
    document.querySelector<HTMLElement>('.track3')!.dataset.s = '2';
  });

  // Tombol di halaman lain bagian mengisi uraian, kecuali pengguna sudah menulis sendiri.
  const need = form.querySelector<HTMLTextAreaElement>('#need');
  document.addEventListener('need', (event) => {
    if (!need || (need.value && need.value !== need.dataset.auto)) return;
    need.value = need.dataset.auto = event.detail;
    update();
  });
  update();
}

for (const link of all('[data-need]'))
  link.addEventListener('click', () =>
    document.dispatchEvent(new CustomEvent('need', { detail: `${link.dataset.need}: ` })),
  );

declare global {
  interface DocumentEventMap {
    need: CustomEvent<string>;
  }
}

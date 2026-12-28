export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/** Menjalankan perubahan tampilan dengan transisi bawaan browser bila tersedia. */
export function transition(change: () => void) {
  if (document.startViewTransition && !reducedMotion.matches) document.startViewTransition(change);
  else change();
}

export const press = (buttons: Iterable<Element>, active: Element) => {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === active));
};

export const all = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
];

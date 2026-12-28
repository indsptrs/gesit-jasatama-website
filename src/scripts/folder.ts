import { all, reducedMotion } from './motion';

// Tab map proses: lompat ke lembar yang dipilih.
for (const folder of all('.folder')) {
  const sheets = [...folder.children] as HTMLElement[];
  sheets.forEach((sheet, i) =>
    sheet.querySelector('button')!.addEventListener('click', () => {
      if (folder.scrollWidth > folder.clientWidth + 9) {
        const left = sheet.offsetLeft - sheets[0]!.offsetLeft;
        folder.scrollTo({ left, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
        return;
      }
      const stickyTop = parseFloat(getComputedStyle(sheet).top) || 89;
      const before = sheets.slice(0, i).reduce((sum, el) => sum + el.offsetHeight + 21, 0);
      scrollTo({ top: folder.getBoundingClientRect().top + scrollY - stickyTop + before + (i ? 1 : 0) });
    }),
  );
}

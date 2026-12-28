import { all } from './motion';

const nav = document.querySelector<HTMLElement>('.nav')!;

// Navbar gelap selama adegan gelap berada di bawahnya.
const under = new IntersectionObserver(([entry]) => nav.classList.toggle('dk', entry!.isIntersecting), {
  rootMargin: '0px 0px -91% 0px',
});
const dark = document.querySelector('.scene, .wall');
if (dark) under.observe(dark);

const shrink = () => nav.classList.toggle('sc', scrollY > 34);
addEventListener('scroll', shrink, { passive: true });
shrink();

// Menu dan pilihan bahasa menutup lewat Escape, ketukan di luar, tombol tutup, atau setelah tautan dipilih.
const open = () => all<HTMLDetailsElement>('details[open]', nav);
const close = (menu: HTMLDetailsElement, focus = true) => {
  menu.open = false;
  if (focus) menu.querySelector('summary')!.focus();
};
addEventListener('keydown', (event) => {
  if (event.key === 'Escape') for (const menu of open()) close(menu);
});
addEventListener('click', (event) => {
  const target = event.target as Element;
  for (const menu of open()) {
    if (target.closest('a')) close(menu, false);
    else if (!menu.contains(target) || target === menu || target.closest('.mx')) close(menu, menu.matches('.mob'));
  }
});

// Isi halaman tidak bisa difokus selama menu HP menutupinya.
const mobile = nav.querySelector<HTMLDetailsElement>('.mob')!;
mobile.addEventListener('toggle', () => {
  for (const part of all('main, footer, .nav .logo, .nav .end')) part.inert = mobile.open;
});

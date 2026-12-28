import { all } from './motion';

// Judul muncul kata demi kata saat pertama kali terlihat.
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('on');
      observer.unobserve(entry.target);
    }
  },
  { threshold: 0.4 },
);
for (const heading of all('.blur:not(.at-once)')) observer.observe(heading);

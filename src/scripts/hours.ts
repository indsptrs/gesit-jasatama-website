import { all } from './motion';

// Status jam operasional menurut waktu Jakarta.
// shortcut: libur nasional belum diperhitungkan, tambahkan bila jadwalnya tersedia
const jakarta = new Date(Date.now() + 7 * 3600_000);
const day = (jakarta.getUTCDay() + 6) % 7;
const hour = jakarta.getUTCHours();
const isOpen = day < 5 && hour >= 8 && hour < 17;
const nextDay = day < 5 && hour < 8 ? day : day < 4 ? day + 1 : 0;

for (const status of all('.now')) {
  const { open, closed, days } = status.dataset;
  status.textContent = isOpen ? open! : closed!.replace('{day}', days!.split(',')[nextDay]!);
  status.classList.toggle('on', isOpen);
}
for (const week of all('.week')) week.children[day]!.classList.add('today');

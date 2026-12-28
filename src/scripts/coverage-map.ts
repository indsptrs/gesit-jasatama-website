import { all, reducedMotion } from './motion';

// Peta titik Jabodetabek. Titik di sekitar kota yang ditunjuk membesar.
const WEST = 106.44;
const NORTH = -5.95;
const SPAN_X = 0.72;
const SPAN_Y = 0.76;
const COAST = [
  [106.44, -6.03],
  [106.6, -6.02],
  [106.7, -6.06],
  [106.8, -6.11],
  [106.9, -6.1],
  [106.98, -6.08],
  [107.02, -5.97],
  [107.17, -5.96],
] as const;

function coastAt(longitude: number) {
  for (let i = 1; i < COAST.length; i++) {
    const [a, b] = [COAST[i - 1]!, COAST[i]!];
    if (longitude <= b[0]) return a[1] + ((b[1] - a[1]) * (longitude - a[0])) / (b[0] - a[0]);
  }
  return COAST.at(-1)![1];
}

for (const map of all('.map')) {
  const canvas = map.querySelector('canvas')!;
  const g = canvas.getContext('2d')!;
  const cities = all('li', map).map((el) => ({ el, x: Number(el.dataset.x), y: Number(el.dataset.y) }));
  const office = cities[0]!;
  const spot = { x: office.x, y: office.y };
  let target = office;
  let width = 0;
  let height = 0;
  let frame = 0;

  const toX = (longitude: number) => ((longitude - WEST) / SPAN_X) * width;
  const toY = (latitude: number) => ((NORTH - latitude) / SPAN_Y) * height;

  const draw = () => {
    frame = 0;
    const dx = target.x - spot.x;
    const dy = target.y - spot.y;
    const moving = Math.hypot(dx, dy) > 0.002 && !reducedMotion.matches;
    spot.x += moving ? dx * 0.16 : dx;
    spot.y += moving ? dy * 0.16 : dy;

    g.clearRect(0, 0, width, height);
    const step = width < 420 ? 11 : 13;
    for (let y = step / 2; y < height; y += step)
      for (let x = step / 2; x < width; x += step) {
        if (NORTH - (y / height) * SPAN_Y > coastAt(WEST + (x / width) * SPAN_X)) continue;
        const near = Math.max(0, 1 - Math.hypot(x - toX(spot.x), y - toY(spot.y)) / (width * 0.2));
        // dari abu-abu ke merah merek
        g.fillStyle = near > 0.02 ? `rgb(${100 + 130 * near} ${102 - 30 * near} ${107 - 61 * near})` : '#4a4c52';
        g.beginPath();
        g.arc(x, y, 1.5 + near * 3.4, 0, 7);
        g.fill();
      }
    g.strokeStyle = '#fff';
    g.lineWidth = 1.5;
    for (const city of cities.slice(1)) {
      g.globalAlpha = city === target ? 1 : 0.3;
      g.beginPath();
      g.moveTo(toX(office.x), toY(office.y));
      g.lineTo(toX(city.x), toY(city.y));
      g.stroke();
    }
    g.globalAlpha = 1;
    if (moving) frame = requestAnimationFrame(draw);
  };

  for (const city of cities)
    for (const type of ['pointerenter', 'focusin', 'click'])
      city.el.addEventListener(type, () => {
        target = city;
        for (const other of cities) other.el.classList.toggle('on', other === city);
        frame ||= requestAnimationFrame(draw);
      });

  new ResizeObserver(() => {
    ({ width, height } = map.getBoundingClientRect());
    const density = Math.min(devicePixelRatio, 2);
    canvas.width = width * density;
    canvas.height = height * density;
    g.setTransform(density, 0, 0, density, 0, 0);
    draw();
  }).observe(map);
}

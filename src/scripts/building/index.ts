import { all, reducedMotion } from '../motion';
import { FLOORS, SPOTS } from './geometry';
import { createRenderer } from './renderer';

/**
 * Posisi kamera untuk satu langkah scroll. Skala dalam piksel per satuan, `x` sebagai bagian dari lebar
 * kanvas, `y` dalam koordinat layar WebGL.
 */
type Pose = {
  yaw: number;
  scale: number;
  x: number;
  y: number;
  lift: number[];
  fade: number[];
  grow?: number[];
  /** Label nama divisi terlihat. */
  labels: number;
  /** Lantai yang sedang ditampilkan sendirian. */
  floor?: number;
  /** Benda yang disorot. Bila kosong, memakai pilihan pengguna. */
  object?: number;
  /** Seberapa jauh kamera mengikuti benda terpilih: pergeseran dan putaran. */
  follow?: [shift: number, turn: number];
  dim?: number;
};

const NONE = -5;
const PITCH = 0.52;
const GROW_DELAY = 0.56;
const GROW_TIME = 1.25;
const wide = matchMedia('(min-width: 1024px), (orientation: landscape) and (max-height: 500px) and (min-width: 640px)');
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const place = (el: HTMLElement, x: number, y: number, extra = '') =>
  (el.style.transform = `translate(${x}px, ${y}px) ${extra}`);

/** Memilih satu layanan: benda di gedung, tombol, dan keterangannya. */
function chooser(root: HTMLElement, highlight: (floor: number, object: number) => void) {
  return (floor: number, object: number, fromSwipe = false) => {
    highlight(floor, object);
    for (const chip of all(`.chip[data-floor="${floor}"]`, root))
      chip.setAttribute('aria-pressed', String(Number(chip.dataset.object) === object));
    for (const info of all(`.info[data-floor="${floor}"]`, root)) {
      const current = Number(info.dataset.object) === object;
      info.classList.toggle('cur', current);
      const list = info.parentElement!;
      if (!current || fromSwipe || list.scrollWidth <= list.clientWidth + 9) continue;
      list.dataset.auto = '';
      list.scrollTo({ left: info.offsetLeft - (list.firstElementChild as HTMLElement).offsetLeft });
    }
  };
}

function start(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const steps = all('.step', root);
  const labels = all('.lab', root);
  const clauses = all('.cl', root);
  const pins = all('.pin', root).map((el) => ({
    el,
    floor: Number(el.dataset.floor),
    object: Number(el.dataset.object),
  }));
  const jumps = all<HTMLAnchorElement>('.svc a', root);
  const mono = root.querySelector<HTMLElement>('.mono');

  // Beranda: gedung utuh, lalu satu lantai per langkah.
  // Layanan: satu lantai, lalu satu benda per langkah. Cerita: lantai bertambah tiap langkah.
  const only = FLOORS.indexOf(root.dataset.focus ?? '');
  const story = root.classList.contains('story');
  const home = only < 0 && !story;
  const selected = home ? [0, 0, 0] : [NONE, NONE, NONE];

  let render = createRenderer(canvas);

  let width = 0;
  let height = 0;
  let born = 0;
  let nearFloor = -1;
  let hover = -1;
  let turn = 0;
  let tilt = [0, 0] as [number, number];
  let frame = 0;
  let last = 0;
  let visible = true;
  let placed = false;

  const now: Record<string, number> = {
    yaw: 0.35,
    pitch: PITCH,
    scale: 0.8,
    x: 0,
    y: 0,
    centerX: 0,
    centerY: 0,
    squash: 1,
    dim: 0,
    labels: 0,
    lift0: 1,
    lift1: 0,
    lift2: -1,
    fade0: 0,
    fade1: 0,
    fade2: 0,
    grow0: 1,
    grow1: 1,
    grow2: 1,
  };
  const to = { ...now };

  const pose = (step: number): Pose => {
    const big = wide.matches;
    const page = Math.min(width, 1440);
    const text = (steps[step]!.firstElementChild as HTMLElement).offsetHeight;

    if (story) {
      const free = big ? height : Math.max(height - text - 13, 200);
      const scale = Math.min((big ? page * 0.46 : width * 1.02) / 14.2, (free * 0.9) / (10.5 + 5.9 * step));
      return {
        yaw: step * 0.16 - 0.16,
        scale,
        x: big ? (0.235 * page) / width : 0,
        y: big ? (-scale * 1.4) / height : 1 - (free + scale * 1.6) / height,
        lift: [0, 1, 2].map((k) => (k <= step ? (step / 2 - k) * 6.7 : -14)),
        fade: [0, 1, 2].map((k) => (k <= step ? 0 : 1)),
        grow: [0, 1, 2].map((k) => (k <= step ? 1 : 0)),
        labels: 0,
        object: NONE,
      };
    }

    if (only >= 0) {
      const object = step - 1;
      const overview = object < 0;
      const tabs = big ? 0 : 52;
      const free = big ? height : Math.max(height - text - 13 - tabs, 150);
      const fit = (big ? Math.min(page * 0.45, height * 1.02) : Math.min(width * 1.06, free * 1.5)) / 14.2;
      const scale = fit * (overview ? 1 : big ? 1.75 : 1.7);
      return {
        yaw: [-0.22, 0.12, 0.3][only]!,
        scale,
        x: big ? (0.23 * page) / width : 0,
        y: big ? (overview ? -0.06 : -0.1) : 1 - (2 * tabs + free + scale * (overview ? 1.5 : 1.7)) / height,
        lift: [0, 1, 2].map((k) => (only - k) * 90),
        fade: [0, 1, 2].map((k) => (k === only ? 0 : 1)),
        labels: 0,
        floor: only,
        object: overview ? NONE : object,
        follow: [0.86, 0.8],
        dim: overview ? 0 : 0.76,
      };
    }

    if (step === 0) {
      const whole = { yaw: 0, lift: [6.7, 0, -6.7], fade: [0, 0, 0], labels: 1 };
      if (big) {
        const scale = Math.min((page * 0.46) / 14.2, (height * 0.95) / 21.5);
        return { ...whole, scale, x: (0.235 * page) / width, y: (-scale * 1.6) / height };
      }
      const top = text - 13;
      const free = Math.max(height - top, 240);
      const scale = Math.min((width * 0.86) / 14.2, (free * 1.06) / 21.5);
      return { ...whole, scale, x: 0.1, y: 1 - (2 * (top + scale * 21.5 * 0.5 + scale * 0.8)) / height };
    }

    const floor = step - 1;
    const free = Math.max(height - text, 170);
    const scale = (big ? Math.min(page * 0.45, height * 1.02) : Math.min(width * 1.3, free * 1.95)) / 14.2;
    return {
      yaw: [-0.22, 0.12, 0.3][floor]!,
      scale,
      x: big ? (0.23 * page) / width : 0,
      y: big ? -0.06 : 1 - (free + scale * 1.7) / height,
      lift: [0, 1, 2].map((k) => (floor - k) * (big ? 18 : 70)),
      fade: [0, 1, 2].map((k) => (k === floor ? 0 : 0.86)),
      labels: 0,
      floor,
      follow: [big ? 0.12 : 0.5, 0.4],
    };
  };

  /** Posisi scroll dalam satuan langkah, misalnya 1.5 berarti di antara langkah 1 dan 2. */
  const progress = () => {
    const middle = canvas.getBoundingClientRect().top + height / 2;
    const centers = steps.map((step) => {
      const box = step.getBoundingClientRect();
      return box.top + box.height / 2;
    });
    let p = 0;
    for (let i = 0; i < centers.length - 1; i++)
      if (middle > centers[i]!) p = i + Math.min(1, (middle - centers[i]!) / (centers[i + 1]! - centers[i]!));
    return reducedMotion.matches ? Math.round(p) : p;
  };

  const showObject = (object: number) => {
    if (object === selected[only]) return;
    selected[only] = object;
    if (!reducedMotion.matches) now.squash = object < 0 ? 1 : 0.7;
    for (const pin of pins) pin.el.classList.toggle('sel', pin.object === object);
    jumps.forEach((link, i) => {
      if (i !== Math.max(0, object + 1)) return link.removeAttribute('aria-current');
      link.setAttribute('aria-current', 'true');
      const bar = link.parentElement!;
      bar.scrollTo({ left: link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2, behavior: 'smooth' });
    });
  };

  const follow = (p: Pose) => {
    const spot = p.floor !== undefined && SPOTS[p.floor]![p.object ?? selected[p.floor]!];
    if (!spot || !p.follow) return [0, 0, 0] as const;
    return [(spot[0] - 5) * p.follow[0], (spot[1] - 5) * p.follow[0], spot[3] * p.follow[1]] as const;
  };

  const aim = () => {
    const p = progress();
    const step = Math.min(Math.floor(p), steps.length - 2);
    const linear = clamp((p - step - 0.12) / 0.76, 0, 1);
    const t = linear * linear * (3 - 2 * linear);
    const a = pose(step);
    const b = pose(step + 1);
    const closest = t > 0.5 ? b : a;
    if (only >= 0) showObject(closest.object!);
    nearFloor = closest.floor ?? -1;

    const from = follow(a);
    const target = follow(b);
    // di layar kecil lantai ikut berputar selama halaman digulir
    const sway = wide.matches ? 0 : Math.sin(p * 2 * Math.PI) * 0.22;
    to.yaw = mix(a.yaw + from[2], b.yaw + target[2], t) + turn + tilt[0] + sway;
    to.pitch = PITCH + tilt[1];
    to.scale = mix(a.scale, b.scale, t);
    to.x = mix(a.x, b.x, t);
    to.y = mix(a.y, b.y, t);
    to.centerX = mix(from[0], target[0], t);
    to.centerY = mix(from[1], target[1], t);
    to.dim = mix(a.dim ?? 0, b.dim ?? 0, t);
    to.labels = mix(a.labels, b.labels, Math.min(1, t * 4));
    const spread = hover >= 0 && a.labels > 0 && t < 0.5;
    for (let k = 0; k < 3; k++) {
      const push = spread ? Math.sign(hover - k) * 1.5 : 0;
      to[`lift${k}`] = mix(a.lift[k]!, b.lift[k]!, t) + push;
      to[`fade${k}`] = spread && k !== hover ? 0.5 : mix(a.fade[k]!, b.fade[k]!, t);
      to[`grow${k}`] = mix(a.grow?.[k] ?? 1, b.grow?.[k] ?? 1, t);
    }
  };

  const paint = () => {
    if (!render) return;
    const { yaw, pitch, scale, x, y, centerX, centerY, squash, dim } = now as Record<string, number> & {
      [K in 'yaw' | 'pitch' | 'scale' | 'x' | 'y' | 'centerX' | 'centerY' | 'squash' | 'dim']: number;
    };
    const age = (performance.now() - born) / 1000;
    const grown = (k: number) =>
      !home || reducedMotion.matches ? 1 : clamp((age - 0.25 - k * GROW_DELAY) / GROW_TIME, 0, 1);
    render(
      { yaw, pitch, scale, x, y, centerX, centerY, squash, dim },
      [0, 1, 2].map((k) => {
        const grow = Math.min(grown(k), now[`grow${k}`]!);
        const fade = Math.max(now[`fade${k}`]!, 0.82 * (1 - Math.min(1, grow * 2)));
        return { lift: now[`lift${k}`]!, grow, fade, selected: selected[k]! };
      }),
      width,
      height,
    );

    const originX = width / 2 + x * width;
    const originY = height / 2 - (y * height) / 2;
    const cos = Math.cos(yaw + Math.PI / 4);
    const sin = Math.sin(yaw + Math.PI / 4);
    const shown = now.labels!;
    labels.forEach((label, k) => {
      const left = originX - 7.07 * scale * Math.max(0.94, Math.cos(yaw));
      const top = originY - now[`lift${k}`]! * Math.cos(pitch) * scale;
      place(label, left, top, `translate(${width < 1024 ? -64 : -58}%, -140%)`);
      label.style.opacity = String(shown);
      label.style.visibility = shown < 0.05 ? 'hidden' : 'visible';
    });
    for (const { el, floor, object } of pins) {
      const [px, py, pz] = SPOTS[floor]![object]!;
      const qx = px - 5 - centerX;
      const qy = py - 5 - centerY;
      const left = originX + (cos * qx - sin * qy) * scale;
      const lift = now[`lift${floor}`]!;
      const onScreen = floor === nearFloor && Math.abs(lift) < 3 && !(only >= 0 && wide.matches && left < width * 0.54);
      el.style.visibility = onScreen ? 'visible' : 'hidden';
      if (!onScreen) continue;
      const top = originY - ((pz + lift) * Math.cos(pitch) - (sin * qx + cos * qy) * Math.sin(pitch)) * scale;
      el.classList.toggle('flip', left > width - (width < 1024 ? 170 : 250));
      place(el, left, top, 'translate(-22px, -34px)');
    }
    if (mono) {
      mono.style.opacity = String(shown);
      place(mono, yaw * -60, (pitch - PITCH) * 160 + (1 - shown) * -140);
    }
  };

  const tick = (time: number) => {
    frame = 0;
    const elapsed = Math.min(0.05, (time - last) / 1000 || 0.016);
    last = time;
    aim();
    const speed = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed * 7);
    let moving = home && !reducedMotion.matches && time - born < (0.4 + 2 * GROW_DELAY + GROW_TIME) * 1000;
    for (const key in now) {
      const rest = to[key]! - now[key]!;
      if (Math.abs(rest) > 0.0004) {
        now[key]! += rest * speed;
        moving = true;
      } else now[key] = to[key]!;
    }
    paint();
    if (moving) wake();
    else last = 0;
  };
  // Menggambar hanya saat ada perubahan dan kanvas terlihat.
  function wake() {
    if (!visible || !render || frame) return;
    if (!last) last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  if (!render) {
    root.classList.add('no-gl');
  } else {
    root.classList.add('gl');
    const resize = () => {
      ({ width, height } = canvas.getBoundingClientRect());
      if (!width) return;
      const density = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      aim();
      if (!placed) {
        placed = true;
        Object.assign(now, to);
        if (!story && !reducedMotion.matches) now.yaw! -= 0.5;
        born = performance.now();
      }
      if (mono && width < 1024) {
        const p = pose(0);
        const size = p.scale * 18.5;
        mono.style.setProperty('--width', `${size}px`);
        mono.style.setProperty('--left', `${width / 2 + p.x * width - size * 0.58}px`);
        mono.style.setProperty('--top', `${height / 2 - (p.y * height) / 2 - size * 0.56}px`);
      }
      paint();
      wake();
    };
    new ResizeObserver(resize).observe(canvas);
    // tinggi teks menentukan ruang gedung di layar kecil
    document.fonts.ready.then(resize);
    new IntersectionObserver(([entry]) => {
      visible = entry!.isIntersecting;
      last = 0;
      wake();
    }).observe(canvas);
    canvas.addEventListener('webglcontextlost', () => {
      render = null;
      root.classList.replace('gl', 'no-gl');
    });
  }

  // Geser mendatar memutar gedung. Geser tegak tetap menggulir halaman.
  let grab: { x: number; turn: number } | null = null;
  let down = { x: 0, y: 0 };
  const floorAt = (event: MouseEvent) => {
    const box = canvas.getBoundingClientRect();
    const { x, y, scale, pitch } = now as { x: number; y: number; scale: number; pitch: number };
    const dx = Math.abs(event.clientX - box.left - width / 2 - x * width);
    const dy = event.clientY - box.top - height / 2 + (y * height) / 2;
    let found = -1;
    if (dx < 7.2 * scale)
      for (let k = 0; k < 3; k++)
        if (Math.abs(dy + now[`lift${k}`]! * Math.cos(pitch) * scale) < 3.2 * scale * (1 - dx / (11 * scale)))
          found = k;
    return found;
  };
  addEventListener(
    'scroll',
    () => {
      if (!grab) {
        hover = -1;
        turn *= 0.95;
        tilt = [0, 0];
      }
      wake();
    },
    { passive: true },
  );
  canvas.addEventListener('pointerdown', (event) => {
    grab = { x: event.clientX, turn };
    down = { x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (grab) {
      const next = grab.turn - (event.clientX - grab.x) * 0.0075;
      turn = home ? clamp(next, -0.9, 0.9) : next;
    } else if (event.pointerType === 'mouse' && !reducedMotion.matches) {
      const box = canvas.getBoundingClientRect();
      tilt = [
        ((event.clientX - box.left) / box.width - 0.5) * -0.22,
        ((event.clientY - box.top) / box.height - 0.5) * 0.12,
      ];
      hover = floorAt(event);
    }
    wake();
  });
  for (const type of ['pointerup', 'pointercancel'])
    canvas.addEventListener(type, () => {
      grab = null;
      wake();
    });
  canvas.addEventListener('pointerleave', () => {
    tilt = [0, 0];
    hover = -1;
    wake();
  });
  // Kalimat judul dan label sama-sama menyorot lantainya.
  for (const list of [labels, clauses])
    list.forEach((el, k) => {
      const set = (floor: number) => () => {
        hover = floor;
        wake();
      };
      for (const type of ['pointerenter', 'focus']) el.addEventListener(type, set(k));
      for (const type of ['pointerleave', 'blur']) el.addEventListener(type, set(-1));
    });

  const choose = chooser(root, (floor, object) => {
    selected[floor] = object;
    now.squash = reducedMotion.matches ? 1 : 0.6;
    turn = 0;
    for (const pin of pins) if (pin.floor === floor) pin.el.classList.toggle('sel', pin.object === object);
    wake();
  });
  for (const { el, floor, object } of pins)
    el.addEventListener('click', () => (home ? choose(floor, object) : steps[object + 1]!.scrollIntoView()));
  for (const chip of all('.chip', root))
    chip.addEventListener('click', () => choose(Number(chip.dataset.floor), Number(chip.dataset.object)));

  canvas.addEventListener('click', (event) => {
    if (Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6) return;
    if (nearFloor < 0) return labels[floorAt(event)]?.click();
    let best: HTMLElement | null = null;
    let reach = 70;
    for (const { el, floor } of pins) {
      if (floor !== nearFloor) continue;
      const box = el.getBoundingClientRect();
      const distance = Math.hypot(event.clientX - box.left - 22, event.clientY - box.top - 50);
      if (distance < reach) [reach, best] = [distance, el];
    }
    best?.click();
  });

  // Di layar kecil keterangan menjadi kartu geser. Kartu di tengah memilih benda di gedung.
  for (const list of all('.infos', root)) {
    let timer = 0;
    list.addEventListener(
      'scroll',
      () => {
        clearTimeout(timer);
        timer = window.setTimeout(() => delete list.dataset.auto, 140);
        if ('auto' in list.dataset) return;
        const middle = list.scrollLeft + list.clientWidth / 2;
        const away = (el: HTMLElement) => Math.abs(el.offsetLeft + el.offsetWidth / 2 - middle);
        const card = ([...list.children] as HTMLElement[]).reduce((a, b) => (away(b) < away(a) ? b : a));
        if (!card.classList.contains('cur')) choose(Number(card.dataset.floor), Number(card.dataset.object), true);
      },
      { passive: true },
    );
  }
}

for (const root of all('.scene')) start(root);

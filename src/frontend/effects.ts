import { pixels, side } from "./mark";

export const modes = [
  "3D Pipes",
  "Starfield",
  "Mystify",
  "Flying SSH95",
] as const;
export type Mode = (typeof modes)[number];
type Ctx = CanvasRenderingContext2D;
type Frame = (seconds: number) => void;
const bounce = (t: number) => 1 - Math.abs((t % 2) - 1);
const tau = Math.PI * 2;

function logo(ctx: Ctx, w: number, h: number): Frame {
  const tile = document.createElement("canvas");
  tile.width = tile.height = side;
  const pen = tile.getContext("2d")!;
  pixels.forEach((row, y) =>
    row.forEach((c, x) => {
      if (c) {
        pen.fillStyle = c;
        pen.fillRect(x, y, 1, 1);
      }
    }),
  );
  const size = side * Math.max(1, Math.round(Math.min(w, h) / 140));
  ctx.imageSmoothingEnabled = false;
  return (t) => {
    const x = Math.round((w - size) * bounce(0.23 + t * 0.15));
    const y = Math.round((h - size) * bounce(0.71 + t * 0.23));
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(tile, x, y, size, size);
  };
}

function stars(ctx: Ctx, w: number, h: number): Frame {
  const stars = Array.from(
    { length: Math.min(850, Math.max(220, (w * h) / 640)) },
    () => {
      const angle = Math.random() * tau,
        distance = Math.random() ** 1.3;
      return {
        x: Math.cos(angle) * distance * w * 0.65,
        y: Math.sin(angle) * distance * h * 0.65,
        offset: Math.random(),
        speed: 0.18 + Math.random() * 0.18,
      };
    },
  );
  return (t) => {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, w, h);
    for (const s of stars) {
      const z = 1.02 - ((s.offset + t * s.speed) % 1);
      const x = w / 2 + s.x / z,
        y = h / 2 + s.y / z;
      if (x < 0 || y < 0 || x > w || y > h) continue;
      const b = Math.min(255, Math.floor(40 + (1 - z) * 260));
      ctx.strokeStyle =
        "rgb(" + b + "," + b + "," + Math.min(b + 30, 255) + ")";
      ctx.lineWidth = Math.max(1, (Math.min(w, h) / 380) * (1.1 - z));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(
        w / 2 + s.x / (z + 0.012) + 0.5,
        h / 2 + s.y / (z + 0.012) + 0.5,
      );
      ctx.stroke();
    }
  };
}

function mystify(ctx: Ctx, w: number, h: number): Frame {
  return (t) => {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = Math.max(1, Math.min(w, h) / 500);
    for (let group = 0; group < 2; group++) {
      for (let i = 12; i >= 0; i--) {
        const a = t + 3 - i * 0.038;
        ctx.strokeStyle =
          "hsla(" +
          ((185 + group * 145 + a * 19 + i * 2) % 360) +
          ",100%,62%," +
          (1 - i / 15) +
          ")";
        ctx.beginPath();
        for (let j = 0; j < 4; j++) {
          const k = group * 4 + j;
          ctx.lineTo(
            w * bounce(k * 0.68 + a * (0.12 + 0.041 * (k % 3))),
            h * bounce(k * 0.39 + a * (0.22 + 0.049 * (k % 4))),
          );
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
  };
}

type Point = [number, number, number];
type Segment = { a: Point; b: Point; hue: number; start: number };
// Walk a 3D lattice, then project cylinders and spherical joints in depth order.
function pipes(ctx: Ctx, w: number, h: number): Frame {
  const unit = Math.min(w, h) / 9;
  const limit = [
    Math.max(2, Math.floor((w / unit) * 0.41)),
    Math.max(2, Math.floor((h / unit) * 0.41)),
    3,
  ];
  const project = ([x, y, z]: Point) => {
    const scale = 18 / (18 - z - 0.18 * x + 0.16 * y);
    return {
      x: w * 0.5 + (x + 0.32 * z) * unit * scale,
      y: h * 0.5 + (y - 0.25 * z) * unit * scale,
      r: unit * 0.21 * scale,
      depth: z + 0.18 * x - 0.16 * y,
    };
  };
  const paths: Segment[] = [];
  function grow() {
    paths.length = 0;
    const occupied = new Set<string>();
    for (let j = 0; j < 5; j++) {
      let a = limit.map((n, k) =>
        Math.round(n * (k === 0 ? (j - 2) * 0.36 : Math.random() * 1.4 - 0.7)),
      ) as Point;
      if (occupied.has(a.join())) continue;
      occupied.add(a.join());
      let dir = 0;
      for (let i = 0; i < 46; i++) {
        const choices = [1, -1, 2, -2, 3, -3].filter((d) => {
          const axis = Math.abs(d) - 1,
            b = [...a];
          b[axis] += Math.sign(d);
          return Math.abs(b[axis]) <= limit[axis] && !occupied.has(b.join());
        });
        if (!choices.length) break;
        if (!choices.includes(dir) || Math.random() < 0.48)
          dir = choices[Math.floor(Math.random() * choices.length)];
        const b: Point = [...a];
        b[Math.abs(dir) - 1] += Math.sign(dir);
        occupied.add(b.join());
        paths.push({
          a,
          b,
          hue: [206, 338, 52, 135, 276][j],
          start: i * 0.39 + j * 0.52,
        });
        a = b;
      }
    }
    paths.sort(
      (a, b) =>
        project(a.a).depth +
        project(a.b).depth -
        project(b.a).depth -
        project(b.b).depth,
    );
  }
  let cycle = -1;
  return (t) => {
    if (Math.floor(t / 22) !== cycle) {
      cycle = Math.floor(t / 22);
      grow();
    }
    const now = t % 22;
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, w, h);
    for (const seg of paths) {
      if (now < seg.start) continue;
      const a = project(seg.a),
        b = project(seg.b);
      const f = Math.min(1, (now - seg.start) / 0.39);
      const dx = (b.x - a.x) * f,
        dy = (b.y - a.y) * f;
      const len = Math.hypot(dx, dy) || 1,
        r = (a.r + b.r) * 0.5;
      const light = (l: number) => "hsl(" + seg.hue + ",92%," + l + "%)";
      const nx = (-dy / len) * r,
        ny = (dx / len) * r;
      if (dx || dy) {
        const g = ctx.createLinearGradient(
          a.x - nx,
          a.y - ny,
          a.x + nx,
          a.y + ny,
        );
        [22, 56, 94, 59, 44, 19, 10, 33].forEach((v, i) =>
          g.addColorStop(i / 7, light(v)),
        );
        ctx.strokeStyle = g;
        ctx.lineWidth = r * 2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(a.x + dx, a.y + dy);
        ctx.stroke();
      }
      for (const [x, y] of [
        [a.x, a.y],
        [a.x + dx, a.y + dy],
      ]) {
        const g = ctx.createRadialGradient(
          x - r * 0.35,
          y - r * 0.39,
          0,
          x,
          y,
          r * 1.1,
        );
        [100, 68, 48, 26, 13].forEach((v, i) =>
          g.addColorStop(i / 4, light(v)),
        );
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * 1.08, 0, tau);
        ctx.fill();
      }
    }
  };
}

export function animate(canvas: HTMLCanvasElement, mode: Mode, mini: boolean) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;
  const make = {
    "3D Pipes": pipes,
    Starfield: stars,
    Mystify: mystify,
    "Flying SSH95": logo,
  }[mode];
  const start = performance.now();
  let frame = 0,
    last = -Infinity,
    paint: Frame;
  const resize = () => {
    const scale = Math.min(
      window.devicePixelRatio || 1,
      (mini ? 440 : 1440) / Math.max(1, canvas.clientWidth),
    );
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    paint = make(ctx, canvas.width, canvas.height);
    last = -Infinity;
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  const tick = (now: number) => {
    if (now - last >= 1000 / (mini ? 18 : 32)) {
      last = now;
      paint((now - start) / 1000 + (mode === "3D Pipes" ? 3 : 0));
    }
    frame = requestAnimationFrame(tick);
  };
  tick(start);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}

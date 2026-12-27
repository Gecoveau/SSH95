// A 40px indexed sprite shared by the Windows icon, the desktop and the saver.
export const side = 40;
const ink = Array.from({ length: side }, () => Array<number>(side).fill(0));
function box(x: number, y: number, w: number, h: number, layer: number) {
  for (let j = y; j < y + h; j++) ink[j].fill(layer, x, x + w);
}
for (const x of [2, 15]) {
  box(x + 2, 2, 9, 3, 1);
  box(x + 1, 3, 3, 1, 1);
  box(x, 4, 4, 4, 1);
  box(x + 1, 7, 9, 3, 1);
  box(x + 7, 9, 4, 4, 1);
  box(x + 7, 13, 3, 1, 1);
  box(x, 12, 9, 3, 1);
}
box(28, 2, 4, 13, 1);
box(35, 2, 3, 13, 1);
box(32, 7, 3, 3, 1);
box(5, 17, 11, 1, 2);
box(4, 18, 13, 1, 2);
box(3, 19, 15, 1, 2);
box(2, 20, 17, 8, 2);
box(3, 28, 16, 1, 2);
box(4, 29, 15, 1, 2);
box(8, 22, 5, 3, 0);
box(13, 29, 6, 5, 2);
box(12, 34, 6, 1, 2);
box(11, 35, 6, 1, 2);
box(9, 36, 7, 1, 2);
box(3, 33, 12, 4, 2);
box(21, 17, 17, 5, 2);
box(21, 22, 6, 4, 2);
box(21, 24, 14, 1, 2);
box(21, 25, 15, 1, 2);
box(21, 26, 16, 1, 2);
box(21, 27, 17, 2, 2);
box(32, 29, 6, 5, 2);
box(21, 32, 16, 3, 2);
box(21, 35, 15, 1, 2);
box(21, 36, 14, 1, 2);

const ramp = [
  0xff2548, 0xff7125, 0xffd916, 0x63de75, 0x00dbe9, 0x3373ff, 0x9a45f9,
  0xff43b3,
];
function mix(a: number, b: number, f: number) {
  return [16, 8, 0].reduce(
    (v, n) =>
      v | (Math.round(((a >> n) & 255) * (1 - f) + ((b >> n) & 255) * f) << n),
    0,
  );
}
function color(x: number, y: number, layer: number) {
  if (!layer) {
    for (let j = y - 2; j <= y + 1; j++)
      for (let i = x - 1; i <= x + 1; i++) if (ink[j]?.[i]) return "#0b0a12";
    return "";
  }
  const t = ((x - 2) / 36) * (ramp.length - 1);
  const k = Math.floor(t);
  let c =
    layer === 1
      ? 0xc6c7cc
      : mix(ramp[k], ramp[k + 1], Math.round((t - k) * 3) / 3);
  if (!ink[y + 1][x] || !ink[y][x + 1]) c = mix(c, 0x11132b, 0.46);
  else if (!ink[y - 1][x] || !ink[y][x - 1]) c = mix(c, 0xffffff, 0.55);
  else if (layer === 2 && y > 29)
    c = mix(c, 0x150732, 0.14 + ((x + y) % 2) * 0.08);
  return "#" + c.toString(16).padStart(6, "0");
}
export const pixels = ink.map((row, y) => row.map((n, x) => color(x, y, n)));
const paths = new Map<string, string>();
pixels.forEach((row, y) =>
  row.forEach((c, x) => {
    if (c) paths.set(c, (paths.get(c) || "") + "M" + x + " " + y + "h1v1h-1z");
  }),
);
export const shapes = Array.from(paths);

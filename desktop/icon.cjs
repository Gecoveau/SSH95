const fs = require("node:fs");
const { PNG } = require(
  require("node:path").resolve(process.argv[2], "node_modules/pngjs"),
);
const art = [
  "................",
  ".##############.",
  ".#wwwwwwwwwwws#.",
  ".#w##########s#.",
  ".#w#bbbbbbcc#s#.",
  ".#w#bwbbbccc#s#.",
  ".#w#bbwbbccc#s#.",
  ".#w#bwbbcccc#s#.",
  ".#w#bbwwwccc#s#.",
  ".#w##########s#.",
  ".#wsssssssssgs#.",
  ".##############.",
  "...#ssssssss#...",
  ".##############.",
  ".#wwwwwwwwwwgg#.",
  ".##############.",
];
const colors = {
  "#": "101010",
  w: "ffffff",
  s: "b5b6be",
  b: "000080",
  c: "008386",
  g: "44fa61",
};
function draw(n) {
  const p = new PNG({ width: n, height: n });
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const c = colors[art[Math.floor((y * 16) / n)][Math.floor((x * 16) / n)]];
      if (c) p.data.writeUInt32BE(parseInt(c + "ff", 16), 4 * (y * n + x));
    }
  return PNG.sync.write(p);
}
const sizes = [16, 32, 48, 64, 128, 256],
  parts = sizes.map(draw);
let off = 6 + 16 * sizes.length;
const hdr = Buffer.alloc(off);
hdr.writeUInt16LE(1, 2);
hdr.writeUInt16LE(sizes.length, 4);
parts.forEach((buf, i) => {
  const ix = 6 + i * 16;
  hdr[ix] = hdr[ix + 1] = sizes[i] % 256;
  hdr.writeUInt16LE(1, ix + 4);
  hdr.writeUInt16LE(32, ix + 6);
  hdr.writeUInt32LE(buf.length, ix + 8);
  hdr.writeUInt32LE(off, ix + 12);
  off += buf.length;
});
for (const name of ["icon", "favicon"])
  fs.writeFileSync("public/" + name + ".ico", Buffer.concat([hdr, ...parts]));
fs.writeFileSync("public/icon.png", draw(256));

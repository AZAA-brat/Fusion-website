// Tiny grid fluid for the ASCII background: density + velocity, semi-Lagrangian advection.
export type Field = { cols: number; rows: number; d: Float32Array; vx: Float32Array; vy: Float32Array };

export function createField(cols: number, rows: number): Field {
  const n = cols * rows;
  return { cols, rows, d: new Float32Array(n), vx: new Float32Array(n), vy: new Float32Array(n) };
}

// Add density and push velocity (dx, dy in cells/frame) around cell (x, y).
export function splat(f: Field, x: number, y: number, dx: number, dy: number, radius = 3) {
  const r2 = radius * radius;
  for (let j = Math.max(0, Math.floor(y - radius)); j <= Math.min(f.rows - 1, Math.ceil(y + radius)); j++) {
    for (let i = Math.max(0, Math.floor(x - radius)); i <= Math.min(f.cols - 1, Math.ceil(x + radius)); i++) {
      const w = Math.exp(-((i - x) ** 2 + (j - y) ** 2) / r2);
      const k = j * f.cols + i;
      f.d[k] = Math.min(1.5, f.d[k] + w * 0.6);
      f.vx[k] += dx * w * 0.5;
      f.vy[k] += dy * w * 0.5;
    }
  }
}

function sample(a: Float32Array, f: Field, x: number, y: number) {
  x = Math.max(0, Math.min(f.cols - 1.001, x));
  y = Math.max(0, Math.min(f.rows - 1.001, y));
  const i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j, k = j * f.cols + i;
  return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + f.cols] * (1 - s) + a[k + f.cols + 1] * s) * t;
}

// One frame: move everything along the velocity, then fade.
export function step(f: Field) {
  const d = new Float32Array(f.d.length), vx = new Float32Array(f.d.length), vy = new Float32Array(f.d.length);
  for (let j = 0; j < f.rows; j++) {
    for (let i = 0; i < f.cols; i++) {
      const k = j * f.cols + i, x = i - f.vx[k], y = j - f.vy[k];
      d[k] = sample(f.d, f, x, y) * 0.965;
      vx[k] = sample(f.vx, f, x, y) * 0.97;
      vy[k] = sample(f.vy, f, x, y) * 0.97 - 0.004; // slight upward drift, like smoke
    }
  }
  f.d = d; f.vx = vx; f.vy = vy;
}

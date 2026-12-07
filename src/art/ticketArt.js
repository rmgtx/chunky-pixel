// A ticket is one whole silhouette throughout the impression. The ink is
// illustrative. It never distinguishes scanned tickets from unscanned ones.
const star = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'];
const smallStar = ['..#..','#####','.###.','.###.','.#.#.'];
const paper = '#f75720', stub = '#ff9956';
const ink = [paper, '#cd4921', '#a03f21', '#733522', '#4d2c20', '#262620'];
const ease = v => Math.min(1, Math.max(0, v));

/** @param {CanvasRenderingContext2D} ctx @param {number} t @param {number} count */
export function drawTickets(ctx, t, count) {
  const n = parseInt(String(count), 10);
  if (!(n > 0)) return;
  const rows = n <= 3 ? 1 : Math.max(2, Math.round(Math.sqrt(n / 2.3)));
  const columns = Math.ceil(n / rows);
  const upright = n === 2 || n === 3;
  const w = n === 1 ? 23 : n <= 4 ? 17 : columns === 3 ? 13 : 11;
  const h = n === 1 ? 13 : n === 2 ? 11 : 9;
  const dx = upright ? h : w, dy = upright ? w : h;
  const pitch = Math.min(342 / (columns * (dx + 1.9) - 1.9), 174 / (rows * (dy + 1.55) - 1.55));
  const tear = w - (w >= 17 ? 5 : 4);
  const stamp = w <= 13 ? smallStar : star;
  const center = (stamp.length - 1) / 2;
  const step = Math.min(.43, 2.6 / n);
  const end = step * (n - 1) + .75;
  const clock = t < 0 ? end : t % (end + 2.6);
  const fresh = ease((clock - end - 2.22) / .38);
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / columns), col = i % columns;
    const across = Math.min(columns, n - row * columns);
    const x = 180 + (col - (across - 1) / 2) * (dx + 1.9) * pitch;
    const y = 97 + (row - (rows - 1) / 2) * (dy + 1.55) * pitch;
    const age = clock - i * step;
    const strike = Math.sin(Math.PI * ease((age - .08) / .24)) ** 2;
    const rebound = Math.sin(Math.PI * ease((age - .3) / .32)) ** 2;
    ctx.save();
    ctx.translate(x, y + pitch * (.47 * strike - .14 * rebound));
    if (upright) ctx.rotate(Math.PI / 2);
    const scale = pitch * (1 - .055 * strike + .013 * rebound);
    ctx.scale(scale, scale);
    const cx = Math.floor(tear / 2), cy = (h - 1) / 2;
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const side = Math.min(k, w - 1 - k), edge = Math.min(j, h - 1 - j);
      if (side + edge === 0 || side + Math.abs(j - cy) < (w > 13 ? 2 : 1) ||
          (k === tear && (edge === 0 || j % 2))) continue;
      const sx = k - cx, sy = j - cy;
      const a = upright ? -sy : sx, b = upright ? sx : sy;
      const seal = stamp[center + b]?.[center + a] === '#';
      const r = Math.hypot(sx, sy);
      const impression = ease((age - .13 - r * .025) / .055) * (1 - fresh);
      const flash = Math.abs(age - .21 - r * .04) < .07;
      ctx.fillStyle = seal && impression > 0 ? ink[Math.round(impression * 5)] :
        flash ? '#ffbc48' : k > tear ? stub : paper;
      const radius = k === tear ? .24 : seal ? .42 + .05 * impression : .42;
      ctx.beginPath();
      ctx.arc(k - (w - 1) / 2, j - cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

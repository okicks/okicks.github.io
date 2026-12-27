// The same window twice: once recopied whole on every frame, once only where it changed.
// One tile stands for 120 x 120 pixels of a 1920 x 1080 window, 4 bytes per pixel.
const W = 640, H = 360, T = 40, COLS = W / T, ROWS = H / T, TILE_BYTES = 120 * 120 * 4;
const canvases = ['whole', 'part'].map(id => document.getElementById(id));
const outputs = ['whole-out', 'part-out'].map(id => document.getElementById(id));
const button = document.getElementById('toggle');
const total = [0, 0];
let step = 0, dots = [], extra = [], running = !matchMedia('(prefers-reduced-motion: reduce)').matches, visible = true;

const css = name => { // resolves light-dark() to a real colour
  const s = document.createElement('i'); s.style.color = `var(${name})`; document.body.append(s);
  const c = getComputedStyle(s).color; s.remove(); return c;
};
let color;
const readColors = () => { color = { bg: css('--bg'), ink: css('--ink'), soft: css('--soft'), line: css('--line'), hot: css('--hot') }; };

for (const c of canvases) {
  const d = Math.min(2, window.devicePixelRatio || 1);
  c.width = W * d; c.height = H * d; c.getContext('2d').scale(d, d);
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    dots.push({ x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H, until: step + 8 });
    if (dots.length > 120) extra.push(dots.shift());
    if (!running) draw(changed());
  });
}

const barEnd = s => 200 + (s % 60) / 60 * 360;
function scene(g) {
  g.fillStyle = color.bg; g.fillRect(0, 0, W, H);
  g.fillStyle = color.line; g.fillRect(0, 0, W, 32); g.fillRect(0, 32, 152, H);
  g.fillStyle = color.soft; g.globalAlpha = .55;
  for (let i = 0; i < 6; i++) g.fillRect(20, 60 + i * 30, 70 + (i * 37) % 42, 8);
  g.globalAlpha = .4;
  [330, 380, 350, 290].forEach((w, i) => g.fillRect(200, 72 + i * 22, w, 9));
  g.globalAlpha = 1;
  g.fillStyle = color.line; g.fillRect(200, 296, 360, 8);
  g.fillStyle = color.ink; g.fillRect(200, 296, barEnd(step) - 200, 8);
  g.lineWidth = 6; g.lineCap = 'round'; g.strokeStyle = color.ink;
  g.beginPath(); g.arc(380, 220, 24, step * .7, step * .7 + 4.4); g.stroke();
  for (const d of dots) { g.beginPath(); g.arc(d.x, d.y, 6, 0, 7); g.fill(); }
}
function changed() {
  const set = new Set();
  const add = (x0, y0, x1, y1) => {
    for (let y = Math.max(0, Math.floor(y0 / T)); y <= Math.min(ROWS - 1, Math.floor(y1 / T)); y++)
      for (let x = Math.max(0, Math.floor(x0 / T)); x <= Math.min(COLS - 1, Math.floor(x1 / T)); x++) set.add(y * COLS + x);
  };
  add(353, 193, 407, 247);
  add(barEnd(step) - 6, 296, barEnd(step), 303);
  if (step % 60 === 0) add(200, 296, 560, 303);
  for (const d of [...dots, ...extra]) add(d.x - 6, d.y - 6, d.x + 6, d.y + 6);
  return set;
}
const mb = b => (b / 1e6).toLocaleString('en', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' MB';
function draw(part) {
  canvases.forEach((c, i) => {
    const g = c.getContext('2d'); scene(g);
    g.fillStyle = color.hot; g.globalAlpha = .3;
    if (i === 0) g.fillRect(0, 0, W, H);
    else for (const t of part) g.fillRect(t % COLS * T, Math.floor(t / COLS) * T, T, T);
    g.globalAlpha = 1;
    outputs[i].textContent = mb(total[i]) + ' copied';
  });
}
function tick() {
  step++;
  const old = dots.filter(d => d.until <= step);
  dots = dots.filter(d => d.until > step);
  extra.push(...old);
  const part = changed(); extra = [];
  total[0] += COLS * ROWS * TILE_BYTES; total[1] += part.size * TILE_BYTES;
  draw(part);
}
const label = () => { button.textContent = running ? 'Pause' : 'Play'; };
button.addEventListener('click', () => { running = !running; label(); });
new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(canvases[0]);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readColors(); draw(changed()); });
readColors(); label(); tick();
setInterval(() => { if (running && visible && !document.hidden) tick(); }, 200);

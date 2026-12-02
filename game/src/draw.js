// draw.js: the canvas primitives every other drawing file uses. Rounded
// panels, soft circles, speckled soil — one place, so the whole game
// shares a hand.
export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill, edge) {
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = edge;
  ctx.stroke();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function text(ctx, str, x, y, size, fill, align = 'left', weight = '600') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

export function speckle(ctx, x, y, w, h, color, n, seed) {
  ctx.fillStyle = color;
  let s = seed;
  for (let i = 0; i < n; i += 1) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const px = x + (s % 1000) / 1000 * w;
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const py = y + (s % 1000) / 1000 * h;
    ctx.fillRect(px, py, 2, 2);
  }
}

export function stripe(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < w; i += 12) ctx.fillRect(x + i, y, 6, h);
}

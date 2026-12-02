// render.js: the garden itself — sky, grass, beds, crops, the hive, the
// bees, the gardener with her watering can. Beds are the hero; every
// bed shows its crop's stage, its water and its soil at a glance.
import { PALETTE, LAYOUT, CROPS, WEATHER } from './config.js';
import { rr, panel, circle, text, speckle } from './draw.js';
import { drawPlant } from './plants.js';
import { beePositions } from './bees.js';

function soilColor(bed) {
  if (bed.fertility < 40) return PALETTE.soilPoor;
  if (bed.moisture < 30) return PALETTE.soilDry;
  return PALETTE.soilRich;
}

function drawBed(ctx, bed, index, hovered) {
  const { px, py, pw, ph } = bed;
  rr(ctx, px, py, pw, ph, 10);
  ctx.fillStyle = soilColor(bed);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.bedEdge;
  ctx.stroke();
  speckle(ctx, px + 6, py + 6, pw - 12, ph - 24, 'rgba(0,0,0,0.18)', 26, index * 31 + 7);
  if (bed.crop) {
    const crop = CROPS[bed.crop];
    drawPlant(ctx, bed.crop, px + pw / 2, py + ph / 2 - 4, 64, bed.growth, bed.pollinated, bed.aphids);
    if (bed.aphids) {
      // Aphids stall growth: say so on the bed itself, not just on hover.
      text(ctx, 'APHIDS!', px + pw / 2, py + 16, 11, '#ff6b5e', 'center', '800');
    } else if (bed.growth >= 1) {
      // Ready: a golden rim so the eye finds harvests first.
      rr(ctx, px + 2, py + 2, pw - 4, ph - 4, 8);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffd21f';
      ctx.stroke();
      text(ctx, 'READY', px + pw / 2, py + 16, 11, '#ffd21f', 'center', '800');
    }
  } else {
    text(ctx, `${index + 1}`, px + 10, py + 18, 11, 'rgba(255,248,231,0.5)', 'left', '700');
  }
  // Moisture bar along the bed's foot.
  const mw = (pw - 16) * (bed.moisture / 100);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(px + 8, py + ph - 12, pw - 16, 6);
  ctx.fillStyle = PALETTE.water;
  ctx.fillRect(px + 8, py + ph - 12, mw, 6);
  // Fertility dots on the right edge: 3 rich, 2 fair, 1 poor.
  const dots = bed.fertility >= 70 ? 3 : bed.fertility >= 40 ? 2 : 1;
  for (let i = 0; i < 3; i += 1) {
    circle(ctx, px + pw - 12, py + 16 + i * 11, 3.5, i < dots ? '#ffe9a8' : 'rgba(0,0,0,0.25)');
  }
  if (hovered) {
    rr(ctx, px - 2, py - 2, pw + 4, ph + 4, 11);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }
}

function drawHive(ctx, state, hovered) {
  const { x, y, w, h } = LAYOUT.hive;
  // A skep hive: stacked golden bands on a wooden stand.
  ctx.fillStyle = '#8a6b45';
  ctx.fillRect(x + 18, y + h - 14, w - 36, 10);
  const bands = 4;
  for (let i = 0; i < bands; i += 1) {
    const by = y + 14 + i * ((h - 34) / bands);
    const bw = w - 20 - i * 8;
    rr(ctx, x + (w - bw) / 2, by, bw, (h - 34) / bands + 4, 8);
    ctx.fillStyle = i % 2 ? PALETTE.hiveDark : PALETTE.hive;
    ctx.fill();
  }
  circle(ctx, x + w / 2, y + h - 34, 7, '#4e3421');
  text(ctx, `HIVE ${state.hiveHoney}/20`, x + w / 2, y + h + 2, 12, PALETTE.ink, 'center', '800');
  text(ctx, state.hiveHoney > 0 ? 'click to collect' : 'needs flowers', x + w / 2, y + h + 18, 11, PALETTE.inkSoft, 'center');
  if (hovered) {
    rr(ctx, x - 4, y - 4, w + 8, h + 8, 12);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }
}

function drawBee(ctx, x, y) {
  // Big enough to read at a glance when the screenshot is shrunk.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.ellipse(x - 4, y - 5, 5, 3, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 4, y - 5, 5, 3, 0.5, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x, y, 5, '#f2b705');
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(x - 1.5, y - 5, 3, 10);
  ctx.fillStyle = '#ffd21f';
  circle(ctx, x, y - 2, 1.5, '#ffd21f');
}

function drawLadybug(ctx, x, y) {
  circle(ctx, x, y, 4, '#d23c28');
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(x - 0.5, y - 4, 1, 8);
  circle(ctx, x, y - 3, 1.5, '#3a2a18');
}

function drawGardener(ctx, g, facing, can) {
  const x = g.x;
  const y = g.y;
  const k = 1.35; // a touch larger than life, so she reads at a glance
  // Soft shadow so she sits on the ground, not floats on it.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(x, y + 22 * k, 14 * k, 4 * k, 0, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8cf9e';
  ctx.beginPath();
  ctx.ellipse(x, y - 26 * k, 16 * k, 5 * k, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b96a';
  ctx.beginPath();
  ctx.arc(x, y - 28 * k, 9 * k, Math.PI, 0);
  ctx.fill();
  // Head + body (capsule, never a box-stack).
  circle(ctx, x, y - 18 * k, 8 * k, '#f2c89b');
  rr(ctx, x - 9 * k, y - 10 * k, 18 * k, 22 * k, 8 * k);
  ctx.fillStyle = '#5da24a';
  ctx.fill();
  // Legs.
  ctx.fillStyle = '#4e3421';
  ctx.fillRect(x - 7 * k, y + 12 * k, 5 * k, 10 * k);
  ctx.fillRect(x + 2 * k, y + 12 * k, 5 * k, 10 * k);
  // The watering can, always in hand.
  if (can) {
    const cx = x + (facing >= 0 ? 12 : -12) * k;
    ctx.fillStyle = '#5fb7e8';
    rr(ctx, cx - 7 * k, y - 6 * k, 14 * k, 11 * k, 3 * k);
    ctx.fill();
    ctx.strokeStyle = '#3a8fc4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + (facing >= 0 ? 7 : -7) * k, y - 2 * k);
    ctx.lineTo(cx + (facing >= 0 ? 14 : -14) * k, y - 8 * k);
    ctx.stroke();
    ctx.fillStyle = '#5fb7e8';
    circle(ctx, cx + (facing >= 0 ? 15 : -15) * k, y - 9 * k, 2 * k, '#5fb7e8');
  }
}

export function renderGarden(ctx, state, hover) {
  const W = 1280;
  const H = 720;
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 200);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Grass + path.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, LAYOUT.garden.y, LAYOUT.garden.w, LAYOUT.garden.h);
  speckle(ctx, 0, LAYOUT.garden.y, LAYOUT.garden.w, LAYOUT.garden.h, 'rgba(0,0,0,0.08)', 220, 99);
  ctx.fillStyle = PALETTE.path;
  ctx.fillRect(0, LAYOUT.garden.y + 470, LAYOUT.garden.w, 46);
  ctx.fillStyle = PALETTE.pathEdge;
  ctx.fillRect(0, LAYOUT.garden.y + 470, LAYOUT.garden.w, 3);
  ctx.fillRect(0, LAYOUT.garden.y + 513, LAYOUT.garden.w, 3);
  // Wildflower strip along the bottom.
  for (let i = 0; i < 14; i += 1) {
    const fx = 30 + i * 64;
    const fy = 700 - ((i * 37) % 18);
    const colors = ['#ffffff', '#ff9f1c', '#9b7ede', '#ffd21f'];
    circle(ctx, fx, fy, 5, colors[i % 4]);
    circle(ctx, fx, fy, 2, '#ffd21f');
  }
  // Weather tint over the garden.
  const tint = WEATHER[state.weather].tint;
  if (tint) {
    ctx.fillStyle = tint;
    ctx.globalAlpha = 0.16;
    ctx.fillRect(0, LAYOUT.garden.y, LAYOUT.garden.w, LAYOUT.garden.h);
    ctx.globalAlpha = 1;
  }
  // Beds.
  state.beds.forEach((bed, i) => drawBed(ctx, bed, i, hover && hover.bed === i));
  // Hive.
  drawHive(ctx, state, hover && hover.hive);
  // Ladybugs near blooming marigolds.
  for (const bed of state.beds) {
    if (bed.crop === 'marigold' && bed.growth >= 1) {
      drawLadybug(ctx, bed.px + bed.pw - 24, bed.py + bed.ph - 22);
    }
  }
  // Bees.
  for (const b of beePositions(state, state.time)) drawBee(ctx, b.x, b.y);
  // Gardener.
  drawGardener(ctx, state.gardener, state.facing || 1, true);
}

export function hiveAt(x, y) {
  const h = LAYOUT.hive;
  return x >= h.x - 6 && x <= h.x + h.w + 6 && y >= h.y - 6 && y <= h.y + h.h + 6;
}

export function bedAt(x, y, state) {
  for (let i = 0; i < state.beds.length; i += 1) {
    const b = state.beds[i];
    if (x >= b.px && x <= b.px + b.pw && y >= b.py && y <= b.py + b.ph) return i;
  }
  return -1;
}

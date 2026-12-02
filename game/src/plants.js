// plants.js: one drawing per crop, recognisable at every stage. Growth 0
// is a sprout, 0.5 a young plant, 1 the full crop with its fruit or
// flower. A pollinated crop gets a golden sparkle; an aphid-infested one
// gets dark dots. All art is code-drawn (no image files).
import { CROPS } from './config.js';
import { circle } from './draw.js';

// Draw one crop at (cx, cy) — the bed centre — at the given size and
// growth stage. `pollinated` adds a sparkle, `aphids` dark dots.
export function drawPlant(ctx, key, cx, cy, size, growth, pollinated, aphids) {
  const crop = CROPS[key];
  const s = size;
  const soilY = cy + s * 0.32;
  if (growth < 0.25) {
    // Sprout: two small leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, soilY);
    ctx.quadraticCurveTo(cx - s * 0.16, soilY - s * 0.18, cx - s * 0.22, soilY - s * 0.3);
    ctx.moveTo(cx, soilY);
    ctx.quadraticCurveTo(cx + s * 0.16, soilY - s * 0.18, cx + s * 0.22, soilY - s * 0.3);
    ctx.stroke();
    return;
  }
  if (growth < 0.6) {
    // Young plant: stem + leaves, no fruit yet.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, soilY);
    ctx.lineTo(cx, soilY - s * 0.42);
    ctx.stroke();
    circle(ctx, cx - s * 0.14, soilY - s * 0.22, s * 0.11, crop.leaf);
    circle(ctx, cx + s * 0.14, soilY - s * 0.3, s * 0.11, crop.leaf);
    circle(ctx, cx, soilY - s * 0.44, s * 0.08, crop.leaf);
    return;
  }
  // Full plant: stem, leaves, then the crop's own fruit/flower.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, soilY);
  ctx.lineTo(cx, soilY - s * 0.5);
  ctx.stroke();
  circle(ctx, cx - s * 0.18, soilY - s * 0.26, s * 0.13, crop.leaf);
  circle(ctx, cx + s * 0.18, soilY - s * 0.34, s * 0.13, crop.leaf);
  drawFruit(ctx, key, crop, cx, soilY - s * 0.52, s, growth);
  if (pollinated) {
    ctx.fillStyle = '#ffd21f';
    for (const [dx, dy] of [[-0.3, -0.62], [0.28, -0.68], [0, -0.78]]) {
      star(ctx, cx + dx * s, soilY + dy * s, 4);
    }
  }
  if (aphids) {
    ctx.fillStyle = '#2b1c12';
    circle(ctx, cx - s * 0.1, soilY - s * 0.4, 3, '#2b1c12');
    circle(ctx, cx + s * 0.12, soilY - s * 0.3, 3, '#2b1c12');
    circle(ctx, cx, soilY - s * 0.2, 2.5, '#2b1c12');
  }
}

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffd21f';
  ctx.stroke();
}

function drawFruit(ctx, key, crop, cx, cy, s, growth) {
  const ripe = growth >= 1;
  switch (key) {
    case 'radish':
      circle(ctx, cx, cy + s * 0.08, s * 0.16, crop.color);
      ctx.strokeStyle = '#4e8f3a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.06);
      ctx.lineTo(cx, cy - s * 0.2);
      ctx.stroke();
      break;
    case 'lettuce':
      circle(ctx, cx, cy, s * 0.2, crop.color);
      circle(ctx, cx - s * 0.08, cy - s * 0.06, s * 0.12, '#8fd45e');
      break;
    case 'carrot':
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.1, cy - s * 0.08);
      ctx.lineTo(cx + s * 0.1, cy - s * 0.08);
      ctx.lineTo(cx, cy + s * 0.22);
      ctx.closePath();
      ctx.fill();
      break;
    case 'pumpkin':
      circle(ctx, cx, cy + s * 0.04, s * 0.2, crop.color);
      ctx.strokeStyle = '#c96a12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.14);
      ctx.lineTo(cx, cy - s * 0.26);
      ctx.stroke();
      break;
    case 'daisy':
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3;
        circle(ctx, cx + Math.cos(a) * s * 0.14, cy + Math.sin(a) * s * 0.14, s * 0.08, '#ffffff');
      }
      circle(ctx, cx, cy, s * 0.09, '#ffd21f');
      break;
    case 'marigold':
      circle(ctx, cx, cy, s * 0.16, crop.color);
      circle(ctx, cx, cy, s * 0.08, '#ff7b00');
      break;
    case 'lavender':
      ctx.strokeStyle = '#7a5fc0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.1);
      ctx.lineTo(cx, cy - s * 0.18);
      ctx.stroke();
      circle(ctx, cx - s * 0.05, cy - s * 0.1, s * 0.06, crop.color);
      circle(ctx, cx + s * 0.05, cy - s * 0.16, s * 0.06, crop.color);
      circle(ctx, cx, cy - s * 0.22, s * 0.06, '#b9a5ec');
      break;
    case 'sunflower':
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4;
        circle(ctx, cx + Math.cos(a) * s * 0.16, cy + Math.sin(a) * s * 0.16, s * 0.07, crop.color);
      }
      circle(ctx, cx, cy, s * 0.11, '#7a4a12');
      break;
    default:
      circle(ctx, cx, cy, s * 0.14, crop.color);
  }
  if (!ripe) {
    // Not quite ripe: a pale tint over the fruit.
    ctx.fillStyle = 'rgba(255,248,231,0.45)';
    circle(ctx, cx, cy, s * 0.16, 'rgba(255,248,231,0.45)');
  }
}

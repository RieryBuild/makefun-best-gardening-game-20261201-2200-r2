// effects.js: the small joys — harvest bursts, floating "+2" coins, and
// the gardener's speech bubble. Pure functions of time; nothing here
// touches the world state.
export function makeEffects() {
  const bursts = [];
  const floats = [];
  let say = null;
  let sayUntil = 0;

  function burst(x, y, color) {
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      bursts.push({ x, y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60 - 30, life: 0.6, color });
    }
  }

  function floatText(x, y, str, color = '#2e7d32') {
    floats.push({ x, y, str, color, life: 1.1 });
  }

  function speak(text, now) {
    say = text;
    sayUntil = now + 2.2;
  }

  function update(dt, now) {
    for (const b of bursts) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 120 * dt;
      b.life -= dt;
    }
    for (let i = bursts.length - 1; i >= 0; i -= 1) if (bursts[i].life <= 0) bursts.splice(i, 1);
    for (const f of floats) {
      f.y -= 26 * dt;
      f.life -= dt;
    }
    for (let i = floats.length - 1; i >= 0; i -= 1) if (floats[i].life <= 0) floats.splice(i, 1);
    if (say && now > sayUntil) say = null;
  }

  function draw(ctx, now) {
    for (const b of bursts) {
      ctx.globalAlpha = Math.max(0, b.life / 0.6);
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
    for (const f of floats) {
      ctx.globalAlpha = Math.max(0, f.life / 1.1);
      ctx.font = '700 15px system-ui, sans-serif';
      ctx.fillStyle = f.color;
      ctx.textAlign = 'center';
      ctx.fillText(f.str, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    return say;
  }

  return { burst, floatText, speak, update, draw };
}

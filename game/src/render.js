// Everything the eye sees: a painted sky that slides from morning blue to dusk
// orange to starry night, a speckled block meadow, the sprout-keeper, glowblooms
// that light the dark, rain, spores and fruit — and the HUD, title, pause, win
// and lose screens. All art is drawn here, in code; there are no image files.

import { AIR, ASH, BLOOM, DAY_LENGTH, GRASS, HEART, HOTBAR, LAVA, LEAF, NIGHT_START, PALETTE, SHARD, SPROUT, TILE, VIEW, WOOD } from './config.js';
import { hash2 } from './random.js';
import { MODE_LOST, MODE_PAUSED, MODE_PLAY, MODE_TITLE, MODE_WON } from './game.js';

const SKY = [
  { t: 0, top: '#8ec9ee', mid: '#cfeefb', bot: '#eaf7d8' },
  { t: 0.5, top: '#7fb8e8', mid: '#bfe6f7', bot: '#dff3c8' },
  { t: 0.62, top: '#f2a35e', mid: '#f7c98b', bot: '#fbe3b8' },
  { t: 0.67, top: '#3a4a7a', mid: '#7a5a8a', bot: '#c98a6a' },
  { t: 0.72, top: '#0d1330', mid: '#1c2340', bot: '#2c3355' },
  { t: 1, top: '#0d1330', mid: '#1c2340', bot: '#2c3355' },
];

function lerpColor(a, b, f) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * f)).join(',')})`;
}

function skyAt(phase) {
  let a = SKY[0];
  let b = SKY[SKY.length - 1];
  for (let i = 0; i < SKY.length - 1; i += 1) {
    if (phase >= SKY[i].t && phase <= SKY[i + 1].t) {
      a = SKY[i];
      b = SKY[i + 1];
      break;
    }
  }
  const f = b.t === a.t ? 0 : (phase - a.t) / (b.t - a.t);
  return { top: lerpColor(a.top, b.top, f), mid: lerpColor(a.mid, b.mid, f), bot: lerpColor(a.bot, b.bot, f) };
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;

  function drawBlock(world, x, y, camX, camY, time, night) {
    const id = world.get(x, y);
    if (id === AIR) return;
    const px = x * TILE - camX;
    const py = y * TILE - camY;
    const h1 = hash2(x, y);
    const h2 = hash2(x + 31, y + 17);
    const pal = PALETTE[id];
    if (id === SPROUT || id === BLOOM || id === HEART) {
      drawPlant(world, x, y, px, py, time, night);
      return;
    }
    if (id === SHARD) {
      const pulse = 0.75 + 0.25 * Math.sin(time * 3 + x);
      ctx.fillStyle = `rgba(255, 201, 60, ${0.25 * pulse})`;
      ctx.fillRect(px - 4, py - 4, TILE + 8, TILE + 8);
      ctx.fillStyle = '#ffc93c';
      ctx.beginPath();
      ctx.moveTo(px + 16, py + 4);
      ctx.lineTo(px + 27, py + 16);
      ctx.lineTo(px + 16, py + 28);
      ctx.lineTo(px + 5, py + 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.moveTo(px + 16, py + 9);
      ctx.lineTo(px + 22, py + 16);
      ctx.lineTo(px + 16, py + 23);
      ctx.lineTo(px + 10, py + 16);
      ctx.closePath();
      ctx.fill();
      return;
    }
    if (id === LAVA) {
      const wob = Math.sin(time * 2 + x * 1.3 + y) * 2;
      ctx.fillStyle = '#e2541c';
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = '#ff9a3c';
      ctx.fillRect(px + 3, py + 4 + wob, TILE - 6, 5);
      ctx.fillStyle = '#ffd23c';
      ctx.fillRect(px + 8 + h1 * 10, py + 16 + wob, 5, 5);
      ctx.fillRect(px + 18 - h2 * 8, py + 22 - wob, 4, 4);
      return;
    }
    if (!pal) return;
    ctx.fillStyle = pal[1];
    ctx.fillRect(px, py, TILE, TILE);
    // Speckles: darker and lighter flecks, fixed per tile.
    ctx.fillStyle = pal[2];
    ctx.fillRect(px + 4 + h1 * 18, py + 6 + h2 * 16, 4, 4);
    ctx.fillRect(px + 18 - h1 * 10, py + 20 - h2 * 8, 3, 3);
    ctx.fillStyle = pal[0];
    ctx.fillRect(px + 8 + h2 * 12, py + 3 + h1 * 6, 5, 3);
    if (id === GRASS) {
      ctx.fillStyle = pal[0];
      ctx.fillRect(px, py, TILE, 9);
      ctx.fillStyle = pal[2];
      ctx.fillRect(px + 6, py + 9, 3, 5);
      ctx.fillRect(px + 20, py + 9, 3, 4);
    }
    if (id === WOOD) {
      ctx.fillStyle = pal[2];
      ctx.fillRect(px + 7, py, 2, TILE);
      ctx.fillRect(px + 22, py, 2, TILE);
      ctx.fillStyle = pal[0];
      ctx.fillRect(px, py, TILE, 3);
    }
    if (id === LEAF) {
      ctx.fillStyle = pal[0];
      ctx.beginPath();
      ctx.arc(px + 10 + h1 * 10, py + 10 + h2 * 10, 7, 0, Math.PI * 2);
      ctx.arc(px + 22 - h1 * 8, py + 20 - h2 * 6, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (id === ASH) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(px + 5 + h1 * 14, py + 8, 4, 4);
      ctx.fillRect(px + 18, py + 20 - h2 * 8, 3, 3);
    }
  }

  /** A plant cell: sprout by stage, bloom flower, or the golden heartbloom. */
  function drawPlant(world, x, y, px, py, time, night) {
    const id = world.get(x, y);
    const stage = world.getStage(x, y);
    const sway = Math.sin(time * 1.5 + x * 0.7) * 2;
    const baseY = py + TILE;
    if (id === SPROUT) {
      const tall = 8 + stage * 7;
      ctx.strokeStyle = stage === 0 ? '#7ec850' : '#4f9a3a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + 16, baseY);
      ctx.quadraticCurveTo(px + 16 + sway, baseY - tall * 0.6, px + 16 + sway * 1.5, baseY - tall);
      ctx.stroke();
      ctx.fillStyle = '#5da83c';
      const leafR = 3 + stage * 2;
      ctx.beginPath();
      ctx.ellipse(px + 10 + sway, baseY - tall * 0.7, leafR + 2, leafR, -0.6, 0, Math.PI * 2);
      ctx.ellipse(px + 22 + sway, baseY - tall * 0.55, leafR + 2, leafR, 0.6, 0, Math.PI * 2);
      ctx.fill();
      if (stage === 2) {
        ctx.fillStyle = '#ff9ff3';
        ctx.beginPath();
        ctx.arc(px + 16 + sway * 1.5, baseY - tall - 3, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    const golden = id === HEART;
    const size = golden ? 10 + stage * 3 : 7 + stage * 2;
    const petal = golden ? '#ffd94a' : '#ff9ff3';
    const glow = golden || stage === 2;
    ctx.strokeStyle = golden ? '#c9a227' : '#4f9a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px + 16, baseY);
    ctx.quadraticCurveTo(px + 16 + sway, baseY - 14, px + 16 + sway * 1.5, baseY - 22);
    ctx.stroke();
    if (glow && night) {
      const g = ctx.createRadialGradient(px + 16, baseY - 26, 2, px + 16, baseY - 26, golden ? 70 : 46);
      g.addColorStop(0, golden ? 'rgba(255,217,74,0.5)' : 'rgba(255,159,243,0.45)');
      g.addColorStop(1, 'rgba(255,159,243,0)');
      ctx.fillStyle = g;
      ctx.fillRect(px + 16 - 70, baseY - 96, 140, 140);
    }
    ctx.fillStyle = petal;
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2 + Math.sin(time + x) * 0.05;
      ctx.beginPath();
      ctx.arc(px + 16 + Math.cos(a) * size * 0.55 + sway, baseY - 26 + Math.sin(a) * size * 0.55, size * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = golden ? '#fff3b0' : '#fff';
    ctx.beginPath();
    ctx.arc(px + 16 + sway, baseY - 26, size * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlayer(game, time) {
    const b = game.player.body;
    const px = b.x * TILE - game.camera.x;
    const py = b.y * TILE - game.camera.y;
    const bob = b.onGround && b.vx !== 0 ? Math.sin(time * 12) * 2 : 0;
    const w = TILE * 0.75;
    const hgt = TILE * 1.7;
    // Boots and green overalls.
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(px + 3, py + hgt - 7 + bob, 9, 7);
    ctx.fillRect(px + w - 12, py + hgt - 7 - bob, 9, 7);
    ctx.fillStyle = '#3f7a34';
    ctx.fillRect(px + 2, py + 22, w - 4, hgt - 28);
    ctx.fillStyle = '#f2c98a';
    ctx.fillRect(px + 4, py + 8, w - 8, 16);
    // Straw hat.
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath();
    ctx.ellipse(px + w / 2, py + 9, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(px + w / 2 - 8, py - 1, 16, 9);
    ctx.fillStyle = '#4f9a3a';
    ctx.fillRect(px + w / 2 - 8, py + 6, 16, 3);
    // Eyes, looking the way Pip faces.
    ctx.fillStyle = '#222';
    const look = b.facing * 2;
    ctx.fillRect(px + w / 2 - 6 + look, py + 13, 3, 4);
    ctx.fillRect(px + w / 2 + 3 + look, py + 13, 3, 4);
    // Seed pouch on the back.
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(px + (b.facing > 0 ? 0 : w - 7), py + 26, 7, 10);
  }

  function drawSky(game, time) {
    const phase = game.run.dayTime / DAY_LENGTH;
    const sky = skyAt(phase);
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    grad.addColorStop(0, sky.top);
    grad.addColorStop(0.55, sky.mid);
    grad.addColorStop(1, sky.bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    // Sun by day, moon by night, arcing across the sky.
    const arc = phase * Math.PI;
    const sx = 120 + phase * (VIEW.width - 240);
    const sy = 150 - Math.sin(arc) * 110;
    if (phase < 0.67) {
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath();
      ctx.arc(sx, sy, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,217,74,0.35)';
      ctx.beginPath();
      ctx.arc(sx, sy, 48, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#f4f1de';
      ctx.beginPath();
      ctx.arc(sx, sy, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d8d2b8';
      ctx.beginPath();
      ctx.arc(sx - 8, sy - 4, 6, 0, Math.PI * 2);
      ctx.arc(sx + 7, sy + 6, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Stars after dusk.
    if (phase > 0.66) {
      const alpha = Math.min(1, (phase - 0.66) * 8);
      ctx.fillStyle = `rgba(255,255,255,${0.8 * alpha})`;
      for (let i = 0; i < 70; i += 1) {
        const sx2 = hash2(i, 3) * VIEW.width;
        const sy2 = hash2(i, 7) * 300;
        const tw = 0.5 + 0.5 * Math.sin(time * 2 + i);
        ctx.globalAlpha = alpha * tw;
        ctx.fillRect(sx2, sy2, 2, 2);
      }
      ctx.globalAlpha = 1;
    }
    // Parallax hills, two ridges.
    ctx.fillStyle = 'rgba(90,140,90,0.35)';
    ctx.beginPath();
    ctx.moveTo(0, 470);
    for (let x = 0; x <= VIEW.width; x += 40) ctx.lineTo(x, 450 + Math.sin((x + game.camera.x * 0.3) * 0.008) * 26);
    ctx.lineTo(VIEW.width, VIEW.height);
    ctx.lineTo(0, VIEW.height);
    ctx.closePath();
    ctx.fill();
  }

  function drawHud(game, best) {
    const { run } = game;
    ctx.textBaseline = 'alphabetic';
    // Top bar.
    ctx.fillStyle = 'rgba(12,20,14,0.55)';
    ctx.fillRect(0, 0, VIEW.width, 52);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = '#ffd94a';
    ctx.fillText(`☀ ${run.shards} / 8 sunshards`, 18, 34);
    const heartStage = run.heartGrown ? '✿ BLOOMED' : run.heartPlanted ? '✿ growing…' : run.carried.heartseed > 0 ? '✿ heartseed ready (H)' : '✿ heartseed planted';
    ctx.fillStyle = run.heartGrown ? '#ffd94a' : '#ff9ff3';
    ctx.fillText(heartStage, 250, 34);
    ctx.fillStyle = '#fff';
    ctx.fillText(`Score ${run.score}`, 560, 34);
    // Day/night dial.
    const phase = run.dayTime / DAY_LENGTH;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(760, 20, 220, 10);
    ctx.fillStyle = phase < 0.67 ? '#ffd94a' : '#8fa8ff';
    ctx.fillRect(760, 20, 220 * phase, 10);
    ctx.fillStyle = '#fff';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(phase < 0.67 ? '☀ Day — plants grow' : '☾ Night — blight spores fall', 760, 48);
    if (run.raining) {
      ctx.fillStyle = '#9fd8ff';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillText('🌧 Rain — growth ×2.5', 1010, 34);
    }
    if (best > 0) {
      ctx.fillStyle = '#fff';
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillText(`Best ${best}`, 1180 - ctx.measureText(`Best ${best}`).width, 34);
    }
    // Toast message.
    if (run.messageT > 0 && run.message) {
      ctx.font = 'bold 22px system-ui, sans-serif';
      const wMsg = ctx.measureText(run.message).width;
      ctx.fillStyle = 'rgba(12,20,14,0.65)';
      ctx.fillRect(VIEW.width / 2 - wMsg / 2 - 14, 62, wMsg + 28, 36);
      ctx.fillStyle = '#fff';
      ctx.fillText(run.message, VIEW.width / 2 - wMsg / 2, 88);
    }
    // Hotbar.
    const slotW = 64;
    const total = HOTBAR.length * slotW + (HOTBAR.length - 1) * 6;
    let hx = (VIEW.width - total) / 2;
    const hy = VIEW.height - 74;
    HOTBAR.forEach((entry, i) => {
      const count = run.carried[entry.pile];
      ctx.fillStyle = i === run.slot ? 'rgba(255,217,74,0.9)' : 'rgba(12,20,14,0.6)';
      ctx.fillRect(hx - 2, hy - 2, slotW + 4, slotW + 4);
      ctx.fillStyle = '#1c2b1c';
      ctx.fillRect(hx, hy, slotW, slotW);
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(entry.label, hx + 6, hy + 17);
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(`×${count}`, hx + 6, hy + 46);
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillStyle = '#cfe8c9';
      ctx.fillText(`${i + 1}`, hx + slotW - 15, hy + 46);
      hx += slotW + 6;
    });
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText('A/D move · W jump · mouse aim · left-click dig · right-click plant/place · H heartseed · P pause', 18, VIEW.height - 12);
  }

  function drawOverlay(game, best) {
    const { run } = game;
    ctx.fillStyle = 'rgba(10,16,12,0.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    if (run.mode === MODE_TITLE) {
      ctx.fillStyle = '#8fd35a';
      ctx.font = 'bold 84px system-ui, sans-serif';
      ctx.fillText('SEEDBLOOM', VIEW.width / 2, 190);
      ctx.fillStyle = '#fff';
      ctx.font = '30px system-ui, sans-serif';
      ctx.fillText('Plant the world. Grow your way home.', VIEW.width / 2, 240);
      ctx.font = '21px system-ui, sans-serif';
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText('Dig 8 sunshards from the deep — then plant the golden heartseed (H)', VIEW.width / 2, 300);
      ctx.fillText('and tend it until the Heartbloom opens. Seeds grow into trees;', VIEW.width / 2, 330);
      ctx.fillText('rain hurries them; at night, blight spores wither what they touch.', VIEW.width / 2, 360);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText('Press SPACE or click to play', VIEW.width / 2, 430);
      ctx.font = '19px system-ui, sans-serif';
      ctx.fillStyle = '#cfe8c9';
      ctx.fillText('A/D or ← → move · W / Space jump · mouse aims · left-click digs · right-click plants & places · 1–5 hotbar · P pause', VIEW.width / 2, 480);
      if (best > 0) {
        ctx.fillStyle = '#ffd94a';
        ctx.font = 'bold 20px system-ui, sans-serif';
        ctx.fillText(`Best time: ${best}s`, VIEW.width / 2, 520);
      }
    } else if (run.mode === MODE_WON) {
      ctx.fillStyle = '#ffd94a';
      ctx.font = 'bold 64px system-ui, sans-serif';
      ctx.fillText('THE HEARTBLOOM SINGS!', VIEW.width / 2, 240);
      ctx.fillStyle = '#fff';
      ctx.font = '26px system-ui, sans-serif';
      ctx.fillText(`8 sunshards · ${run.trees} trees grown · ${run.blooms} blooms · score ${run.score}`, VIEW.width / 2, 300);
      ctx.fillText(`Finished in ${Math.floor(run.time)}s — the meadow is yours.`, VIEW.width / 2, 340);
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText('Press SPACE or click to grow another meadow', VIEW.width / 2, 420);
    } else if (run.mode === MODE_LOST) {
      ctx.fillStyle = '#ff7a4d';
      ctx.font = 'bold 64px system-ui, sans-serif';
      ctx.fillText('BURNED IN THE LAVA', VIEW.width / 2, 240);
      ctx.fillStyle = '#fff';
      ctx.font = '26px system-ui, sans-serif';
      ctx.fillText(`You carried ${run.shards} of 8 sunshards · score ${run.score}`, VIEW.width / 2, 300);
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText('Press SPACE or click to try again', VIEW.width / 2, 380);
    } else if (run.mode === MODE_PAUSED) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 56px system-ui, sans-serif';
      ctx.fillText('PAUSED', VIEW.width / 2, 300);
      ctx.font = '22px system-ui, sans-serif';
      ctx.fillText('Press P or SPACE to keep growing', VIEW.width / 2, 350);
    }
    ctx.textAlign = 'left';
  }

  function draw(game, mouse, best) {
    const { run, world, camera } = game;
    const time = run.time;
    drawSky(game, time);
    const x0 = Math.max(0, Math.floor(camera.x / TILE) - 1);
    const x1 = Math.min(world.width - 1, Math.ceil((camera.x + VIEW.width) / TILE) + 1);
    const y0 = Math.max(0, Math.floor(camera.y / TILE) - 1);
    const y1 = Math.min(world.height - 1, Math.ceil((camera.y + VIEW.height) / TILE) + 1);
    const night = game.isNight();
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) drawBlock(world, x, y, camera.x, camera.y, time, night);
    }
    // Night darkens everything that is not glowing.
    if (night) {
      ctx.fillStyle = 'rgba(8,12,38,0.42)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    }
    // Floating glowfruit.
    for (const f of game.plants.fruits) {
      const fx = f.x * TILE - camera.x;
      const fy = (f.y + Math.sin(f.t * 3) * 0.12) * TILE - camera.y;
      const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 18);
      g.addColorStop(0, 'rgba(255,159,243,0.8)');
      g.addColorStop(1, 'rgba(255,159,243,0)');
      ctx.fillStyle = g;
      ctx.fillRect(fx - 18, fy - 18, 36, 36);
      ctx.fillStyle = '#ff9ff3';
      ctx.beginPath();
      ctx.arc(fx, fy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Blight spores.
    for (const s of game.plants.spores) {
      const sx = s.x * TILE - camera.x;
      const sy = s.y * TILE - camera.y;
      ctx.fillStyle = '#b06fd8';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(176,111,216,0.4)';
      ctx.beginPath();
      ctx.arc(sx, sy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    // Rain streaks.
    if (run.raining) {
      ctx.strokeStyle = 'rgba(180,220,255,0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 90; i += 1) {
        const rx = hash2(i, Math.floor(time * 9)) * VIEW.width;
        const ry = (hash2(i, 11) * VIEW.height + time * 420) % VIEW.height;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 16);
        ctx.stroke();
      }
    }
    // Particles.
    for (const p of game.particles) {
      ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x * 1 - camera.x, p.y * 1 - camera.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    drawPlayer(game, time);
    // Mouse cell highlight.
    if (run.mode === MODE_PLAY && mouse) {
      const cell = game.cellAt(mouse.x, mouse.y);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2;
      ctx.strokeRect(cell.x * TILE - camera.x + 1, cell.y * TILE - camera.y + 1, TILE - 2, TILE - 2);
    }
    if (run.mode !== MODE_TITLE) drawHud(game, best);
    if (run.mode !== MODE_PLAY) drawOverlay(game, best);
  }

  return { draw };
}

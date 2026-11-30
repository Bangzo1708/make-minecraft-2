// The twist: the living world. Seeds planted in soil grow, stage by stage, into
// blocks — a sprout becomes a wood-and-leaf tree crowned with a glowbloom, a
// bloomseed becomes a glow flower that ripens fruit, and the one golden heartseed
// becomes the Heartbloom the run is about. Rain hurries every plant along. At
// night blight spores drift down and wither whatever green they land on, so a
// garden has to be tended, not just planted.

import { AIR, ASH, BLOOM, DIRT, GRASS, GROW_STAGE, HEART, LEAF, RAIN_GROWTH, SPORE_EVERY, SPROUT, WOOD } from './config.js';
import { hash2 } from './random.js';

export function createPlants(world, random) {
  const w = world.width;
  const h = world.height;
  const timer = new Float32Array(w * h);
  const spores = [];
  const fruits = [];
  let sporeClock = SPORE_EVERY;
  let fruitClock = 0;

  const index = (x, y) => y * w + x;

  /** Is the cell below `x, y` soil a plant can root in? */
  function rooted(x, y) {
    const below = world.get(x, y + 1);
    return below === GRASS || below === DIRT || below === WOOD;
  }

  /** Grow a sprout at its final stage into a tree of wood, leaf and one bloom. */
  function becomeTree(x, y) {
    const height = 3 + Math.floor(hash2(x, y) * 3);
    for (let dy = 1; dy <= height; dy += 1) {
      if (world.get(x, y - dy) !== AIR) return false;
    }
    for (let dy = 1; dy <= height; dy += 1) world.set(x, y - dy, WOOD);
    const top = y - height;
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        if (Math.abs(dx) === 2 && dy === 1) continue;
        if (world.get(x + dx, top + dy) === AIR) world.set(x + dx, top + dy, LEAF);
      }
    }
    if (world.get(x, top - 1) === AIR) {
      world.set(x, top - 1, BLOOM);
      world.setStage(x, top - 1, 2);
    }
    world.set(x, y, WOOD);
    return true;
  }

  /** One growth tick for every plant cell. `env` carries { raining, onEvent }. */
  function grow(dt, env) {
    const rate = env.raining ? RAIN_GROWTH : 1;
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const id = world.get(x, y);
        if (id !== SPROUT && id !== BLOOM && id !== HEART) continue;
        if (!rooted(x, y) && id !== HEART) {
          // Uprooted: the plant dies back to ash.
          world.set(x, y, ASH);
          world.setStage(x, y, 0);
          env.onEvent('wither', x, y);
          continue;
        }
        const i = index(x, y);
        timer[i] += dt * rate * (id === HEART ? 0.5 : 1);
        if (timer[i] < GROW_STAGE) continue;
        timer[i] = 0;
        const stage = world.getStage(x, y);
        if (id === SPROUT && stage >= 2) {
          if (becomeTree(x, y)) env.onEvent('tree', x, y);
          else world.setStage(x, y, 2);
        } else if (id === BLOOM && stage >= 2) {
          world.setStage(x, y, 2);
        } else if (id === HEART && stage >= 3) {
          env.onEvent('heart', x, y);
        } else {
          world.setStage(x, y, Math.min(stage + 1, id === HEART ? 3 : 2));
          if (id === BLOOM && world.getStage(x, y) === 2) env.onEvent('bloom', x, y);
        }
      }
    }
  }

  /** A blight spore drifts down from the sky; what it lands on withers to ash. */
  function updateSpores(dt, env) {
    sporeClock -= dt;
    if (sporeClock <= 0) {
      sporeClock = SPORE_EVERY * (0.7 + random() * 0.6);
      spores.push({ x: 2 + random() * (w - 4), y: -1, drift: (random() - 0.5) * 1.2 });
    }
    for (let i = spores.length - 1; i >= 0; i -= 1) {
      const s = spores[i];
      s.y += dt * 2.2;
      s.x += s.drift * dt + Math.sin(s.y * 2 + i) * 0.15 * dt;
      const cx = Math.floor(s.x);
      const cy = Math.floor(s.y);
      if (cy >= h - 1) {
        spores.splice(i, 1);
        continue;
      }
      const id = world.get(cx, cy);
      if (id === SPROUT || id === BLOOM || id === LEAF) {
        world.set(cx, cy, ASH);
        world.setStage(cx, cy, 0);
        env.onEvent('wither', cx, cy);
        spores.splice(i, 1);
      } else if (id !== AIR) {
        spores.splice(i, 1);
      }
    }
  }

  /** Ripe glowblooms drop a floating fruit the player can walk into and eat. */
  function updateFruits(dt) {
    fruitClock -= dt;
    if (fruitClock <= 0) {
      fruitClock = 9;
      for (let tries = 0; tries < 12; tries += 1) {
        const x = 2 + Math.floor(random() * (w - 4));
        const y = 2 + Math.floor(random() * (h - 6));
        if (world.get(x, y) === BLOOM && world.getStage(x, y) === 2 && world.get(x, y - 1) === AIR) {
          fruits.push({ x: x + 0.5, y: y - 0.6, t: 0 });
          break;
        }
      }
    }
    for (let i = fruits.length - 1; i >= 0; i -= 1) {
      fruits[i].t += dt;
      if (fruits[i].t > 14) fruits.splice(i, 1);
    }
  }

  function clearNight() {
    spores.length = 0;
  }

  return { grow, updateSpores, updateFruits, clearNight, spores, fruits, rooted };
}

// The block grid: generation from a seed (rolling meadow, a dirt crust over stone,
// sand pockets, eight sunshards buried deep, lava pools at the bottom, and a few
// wild sprouts and glowblooms already growing on the surface), reading and writing
// cells, digging and placing. Growth itself lives in plants.js; this file only
// holds the ground the plants grow out of.

import { AIR, ASH, BEDROCK, BLOOM, DIRT, GRASS, HEART, LAVA, LAVA_POOLS, SAND, SHARD, SHARDS, SPROUT, STONE, WORLD } from './config.js';

export function createWorld(random) {
  const w = WORLD.width;
  const h = WORLD.height;
  const cells = new Uint8Array(w * h);
  // Growth stage per cell (0-3) for SPROUT / BLOOM / HEART cells; 0 elsewhere.
  const stage = new Uint8Array(w * h);
  const state = { cells, stage, shards: [], surface: new Int16Array(w) };

  const index = (x, y) => y * w + x;
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  const get = (x, y) => (inside(x, y) ? cells[index(x, y)] : BEDROCK);
  const set = (x, y, id) => {
    if (inside(x, y)) cells[index(x, y)] = id;
  };
  const getStage = (x, y) => (inside(x, y) ? stage[index(x, y)] : 0);
  const setStage = (x, y, s) => {
    if (inside(x, y)) stage[index(x, y)] = s;
  };
  const solid = (x, y) => {
    const id = get(x, y);
    return id !== AIR && id !== LAVA && id !== SPROUT && id !== BLOOM && id !== HEART;
  };

  function generate() {
    cells.fill(AIR);
    stage.fill(0);
    state.shards.length = 0;
    let ground = WORLD.surface;
    for (let x = 0; x < w; x += 1) {
      ground += Math.round((random() - 0.5) * 2.4);
      ground = Math.max(WORLD.surface - 4, Math.min(WORLD.surface + 4, ground));
      state.surface[x] = ground;
      for (let y = ground; y < h; y += 1) {
        const depth = y - ground;
        set(x, y, depth === 0 ? GRASS : depth < 4 ? DIRT : STONE);
      }
      set(x, h - 1, BEDROCK);
    }
    // Sand pockets just under the crust.
    for (let pocket = 0; pocket < 9; pocket += 1) {
      const cx = Math.floor(random() * w);
      const cy = state.surface[cx] + 3 + Math.floor(random() * 6);
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (get(cx + dx, cy + dy) === STONE) set(cx + dx, cy + dy, SAND);
        }
      }
    }
    // Lava pools near the bottom, each a shallow basin.
    for (let pool = 0; pool < LAVA_POOLS; pool += 1) {
      const cx = 6 + Math.floor(random() * (w - 12));
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let dy = 0; dy < 2; dy += 1) set(cx + dx, h - 3 - dy, LAVA);
      }
    }
    // The sunshards, spread across the width and buried in stone.
    for (let shard = 0; shard < SHARDS; shard += 1) {
      const x = Math.floor(((shard + 0.5) / SHARDS) * w + (random() - 0.5) * 6);
      const y = state.surface[Math.max(0, Math.min(w - 1, x))] + 8 + Math.floor(random() * (h - WORLD.surface - 15));
      set(x, y, SHARD);
      state.shards.push([x, y]);
    }
    // Wild life on the meadow: sprouts and glowblooms already growing.
    for (let x = 2; x < w - 2; x += 1) {
      const y = state.surface[x];
      if (get(x, y) !== GRASS || get(x, y - 1) !== AIR) continue;
      const roll = random();
      if (roll < 0.05) {
        set(x, y - 1, SPROUT);
        setStage(x, y - 1, 1 + Math.floor(random() * 2));
      } else if (roll < 0.09) {
        set(x, y - 1, BLOOM);
        setStage(x, y - 1, 2);
      }
    }
  }

  /** Dig the cell; returns the block that was there (grass digs out as dirt), or AIR when nothing could be dug. */
  function dig(x, y) {
    const id = get(x, y);
    if (id === AIR || id === BEDROCK || id === LAVA || !inside(x, y)) return AIR;
    set(x, y, AIR);
    setStage(x, y, 0);
    return id === GRASS ? DIRT : id;
  }

  /** Place block `id` in an empty (or plantable) cell; false when the cell is taken. */
  function place(x, y, id) {
    if (!inside(x, y) || get(x, y) !== AIR) return false;
    set(x, y, id);
    setStage(x, y, 0);
    return true;
  }

  /** The top solid cell of column x. */
  function topAt(x) {
    for (let y = 0; y < h; y += 1) if (solid(x, y)) return y;
    return h - 1;
  }

  generate();
  return { state, get, set, getStage, setStage, solid, dig, place, topAt, generate, width: w, height: h };
}

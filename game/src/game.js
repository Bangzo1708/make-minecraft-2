// The rules of a run: the world and the sprout-keeper, the seeds carried, the
// sunshards dug, the clock and the sky — day and night, rain that hurries growth,
// blight spores after dark — and how a run ends: every sunshard dug AND the
// Heartbloom grown, or the keeper burned in lava. The twist is the goal: you
// cannot win by digging alone; the golden seed has to grow.

import { AIR, ASH, BLOOM, DAY_LENGTH, DIRT, GRASS, HEART, HOTBAR, LEAF, NIGHT_START, RAIN_GAP, RAIN_LENGTH, SAND, SCORE, SHARD, SHARDS, SPROUT, STONE, TILE, VIEW, WOOD } from './config.js';
import { createWorld } from './world.js';
import { createPlants } from './plants.js';
import { createPlayer } from './player.js';

export const MODE_TITLE = 'title';
export const MODE_PLAY = 'play';
export const MODE_PAUSED = 'paused';
export const MODE_WON = 'won';
export const MODE_LOST = 'lost';

export function createGame(random) {
  const world = createWorld(random);
  let plants = createPlants(world, random);
  const player = createPlayer(world);
  const run = {
    mode: MODE_TITLE, time: 0, dayTime: 8, shards: 0, slot: 0,
    carried: { dirt: 10, stone: 0, wood: 0, seed: 3, bloomseed: 2, heartseed: 1 },
    dug: 0, placed: 0, trees: 0, blooms: 0, score: 0,
    heartPlanted: false, heartGrown: false,
    raining: false, rainIn: 30 + random() * 20, rainLeft: 0,
    message: '', messageT: 0,
  };
  const particles = [];
  const camera = { x: 0, y: 0 };

  function say(text) {
    run.message = text;
    run.messageT = 3;
  }

  function burst(x, y, color, n, speed) {
    for (let i = 0; i < n; i += 1) {
      const a = random() * Math.PI * 2;
      const v = (speed || 3) * (0.4 + random() * 0.8);
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 0.7 + random() * 0.5, t: 0, color, size: 2 + random() * 3 });
    }
  }

  function reset() {
    world.generate();
    plants = createPlants(world, random);
    player.spawn(Math.floor(world.width / 2));
    particles.length = 0;
    Object.assign(run, {
      time: 0, dayTime: 8, shards: 0, slot: 0,
      carried: { dirt: 10, stone: 0, wood: 0, seed: 3, bloomseed: 2, heartseed: 1 },
      dug: 0, placed: 0, trees: 0, blooms: 0, score: 0,
      heartPlanted: false, heartGrown: false,
      raining: false, rainIn: 30 + random() * 20, rainLeft: 0,
      message: '', messageT: 0,
    });
    follow(1);
  }

  /** Ease the camera toward the keeper, kept inside the world. */
  function follow(rate) {
    const b = player.body;
    const tx = (b.x + 0.4) * TILE - VIEW.width / 2;
    const ty = (b.y + 0.8) * TILE - VIEW.height / 2;
    camera.x += (tx - camera.x) * rate;
    camera.y += (ty - camera.y) * rate;
    camera.x = Math.max(0, Math.min(world.width * TILE - VIEW.width, camera.x));
    camera.y = Math.max(0, Math.min(world.height * TILE - VIEW.height, camera.y));
  }

  /** The cell under a point of the screen. */
  function cellAt(px, py) {
    return { x: Math.floor((px + camera.x) / TILE), y: Math.floor((py + camera.y) / TILE) };
  }

  function checkWin() {
    if (run.shards === SHARDS && run.heartGrown && run.mode === MODE_PLAY) {
      run.mode = MODE_WON;
      say('The Heartbloom sings — the meadow is yours!');
    }
  }

  function onPlantEvent(type, x, y) {
    const px = (x + 0.5) * TILE;
    const py = (y + 0.5) * TILE;
    if (type === 'tree') {
      run.trees += 1;
      run.score += SCORE.tree;
      burst(px, py - 40, '#8fd35a', 14, 3);
      say('A tree grew! +15');
    } else if (type === 'bloom') {
      run.blooms += 1;
      run.score += SCORE.bloom;
      burst(px, py, '#ff9ff3', 10, 2);
    } else if (type === 'wither') {
      burst(px, py, '#8f8f8f', 8, 2);
      say('Blight withered a plant!');
    } else if (type === 'heart' && !run.heartGrown) {
      run.heartGrown = true;
      run.score += SCORE.heart;
      burst(px, py - 30, '#ffd94a', 26, 4);
      say('The Heartbloom opened! +200');
      checkWin();
    }
  }

  function digAt(cx, cy) {
    if (!player.reaches(cx, cy)) return false;
    const wasGrown = world.get(cx, cy) === BLOOM && world.getStage(cx, cy) === 2;
    const id = world.dig(cx, cy);
    if (id === AIR) return false;
    run.dug += 1;
    burst((cx + 0.5) * TILE, (cy + 0.5) * TILE, '#c9a06a', 6, 2.5);
    if (id === SHARD) {
      run.shards += 1;
      run.score += SCORE.shard;
      say(run.shards === SHARDS ? 'Last sunshard! Now grow the Heartbloom' : `Sunshard ${run.shards} of ${SHARDS}`);
      checkWin();
    } else if (id === DIRT || id === GRASS) {
      run.carried.dirt += 1;
      if (random() < 0.25) {
        run.carried.seed += 1;
        say('Found a seed in the soil!');
      }
    } else if (id === STONE) run.carried.stone += 1;
    else if (id === SAND) run.carried.dirt += 1;
    else if (id === WOOD) run.carried.wood += 1;
    else if (id === LEAF) {
      if (random() < 0.2) run.carried.seed += 1;
    } else if (id === SPROUT) run.carried.seed += 1;
    else if (id === BLOOM) {
      run.carried.bloomseed += 1;
      if (wasGrown) {
        run.score += SCORE.fruit;
        say('Glowfruit! +25');
      }
    } else if (id === HEART) {
      run.carried.heartseed += 1;
      run.heartPlanted = false;
      run.heartGrown = false;
      say('Heartseed uprooted — plant it again');
    }
    return true;
  }

  function soilBelow(cx, cy) {
    const below = world.get(cx, cy + 1);
    return below === GRASS || below === DIRT;
  }

  function placeAt(cx, cy) {
    const entry = HOTBAR[run.slot];
    if (!entry) return false;
    if (!player.reaches(cx, cy) || player.overlaps(cx, cy)) return false;
    if (entry.id === SPROUT || entry.id === BLOOM) {
      if (run.carried[entry.pile] <= 0 || world.get(cx, cy) !== AIR || !soilBelow(cx, cy)) return false;
      if (!world.place(cx, cy, entry.id)) return false;
      world.setStage(cx, cy, 0);
      run.carried[entry.pile] -= 1;
      run.placed += 1;
      burst((cx + 0.5) * TILE, (cy + 0.5) * TILE, '#8fd35a', 8, 2);
      say(entry.id === SPROUT ? 'Seed planted — it will grow!' : 'Bloomseed planted — it glows at night');
      return true;
    }
    if (run.carried[entry.pile] <= 0) return false;
    if (!world.place(cx, cy, entry.id)) return false;
    run.carried[entry.pile] -= 1;
    run.placed += 1;
    return true;
  }

  function plantHeart(cx, cy) {
    if (run.carried.heartseed <= 0 || run.heartPlanted) return false;
    if (!player.reaches(cx, cy) || world.get(cx, cy) !== AIR || !soilBelow(cx, cy)) return false;
    world.set(cx, cy, HEART);
    world.setStage(cx, cy, 0);
    run.carried.heartseed -= 1;
    run.heartPlanted = true;
    burst((cx + 0.5) * TILE, (cy + 0.5) * TILE, '#ffd94a', 16, 3);
    say('Heartseed planted — tend it until it blooms!');
    return true;
  }

  /** One step of play. `sfx` is the audio object (or null in headless staging). */
  function step(dt, controls, sfx) {
    if (run.mode !== MODE_PLAY) return;
    run.time += dt;
    run.dayTime += dt;
    if (run.dayTime >= DAY_LENGTH) {
      run.dayTime -= DAY_LENGTH;
      plants.clearNight();
    }
    const night = run.dayTime >= NIGHT_START;
    // Rain scheduling.
    if (run.raining) {
      run.rainLeft -= dt;
      if (run.rainLeft <= 0) run.raining = false;
    } else {
      run.rainIn -= dt;
      if (run.rainIn <= 0) {
        run.raining = true;
        run.rainLeft = RAIN_LENGTH[0] + random() * (RAIN_LENGTH[1] - RAIN_LENGTH[0]);
        run.rainIn = RAIN_GAP[0] + random() * (RAIN_GAP[1] - RAIN_GAP[0]);
        if (sfx) sfx.rain();
        say('Rain! Plants grow faster');
      }
    }
    if (run.messageT > 0) run.messageT -= dt;

    const env = { raining: run.raining, onEvent: onPlantEvent };
    plants.grow(dt, env);
    if (night) plants.updateSpores(dt, env);
    plants.updateFruits(dt);

    // Floating glowfruit: walk into one to eat it.
    const fruits = plants.fruits;
    const pb = player.body;
    for (let i = fruits.length - 1; i >= 0; i -= 1) {
      const f = fruits[i];
      if (Math.abs(f.x - (pb.x + 0.375)) < 0.7 && Math.abs(f.y - (pb.y + 0.85)) < 1.1) {
        fruits.splice(i, 1);
        run.score += SCORE.fruit;
        burst(f.x * TILE, f.y * TILE, '#ff9ff3', 10, 2);
        if (sfx) sfx.pickup();
        say('Glowfruit! +25');
      }
    }

    if (player.update(dt, controls.move, controls.jump)) {
      run.mode = MODE_LOST;
      run.message = 'Burned in the lava';
      if (sfx) sfx.hurt();
    }
    if (controls.slot >= 0) run.slot = controls.slot;
    const cell = cellAt(controls.mouse.x, controls.mouse.y);
    if (controls.dig && digAt(cell.x, cell.y) && sfx) sfx.dig();
    if (controls.place && placeAt(cell.x, cell.y) && sfx) sfx.place();
    if (controls.heart && plantHeart(cell.x, cell.y) && sfx) sfx.plant();
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.t += dt;
      p.x += p.vx * dt * TILE * 0.2;
      p.y += p.vy * dt * TILE * 0.2;
      p.vy += 6 * dt;
      if (p.t >= p.life) particles.splice(i, 1);
    }
    follow(0.12);
  }

  reset();
  return {
    world, player, run, camera, particles, reset, step, follow, cellAt, digAt, placeAt, plantHeart,
    get plants() {
      return plants;
    },
    isNight() {
      return run.dayTime >= NIGHT_START;
    },
    blockName: (id) => {
      const names = ['Air', 'Grass', 'Dirt', 'Stone', 'Sand', 'Sunshard', 'Lava', 'Bedrock', 'Wood', 'Leaf', 'Sprout', 'Glowbloom', 'Ash', 'Heartbloom'];
      return names[id] || 'Block';
    },
  };
}

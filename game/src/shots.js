// The screenshot scenes behind ?shot=garden|title|night|win. Each one starts a
// fresh world from the seed and plays the real rules forward — planting, growing,
// digging and harvesting — so the same seed always gives the same frame. The
// garden scene is the cover: world, digging, placing, the twist growing, HUD
// and goal, all in one frame.

import { BLOOM, HEART, SHARD, SPROUT, STEP } from './config.js';
import { MODE_PLAY, MODE_TITLE } from './game.js';

const IDLE = { move: 0, jump: false, slot: -1, dig: false, place: false, heart: false, mouse: { x: 640, y: 360 } };

/** Hold the controls for `seconds` of play. */
function play(game, seconds, controls) {
  for (let t = 0; t < seconds; t += STEP) game.step(STEP, { ...IDLE, ...controls });
}

/** Move the keeper's body to tile (tx, ty) (top-left of the body, in tiles). */
function teleport(game, tx, ty) {
  game.player.body.x = tx;
  game.player.body.y = ty;
  game.player.body.vx = 0;
  game.player.body.vy = 0;
  game.follow(1);
}

/** Stand the keeper on the ground in column x (feet exactly on the surface). */
function standOnSurface(game, x) {
  const top = game.world.topAt(x);
  game.player.body.x = x + 0.5 - 0.375;
  game.player.body.y = top - 1.7 - 0.01;
  game.player.body.vx = 0;
  game.player.body.vy = 0;
  game.follow(1);
}

/** The first empty cell above the ground in column x. */
function surfaceCell(game, x) {
  return game.world.topAt(x) - 1;
}

/** Plant a seed of `kind` on the surface at column x (keeper teleported beside it). */
function plantOnSurface(game, x, kind) {
  const y = surfaceCell(game, x);
  teleport(game, x - 2, y - 3);
  game.run.slot = kind === SPROUT ? 3 : 4;
  game.placeAt(x, y);
}

/** Dig the shard nearest the keeper, teleporting beside it first. */
function digNearestShard(game) {
  const remaining = game.world.state.shards.filter(([sx, sy]) => game.world.get(sx, sy) === SHARD);
  if (remaining.length === 0) return;
  const b = game.player.body;
  const [sx, sy] = remaining.slice().sort((p, q) => Math.abs(p[0] - b.x) - Math.abs(q[0] - b.x))[0];
  teleport(game, sx - 2, sy - 2);
  game.digAt(sx, sy);
}

/** Grow a small garden on the meadow: heartseed, seeds and bloomseeds, then rain. */
function growGarden(game, seconds) {
  const cx = Math.floor(game.world.width / 2);
  // Heartseed in the middle, seeds and bloomseeds around it.
  const hy = surfaceCell(game, cx);
  teleport(game, cx - 2, hy - 3);
  game.plantHeart(cx, hy);
  plantOnSurface(game, cx - 6, SPROUT);
  plantOnSurface(game, cx - 3, SPROUT);
  plantOnSurface(game, cx + 3, SPROUT);
  plantOnSurface(game, cx + 6, SPROUT);
  plantOnSurface(game, cx - 8, BLOOM);
  plantOnSurface(game, cx + 8, BLOOM);
  // A rainy spell so everything grows fast.
  game.run.raining = true;
  game.run.rainLeft = 999;
  play(game, seconds, {});
  game.run.raining = false;
  // Dig a little pit and build a dirt stair back out, to show digging + placing.
  const px = Math.floor(game.player.body.x + 0.35);
  const py = Math.floor(game.player.body.y + 1.7);
  game.digAt(px, py);
  game.digAt(px + 1, py);
  play(game, 0.4, {});
  game.run.slot = 0;
  game.placeAt(px, py);
  play(game, 0.5, {});
  teleport(game, cx - 4, surfaceCell(game, cx - 4) - 2);
  game.follow(1);
}

/**
 * Set `game` to the named scene (garden, title, night or win; any other name is
 * title), returning the best time the screen shows.
 */
export function stageShot(name, game) {
  game.reset();
  if (name !== 'garden' && name !== 'night' && name !== 'win') {
    game.run.mode = MODE_TITLE;
    return 0;
  }
  game.run.mode = MODE_PLAY;
  play(game, 0.5, {});
  if (name === 'garden') {
    game.run.dayTime = 12;
    growGarden(game, 42);
    digNearestShard(game);
    // Back up to the meadow: the cover shows the garden, not the mine.
    const cx = Math.floor(game.world.width / 2);
    standOnSurface(game, cx - 5);
    game.run.message = 'Sunshard 1 of 8 — grow the Heartbloom!';
    game.run.messageT = 3;
    game.run.dayTime = 14;
    return 0;
  }
  if (name === 'night') {
    growGarden(game, 30);
    // Night now: let a few blight spores fall and a fruit ripen while the blooms glow.
    game.run.dayTime = 72;
    play(game, 8, {});
    const cx = Math.floor(game.world.width / 2);
    standOnSurface(game, cx - 10);
    game.run.shards = 3;
    game.run.score = 365;
    game.run.message = 'Night — the glowblooms light the dark';
    game.run.messageT = 3;
    return 0;
  }
  // win: grow the Heartbloom, dig every shard, and let the win screen sing.
  growGarden(game, 46);
  for (let i = 0; i < 8; i += 1) digNearestShard(game);
  // Back up to the meadow so the win screen stands over the garden, not the mine.
  const cx = Math.floor(game.world.width / 2);
  standOnSurface(game, cx - 5);
  game.run.dayTime = 24;
  play(game, 2, {});
  game.run.time += 214;
  return 0;
}

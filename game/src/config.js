// SEEDBLOOM — every tuning number in one place.
// Tiles are the unit of length, seconds the unit of time. The twist lives here:
// seeds planted in soil grow, stage by stage, into blocks (wood, leaf, glowbloom),
// and a good build is a garden, not a tower.

/** The fixed simulation step, in seconds. */
export const STEP = 1 / 60;
/** The drawing surface, in pixels; the canvas is scaled to the window. */
export const VIEW = { width: 1280, height: 720 };
/** One tile on screen, in pixels. */
export const TILE = 32;
/** The world, in tiles. */
export const WORLD = { width: 84, height: 48, surface: 15 };
/** How many sunshards a world hides, and how many lava pools lie at its bottom. */
export const SHARDS = 8;
export const LAVA_POOLS = 4;
/** One full day/night cycle, in seconds (60 day, 30 night). */
export const DAY_LENGTH = 90;
export const NIGHT_START = 60;
/** Rain: a shower starts at random inside this window and lasts this long. */
export const RAIN_GAP = [45, 75];
export const RAIN_LENGTH = [9, 15];
/** Growth: seconds a sprout needs per stage in sunshine; rain multiplies the rate. */
export const GROW_STAGE = 7;
export const RAIN_GROWTH = 2.5;
/** A blight spore drifts down every this many seconds of night. */
export const SPORE_EVERY = 6;

export const AIR = 0;
export const GRASS = 1;
export const DIRT = 2;
export const STONE = 3;
export const SAND = 4;
export const SHARD = 5;
export const LAVA = 6;
export const BEDROCK = 7;
export const WOOD = 8;
export const LEAF = 9;
export const SPROUT = 10;
export const BLOOM = 11;
export const ASH = 12;
export const HEART = 13;

/** Each block kind: name, colours, whether it is solid, and what digging it gives. */
export const BLOCKS = [
  { name: 'Air', solid: false },
  { name: 'Grass', solid: true },
  { name: 'Dirt', solid: true },
  { name: 'Stone', solid: true },
  { name: 'Sand', solid: true },
  { name: 'Sunshard', solid: true },
  { name: 'Lava', solid: false },
  { name: 'Bedrock', solid: true },
  { name: 'Wood', solid: true },
  { name: 'Leaf', solid: true },
  { name: 'Sprout', solid: false },
  { name: 'Glowbloom', solid: false },
  { name: 'Ash', solid: true },
  { name: 'Heartbloom', solid: false },
];

/** Base colours per block, [top, main, dark] — the renderer speckles from these. */
export const PALETTE = {
  [GRASS]: ['#7ec850', '#4f9a3a', '#35702a'],
  [DIRT]: ['#a4713f', '#8a5a36', '#5f3d22'],
  [STONE]: ['#9aa0a8', '#7b7f87', '#565a61'],
  [SAND]: ['#ecd28a', '#d8c27a', '#b39a52'],
  [SHARD]: ['#ffe98a', '#ffc93c', '#d99a12'],
  [LAVA]: ['#ff9a3c', '#e2541c', '#a83a10'],
  [BEDROCK]: ['#3a3b42', '#2c2d33', '#1c1d22'],
  [WOOD]: ['#b07a45', '#8a5a2e', '#5f3d1d'],
  [LEAF]: ['#8fd35a', '#5da83c', '#3d7a28'],
  [ASH]: ['#b9b9b9', '#8f8f8f', '#666666'],
};

/** Hotbar slots (keys 1-5): block id, label, and which inventory pile it draws from. */
export const HOTBAR = [
  { id: DIRT, label: 'Dirt', pile: 'dirt' },
  { id: STONE, label: 'Stone', pile: 'stone' },
  { id: WOOD, label: 'Wood', pile: 'wood' },
  { id: SPROUT, label: 'Seed', pile: 'seed' },
  { id: BLOOM, label: 'Bloom', pile: 'bloomseed' },
];

export const PLAYER = { width: 0.75, height: 1.7, speed: 6.5, jump: 12, gravity: 34, reach: 4.5 };
export const BEST_KEY = 'seedbloom-best';
export const SCORE = { shard: 100, fruit: 25, tree: 15, bloom: 40, heart: 200 };

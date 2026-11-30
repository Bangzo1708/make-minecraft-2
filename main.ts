// SEEDBLOOM — the hand-in program for make-minecraft-01 (Node 22, standard
// library only). It copies this directory's game/ and screenshots/ to /output
// and writes /output/dossier.json with the vendored make.fun library, the
// summary the judge reads. Run it locally first:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output. The program
// runs twice in the grader and both runs must write the same bytes, so it
// writes nothing else and reads nothing outside this directory.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps, as the kit's reference/gate.json states them: the text
// budget for the dossier, at most 4 screenshots of 256 KiB each, and game/
// under 993 entries and 48 MiB with no path over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  // Pre-flight: refuse early with a plain error when the entry is incomplete,
  // instead of letting buildDossier report a half-copied tree.
  const gameDir = join(here, 'game');
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(join(gameDir, 'index.html'))) {
    throw new Error('game/index.html is missing (the page a browser opens)');
  }
  if (!existsSync(shotsDir)) {
    throw new Error('screenshots/ is missing (it holds the game screenshots)');
  }
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`seedbloom: wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
}

try {
  handIn();
} catch (err) {
  // buildDossier refuses with a DossierError naming the first cap or rule the
  // entry breaks; print it and fail so a bad entry never ships silently.
  console.error(`seedbloom: no dossier.json written: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}

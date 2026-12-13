// EMBERLEDGER hand-in program (Node 22, standard library only).
//
// The game is the static site under game/ beside this file — plain HTML, CSS
// and ES modules that play offline in a desktop browser. This program copies
// game/ and screenshots/ into the output directory (/output in the grader,
// MAKEFUN_OUTPUT_DIR locally) and writes dossier.json there with the vendored
// make.fun library, which is the summary the judge reads.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The four screenshots beside game/ are real browser renders of the game
// (cover combat, act map, class + ascension select, final boss), 1280x720
// JPEGs. v3 depth: 86 cards, 33 foes, 28 relics, 16 events, 3 classes,
// ascension 0-10 — the dossier outline carries those catalogues.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from the competition gate: dossier text budget, at most four
// screenshots of 256 KiB, and the game tree's file/byte/path limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryIntoOutput(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shots = join(repoDir, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
}

copyEntryIntoOutput();
try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  const shotCount = readdirSync(join(outputDir, 'screenshots')).filter((n) => !n.startsWith('.')).length;
  if (shotCount !== 4) console.warn(`warning: expected 4 screenshots, found ${shotCount}`);
  console.log(`EMBERLEDGER v3 handed in (86 cards, 33 foes, 28 relics, 3 classes, ascension 0-10): game/, ${shotCount} screenshots and dossier.json are in ${outputDir}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}

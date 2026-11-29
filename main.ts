// Duel Arena — the entry program.
//
// Copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json there, using buildDossier from
// vendor/makefun-game.ts. Node 22, standard library only, no network.
//
// Run it outside the grader with:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader MAKEFUN_OUTPUT_DIR is unset and /output is used.
//
// The two runs the grader performs must write identical bytes: the copy
// walks directories in code-unit order and dossier.json is whatever
// buildDossier writes from the copied files, so nothing here depends on
// timestamps, randomness or the machine it runs on.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// The caps the bounty gate hands buildDossier: a 160 KiB source text, at
// most 4 screenshots of 256 KiB each, and game/ within 993 entries and
// 48 MiB, every path within 1,000 bytes.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
} as const;

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exitCode = 1;
  throw new Error(message);
}

function copyTree(name: string): number {
  const from = join(repoRoot, name);
  const to = join(outDir, name);
  if (!existsSync(from)) fail(`missing ${name}/ in the repository`);
  cpSync(from, to, { recursive: true, dereference: false });
  return countFiles(to);
}

function countFiles(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    n += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return n;
}

// A stale output directory would make the two grader runs differ, so start
// from an empty one every time. The output directory itself must never be
// removed: in the grader it is a bind-mounted directory, and removing a
// mount point fails (EBUSY). Clear only its contents instead.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}
const gameFiles = copyTree('game');
const shotFiles = copyTree('screenshots');
console.log(`copied game/ (${gameFiles} files) and screenshots/ (${shotFiles} files) to ${outDir}`);

let dossier: Uint8Array;
try {
  dossier = buildDossier(outDir, CAPS);
} catch (error) {
  if (error instanceof DossierError) {
    // A refused entry still leaves a readable record of why it was refused.
    const report = [
      'Duel Arena — dossier refused',
      `limit: ${error.limit ?? 'none'}`,
      `reason: ${error.message}`,
      '',
    ].join('\n');
    writeFileSync(join(outDir, 'refusal.txt'), report, 'utf8');
    console.error(report);
    process.exitCode = 1;
    throw error;
  }
  throw error;
}

writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`dossier.json written: ${dossier.length} bytes`);

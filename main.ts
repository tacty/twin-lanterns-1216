// Twin Lanterns hand-in program (Node 22, standard library only).
// Copies the static game under game/ and the screenshots beside this
// file into the output directory, then asks the vendored make.fun
// library to write dossier.json. If the dossier is refused, every
// broken cap is listed at once so one local run shows all the fixes.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES,
  GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps,
} from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(root, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log('dossier.json written to', outDir);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`no dossier.json written: ${err.message}`);
  for (const line of listRefusals(outDir, caps)) console.error('  ' + line);
  process.exitCode = 1;
}

// Mirror buildDossier's walk over game/ and screenshots/ and report
// each refusal it would raise, instead of stopping at the first.
function listRefusals(dir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const statOrNull = (p: string) => { try { return lstatSync(p); } catch { return null; } };
  const entriesOf = (p: string) => { try { return readdirSync(p, { withFileTypes: true }); } catch { return []; } };

  const gameDir = join(dir, 'game');
  if (!statOrNull(gameDir)?.isDirectory()) {
    problems.push('game/ is missing');
  } else {
    let count = 0, bytes = 0, sawIndex = false;
    const pending = [''];
    while (pending.length) {
      const rel = pending.pop()!;
      for (const entry of entriesOf(rel ? join(gameDir, rel) : gameDir)) {
        const path = rel ? `${rel}/${entry.name}` : entry.name;
        count += 1;
        if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) {
          problems.push(`game/${path}: path too long`);
        }
        const st = statOrNull(join(gameDir, path));
        if (!st) continue;
        if (st.isDirectory()) pending.push(path);
        else if (st.isFile()) {
          bytes += st.size;
          if (path === 'index.html') {
            sawIndex = true;
            if (st.size > INDEX_HTML_MAX_BYTES) problems.push('game/index.html over 1 MiB');
          }
        } else problems.push(`game/${path}: link or special file`);
      }
    }
    if (count > (caps.game_max_files ?? 993)) problems.push(`game/ has ${count} entries`);
    if (bytes > (caps.game_max_bytes ?? 50331648)) problems.push(`game/ is ${bytes} bytes`);
    if (!sawIndex) problems.push('game/index.html is missing');
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!statOrNull(shotsDir)?.isDirectory()) {
    problems.push('screenshots/ is missing');
  } else {
    const shots = entriesOf(shotsDir)
      .filter(e => e.isFile() && !e.name.startsWith('.'))
      .map(e => e.name).sort();
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > maxShots) problems.push(`screenshots/ has ${shots.length} files (max ${maxShots})`);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        problems.push(`screenshots/${name}: bad name`);
      }
      if ((statOrNull(path)?.size ?? 0) > maxBytes) {
        problems.push(`screenshots/${name}: over ${maxBytes} bytes`);
      }
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); }
      const isPng = head.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) problems.push(`screenshots/${name}: neither PNG nor JPEG`);
    }
  }
  return problems;
}

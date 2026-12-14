// Baut dist/energy-cockpit.js aus den Dateien in src/ (Reihenfolge siehe ORDER).
// Aufruf: node tools/build.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

// Reihenfolge: gemeinsame Teile zuerst, dann die Karten.
const ORDER = [
  'common.js',
  'i18n.js',
  'editor-i18n.js',
  'editor-i18n-forms.js',
  'editor-i18n-forms-uk.js',
  'wizard.js',
  'editor-kit.js',
  'flow-3d.js',
  'flow-card.js',
  'flow-editor.js',
  'devices-i18n.js',
  'devices-card.js',
  'devices-editor.js',
  'room-card.js',
  'room-editor.js',
  'stats-i18n.js',
  'stats-card.js',
  'stats-editor.js',
  'i18n-en.js',
  'i18n-nl.js',
  'i18n-fr.js',
  'i18n-fi.js',
  'i18n-es.js',
  'i18n-uk.js',
];

const parts = ORDER.filter((f) => existsSync(join(root, 'src', f))).map((f) => `/* ---- ${f} ---- */\n` + readFileSync(join(root, 'src', f), 'utf8'));
if (!parts.length) {
  console.error('Keine Quelldateien in src/ gefunden.');
  process.exit(1);
}
const banner = `/*! energy-cockpit v${pkg.version} - MIT License */\n`;
// __ECV__: Version im Code, z. B. für Zwischenspeicher, die nach einem Update neu aufgebaut werden
// __EV_PHOTO__: assets/img/EV-charging.png, unverändert als Bild in der Auto-EV-Kachel
const photoPath = join(root, 'assets', 'img', 'EV-charging.png');
const photo = existsSync(photoPath) ? 'data:image/png;base64,' + readFileSync(photoPath).toString('base64') : '';
writeFileSync(join(root, 'dist', 'energy-cockpit.js'), (banner + parts.join('\n\n') + '\n').replaceAll('__ECV__', pkg.version).replaceAll('__EV_PHOTO__', photo));
// console.log(`dist/energy-cockpit.js gebaut (${parts.length} Teile, v${pkg.version})`);

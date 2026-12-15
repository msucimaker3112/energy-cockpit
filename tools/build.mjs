// Baut dist/energy-cockpit.js und dist/i18n/*.js aus den Dateien in src/ (Reihenfolge siehe ORDER).
// Aufruf: node tools/build.mjs
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const src = (f) => join(root, 'src', f);
const read = (f) => readFileSync(src(f), 'utf8');

// Reihenfolge: gemeinsame Teile zuerst, dann die Karten. Übersetzungen liegen in dist/i18n/.
const ORDER = [
  'common.js',
  'i18n.js',
  'i18n-loader.js',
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
];

const LANGS = ['en', 'nl', 'fr', 'fi', 'es', 'uk'];

const parts = ORDER.filter((f) => existsSync(src(f))).map((f) => `/* ---- ${f} ---- */\n` + read(f));
if (!parts.length) {
  console.error('Keine Quelldateien in src/ gefunden.');
  process.exit(1);
}
const banner = `/*! energy-cockpit v${pkg.version} - MIT License */\n`;
// __ECV__: Version im Code, z. B. für Zwischenspeicher, die nach einem Update neu aufgebaut werden
// __EV_PHOTO__: assets/img/EV-charging.png, unverändert als Bild in der Auto-EV-Kachel
const photoPath = join(root, 'assets', 'img', 'EV-charging.png');
const photo = existsSync(photoPath) ? 'data:image/png;base64,' + readFileSync(photoPath).toString('base64') : '';
const outDir = join(root, 'dist');
const i18nDir = join(outDir, 'i18n');
mkdirSync(i18nDir, { recursive: true });

writeFileSync(join(outDir, 'energy-cockpit.js'), (banner + parts.join('\n\n') + '\n').replaceAll('__ECV__', pkg.version).replaceAll('__EV_PHOTO__', photo));

for (const lang of LANGS) {
  const f = `i18n-${lang}.js`;
  if (!existsSync(src(f))) continue;
  writeFileSync(join(i18nDir, `${lang}.js`), banner + `/* ---- ${f} ---- */\n` + read(f) + '\n');
}

// editor-i18n.js enthält en/uk und en2/uk2; Build legt getrennte Chunks an
const editorSrc = read('editor-i18n.js');
const extractConst = (name) => {
  const re = new RegExp(`const ${name} = \\{`);
  const m = re.exec(editorSrc);
  if (!m) throw new Error(`editor-i18n.js: ${name} nicht gefunden`);
  let i = m.index + m[0].length - 1; // at '{'
  let depth = 0;
  for (; i < editorSrc.length; i++) {
    const ch = editorSrc[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        // include trailing semicolon if present
        let end = i + 1;
        if (editorSrc[end] === ';') end++;
        return editorSrc.slice(m.index, end);
      }
    }
  }
  throw new Error(`editor-i18n.js: ${name} nicht geschlossen`);
};

const enBlock = extractConst('en') + '\n  ' + extractConst('en2');
const ukBlock = extractConst('uk') + '\n  ' + extractConst('uk2');
const formsEn = existsSync(src('editor-i18n-forms.js')) ? read('editor-i18n-forms.js') : '';
const formsUk = existsSync(src('editor-i18n-forms-uk.js')) ? read('editor-i18n-forms-uk.js') : '';

writeFileSync(join(i18nDir, 'editor-en.js'), banner
  + `/* ---- editor-i18n en + forms ---- */\n(() => {\n  ${enBlock}\n  WD.edAdd('en', en);\n  WD.edAdd('en', en2);\n})();\n\n`
  + formsEn + '\n');

writeFileSync(join(i18nDir, 'editor-uk.js'), banner
  + `/* ---- editor-i18n uk + forms-uk ---- */\n(() => {\n  ${ukBlock}\n  WD.edAdd('uk', uk);\n  WD.edAdd('uk', uk2);\n})();\n\n`
  + formsUk + '\n');

console.log(`dist/energy-cockpit.js gebaut (${parts.length} Teile, v${pkg.version}) + dist/i18n/ (${LANGS.length} Sprachen, editor-en/uk)`);

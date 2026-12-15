// Baut dist/energy-cockpit.js, dist/i18n/*.js und dist/energy-cockpit.zip aus den Dateien in src/ (Reihenfolge siehe ORDER).
// Das ZIP (Hauptdatei + i18n/) hängt am GitHub-Release; Marketplace/HACS ab HA 2026.12 installiert es statt nur der einen JS-Datei.
// Aufruf: node tools/build.mjs
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';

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

// Chunks als Modul/Script: WD kommt von globalThis (HACS = ES-Modul, CSP verbietet eval)
const chunkPreamble = 'const WD = globalThis.WD;\nif (!WD) throw new Error("energy-cockpit: WD fehlt – Hauptdatei zuerst laden");\n';

for (const lang of LANGS) {
  const f = `i18n-${lang}.js`;
  if (!existsSync(src(f))) continue;
  writeFileSync(join(i18nDir, `${lang}.js`), banner + chunkPreamble + `/* ---- ${f} ---- */\n` + read(f) + '\n');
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

writeFileSync(join(i18nDir, 'editor-en.js'), banner + chunkPreamble
  + `/* ---- editor-i18n en + forms ---- */\n(() => {\n  ${enBlock}\n  WD.edAdd('en', en);\n  WD.edAdd('en', en2);\n})();\n\n`
  + formsEn + '\n');

writeFileSync(join(i18nDir, 'editor-uk.js'), banner + chunkPreamble
  + `/* ---- editor-i18n uk + forms-uk ---- */\n(() => {\n  ${ukBlock}\n  WD.edAdd('uk', uk);\n  WD.edAdd('uk', uk2);\n})();\n\n`
  + formsUk + '\n');

// ZIP für Release-Assets: energy-cockpit.js + i18n/* (Dateiname = filename in hacs.json, .js → .zip)
const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const u16 = (n) => { const b = Buffer.alloc(2); b.writeUInt16LE(n, 0); return b; };
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n, 0); return b; };
const zipEntries = (entries) => {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const compressed = deflateRawSync(data);
    const crc = crc32(data);
    const local = Buffer.concat([
      u32(0x04034b50), u16(20), u16(0), u16(8), u16(0), u16(0),
      u32(crc), u32(compressed.length), u32(data.length),
      u16(nameBuf.length), u16(0), nameBuf, compressed,
    ]);
    const central = Buffer.concat([
      u32(0x02014b50), u16(20), u16(20), u16(0), u16(8), u16(0), u16(0),
      u32(crc), u32(compressed.length), u32(data.length),
      u16(nameBuf.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset), nameBuf,
    ]);
    locals.push(local);
    centrals.push(central);
    offset += local.length;
  }
  const localBuf = Buffer.concat(locals);
  const centralBuf = Buffer.concat(centrals);
  const end = Buffer.concat([
    u32(0x06054b50), u16(0), u16(0),
    u16(entries.length), u16(entries.length),
    u32(centralBuf.length), u32(localBuf.length), u16(0),
  ]);
  return Buffer.concat([localBuf, centralBuf, end]);
};

const zipFiles = [{ name: 'energy-cockpit.js', data: readFileSync(join(outDir, 'energy-cockpit.js')) }];
for (const name of readdirSync(i18nDir).filter((f) => f.endsWith('.js')).sort()) {
  zipFiles.push({ name: `i18n/${name}`, data: readFileSync(join(i18nDir, name)) });
}
const zipPath = join(outDir, 'energy-cockpit.zip');
writeFileSync(zipPath, zipEntries(zipFiles));

console.log(`dist/energy-cockpit.js gebaut (${parts.length} Teile, v${pkg.version}) + dist/i18n/ (${LANGS.length} Sprachen, editor-en/uk) + dist/energy-cockpit.zip (${zipFiles.length} Dateien)`);

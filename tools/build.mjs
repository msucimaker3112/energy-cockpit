// Dual-Build:
// - dist/energy-cockpit.js = FAT (Kern + alle Sprachen + Editor-i18n) für ältere HA / manuelle Einzeldatei
// - dist/i18n/*.js + slim im ZIP für Marketplace/HACS ab HA 2026.12 (Lazy-Load)
// Aufruf: node tools/build.mjs
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const src = (f) => join(root, 'src', f);
const read = (f) => readFileSync(src(f), 'utf8');

// Kern ohne Sprachpakete (slim = ZIP; fat hängt die Pakete zusätzlich an)
const ORDER = [
  'common.js',
  'i18n.js',
  'i18n-loader.js',
  'wizard.js',
  'editor-kit.js',
  'flow-3d.js',
  'flow-hybrid.js',
  'flow-hybrid-view.js',
  'flow-hybrid-ui.js',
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
  'ev-i18n.js',
  'ev-card.js',
  'ev-editor.js',
];

const LANGS = ['en', 'nl', 'fr', 'fi', 'es', 'uk', 'da'];

const coreParts = ORDER.filter((f) => existsSync(src(f))).map((f) => `/* ---- ${f} ---- */\n` + read(f));
if (!coreParts.length) {
  console.error('Keine Quelldateien in src/ gefunden.');
  process.exit(1);
}
const banner = `/*! energy-cockpit v${pkg.version} - MIT License */\n`;
const photoPath = join(root, 'assets', 'img', 'EV-charging.png');
const photo = existsSync(photoPath) ? 'data:image/png;base64,' + readFileSync(photoPath).toString('base64') : '';
const stamp = (s) => s.replaceAll('__ECV__', pkg.version).replaceAll('__EV_PHOTO__', photo);

const outDir = join(root, 'dist');
const i18nDir = join(outDir, 'i18n');
mkdirSync(i18nDir, { recursive: true });

const slimBody = stamp(banner + coreParts.join('\n\n') + '\n');

// Chunks für Lazy-Load (Modul/Script): WD von globalThis
const chunkPreamble = 'const WD = globalThis.WD;\nif (!WD) throw new Error("energy-cockpit: WD fehlt – Hauptdatei zuerst laden");\n';

const langSources = [];
for (const lang of LANGS) {
  const f = `i18n-${lang}.js`;
  if (!existsSync(src(f))) continue;
  const body = read(f);
  langSources.push({ lang, f, body });
  writeFileSync(join(i18nDir, `${lang}.js`), stamp(banner + chunkPreamble + `/* ---- ${f} ---- */\n` + body + '\n'));
}

// editor-i18n.js → getrennte Chunks + Inhalt fürs Fat-Bundle
const editorSrc = read('editor-i18n.js');
const extractConst = (name) => {
  const re = new RegExp(`const ${name} = \\{`);
  const m = re.exec(editorSrc);
  if (!m) throw new Error(`editor-i18n.js: ${name} nicht gefunden`);
  let i = m.index + m[0].length - 1;
  let depth = 0;
  for (; i < editorSrc.length; i++) {
    const ch = editorSrc[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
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

const editorEnChunk = `/* ---- editor-i18n en + forms ---- */\n(() => {\n  ${enBlock}\n  WD.edAdd('en', en);\n  WD.edAdd('en', en2);\n})();\n\n` + formsEn + '\n';
const editorUkChunk = `/* ---- editor-i18n uk + forms-uk ---- */\n(() => {\n  ${ukBlock}\n  WD.edAdd('uk', uk);\n  WD.edAdd('uk', uk2);\n})();\n\n` + formsUk + '\n';

writeFileSync(join(i18nDir, 'editor-en.js'), stamp(banner + chunkPreamble + editorEnChunk));
writeFileSync(join(i18nDir, 'editor-uk.js'), stamp(banner + chunkPreamble + editorUkChunk));

// Fat: slim + Sprachen + Editor, danach als geladen markieren (kein fetch nötig)
const fatExtra = [];
for (const { f, body } of langSources) {
  fatExtra.push(`/* ---- ${f} ---- */\n` + body);
}
fatExtra.push(editorEnChunk);
fatExtra.push(editorUkChunk);
fatExtra.push(
  `/* ---- fat-bundle: i18n bereits eingebettet ---- */\n`
  + `(${JSON.stringify(LANGS)}).forEach((l) => WD.markLangLoaded && WD.markLangLoaded(l));\n`
  + `if (WD.markEditorI18nReady) WD.markEditorI18nReady();\n`,
);
const fatBody = stamp(banner + coreParts.join('\n\n') + '\n\n' + fatExtra.join('\n\n') + '\n');
writeFileSync(join(outDir, 'energy-cockpit.js'), fatBody);

// ZIP: slim energy-cockpit.js + i18n/ (Marketplace ab 2026.12)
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

const zipFiles = [{ name: 'energy-cockpit.js', data: Buffer.from(slimBody, 'utf8') }];
for (const name of readdirSync(i18nDir).filter((f) => f.endsWith('.js')).sort()) {
  zipFiles.push({ name: `i18n/${name}`, data: readFileSync(join(i18nDir, name)) });
}
writeFileSync(join(outDir, 'energy-cockpit.zip'), zipEntries(zipFiles));

const kb = (n) => (n / 1024).toFixed(0) + ' KB';
console.log(
  `dist/energy-cockpit.js FAT ${kb(fatBody.length)} (v${pkg.version}, ${coreParts.length} Kernteile + ${langSources.length} Sprachen + Editor) · `
  + `ZIP slim ${kb(slimBody.length)} + i18n/ (${zipFiles.length - 1} Dateien)`,
);

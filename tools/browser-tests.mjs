// Browser-Tests: vollständige Testliste, Chromium, Inter als Referenz.
// Vorher: node tools/build.mjs; Installation und Optionen siehe tools/browser-ci/README.md.
import { mkdtemp, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const source=resolve(process.env.EC_SOURCE_DIR||fileURLToPath(new URL('../',import.meta.url)));
const output=process.env.EC_EVIDENCE_DIR?resolve(process.env.EC_EVIDENCE_DIR):await mkdtemp(resolve(tmpdir(),'energy-cockpit-browser-'));
await mkdir(output,{recursive:true});
console.log('Testnachweise: '+output);
const args=process.argv.slice(2);
process.argv.splice(2,Infinity,source,output,...(args.length?args:['--all']));
process.env.EC_INTER_FONT||=fileURLToPath(new URL('./browser-ci/node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',import.meta.url));
await import('./browser-ci/browser-runner.mjs');

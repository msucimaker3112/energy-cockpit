// Browser-Tests: öffnet jede Testseite test/*.html mit ?test=1&still=1 in Chromium
// und liest das Ergebnis aus #res ("ALLE OK" oder "FEHLER n").
// Vorher: node tools/build.mjs  (die Seiten laden dist/energy-cockpit.js)
// Aufruf:  node tools/browser-tests.mjs              alle Seiten mit Selbsttest
//          node tools/browser-tests.mjs stats-costs  nur Seiten, die so anfangen
// Optionen (Umgebung): CHROME=Pfad zu Chrome/Chromium, PLAYWRIGHT=Pfad zu playwright/index.mjs,
//                      TO=Timeout je Seite in ms (Standard 60000), PORT (Standard 8794)
// Geprüft werden Seiten, deren Quelltext "ALLE OK" oder "ALL OK" schreibt. Seiten ohne dieses Muster
// (z. B. flow-daily, room-stale) haben ein anderes Ergebnisformat und fehlen hier noch.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pw = process.env.PLAYWRIGHT ? await import(process.env.PLAYWRIGHT) : await import('playwright');
const { chromium } = pw.chromium ? pw : pw.default;
const port = +(process.env.PORT || 8794);
const timeout = +(process.env.TO || 60000);

const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(root)) { r.writeHead(403); r.end(); return; }
  fs.readFile(f, (e, d) => {
    if (e) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' });
    r.end(d);
  });
}).listen(port);

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const want = process.argv.slice(2);
const files = fs.readdirSync(path.join(root, 'test'))
  .filter((f) => /\.html$/.test(f) && (!want.length || want.some((w) => f.startsWith(w))))
  .filter((f) => /ALLE? OK/.test(fs.readFileSync(path.join(root, 'test', f), 'utf8')))
  .sort();

let ok = 0, bad = 0, err = 0;
for (const f of files) {
  const p = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  await p.route((u) => !String(u).startsWith('http://localhost'), (r) => r.abort());
  try {
    await p.goto(`http://localhost:${port}/test/${f}?test=1&still=1`);
    await p.waitForFunction(() => {
      const r = document.getElementById('res');
      return r && /ALLE? OK|FEHLER|FAIL=/.test(r.textContent);
    }, null, { timeout });
    const t = await p.textContent('#res');
    if (/ALLE? OK/.test(t) && !/FEHLER|FAIL=/.test(t)) { ok++; console.log('ok   ' + f); }
    else {
      bad++;
      console.log('FAIL ' + f + '\n' + t.split('\n').filter((l) => /FAIL|FEHLER/.test(l)).slice(0, 8).join('\n'));
    }
  } catch (e) {
    err++;
    console.log('??   ' + f + ' ' + String(e).split('\n')[0].slice(0, 100));
  }
  await p.close();
}
await browser.close();
srv.close();
console.log(`\n${files.length} Seiten: ${ok} ok, ${bad} mit Fehlern, ${err} ohne Ergebnis (Timeout, ggf. mit größerem TO wiederholen)`);
process.exit(bad || err ? 1 : 0);

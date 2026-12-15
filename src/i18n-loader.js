/* Lädt Karten- und Editor-Übersetzungen bei Bedarf aus i18n/ (neben energy-cockpit.js). Deutsch bleibt im Kern. */
(() => {
  const CARD_LANGS = ['en', 'nl', 'fr', 'fi', 'es', 'uk'];
  const loadedLang = Object.create(null);
  const pendingLang = Object.create(null);
  let editorPromise = null;
  let editorReady = false;
  let resolvedBase = '';

  // Klassisches <script>: currentScript. Als ES-Modul (HACS) ist currentScript null.
  const capturedSrc = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) || '';
  const strip = (src) => String(src || '').replace(/[^/]+(?:\?.*)?(?:#.*)?$/, '');

  const candidates = () => {
    const out = [];
    const add = (u) => { if (u && out.indexOf(u) < 0) out.push(u); };
    if (capturedSrc) add(strip(capturedSrc));
    if (resolvedBase) add(resolvedBase);
    if (typeof document !== 'undefined') {
      document.querySelectorAll('script[src*="energy-cockpit"]').forEach((el) => add(strip(el.src)));
    }
    // HA lädt Ressourcen oft per import() – dann steht die URL in Performance, nicht als <script>
    try {
      performance.getEntriesByType('resource').forEach((e) => {
        if (/\/energy-cockpit\.js(\?|#|$)/i.test(e.name || '')) add(strip(e.name));
      });
    } catch (e) { /* ignore */ }
    add('/hacsfiles/energy-cockpit/');
    add('/local/community/energy-cockpit/');
    add('/local/energy-cockpit/');
    return out;
  };

  // Chunks als Function(WD, …): funktioniert auch wenn WD nur modul-lokal ist (kein globales eval)
  const runChunk = (code) => {
    (new Function('WD', code))(typeof globalThis !== 'undefined' && globalThis.WD ? globalThis.WD : WD);
  };

  const fetchChunk = async (path) => {
    const bases = resolvedBase ? [resolvedBase, ...candidates().filter((b) => b !== resolvedBase)] : candidates();
    let lastErr;
    for (let i = 0; i < bases.length; i++) {
      const base = bases[i];
      const url = base + path;
      try {
        const res = await fetch(url, { credentials: 'same-origin' });
        if (!res.ok) { lastErr = new Error(url + ' (' + res.status + ')'); continue; }
        runChunk(await res.text());
        resolvedBase = base;
        return;
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error('energy-cockpit: i18n-Basis-URL unbekannt');
  };

  // true = Pack gerade geladen; false = schon da / Deutsch / Fehler (Fallback Deutsch)
  WD.ensureLang = (lang) => {
    const l = typeof lang === 'string' ? lang.toLowerCase() : '';
    if (!l || l === 'de' || !CARD_LANGS.includes(l)) return Promise.resolve(false);
    if (loadedLang[l]) return Promise.resolve(false);
    if (pendingLang[l]) return pendingLang[l];
    pendingLang[l] = fetchChunk('i18n/' + l + '.js')
      .then(() => { loadedLang[l] = true; return true; })
      .catch((err) => {
        console.warn('energy-cockpit: Sprache "' + l + '" nicht geladen', err && err.message ? err.message : err);
        return false;
      })
      .finally(() => { pendingLang[l] = null; });
    return pendingLang[l];
  };

  // Beide Editor-Pakete einmalig (en + uk), beim ersten Öffnen von Assistent/Formular
  WD.ensureEditorI18n = () => {
    if (editorReady) return Promise.resolve(false);
    if (editorPromise) return editorPromise;
    editorPromise = Promise.all([
      fetchChunk('i18n/editor-en.js'),
      fetchChunk('i18n/editor-uk.js'),
    ])
      .then(() => { editorReady = true; return true; })
      .catch((err) => {
        console.warn('energy-cockpit: Editor-Übersetzungen nicht geladen', err && err.message ? err.message : err);
        return false;
      })
      .finally(() => { editorPromise = null; });
    return editorPromise;
  };
})();

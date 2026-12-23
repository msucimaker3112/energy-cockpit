/* Lädt Karten- und Editor-Übersetzungen bei Bedarf aus i18n/ (neben energy-cockpit.js). Deutsch bleibt im Kern.
   Kein eval/new Function: Home Assistant blockiert das per CSP. Stattdessen import() oder <script src>. */
(() => {
  const CARD_LANGS = ['en', 'nl', 'fr', 'fi', 'es', 'uk', 'da'];
  const loadedLang = Object.create(null);
  const pendingLang = Object.create(null);
  const failedAt = Object.create(null);
  let editorPromise = null;
  let editorReady = false;
  let resolvedBase = '';
  const V = '__ECV__';
  const FAIL_COOLDOWN_MS = 60000;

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

  const toAbs = (base, path) => {
    if (/^https?:\/\//i.test(base)) return new URL(path, base).href;
    const origin = (typeof location !== 'undefined' && location.origin) || 'http://localhost';
    return new URL(path, origin + (base.charAt(0) === '/' ? base : '/' + base)).href;
  };

  const loadScript = (url) => new Promise((resolve, reject) => {
    if (typeof document === 'undefined') { reject(new Error('no document')); return; }
    const s = document.createElement('script');
    s.src = url;
    s.async = true;
    s.onload = () => { s.remove(); resolve(); };
    s.onerror = () => { s.remove(); reject(new Error(url)); };
    document.head.appendChild(s);
  });

  // Chunks rufen globalThis.WD auf (Build setzt `const WD = globalThis.WD` oben)
  const loadChunk = async (path) => {
    const bases = resolvedBase ? [resolvedBase, ...candidates().filter((b) => b !== resolvedBase)] : candidates();
    let lastErr;
    for (let i = 0; i < bases.length; i++) {
      const base = bases[i];
      const url = toAbs(base, path) + '?v=' + encodeURIComponent(V);
      try {
        try {
          await import(/* webpackIgnore: true */ /* @vite-ignore */ url);
        } catch (importErr) {
          await loadScript(url);
        }
        if (!globalThis.WD) throw new Error('WD fehlt nach Laden von ' + url);
        resolvedBase = base;
        return;
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error('energy-cockpit: i18n-Basis-URL unbekannt');
  };

  // Fat-Bundle (Release-.js für ältere HA): Sprachen/Editor schon eingebettet – kein Netzaufruf
  WD.markLangLoaded = (lang) => {
    const l = typeof lang === 'string' ? lang.toLowerCase() : '';
    if (l) loadedLang[l] = true;
  };
  WD.markEditorI18nReady = () => { editorReady = true; };

  WD.ensureLang = (lang) => {
    const l = typeof lang === 'string' ? lang.toLowerCase() : '';
    // Nichts zu laden: sofort false (kein Promise), damit die Karten jedes hass-Update wie bisher ohne Verzögerung verarbeiten
    if (!l || l === 'de' || !CARD_LANGS.includes(l)) return false;
    if (loadedLang[l]) return false;
    if (failedAt[l] && Date.now() - failedAt[l] < FAIL_COOLDOWN_MS) return false;
    if (pendingLang[l]) return pendingLang[l];
    pendingLang[l] = loadChunk('i18n/' + l + '.js')
      .then(() => { loadedLang[l] = true; delete failedAt[l]; return true; })
      .catch((err) => {
        failedAt[l] = Date.now();
        console.warn('energy-cockpit: Sprache "' + l + '" nicht geladen', err && err.message ? err.message : err);
        return false;
      })
      .finally(() => { pendingLang[l] = null; });
    return pendingLang[l];
  };

  WD.ensureEditorI18n = () => {
    if (editorReady) return Promise.resolve(false);
    if (editorPromise) return editorPromise;
    if (failedAt['editor'] && Date.now() - failedAt['editor'] < FAIL_COOLDOWN_MS) return Promise.resolve(false);
    editorPromise = Promise.all([
      loadChunk('i18n/editor-en.js'),
      loadChunk('i18n/editor-uk.js'),
    ])
      .then(() => { editorReady = true; delete failedAt['editor']; return true; })
      .catch((err) => {
        failedAt['editor'] = Date.now();
        console.warn('energy-cockpit: Editor-Übersetzungen nicht geladen', err && err.message ? err.message : err);
        return false;
      })
      .finally(() => { editorPromise = null; });
    return editorPromise;
  };
})();

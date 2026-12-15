/* Lädt Karten- und Editor-Übersetzungen bei Bedarf aus dist/i18n/ (neben energy-cockpit.js). Deutsch bleibt im Kern. */
(() => {
  const CARD_LANGS = ['en', 'nl', 'fr', 'fi', 'es', 'uk'];
  const loadedLang = Object.create(null);
  const pendingLang = Object.create(null);
  let editorPromise = null;
  let editorReady = false;

  // Beim Laden des Bundles merken (klassische Scripts und type=module)
  const capturedSrc = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) || '';

  const baseUrl = () => {
    if (capturedSrc) return capturedSrc.replace(/[^/]+(?:\?.*)?$/, '');
    if (typeof document !== 'undefined') {
      const list = document.querySelectorAll('script[src*="energy-cockpit"]');
      const last = list[list.length - 1];
      if (last && last.src) return last.src.replace(/[^/]+(?:\?.*)?$/, '');
    }
    return '';
  };

  const runChunk = (code) => {
    // Chunks erwarten globales WD (addTranslations / edAdd)
    (0, eval)(code);
  };

  const fetchChunk = async (path) => {
    const base = baseUrl();
    if (!base) throw new Error('energy-cockpit: Basis-URL für i18n unbekannt');
    const url = base + path;
    const res = await fetch(url, { credentials: 'same-origin' });
    if (!res.ok) throw new Error('energy-cockpit: ' + url + ' (' + res.status + ')');
    runChunk(await res.text());
  };

  // true = Pack gerade geladen; false = schon da / Deutsch / Fehler (Fallback Deutsch)
  WD.ensureLang = (lang) => {
    const l = typeof lang === 'string' ? lang.toLowerCase() : '';
    if (!l || l === 'de' || !CARD_LANGS.includes(l)) return Promise.resolve(false);
    if (loadedLang[l]) return Promise.resolve(false);
    if (pendingLang[l]) return pendingLang[l];
    pendingLang[l] = fetchChunk('i18n/' + l + '.js')
      .then(() => { loadedLang[l] = true; return true; })
      .catch(() => false)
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
      .catch(() => false)
      .finally(() => { editorPromise = null; });
    return editorPromise;
  };
})();

/* Gemeinsamer Editor-Baukasten: Reiter "Assistent" (Schritt für Schritt) und "Alle Felder" (Formular von Home Assistant). */
(() => {
  // #150: Felder, die mehrere Sensoren aufnehmen (Differenz abziehen/dazurechnen), als Liste anzeigen. Ein einzelner Text im YAML
  // (z. B. aus dem Assistenten älterer Versionen) blieb sonst im Formular leer. Ohne solche Felder bleibt die Konfiguration unverändert.
  const MULTI = ['minus', 'plus', 'energy_minus', 'energy_plus', 'power_minus', 'power_plus'];
  // #153/#155: Listen können als Liste oder, wie Home Assistant sie aus dem Formular speichert, als Objekt {"0": …, "1": …} vorliegen
  const vals = (v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.keys(v).map((k) => v[k]) : []);
  const rowsOf = (c) => [].concat(vals(c.consumers), vals(c.devices), ...vals(c.consumer_groups).map((g) => vals(g && g.items)));
  const hasStr = (r) => r && typeof r === 'object' && MULTI.some((k) => typeof r[k] === 'string' && r[k]);
  const listsAsArrays = (c) => {
    if (!c || typeof c !== 'object' || !rowsOf(c).some(hasStr)) return c;
    const d = JSON.parse(JSON.stringify(c));
    rowsOf(d).forEach((r) => { if (r && typeof r === 'object') MULTI.forEach((k) => { if (typeof r[k] === 'string' && r[k]) r[k] = [r[k]]; }); });
    return d;
  };
  // ha-form ist in Home Assistant nicht immer geladen: über die Karten-Helfer nachladen
  WD.ensureForm = async () => {
    if (customElements.get('ha-form')) return true;
    try {
      const h = await window.loadCardHelpers();
      const c = await h.createCardElement({ type: 'entities', entities: [] });
      if (c && c.constructor && c.constructor.getConfigElement) await c.constructor.getConfigElement();
    } catch (e) { /* weiter mit Wartezeit */ }
    await Promise.race([customElements.whenDefined('ha-form'), new Promise((r) => setTimeout(r, 4000))]);
    return !!customElements.get('ha-form');
  };

  // Auswahltexte und Abschnittstitel stehen direkt im Schema, ha-form fragt dafür nicht computeLabel
  WD.trSchema = (schema) => (schema || []).map((item) => {
    const o = Object.assign({}, item);
    if (typeof o.label === 'string') o.label = WD.ed(o.label);
    if (typeof o.title === 'string') o.title = WD.ed(o.title);
    const sel = o.selector && o.selector.select;
    if (sel && Array.isArray(sel.options)) {
      o.selector = Object.assign({}, o.selector, {
        select: Object.assign({}, sel, {
          options: sel.options.map((opt) => Object.assign({}, opt, { label: typeof opt.label === 'string' ? WD.ed(opt.label) : opt.label })),
        }),
      });
    }
    if (Array.isArray(o.schema)) o.schema = WD.trSchema(o.schema);
    return o;
  });


  // Nur im Energieflusseditor: Die HA-Abschnitte behalten ihre Überschriften,
  // ihre Unterformulare werden aber erst beim ersten Aufklappen befüllt.
  // Das vollständige Schema und die Daten bleiben getrennt von der DOM-Projektion.
  WD.lazyFormSections = (form, schema) => {
    let full = schema, eager = typeof form.render !== 'function' || typeof form.updateComplete?.then !== 'function';
    const loaded = new Set(), cache = new Map();
    const keyOf = path => JSON.stringify(path);
    const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    let known = new Set();
    function syncKnown() {
      const next = new Set();
      function visit(sc, path) {
        for (const item of sc) if (item.type === 'expandable' && Array.isArray(item.schema)) {
          const child = [...path, item.name], key = keyOf(child);
          next.add(key);
          if (!known.has(key) && item.expanded) loaded.add(key);
          visit(item.schema, child);
        }
      }
      visit(full, []);
      for (const key of loaded) if (!next.has(key)) loaded.delete(key);
      for (const key of cache.keys()) if (!next.has(key)) cache.delete(key);
      known = next;
    }
    function project(sc, path) {
      return sc.map(item => {
        if (item.type !== 'expandable' || !Array.isArray(item.schema)) return item;
        const child = [...path, item.name], key = keyOf(child);
        const children = loaded.has(key) ? project(item.schema, child) : [];
        const old = cache.get(key);
        if (old?.item === item && same(old.node.schema, children)) return old.node;
        const node = { ...item, schema: children };
        cache.set(key, { item, node });
        return node;
      });
    }
    function render() {
      const next = eager ? full : project(full, []);
      // Bereits sichtbare, unveränderte Felder behalten ihre Schemaobjekte.
      if (!Array.isArray(form.schema) || !same(form.schema, next)) form.schema = next;
    }
    function pathOf(ev) {
      const path = ev.composedPath(), end = path.indexOf(form);
      if (end < 0) return null;
      const panel = path.slice(0, end).find(el => el?.localName === 'ha-expansion-panel');
      if (!panel) return null;
      const sections = path.slice(0, end).filter(el => el?.localName === 'ha-form-expandable' && el.schema?.type === 'expandable');
      if (!sections.length) return null;
      return { panel, key: keyOf(sections.reverse().map(el => el.schema.name)) };
    }
    function materialize(key) {
      if (eager || !known.has(key) || loaded.has(key)) return;
      loaded.add(key);
      render();
    }
    if (!eager) {
      const expand = ev => {
        if (ev.detail?.expanded !== true) return;
        const target = pathOf(ev);
        if (target) materialize(target.key);
      };
      // Vor dem nativen Aufklappen laden, bei älteren HA-Versionen nach dem Ereignis.
      form.addEventListener('expanded-will-change', expand);
      form.addEventListener('expanded-changed', expand);
      // Fallback für native Panels, die nur die Eigenschaft "expanded" aktualisieren.
      const probe = ev => {
        if (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ') return;
        const target = pathOf(ev);
        if (!target || loaded.has(target.key)) return;
        setTimeout(() => {
          if (form.isConnected && target.panel.isConnected && target.panel.expanded) materialize(target.key);
        }, 100);
      };
      form.addEventListener('click', probe, true);
      form.addEventListener('keydown', probe, true);
      // Unbekannte HA-Implementierungen behalten das bisherige vollständige Formular.
      setTimeout(() => {
        if (form.isConnected && (!customElements.get('ha-form-expandable') || !customElements.get('ha-expansion-panel'))) {
          eager = true;
          cache.clear();
          render();
        }
      }, 4000);
    }
    syncKnown();
    render();
    return {
      get schema() { return full; },
      setSchema(next) { full = next; syncKnown(); render(); },
    };
  };

  // def: { needsSetup(config), steps(), form(config), extra?(root, api) }. form().dynamic: Felder hängen von der Konfiguration ab, nach jeder Änderung neu bauen
  WD.defineEditor = (tag, def) => {
    class Editor extends HTMLElement {
      setConfig(c) {
        const s = JSON.stringify(c || {});
        if (this._last === s) return; // eigene Änderung: nicht neu aufbauen (Eingabefokus bleibt erhalten)
        this._c = JSON.parse(s);
        if (!this._tab) this._tab = def.needsSetup(this._c) ? 'wiz' : 'form';
        this._wiz = null;
        this._render();
      }
      set hass(h) {
        this._hass = h;
        const prev = WD.state.lang;
        if (h) WD.setLocale(h, this._c);
        if (WD.state.lang !== prev && this._root) { this._wiz = null; this._form = null; this._render(); return; }
        if (this._wiz) this._wiz.setHass(h);
        if (this._form) this._form.hass = h;
        this._syncExtra?.();
      }
      _emit(cfg) {
        this._c = cfg;
        this._last = JSON.stringify(cfg);
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: JSON.parse(this._last) }, bubbles: true, composed: true }));
      }
      _render() {
        this._syncExtra = null;
        if (!this._root) { this._root = document.createElement('div'); this.appendChild(this._root); }
        const gen = (this._renderGen = (this._renderGen || 0) + 1);
        this._root.textContent = WD.ed('Formular wird geladen …');
        const ready = Promise.all([
          this._hass ? (WD.setLocale(this._hass, this._c), WD.ensureLang ? WD.ensureLang(WD.state.lang) : null) : null,
          WD.ensureEditorI18n ? WD.ensureEditorI18n() : null,
        ]);
        ready.then(() => {
          if (gen !== this._renderGen) return;
          this._renderBody();
        });
      }
      _renderBody() {
        if (this._hass) WD.setLocale(this._hass, this._c);
        const root = this._root;
        root.innerHTML = '';
        const bar = document.createElement('div');
        bar.style.cssText = 'display:flex;gap:6px;margin-bottom:10px;align-items:center;flex-wrap:wrap';
        [['wiz', WD.ed('Assistent')], ['form', WD.ed('Alle Felder')]].forEach(([k, t]) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = t;
          b.style.cssText = 'cursor:pointer;padding:8px 14px;border-radius:8px;font:inherit;border:1px solid var(--divider-color,#555);background:' + (this._tab === k ? 'var(--primary-color,#03a9f4)' : 'var(--secondary-background-color,#222)') + ';color:' + (this._tab === k ? 'var(--text-primary-color,#fff)' : 'var(--primary-text-color,#fff)');
          b.addEventListener('click', () => { this._tab = k; this._wiz = null; this._form = null; this._render(); });
          bar.appendChild(b);
        });
        const lang = document.createElement('select');
        lang.setAttribute('aria-label', WD.ed('Sprache der Karte / Мова'));
        lang.style.cssText = 'margin-left:auto;padding:8px 10px;border-radius:8px;border:1px solid var(--divider-color,#555);background:var(--secondary-background-color,#222);color:var(--primary-text-color,#fff);font:inherit';
        WD.LANG_OPTIONS.forEach((o) => {
          const opt = document.createElement('option');
          opt.value = o.value;
          opt.textContent = o.label;
          lang.appendChild(opt);
        });
        const chosen = this._c && typeof this._c.language === 'string' ? this._c.language.trim().toLowerCase() : '';
        lang.value = chosen && chosen !== 'auto' ? chosen : 'auto';
        lang.addEventListener('change', () => {
          const cfg = JSON.parse(JSON.stringify(this._c || {}));
          if (lang.value === 'auto') delete cfg.language; else cfg.language = lang.value;
          if (this._hass) WD.setLocale(this._hass, cfg);
          this._wiz = null;
          this._form = null;
          this._emit(cfg);
          this._render();
        });
        bar.appendChild(lang);
        root.appendChild(bar);
        if (this._tab === 'wiz') {
          this._wiz = WD.createWizard({
            steps: def.steps(), hass: this._hass, config: this._c,
            onChange: (cfg) => this._emit(Object.assign({}, cfg, { type: this._c.type })),
            done: () => { this._tab = 'form'; this._wiz = null; this._render(); },
          });
          root.appendChild(this._wiz.el);
          return;
        }
        if (def.extra) {
          const sync = def.extra(root, { config: () => this._c, hass: () => this._hass, emit: (c) => { this._emit(c); this._render(); } });
          // Zusätzliche Sensorformulare ohne Fokusverlust mit dem HA-Zustand synchronisieren.
          if (typeof sync === 'function') { this._syncExtra = sync; sync(); }
        }
        const holder = document.createElement('div');
        root.appendChild(holder);
        holder.textContent = WD.ed('Formular wird geladen …');
        const fail0 = (e) => { holder.textContent = 'Das Formular konnte nicht angezeigt werden (' + ((e && e.message) || e) + '). Bitte den Assistenten oder den Code-Editor verwenden.'; };
        WD.ensureForm().then((ok) => {
          holder.textContent = '';
          if (!ok) { holder.textContent = WD.ed('Das Formular konnte nicht geladen werden. Bitte den Assistenten oder den YAML-Editor verwenden.'); return; }
          // #153: Fehler beim Aufbau sichtbar machen statt einer leeren Fläche (z. B. in der iPhone-App)
          const fail = (e) => { holder.textContent = 'Das Formular konnte nicht angezeigt werden (' + ((e && e.message) || e) + '). Bitte den Assistenten oder den Code-Editor verwenden und diese Meldung gern im Issue melden.'; };
          try {
          const f = def.form(this._c), names = (sc) => sc.map((x) => x.name + (x.schema ? '(' + names(x.schema) + ')' : '')).join();
          const form = document.createElement('ha-form');
          const schema = WD.trSchema(f.schema);
          const lazy = def.lazySections ? WD.lazyFormSections(form, schema) : null;
          if (!lazy) form.schema = schema;
          form.computeLabel = (s) => WD.ed(f.computeLabel(s));
          if (f.computeHelper) form.computeHelper = (s) => { const h = f.computeHelper(s); return typeof h === 'string' ? WD.ed(h) : h; };
          // toData/fromData (optional): Werte, die im Formular anders aussehen als im YAML (z. B. true als Auswahl)
          form.data = f.toData ? f.toData(this._c) : listsAsArrays(this._c);
          if (this._hass) form.hass = this._hass;
          form.addEventListener('value-changed', (ev) => {
            ev.stopPropagation();
            this._emit(f.fromData ? f.fromData(ev.detail.value, this._c) : ev.detail.value);
            this._syncExtra?.();
            if (f.toData) form.data = f.toData(this._c);
            if (f.dynamic) { const sc = WD.trSchema(def.form(this._c).schema); if (names(sc) !== names(lazy ? lazy.schema : form.schema)) { if (lazy) lazy.setSchema(sc); else form.schema = sc; } }
          });
          this._form = form;
          holder.appendChild(form);
          // Bleibt das Formular nach einigen Sekunden ohne Höhe, ist es leer geblieben: Hinweis statt leerer Fläche
          setTimeout(() => { if (this._form === form && form.isConnected && form.offsetHeight === 0) { const n = document.createElement('div'); n.textContent = 'Das Formular ist leer geblieben. Bitte den Assistenten oder den Code-Editor verwenden und das gern im Issue melden (Gerät und App).'; n.style.cssText = 'padding:8px 0;color:var(--secondary-text-color,#999)'; holder.appendChild(n); } }, 5000);
          } catch (e) { fail(e); }
        }).catch(fail0);
      }
    }
    if (!customElements.get(tag)) customElements.define(tag, Editor);
  };
})();

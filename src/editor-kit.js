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
        if (this._wiz) this._wiz.setHass(h);
        if (this._form) this._form.hass = h;
      }
      _emit(cfg) {
        this._c = cfg;
        this._last = JSON.stringify(cfg);
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: JSON.parse(this._last) }, bubbles: true, composed: true }));
      }
      _render() {
        if (!this._root) { this._root = document.createElement('div'); this.appendChild(this._root); }
        const root = this._root;
        root.innerHTML = '';
        const bar = document.createElement('div');
        bar.style.cssText = 'display:flex;gap:6px;margin-bottom:10px';
        [['wiz', 'Assistent'], ['form', 'Alle Felder']].forEach(([k, t]) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = t;
          b.style.cssText = 'cursor:pointer;padding:8px 14px;border-radius:8px;font:inherit;border:1px solid var(--divider-color,#555);background:' + (this._tab === k ? 'var(--primary-color,#03a9f4)' : 'var(--secondary-background-color,#222)') + ';color:' + (this._tab === k ? 'var(--text-primary-color,#fff)' : 'var(--primary-text-color,#fff)');
          b.addEventListener('click', () => { this._tab = k; this._wiz = null; this._form = null; this._render(); });
          bar.appendChild(b);
        });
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
        if (def.extra) def.extra(root, { config: () => this._c, hass: () => this._hass, emit: (c) => { this._emit(c); this._render(); } });
        const holder = document.createElement('div');
        root.appendChild(holder);
        holder.textContent = 'Formular wird geladen …';
        const fail0 = (e) => { holder.textContent = 'Das Formular konnte nicht angezeigt werden (' + ((e && e.message) || e) + '). Bitte den Assistenten oder den Code-Editor verwenden.'; };
        WD.ensureForm().then((ok) => {
          holder.textContent = '';
          if (!ok) { holder.textContent = 'Das Formular konnte nicht geladen werden. Bitte den Assistenten oder den YAML-Editor verwenden.'; return; }
          // #153: Fehler beim Aufbau sichtbar machen statt einer leeren Fläche (z. B. in der iPhone-App)
          const fail = (e) => { holder.textContent = 'Das Formular konnte nicht angezeigt werden (' + ((e && e.message) || e) + '). Bitte den Assistenten oder den Code-Editor verwenden und diese Meldung gern im Issue melden.'; };
          try {
          const f = def.form(this._c), names = (sc) => sc.map((x) => x.name + (x.schema ? '(' + names(x.schema) + ')' : '')).join();
          const form = document.createElement('ha-form');
          form.schema = f.schema;
          form.computeLabel = f.computeLabel;
          if (f.computeHelper) form.computeHelper = f.computeHelper;
          // toData/fromData (optional): Werte, die im Formular anders aussehen als im YAML (z. B. true als Auswahl)
          form.data = f.toData ? f.toData(this._c) : listsAsArrays(this._c);
          if (this._hass) form.hass = this._hass;
          form.addEventListener('value-changed', (ev) => {
            ev.stopPropagation();
            this._emit(f.fromData ? f.fromData(ev.detail.value) : ev.detail.value);
            if (f.toData) form.data = f.toData(this._c);
            if (f.dynamic) { const sc = def.form(this._c).schema; if (names(sc) !== names(form.schema)) form.schema = sc; }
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

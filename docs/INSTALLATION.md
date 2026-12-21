# Installationsanleitung

Dauer: etwa 10 Minuten. Du brauchst Administratorrechte in Home Assistant.

## 1. Voraussetzungen prüfen

- **Home Assistant** in einer aktuellen Version (Karten sind auf aktuellen Versionen entwickelt und getestet).
- Ab Home Assistant 2026.11 ist der **Marketplace** (früher HACS) eingebaut. Bis 2026.10 brauchst du **HACS** (https://hacs.xyz). Ohne beides gehe zu "Manuelle Installation". Deine Version steht unter *Einstellungen → Info*.
- Ein **Dashboard**, in dem du Karten hinzufügen darfst.

## 2. Installation (empfohlen)

Energy-Cockpit steht im offiziellen Katalog, den Marketplace und HACS gemeinsam nutzen.

### Ab Home Assistant 2026.11: Marketplace

HACS heißt jetzt **Marketplace** und ist eingebaut. Es lässt sich dort nicht mehr getrennt installieren. Wer HACS schon hatte, wird beim Update automatisch umgezogen, installierte Karten bleiben.

1. **Einstellungen → Marketplace** öffnen (nur als Administrator).
2. Beim ersten Öffnen den Hinweis zu Community-Inhalten lesen und bestätigen. Vorher kann nichts installiert werden.
3. Nach **energy-cockpit** suchen und den Eintrag öffnen.
4. **Installieren** und bestätigen.
5. Browser neu laden: **Strg + F5** (Mac: Cmd + Shift + R). Bei der Home-Assistant-App: App ganz neu starten.

Die Ressource legt der Marketplace automatisch an (Ordner `www/community/`, Adresse `/local/community/…`). Ein alter Eintrag mit `/hacsfiles/…` funktioniert weiter.

### Bis Home Assistant 2026.10: HACS

1. In Home Assistant **HACS** öffnen.
2. In der Suche **energy-cockpit** eingeben und den Eintrag öffnen.
3. **Herunterladen** (unten rechts) und bestätigen.
4. Browser-Cache leeren: **Strg + F5** (Mac: Cmd + Shift + R). Bei der Home-Assistant-App: App-Einstellungen → Cache leeren oder App neu starten.

Findet die Suche die Karte nicht, ist die Liste deines HACS noch nicht aktuell. Dann hilft es, kurz zu warten, oder du trägst sie einmalig von Hand ein: oben rechts auf die drei Punkte (⋮) → **Benutzerdefinierte Repositories** → Repository `https://github.com/msucimaker3112/energy-cockpit`, Kategorie `Dashboard` → **Hinzufügen**.

HACS legt die Ressource automatisch an. Du kannst sie prüfen unter *Einstellungen → Dashboards → ⋮ → Ressourcen*. Dort steht `/hacsfiles/energy-cockpit/energy-cockpit.js` als **JavaScript-Modul**.

### Beta oder eine bestimmte Version installieren

Neue Funktionen erscheinen oft zuerst als **Vorabversion** (Beta, z. B. `v0.50.0-beta.1`). Sie wird nicht automatisch angeboten, du wählst sie selbst aus. Genauso kommst du zu einer älteren Version zurück.

**Marketplace (ab Home Assistant 2026.11):**

1. **Einstellungen → Marketplace** → Eintrag **energy-cockpit** öffnen.
2. Oben rechts auf die drei Punkte (⋮) → **Andere Version installieren**.
3. Die gewünschte Version wählen (Betas stehen mit in der Liste) und bestätigen.
4. Browser neu laden (Strg + F5), in der App die App ganz neu starten.

**HACS (bis Home Assistant 2026.10):**

1. **HACS** → Eintrag **energy-cockpit** öffnen.
2. Oben rechts auf die drei Punkte (⋮) → **Erneut herunterladen**.
3. Im Fenster **Beta-Versionen anzeigen** einschalten (nur für Betas nötig) und die Version auswählen.
4. **Herunterladen**, danach Browser neu laden (Strg + F5).

**Zurück zur normalen Version:** genauso, dann die neueste Version ohne „beta“ wählen. Sobald eine Beta als normale Version erscheint, bietet dir der Marketplace bzw. HACS das Update wie gewohnt an. Direkt nach einer Veröffentlichung kann die Anzeige noch eine Weile die alte Version nennen: Dann wähle die neue Version einfach selbst wie oben beschrieben.

**Ohne Marketplace und HACS:** Auf der Release-Seite liegen `energy-cockpit.js` (vollständig, alle Sprachen eingebettet) und `energy-cockpit.zip` (schlanke Hauptdatei plus Ordner `i18n/`): https://github.com/msucimaker3112/energy-cockpit/releases. Ab Home Assistant **2026.12** installiert der Marketplace das ZIP (Lazy-Übersetzungen). Ältere Versionen und die manuelle Einzeldatei nutzen die große `energy-cockpit.js` – Übersetzungen bleiben wie bisher enthalten.

## 3. Manuelle Installation (ohne HACS)

1. Vom neuesten Release die Datei **`energy-cockpit.js`** holen (enthält die Übersetzungen). Alternativ **`energy-cockpit.zip`** entpacken und den Inhalt nach `www` kopieren (dann liegen `energy-cockpit.js` und `i18n/` nebeneinander). Oder den Ordner `dist/` aus dem Repository nehmen.
2. Nach `config/www/energy-cockpit/` kopieren (über Samba, SSH oder das *File editor*-Add-on), sodass z. B. `config/www/energy-cockpit/energy-cockpit.js` und `config/www/energy-cockpit/i18n/en.js` liegen. Der Ordner `www` wird unter `/local/` bereitgestellt.
3. *Einstellungen → Dashboards → ⋮ → Ressourcen → Ressource hinzufügen*:
   - **URL:** `/local/energy-cockpit/energy-cockpit.js`
   - **Typ:** `JavaScript-Modul`
4. Browser-Cache leeren (Strg + F5).

Falls der Menüpunkt "Ressourcen" fehlt: In deinem Profil den **erweiterten Modus** einschalten.

## 4. Karte hinzufügen

1. Dashboard öffnen → **Bearbeiten** (Stift) → **Karte hinzufügen**.
2. Nach **Energy-Cockpit** suchen. Es gibt fünf Karten:
   - **Energy-Cockpit Energiefluss**
   - **Energy-Cockpit Geräte & Verbrauch**
   - **Energy-Cockpit Statistik**
   - **Energy-Cockpit Raum-Abrechnung**
   - **Energy-Cockpit E-Auto** (siehe [E-AUTO.md](E-AUTO.md))
3. Der Editor öffnet sich im **Assistenten** (siehe nächster Abschnitt). Sensoren auswählen und speichern.

**Tipp:** Für Wandtablets die Ansicht auf den Typ **Panel** (eine Karte, volle Breite) stellen. Die Karten füllen dann die ganze Bildschirmhöhe.

**Tipp: Vollbild ohne Seitenleiste und Kopfzeile (Wandtablet, Fernseher).** Das kann das Energy-Cockpit nicht selbst, aber die Community-Erweiterung **Kiosk Mode** (von NemesisRE) macht es. Nach der Installation hängst du `?kiosk` an die Adresse des Dashboards, zum Beispiel `http://homeassistant.local:8123/lovelace/0?kiosk`. Nur die Seitenleiste ausblenden: `?hide_sidebar`. Nur die Kopfzeile: `?hide_header`. Zum Bearbeiten rufst du die Adresse einfach ohne den Parameter auf. Die Adresse mit dem Parameter speicherst du als Startseite im Browser oder in der Kiosk-App des Tablets. (Ohne zusätzliche Erweiterung geht nur die Seitenleiste: Profil → „Seitenleiste immer ausblenden“, das gilt dann pro Gerät.)

## 5. Einrichtungsassistent

Beim ersten Hinzufügen einer Karte (oder über **Bearbeiten** an einer noch leeren Karte) öffnet sich der Editor im Reiter **Assistent**. Oben stehen die Schritte der Karte als Knöpfe, du kannst jederzeit springen. Jede Änderung wird sofort gespeichert.

**Was du in jedem Schritt siehst:**

- Eine Auswahlliste mit **Vorschlägen** (passende Sensoren zuerst) und darunter allen übrigen passenden Sensoren.
- Direkt unter der Auswahl den **aktuellen Wert** und die Entität-ID. So prüfst du sofort, ob es der richtige Sensor ist.
- Einen Knopf **Vorschlag übernehmen**, der den wahrscheinlichsten Sensor mit einem Klick einträgt.
- Unten **Zurück** und **Weiter**, im letzten Schritt **Fertig: alle Felder anzeigen**.

![Assistent, Schritt Solar](img/wiz-flow-1-solar.png)

### Energiefluss (9 Schritte)

| Schritt | Aufgabe |
|---|---|
| 1. Solar | PV-Leistung wählen (W oder kW). Tagesertrag und Prognose sind optional, aber der Tagesertrag ist zusammen mit „Netzbezug heute“ nötig für die Kachel „Autarkie heute“ (ohne beide steht dort ein Strich). Zählt der Tagesertrag ohne Batterie-Ladung, gibt es dafür einen eigenen Schalter. Mit einer zweiten Anlage (zum Beispiel Balkonkraftwerk) bekommt sie eine eigene Kachel; die Bilanz rechnet mit der Summe. |
| 2. Netz | Netzleistung wählen. „Netzbezug heute (kWh)“ ist optional, braucht aber „Autarkie heute“. Wird Bezug als Einspeisung angezeigt: **Vorzeichen umkehren**. Unten gibt es optional einen **zweiten Netzzähler** (zum Beispiel eine Wärmepumpe mit eigenem Zähler und Tarif) mit Name und Preis. |
| 3. Batterie | Leistung und Ladestand aus der Liste wählen (hier gibt es keinen automatischen Vorschlag). Ohne Batterie überspringen. Wer den Schritt überspringt, sieht keine Batterie. |
| 4. Weitere Speicher | Optional. Hast du mehr als einen Speicher, trägst du hier den zweiten und dritten ein, jeder bekommt eine eigene Kachel. |
| 5. Haus | Optional. Ohne Angabe wird der Hausverbrauch berechnet. |
| 6. Verbraucher | Einzelverbraucher mit eigenem Leistungssensor hinzufügen (Wärmepumpe, Wallbox, ...). Hier wählst du auch, ob jede Gruppe eine eigene Linie bekommt oder eine Sammel-Linie den ganzen Bereich speist. |
| 7. Preise | Strompreis und Einspeisevergütung für Kosten und Ersparnis. |
| 8. Aussehen | Farbschema wählen (Kacheln mit Vorschau), Leistung immer in Watt, **Kurzansicht** (aus, nur auf dem Handy, immer) die Textgröße (normal, groß, sehr groß, doppelt oder dreifach, auch mit den Zahlen in den Kacheln) die **Warum?-Erklärung** am Netz (ein „?“ erklärt den Netzbezug) und optional das **Wetter** (Himmelsband mit dem Wetter des Tages, siehe [Himmelsband](KONFIGURATION.md#himmelsband-weather)). Mit „Nur auf dem Handy“ zeigt dieselbe Karte auf dem Handy eine kompakte Übersicht und auf dem Tablet alle Details, siehe [Kurzansicht](KONFIGURATION.md#kurzansicht-fürs-handy-compact). |
| 9. Fertig | Zusammenfassung. Gruppen stehen danach unter *Alle Felder*. |

![Netz](img/wiz-flow-2-netz.png)

![Weitere Speicher](img/wiz-flow-4-weitere-speicher.png)

![Verbraucher hinzufügen](img/wiz-flow-5-verbraucher.png)

![Preise](img/wiz-flow-6-preise.png)

![Farbschema wählen](img/wiz-flow-7-aussehen.png)

![Zusammenfassung](img/wiz-flow-8-fertig.png)

### Geräte & Verbrauch

Der **Assistent** legt Räume und Geräte aus den Bereichen von Home Assistant an: Jedes Gerät mit Leistungssensor kommt in den Raum seines Bereichs, Schalter und Energiezähler desselben Geräts werden mit übernommen. Danach passt du Namen, Symbole und Logos im Formular darunter an.

![Räume aus Bereichen vorschlagen](img/wiz-devices-assistent.png)

### Statistik

Die drei Gesamtzähler (PV-Ertrag, Netzbezug, Einspeisung) sind Pflicht, Batterie, Tageswerte, Preise und Anlagenkosten sind optional. Die **Anschaffungskosten** der PV-Anlage trägst du im Schritt *Preise* als Betrag in Euro ein (zum Beispiel `18000`). Daraus berechnet die Karte die Amortisation. Ohne Anschaffungskosten blendet die Karte die Kachel „Amortisation“ aus.

Die weiteren Schritte sind optional:

| Schritt | Aufgabe |
|---|---|
| 1. Zähler | PV-Ertrag, Netzbezug und Einspeisung als Gesamtzähler in kWh. |
| 2. Zähler 2 | Ein zweiter Netzzähler mit eigenem Tarif, zum Beispiel für die Wärmepumpe, mit Name und Preis. Sein Bezug zählt zu den Stromkosten, zur Autarkie und zum Jahresbudget. |
| 3. Batterie | Gesamtzähler für Laden und Entladen, Kapazität und Temperatur. |
| 4. Heute | Tageswerte für den Reiter „Heute“. |
| 5. Preise | Strompreis, Einspeisevergütung, Anschaffungskosten und optional das **Jahresziel für den Netzbezug** (Jahresbudget) mit Soll gleichmäßig oder nach dem Vorjahr. |
| 6. Kosten | Kosten pro Verbraucher, zum Beispiel E-Auto oder Wärmepumpe (bis zu vier Verbraucher). |
| 7. Langzeit | Alle Jahre aus der Langzeitstatistik. |
| 8. Aussehen | Farbschema. Den Reiter, mit dem die Karte startet (`start_period`), stellst du unter *Alle Felder* ein. |
| 9. Fertig | Zusammenfassung. |

![Statistik: Gesamtzähler](img/wiz-stats-1-zaehler.png)

### Raum-Abrechnung (7 Schritte)

| Schritt | Aufgabe |
|---|---|
| 1. Raum | Titel, Untertitel und Logo. |
| 2. Zähler | Energiezähler (kWh) der Bereiche, bis zu 8. Hinter einem Zähler dürfen beliebig viele Geräte hängen. |
| 3. Herkunft | Haus-Zähler für PV, Bezug, Einspeisung und Batterie, damit die Karte den Netz-, Batterie- und PV-Anteil ermittelt. |
| 4. Preis | Bezugspreis, Einspeisevergütung, Bewertung und Grundgebühr. |
| 5. Auswertung | Abschlag, Standby-Schwelle, Aktiv-Schwelle und Archiv-Sensor (alles optional). |
| 6. Aussehen | Farbschema und Akzentfarbe. |
| 7. Fertig | Zusammenfassung. Die Leistungssensoren je Bereich stehen unter *Alle Felder*. |

![Raum: Zähler](img/wiz-room-2-zaehler.png)

![Raum: Herkunft](img/wiz-room-3-herkunft.png)

![Raum: Preis und Bewertung](img/wiz-room-4-preis.png)

![Raum: Auswertung](img/wiz-room-5-auswertung.png)

Solange eine Karte nicht eingerichtet ist, zeigt sie einen Hinweis statt einer Fehlermeldung. Wie du Mitteilung, Archiv und Standby-Warnung einrichtest, steht in [ABRECHNUNG.md](ABRECHNUNG.md).

## 6. Konfiguration im Detail (Energiefluss)

Mindestens einen der Sensoren **PV** oder **Netz** auswählen:

| Feld | Bedeutung | Einheit |
|---|---|---|
| PV | Aktuelle Erzeugung | W oder kW |
| Netz | Netzleistung (Bezug positiv, Einspeisung negativ). Ist es umgekehrt: **Vorzeichen umkehren** | W oder kW |
| Batterie: Leistung | Laden positiv, Entladen negativ (sonst umkehren) | W oder kW |
| Batterie: Ladestand | Ladezustand | % |
| Hausverbrauch | optional; fehlt er, wird er aus PV + Netz + Batterie berechnet | W oder kW |

### Wo wird der Strompreis festgelegt?

Es gibt **keinen voreingestellten Preis**. Kosten, Ersparnis und Amortisation erscheinen erst, wenn du einen Preis angibst. Du trägst ihn in jeder Karte selbst ein, im Assistenten im Schritt **Preise** (Raum-Abrechnung: Schritt **Preis**):

| Möglichkeit | So geht es |
|---|---|
| **Fester Preis** | Feld *oder fester Strompreis (Cent pro kWh)*: den Preis aus der Rechnung eintragen, zum Beispiel `34`. Gleiches gilt für die Einspeisevergütung (`feed_in_ct`). |
| **Sensor oder Helfer** | Feld *Strompreis Bezug*: einen Sensor oder `input_number` auswählen (Euro pro kWh). Sinnvoll bei dynamischen Tarifen oder wenn mehrere Karten denselben Preis nutzen sollen. |

Der **Strompreis** (`grid_price` oder `grid_price_ct`) schaltet Kostenangaben frei, die **Einspeisevergütung** (`feed_in` oder `feed_in_ct`) die Ersparnisrechnung. Ein Sensor hat Vorrang vor dem festen Preis.

## 7. Aktualisieren

- **Marketplace (ab 2026.11):** Neue Versionen erscheinen unter *Einstellungen → Updates*. Installieren, danach Strg + F5.
- **HACS (bis 2026.10):** Bei einer neuen Version erscheint unter *HACS* ein Hinweis, **Aktualisieren** klicken, danach Strg + F5.
- **Manuell:** Datei in `www` ersetzen, Strg + F5. Falls der Browser die alte Datei zeigt, an die Ressourcen-URL `?v=2` anhängen.

## 8. Deinstallation

Marketplace: Eintrag unter *Einstellungen → Marketplace* öffnen → ⋮ → **Deinstallieren**. HACS: Eintrag öffnen → ⋮ → **Entfernen**. Manuell: Ressource löschen und Datei aus `www` entfernen. Danach die Karten aus den Dashboards entfernen.

## Fehlerbehebung

Kurze Antworten auf die häufigsten Fragen stehen auch in den [häufigen Fragen](FAQ.md).

| Problem | Ursache und Lösung |
|---|---|
| Handy oder Tablet wird warm, wenn die Energiefluss-Karte offen ist | Aktualisiere mindestens auf 0.18.2, dort rechnet die Karte deutlich sparsamer. Hilft das nicht, schalte am Gerät "Bewegung reduzieren" ein: Dann stehen die Animationen still. Melde dich gern in einem Issue und schreib dazu, welches Gerät und welche Karte es betrifft. |
| "Autarkie heute" steht bei 0 %, "Haus heute" ist viel zu niedrig | Der Tagesertrag deines Wechselrichters zählt vermutlich ohne Batterie-Ladung. Schalte im Schritt "Solar" die Einstellung "Tagesertrag zählt ohne Batterie-Ladung" ein (`pv.daily_ac`), siehe [Konfiguration](KONFIGURATION.md#tagesertrag-von-hybrid-wechselrichtern). |
| Karte erscheint nicht in der Auswahl | Ressource fehlt oder Cache. Ressourcen prüfen, Strg + F5, ggf. App neu starten |
| "Benutzerdefiniertes Element existiert nicht: energy-cockpit-…" | Ressource nicht geladen: Typ muss *JavaScript-Modul* sein, URL exakt prüfen |
| Karte zeigt "—" statt Werten | Sensor nicht verfügbar oder falsche Einheit. Sensor in den Entwicklerwerkzeugen prüfen |
| Netz zeigt Bezug als Einspeisung | **Vorzeichen umkehren** beim Netz einschalten |
| Batterie lädt, zeigt aber "Entlädt" | **Vorzeichen umkehren** bei der Batterie |
| Keine Kosten sichtbar | Strompreis eintragen: `grid_price` (Sensor) oder `grid_price_ct` (Cent), dazu `feed_in` |
| Statistik-Balken leer | Zähler brauchen Langzeitstatistik (`state_class`), mindestens einen vollen Tag |
| Fehlermeldung "Mindestens pv oder grid konfigurieren" | Beim Energiefluss muss PV oder Netz gesetzt sein |
| Fehlermeldung "rooms fehlt" | Bei der Geräte-Karte mindestens einen Raum anlegen |
| Raum-Abrechnung zeigt bei Betriebszeiten und Grundlast nichts | Die Zähler brauchen erst ein bis zwei volle Stunden Langzeitstatistik. Für die Hochrechnung ist ein ganzer Messtag nötig |
| Live-Leistung zeigt "–" | Im Reiter *Alle Felder* je Bereich einen Leistungssensor (W) eintragen |
| Monatsarchiv bleibt leer | Es wird nur von der Automation am Monatsersten gefüllt, siehe [ABRECHNUNG.md](ABRECHNUNG.md) |
| Karte füllt nur eine halbe oder Drittel-Breite | Die Ansicht ist vom Typ *Abschnitte* (Kacheln). Ansicht auf **Panel** stellen (Ansicht bearbeiten → Ansichtstyp), oder den Abschnitt über mehrere Spalten spannen (`column_span`) und der Karte `grid_options: {columns: full}` geben |
| Karte ist zu klein oder zu groß | `fit_screen: false` setzen und die Kartenhöhe im Dashboard anpassen |
| Echo Show schaltet den Bildschirm aus | `keep_awake: true` setzen, einmal tippen (nur Silk-Browser) |

## Hilfe

Fehler und Wünsche bitte als Issue melden: https://github.com/msucimaker3112/energy-cockpit/issues
Bitte Home-Assistant-Version, Browser, die Karten-YAML (ohne Zugangsdaten) und einen Screenshot beifügen.

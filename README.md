<div align="center">

<h1>Energy-Cockpit</h1>

<p><b>Deine Energie auf einen Blick, auch in 3D.</b><br>
Energiefluss, Geräte, Statistik, Raum-Abrechnung und E-Auto für Home Assistant.<br>
Komplett deutsch und kostenlos. Ein Assistent richtet alles ein, du brauchst kein YAML.<br>
<b>Neu: E-Auto &amp; Wallbox.</b> Eigene Karte mit Ladestand, Sonnenanteil, Kosten und Dienstwagen-Abrechnung, <a href="#neu-e-auto-und-wallbox">mehr dazu unten</a>.<br>
<b>Neu in 0.53.0: Ein Look für alle Karten.</b> Statistik, Geräte, Raum-Abrechnung und E-Auto sehen jetzt aus wie der Energiefluss, <a href="#neu-ein-look-für-alle-karten">mehr dazu unten</a>.<br>
<b>Neu: Wärmepumpe und Generator.</b> Die Heizungs-Kachel wird zur Wärmepumpe, in 3D mit Außengerät, dazu eine Kachel für Generator und Notstrom.<br>
<b>Neu: Ladering und Statistik zum Blättern.</b> Die E-Auto-Karte gibt es jetzt auch modern mit Ladering, die Statistik schaut zurück, <a href="#alle-funktionen-im-überblick">alle Funktionen im Überblick</a>.<br>
<b>Neu: Gas und Wasser.</b> Eigene Kacheln für Therme und Wasserzähler, mit Linie zum Haus.<br>
<b>Neu: Die Karte erklärt sich selbst.</b> Ein „?“ sagt dir, warum gerade Strom aus dem Netz kommt.<br>
<b>Neu: Auch für ioBroker.</b> Als Community-Projekt von Andreas (<a href="https://github.com/Landixus">Landixus</a>), <a href="#auch-für-iobroker">mehr dazu unten</a>.</p>

[![Version](https://img.shields.io/github/v/release/msucimaker3112/energy-cockpit?label=Version&color=22d3ee)](https://github.com/msucimaker3112/energy-cockpit/releases/latest)
[![Marketplace / HACS](https://img.shields.io/badge/Marketplace%20%2F%20HACS-Default-41BDF5)](https://hacs.xyz/docs/marketplace/)
[![Lizenz MIT](https://img.shields.io/badge/Lizenz-MIT-22c55e)](https://github.com/msucimaker3112/energy-cockpit/blob/main/LICENSE)
[![Sprache Deutsch](https://img.shields.io/badge/Sprache-Deutsch-facc15)](#english)

[![In HACS öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=msucimaker3112&repository=energy-cockpit&category=plugin)

<img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/hero-3d-anim.webp" alt="Energiefluss in der 3D-Ansicht mit laufenden Linien (animiert)" width="900">

<sub>Alle Bilder zeigen Beispieldaten.</sub>

## Im Video

<a href="https://youtu.be/7N2tMd_jk_s"><img src="https://i.ytimg.com/vi/7N2tMd_jk_s/maxresdefault.jpg" alt="Video: Energy-Cockpit, SO wünsche ich mir das Home Assistant Energie-Dashboard" width="560"></a>

<b>▶ <a href="https://youtu.be/7N2tMd_jk_s">Energy-Cockpit: SO wünsche ich mir das Home Assistant Energie-Dashboard!</a></b><br>
Smart-Live stellt das Energy-Cockpit vor. Mehr Videos auf dem Kanal <a href="https://www.youtube.com/@smartlivenet">Smart-Live</a>.

🇬🇧 <b><a href="#english">English version below</a></b> · 🇺🇦 <b><a href="#українською">Українською нижче</a></b> · The cards also speak English, Dutch, French, Finnish, Spanish, Ukrainian and Danish, set automatically from your Home Assistant language.

<b>Gefällt dir die Karte? Ein ⭐ oben rechts hilft mehr, als du denkst.</b> <a href="#ein-stern-hilft-mehr-als-du-denkst">Warum mir das wichtig ist</a>

**[Alle Funktionen](#alle-funktionen-im-überblick)** · **[Video](#im-video)** · **[Neu: E-Auto](#neu-e-auto-und-wallbox)** · **[Neu: Ein Look](#neu-ein-look-für-alle-karten)** · **[Neu: Statistik zum Blättern](#neu-statistik-zum-blättern-und-gas)** · **[Neu: Gas und Wasser](#neu-gas-und-wasser)** · **[Neu: Warum?](#neu-die-karte-erklärt-sich-selbst)** · **[Jedes Gerät](#jeder-raum-jedes-gerät-live)** · **[Die fünf Karten](#die-fünf-karten)** · **[Installation](#installation)** · **[ioBroker](#auch-für-iobroker)** · **[3D-Ansicht](#3d-ansicht)** · **[Kosten pro Verbraucher](#kosten-pro-verbraucher)** · **[Neu: Donut](#neu-donut-der-energiequellen)** · **[Wetter, Farben und mehr](#wetter-farben-und-mehr)** · **[Handy und Tablet](#handy-und-tablet-eine-karte-zwei-ansichten)** · **[Anleitungen](#anleitungen)** · **[Häufige Fragen](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/FAQ.md)** · **[English](#english)** · **[Українською](#українською)**

</div>

## Warum Energy-Cockpit?

<table>
<tr>
<td width="25%" valign="top"><b>Erklärt sich selbst</b><br>Ein „?“ sagt dir in einfachem Deutsch, warum gerade Strom aus dem Netz kommt oder ins Netz geht.</td>
<td width="25%" valign="top"><b>Jeder Raum, jedes Gerät</b><br>Nicht nur Solar, Netz und Batterie: Du siehst live, wohin dein Strom wirklich fließt, bis zum einzelnen Gerät.</td>
<td width="25%" valign="top"><b>In Minuten eingerichtet</b><br>Der Assistent schlägt passende Sensoren vor und zeigt ihre aktuellen Werte. Feste Gerätenamen gibt es nicht.</td>
<td width="25%" valign="top"><b>Passt zu deiner Anlage</b><br>Balkonkraftwerk, mehrere Speicher, Hybrid-Wechselrichter, Handy oder Wandtablet: Vieles davon kam direkt von Nutzern.</td>
</tr>
</table>

## Alle Funktionen im Überblick

Alles Zusätzliche ist optional: Was du nicht einträgst, erscheint nicht. Der Assistent richtet das Wichtigste ein, der Rest steht in der [Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md). Fertige Vorlagen für einzelne Anlagen (zuerst Huawei SUN2000 mit LUNA2000) findest du unter [Beispiel-Vorlagen](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/BEISPIELE.md).

<details open>
<summary><b>Energiefluss</b></summary>

- **Quellen:** Solar (bis zu zwei Anlagen, einzelne Strings, Prognose für heute, morgen und übermorgen), Netz, ein oder mehrere Speicher mit Ladestand, Restlaufzeit und Akkupaketen samt Zellspannungen.
- **Wohin der Strom geht:** Verbraucher und Räume mit eigener Linie, Leistung und Geräteliste, „Nicht erfasst“ mit dem Anteil, der gemessen wird. Auf Wunsch nur die stärksten Geräte je Raum.
- **E-Auto als Verbraucher:** Ladestand **in Prozent** und als Balken, Ladeziel und woher der Ladestrom kommt (Sonne, Speicher, Netz). Mehrere Autos an einer Wallbox.
- **Besondere Anlagen:** Hybrid-Wechselrichter (AC/DC-Ansicht), Speicher vor dem Wechselrichter, zweite Anlage, die einen Speicher lädt, zweiter Netzzähler (zum Beispiel Wärmepumpe) als eigener Bezug oder in der Netz-Kachel.
- **Mehr als Strom:** Gas, Öl oder Wärmepumpe (in 3D als Außengerät), Wasser, Solarthermie, Generator oder Notstrom.
- **Wetter und Preise:** Himmelsband mit Wetter und Sonnenstand, Strompreis-Leiste (auch im 15-Minuten-Raster von Tibber), Kosten pro Stunde, Abfallkalender-Hinweis.
- **Hilft mit:** „Warum?“-Erklärung in einfachem Deutsch, Überschuss-Tipps, Netzalarm, Zusatzwerte mit Alarm, Totband gegen Flackern um 0 W, Autarkie und Eigenverbrauch.
- **Antippen nach Wunsch:** Für Solar, Netz, Batterie, Haus und Heizung legst du fest, was beim Antippen passiert (Seite öffnen, Dienst ausführen, andere Entität zeigen), wie bei den Standardkarten.
- **Aussehen:** 3D-Ansicht mit Haus, Kurzansicht fürs Handy, Farbschemen, eigene Farben, große Schrift fürs Wandtablet.

</details>

<details>
<summary><b>E-Auto</b></summary>

- **Live beim Laden:** Ladestand in Prozent, Reichweite, Ziel, Leistung, „fertig ca.“ und woher der Strom gerade kommt.
- **Zwei Darstellungen:** Auto mit Wallbox als Grafik oder Ladering mit Datenfeldern (Reichweite, Ladung, Fahrzeug, Ladestand der letzten 24 Stunden).
- **Kosten und Ersparnis** je Woche, Monat und Jahr mit Sonnenanteil, letzte Ladungen mit Herkunft. Mit dynamischem Tarif zählt jede Ladestunde zum Preis dieser Stunde.
- **Bedienen:** Lademodus, Ladestrom, Laden starten und stoppen, Ladeziel und Vorklimatisierung.
- **Dienstwagen-Abrechnung** als Liste oder CSV, ohne Dienstwagen ganz ausblendbar. Mehrere Autos an einer Wallbox.

</details>

<details>
<summary><b>Statistik</b></summary>

- **Zeiträume:** Heute, Woche, Monat, Jahr und Gesamt, mit Pfeilen zum Zurückblättern und einem frei wählbaren Zeitraum.
- **Geld:** Netzkosten, Solar-Ersparnis, Einspeiseerlös, Grundpreis, Amortisation der Anlage, Jahresbudget. Frühere Strompreise und eine monatlich wechselnde Einspeisevergütung werden richtig verrechnet, dynamische Stundenpreise auch.
- **Verbrauch:** Autarkie, Eigenverbrauch, Grundlast mit einstellbarem Nachtfenster, Monatsvergleich, CO₂-Bilanz, Donut der Energiequellen (wahlweise im Glas-Stil), alle Jahre im Überblick.
- **Kosten pro Verbraucher**, auch mit eigenem Netzzähler, und ein zweiter Netzzähler (zum Beispiel Wärmepumpe) mit eigenem Tarif.
- **Gas:** Verbrauch und Kosten mit Grundpreis, Balken nach Zeitraum (Stunden, Tage, Monate), auch beim Zurückblättern, Vergleich zum Vorjahr. Mehrere PV-Anlagen.

</details>

<details>
<summary><b>Geräte &amp; Verbrauch</b></summary>

- **Räume** mit Live-Leistung je Gerät und Schalten per Tipp.
- **Kosten pro Gerät**, aufgeteilt in Netz und Sonne, für Heute, Woche, Monat und Jahr, mit Zurückblättern. Preise je Monat, zum Beispiel für eine monatlich wechselnde Einspeisevergütung.
- **Standby-Detektiv**, Strommix des Hauses, ruhige Anzeige auch bei vielen Steckdosen.

</details>

<details>
<summary><b>Raum-Abrechnung</b></summary>

- **Verbrauch und Kosten eines Raums** mit Abschlag, Hochrechnung, Herkunft des Stroms und Monatsarchiv, zum Beispiel für eine Einliegerwohnung.

</details>

<details>
<summary><b>Für alle Karten</b></summary>

- **Einrichtungsassistent** mit Sensorvorschlägen und aktuellen Werten, kein YAML nötig.
- **Acht Sprachen:** Deutsch, Englisch, Niederländisch, Französisch, Finnisch, Spanisch, Ukrainisch und Dänisch, automatisch nach der Sprache von Home Assistant.
- **Handy, Tablet und PC:** Die Karten passen sich der Breite an. Auch als Community-Projekt für ioBroker.

</details>

## Neu: E-Auto und Wallbox

**Eine eigene Karte für dein E-Auto.** Sie zeigt, was gerade lädt, woher der Strom kommt und was das kostet, und rechnet auf Wunsch den Dienstwagen mit dem Arbeitgeber ab. Für jedes E-Auto, mit oder ohne Wallbox-Integration.

<img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/ev-card.png" alt="E-Auto-Karte: Auto mit Wallbox, Ladestand, Herkunft des Ladestroms, Geldkacheln und Abrechnung" width="900">

<table>
<tr>
<td width="33%" valign="top"><b>Live beim Laden</b><br>Auto und Wallbox als Grafik: Der Akku füllt sich mit dem Ladestand, im Kabel fließt der Strom in der Farbe der Quelle. Dazu Leistung, Ziel, „fertig ca.“ und woher der Strom gerade kommt: Sonne, Speicher oder Netz.</td>
<td width="33%" valign="top"><b>Was es kostet und spart</b><br>Herkunft je Woche, Monat und Jahr mit Sonnenanteil, Tagesbalken, Netzkosten und Ersparnis durch Sonne. Die Zahlen kommen aus der Langzeitstatistik von Home Assistant, rückwirkend.</td>
<td width="33%" valign="top"><b>Wallbox bedienen</b><br>Optional Lademodus, Ladestrom und Laden starten/stoppen, dazu Ladeziel und Vorklimatisierung des Autos. Ohne diese Einträge bleibt die Karte eine reine Anzeige.</td>
</tr>
</table>

### Ladering mit Datenfeldern (optional)

Lieber modern als mit Auto-Grafik? Mit `car_style: ring` (im Editor „Darstellung der Grafik“) zeigt die Karte statt des Autos einen Ladering: Ladestand in der Mitte, Ziel als Markierung, Leistung und woher der Strom gerade kommt. Daneben stehen vier Datenfelder: Reichweite mit Energie im Akku, diese bzw. letzte Ladung mit Dauer und Netzkosten, das Fahrzeug mit Kilometerstand und Verbrauch und der Ladestand der letzten 24 Stunden. Ohne die Einstellung bleibt das Auto wie bisher.

<img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/ev-ring.png" alt="E-Auto-Karte mit Ladering: 64 Prozent, 7,4 kW, daneben Reichweite, letzte Ladung, Fahrzeug und Ladestand der letzten 24 Stunden" width="900">

### Dienstwagen-Abrechnung

Lädst du einen Dienstwagen zu Hause, rechnet die Karte den Ladestrom zum Erstattungssatz deines Arbeitgebers ab, als Liste zum Kopieren oder als CSV-Datei für Excel.

<img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/ev-abrechnung.png" alt="Letzte Ladungen und Abrechnung für den Arbeitgeber mit Liste kopieren und CSV-Datei" width="900">

- **Nur was zu Hause geladen wird:** Mit der Leistung der Wallbox zählen Ladungen unterwegs nicht mit.
- **Nur der Dienstwagen:** Als Bedingung dient am besten die Ladeleistung des Autos. Lädt das Auto in derselben Stunde, in der die Wallbox liefert, war es genau dieses Auto. Das gilt dauerhaft und auch für vergangene Monate.
- **Unterm Strich:** Erstattung minus Netzkosten, und was der Sonnenstrom zur Amortisation der PV-Anlage beiträgt.
- **Kein Dienstwagen?** Dann lass `company_car` einfach weg. Den Block „Abrechnung“ blendest du mit `hide: [bill]` ganz aus (im Editor unter „Ausblenden“).

### Mehrere Autos an einer Wallbox

Zwei Autos, eine Wallbox? Trag beide unter `cars` ein. Die Karte erkennt aus Ladestatus, Stecker oder Ladeleistung der Autos, welches Auto geladen hat, und ordnet jede Ladung als Ganzes zu, auch wenn die Cloud-Daten der Autos verzögert kommen. Abrechnung und CSV-Datei zeigen dann die Summe je Auto und Monat.

### Auch im Energiefluss

<img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/ev-flow.png" alt="E-Auto-Kachel im Energiefluss mit Akku-Balken in den Farben der Herkunft" width="560" align="right">

Ein Verbraucher im Energiefluss kann ein E-Auto sein. Seine Kachel zeigt dann den Ladestand in Prozent und als Akku-Balken, dazu das Ladeziel (zum Beispiel „63 % → 80 %“). Der Balken ist nach der Herkunft des Ladestroms gefärbt. Mit `hide_zero: true` erscheint sie nur, solange geladen wird.

Einrichten: „Karte hinzufügen“ → **Energy-Cockpit E-Auto**, der Assistent führt in sieben Schritten durch Auto, Wallbox, Herkunft, Preis und Dienstwagen. Alles Weitere steht in der [Anleitung E-Auto](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/E-AUTO.md). Wünsche und Rückmeldungen gern in [#205](https://github.com/msucimaker3112/energy-cockpit/issues/205).

<br clear="right">

## Neu: Ein Look für alle Karten

Seit 0.53.0 sehen **Statistik, Geräte, Raum-Abrechnung und E-Auto-Karte** aus wie der Energiefluss: Donuts im Glas-Stil, getönte Kacheln, derselbe Zeitraum-Umschalter und Balken mit Verlauf. Die Vorlage dazu kam von PV-Joe ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)).

<img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/stats.png" alt="Statistik-Karte im einheitlichen Look mit getönten Kacheln, Amortisation, Grundlast und Solarertrag pro Monat" width="900">

**Lieber das alte Aussehen?** Im Editor der jeweiligen Karte unter „Aussehen“ auf **Klassisch** stellen, oder in YAML:

```yaml
look: classic
```

Das gilt je Karte. Der Energiefluss selbst bleibt, wie er ist.

## Neu: Statistik zum Blättern und Gas

Die Statistik-Karte schaut jetzt auch zurück. Alles ist optional, ohne die Einträge bleibt die Karte wie bisher.

<img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/stats-blaettern.png" alt="Statistik mit Pfeilen zum Blättern, gezeigt wird November 2026" width="900">

- **Blättern:** Mit `period_nav: true` stehen Pfeile unter den Reitern. Damit gehst du tage-, wochen-, monats- oder jahresweise zurück.
- **Freier Zeitraum:** `period_range: true` bringt einen Reiter „Zeitraum“ mit Von und Bis, jeder Tag zu seinem damaligen Preis, wenn `grid_price_history` gesetzt ist.
- **Gas:** Mit `gas_total` zeigt die Statistik Verbrauch und Kosten mit Grundpreis, Monatsbalken und den Vergleich zum Vorjahr, in m³ oder kWh.
- **Mehrere PV-Anlagen:** `pv_total` nimmt eine Liste von Zählern, jede Anlage mit ihrer eigenen Historie.
- **Grundlast-Fenster:** `baseload_start` und `baseload_end` legen fest, in welchen Nachtstunden die Grundlast gemessen wird.

Neu im Energiefluss sind außerdem eine Kachel für **Generator und Notstrom**, die **Strompreis-Leiste** unter dem Wetter (auch im 15-Minuten-Raster von Tibber), der **zweite Netzzähler** direkt in der Netz-Kachel (`grid2.placement: grid`), ein **Totband** gegen das Flackern um 0 W (`grid.deadband_w`) und **Akkupakete mit Zellspannungen**. Wie das alles geht, steht in der [Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md).

## Neu: Gas und Wasser

Heizt du mit Gas oder willst du sehen, wie viel Wasser durchs Haus läuft? Die Energiefluss-Karte zeigt beides als **eigene Kacheln mit Linie zum Haus**, rechts unter der Batterie.

![Gas- und Wasser-Kachel in der 3D-Ansicht](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/gas-wasser.png)

- **Gas:** groß die aktuelle Leistung der Therme („Heizt“), darunter **Heizung und Warmwasser getrennt** und die Summe von heute. Ohne Leistungssensor steht groß der Verbrauch von heute.
- **kWh oder m³:** Zähler in m³ rechnet die Karte mit deinem Brennwert (`kwh_per_m3`, steht auf der Gasrechnung) in kWh um. Ohne Angabe zeigt sie m³.
- **Wasser:** Durchfluss in l/min („Fließt“) und der Verbrauch von heute in Litern oder m³.
- **Strom bleibt Strom:** Gas und Wasser zählen nicht in die Strombilanz. Hausverbrauch, Ring und Autarkie bleiben gleich.
- **In 3D** stehen dort eine Gastherme, deren Flamme beim Heizen leuchtet, und ein Wasserzähler mit drehendem Zeiger.

**Einschalten:** im Assistenten Schritt **Gas/Wasser**, oder im YAML:

```yaml
gas:
  entity: sensor.therme_leistung          # optional: aktuelle Leistung
  heating: sensor.gas_heizung_heute       # kWh oder m³
  hot_water: sensor.gas_warmwasser_heute
water:
  entity: sensor.wasser_durchfluss        # optional: l/min
  daily: sensor.wasser_heute              # Liter oder m³
```

Mehr dazu: [Gas und Wasser in der Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md#gas-und-wasser-gas-water).

## Neu: Die Karte erklärt sich selbst

Du siehst 3,2 kW Netzbezug und fragst dich, wer das ist? Ein Tipp auf das **„?“ an der Netz-Kachel** beantwortet es in einfachem Deutsch, ohne dass du Sensoren abfragen musst. Auch **Solar** und **Batterie** haben ein „?“: Warum liefert Solar gerade so wenig? Was macht die Batterie, und warum tut sie nichts?

![Warum-Erklärung bei Netzbezug und Einspeisung](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/flow-warum.png)

- **Wer braucht den Strom?** Balken zeigen die Verbraucher und Gruppen, der größte zuerst, bei einer Gruppe auch ihren größten Eintrag („davon Server 1,80 kW“). Was kein Verbraucher erklärt, steht als „Nicht erfasst“ da.
- **Warum nicht aus der Batterie?** Die Karte sagt, ob sie leer ist, ob sie Ladung hat und trotzdem nichts abgibt (Betriebsart oder Sperrzeit im Speicher prüfen) oder ob sie schon liefert.
- **Warum nicht Solar?** In der Nacht mit Sonnenaufgang und der Prognose für morgen, tagsüber mit der aktuellen Leistung und dem Wetter.
- **Und bei Einspeisung?** Die Rechnung „Solar minus Haus gleich Einspeisung“, ob die Batterie voll ist, und ein Tipp, was jetzt in den Überschuss passt (zum Beispiel die Waschmaschine).

Alles entsteht aus den Werten, die die Karte ohnehin hat: **ohne KI, ohne Cloud, ohne zusätzliche Abfragen**. Das Fenster läuft live mit. Je mehr Verbraucher du einträgst, desto genauer wird die Erklärung, und wo Daten fehlen, sagt die Karte das ehrlich.

**Einschalten:** im Assistenten Schritt *Aussehen* → **Warum?-Erklärung**, oder im YAML:

```yaml
why: true
```

Mehr dazu: [Warum?-Erklärung in der Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md#warum-erklärung-why).

## Jeder Raum, jedes Gerät, live

Die Energiefluss-Karte hört nicht beim Hausverbrauch auf. Fasse Geräte zu Räumen oder Gruppen zusammen: Jede bekommt ihre eigene Linie, die aktuelle Leistung und die Liste ihrer Geräte. Was keiner Gruppe zugeordnet ist, steht auf Wunsch als "Nicht erfasst" daneben. Ein Tipp auf ein Gerät zeigt seinen Verlauf. Das geht in der klassischen Ansicht, in 3D und auf dem Handy.

![Energiefluss mit sieben Räumen und ihren Geräten](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/flow-haus.png)

## Die fünf Karten

<table>
<tr>
<td width="50%" valign="top"><b>Energiefluss</b><br>Solar, Netz, Speicher, Haus und Verbraucher als animierter Fluss, mit Batterie-Prognose, Überschuss-Hinweis, Wetterband, Zusatzwerten mit Alarm und eigenen Farben.<br><br><img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/flow.png" alt="Energiefluss mit Kacheln und Ring"></td>
<td width="50%" valign="top"><b>Statistik</b><br>Ersparnis, Autarkie, Amortisation, Grundlast und Monatsvergleich. Optional Kosten pro Verbraucher, Donut der Energiequellen, CO₂-Bilanz, Monat antippen und alle Jahre im Überblick.<br><br><img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/stats.png" alt="Statistik"></td>
</tr>
<tr>
<td width="50%" valign="top"><b>Geräte &amp; Verbrauch</b><br>Raum-Kacheln mit Live-Leistung, Schalten, Kosten pro Gerät und Standby-Detektiv.<br><br><img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/devices.png" alt="Geräte und Verbrauch"></td>
<td width="50%" valign="top"><b>Raum-Abrechnung</b><br>Verbrauch und Kosten eines Raums mit Abschlag, Hochrechnung, Herkunft des Stroms und Monatsarchiv.<br><br><img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/room-kpis.png" alt="Raum-Abrechnung"><br><br><img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/room-abrechnung.png" alt="Abrechnung und Hochrechnung"></td>
</tr>
<tr>
<td width="50%" valign="top"><b>E-Auto</b> <sup>neu</sup><br>Laden live mit Herkunft des Stroms, Kosten und Ersparnis, letzte Ladungen, Wallbox-Bedienung und Dienstwagen-Abrechnung als Liste oder CSV.<br><br><img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/ev-card.png" alt="E-Auto"></td>
<td width="50%" valign="top"><b>Auf dem Handy</b><br>Alle Karten passen sich an: auf dem Handy untereinander, auf Tablet und PC nebeneinander.<br><br><img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/ev-card-phone.png" alt="E-Auto-Karte auf dem Handy" width="260"></td>
</tr>
</table>

## Installation

Energy-Cockpit steht im offiziellen Katalog. Am schnellsten geht es über den Knopf oben. Sonst je nach Version deines Home Assistant:

**Ab Home Assistant 2026.11 (Marketplace, früher HACS):** Der Marketplace ist eingebaut, du musst nichts nachinstallieren.

1. **Einstellungen → Marketplace** öffnen (nur als Administrator). Beim ersten Mal den Hinweis zu Community-Inhalten lesen und bestätigen.
2. Nach **energy-cockpit** suchen, Eintrag öffnen, **Installieren** und bestätigen.

**Bis Home Assistant 2026.10 (mit [HACS](https://hacs.xyz/)):**

1. HACS öffnen und nach **energy-cockpit** suchen.
2. Eintrag öffnen, **Herunterladen** und bestätigen.

**Danach in beiden Fällen:**

3. Browser-Cache leeren (Strg+F5), in der Home-Assistant-App die App einmal ganz neu starten.
4. Im Dashboard eine Karte hinzufügen: **Energy-Cockpit Energiefluss**, **… Geräte & Verbrauch**, **… Statistik** oder **… Raum-Abrechnung**. Der Assistent führt dich durch die Einrichtung.

**Beta oder bestimmte Version testen:** im Marketplace beim Eintrag über ⋮ → **Andere Version installieren**, in HACS über ⋮ → **Erneut herunterladen** → „Beta-Versionen anzeigen“. Mehr dazu: [Beta oder eine bestimmte Version installieren](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/INSTALLATION.md#beta-oder-eine-bestimmte-version-installieren).

Mit manueller Installation und Fehlerbehebung: [Installationsanleitung](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/INSTALLATION.md).

**Das sollte vorhanden sein:**

- Leistungssensoren in W, kW oder MW und Energiesensoren in Wh, kWh oder MWh. Die Karten erkennen die Einheit und rechnen selbst um.
- Für Verlauf und Kosten: Energiezähler mit Langzeitstatistik (`state_class: total_increasing`).
- Empfohlen ist der Ansichtstyp **Panel** (eine Karte, volle Breite). In *Abschnitte*-Ansichten füllt die Karte nur die Breite des Abschnitts.
- Für ein **Wandtablet oder einen Fernseher im Vollbild** (ohne Seitenleiste und Kopfzeile) hilft die Community-Erweiterung **Kiosk Mode**: Hänge `?kiosk` an die Adresse des Dashboards, siehe [Installation](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/INSTALLATION.md).

## Auch für ioBroker

Du nutzt **ioBroker** statt Home Assistant? Dann gibt es Energy-Cockpit jetzt auch für dich: **[ioBroker Energy-Cockpit](https://github.com/Landixus/ioBroker.energy-cockpit)** von Andreas (**[Landixus](https://github.com/Landixus)**).

Der Adapter baut auf dem Quellcode dieses Projekts auf und bringt Energiefluss, 3D-Ansicht, Geräte, Raum-Abrechnung und Statistik nach ioBroker. Eingerichtet wird er mit eigenem Assistenten über deine ioBroker-Datenpunkte, ein Home Assistant ist dafür nicht nötig.

- **Eigenständiges Community-Projekt:** Andreas entwickelt und pflegt den Adapter selbst. Fragen, Fehler und Wünsche zur ioBroker-Version bitte direkt [dort als Issue](https://github.com/Landixus/ioBroker.energy-cockpit/issues) melden.
- **Frühe Testphase:** Der Adapter ist noch als Alpha gekennzeichnet. Was schon geht und was noch fehlt, steht in seiner README.
- **Lizenz:** ebenfalls MIT, mit Hinweis auf dieses Projekt als Grundlage. Danke, Andreas!

## 3D-Ansicht

Mit einer Zeile wird aus Kacheln und Ring ein kleines Haus mit Solar, Zählerkasten und Speicher. Der Ladestand steht auf der Batterie, das Netz zeigt die Leistung auf dem Display, die Linien laufen nach den echten Wegen der Energie. Mehrere Speicher, Balkonkraftwerk, Gruppen, Handy-Ansicht und alle Farbschemen gehen auch in 3D. Ohne die Zeile bleibt alles wie bisher.

```yaml
type: custom:energy-cockpit-flow-card
style: 3d
house_style: sattel   # oder flach
```

| Zwei Speicher und Balkonkraftwerk | Hell | Flachdach |
|---|---|---|
| ![Zwei Speicher und Balkonkraftwerk](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/flow-3d-zwei.png) | ![Helles Farbschema](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/flow-3d-hell.png) | ![Flachdach](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/flow-3d-flach.png) |

Mehr dazu: [3D-Ansicht in der Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md#3d-ansicht-style-3d).

## Wetter, Farben und mehr

Alles hier ist **optional**. Ohne Eintrag sieht die Karte aus wie bisher.

### Wetter: das Himmelsband

Ein dünner Streifen unter der Kopfzeile zeigt das Wetter des Tages in 24 Stunden (Gold für Sonne, Grau für Wolken, Blau für Regen, Hellblau für Schnee), dazu Temperatur, Sonnenaufgang und Sonnenuntergang. Ein Punkt markiert „jetzt“, ein Tipp zeigt Bewölkung, Wind und die nächsten Stunden. So siehst du, warum die PV gerade so viel liefert und wann die Sonne wiederkommt. Keine Bewegung, keine Effekte über der Karte.

```yaml
weather: weather.forecast_home   # oder: weather: auto
```

![Himmelsband mit Wetterlage und Details](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/flow-himmelsband.png)

Mehr dazu: [Himmelsband in der Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md#himmelsband-weather).

### Zusatzwerte und Alarm

An Solar, Netz und jedem Speicher zeigst du frei wählbare Zusatzwerte, zum Beispiel Spannung, Strom und Temperatur eines Wechselrichters. Ein Alarm-Sensor färbt die Kachel rot und zeigt einen Hinweis.

```yaml
pv:
  entity: sensor.wechselrichter_leistung
  extra:
    - { entity: sensor.wr_spannung, name: Spannung }
    - { entity: sensor.wr_temperatur, name: Temperatur, warn_above: 60 }
  alarm: sensor.wr_alarm
```

![Zusatzwerte und Alarm in der Solar-Kachel](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/flow-zusatzwerte.png)

Mehr dazu: [Zusatzwerte und Alarm in der Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md#zusatzwerte-und-alarm-extra-alarm).

### Eigene Farben

Zum Beispiel Grün beim Laden der Batterie und Rot beim Entladen. Auch Solar, Netz und Haus lassen sich umfärben. `colors` wirkt auch in der Statistik-, der Geräte-Karte und der Raum-Abrechnung, etwa für dunklere Töne im hellen Farbschema.

```yaml
colors:
  battery_charge: "#22c55e"
  battery_discharge: "#ef4444"
```

![Batterie lädt grün, entlädt rot](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/farben-batterie.png)

Mehr dazu: [Eigene Farben in der Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md#eigene-farben-colors).

### Große Kacheln und Schrift

Wärmepumpe und Wallboxen als breite Kachel mit großer Zahl (`size: gross`), oder eine Stufe kleiner (`size: mittel`). Die Textgröße lässt sich als Zahl angeben, und die Beschriftungen wachsen auf Wunsch getrennt von den Zahlen, damit alles auf einen Bildschirm passt.

```yaml
consumers:
  - { entity: sensor.waermepumpe_leistung, name: Wärmepumpe, size: gross }
  - { entity: sensor.wallbox, name: Wallbox, size: gross }
label_size: 1.5     # nur Namen und Zusatzwerte größer
home_size: 1.5      # nur die Zahl über dem Haus
home_label_size: 1.5       # „Verbrauch“ unter der Zahl
home_percentage_size: 1.4  # Prozente über der Zahl
```

Für ältere Wandtablets: `animations: off` schaltet alle Bewegungen ab und spart Rechenleistung.

![Große Kacheln für Wärmepumpe und Wallboxen](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/flow-grosse-kacheln.png)

Mehr dazu: [Verbraucher in der Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md#verbraucher).

### Speicher mit eigenen Modulen (zum Beispiel Anker SOLIX Solarbank)

Solar 2 läuft durch den Speicher statt direkt ins Haus. Fürs Haus zählt die AC-Seite: Abgabe als Quelle, Ladung aus dem Haus als Verbrauch.

```yaml
pv2:
  entity: sensor.anker_solarstrom
  to_battery: 2        # läuft durch Speicher Nr. 2
batteries:
  - name: Anker Solarbank
    power_out: sensor.anker_ac_ausgang
    power_in: sensor.anker_netzbezugsleistung
    behind_meter: true
```

![Solarbank mit eigenen Modulen und AC-Ladung](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/flow-solarbank.png)

Mehr dazu: [Zweite Anlage durch einen Speicher in der Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md#zweite-anlage-durch-einen-speicher-pv2to_battery).

## Kosten pro Verbraucher

E-Auto, Wärmepumpe, Warmwasser: Die Statistik zeigt je Gerät, was der Netzstrom kostet und wie viel Solar und Batterie gespart haben, für heute, die Woche, den Monat und das Jahr. Mit je einem Zähler für Netz, Batterie und PV misst sie, mit nur einem Zähler teilt sie den Verbrauch nach dem Mix des Hauses auf. Ein **Preisverlauf** sorgt dafür, dass alte Stunden zum alten Preis zählen. Der Assistent hat dafür einen eigenen Schritt "Kosten".

![Kosten pro Verbraucher](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/kosten-woche.png)

Die Sensoren müssen Zähler in kWh sein, ein Sensor in Watt reicht nicht. Mehr dazu: [Kosten pro Verbraucher in der Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md#kosten-pro-verbraucher-optional).

## Neu: Donut der Energiequellen

Woher kam dein Strom heute, diesen Monat, dieses Jahr? Mit `donut: true` zeigt die Statistik einen Donut mit den Anteilen von **Netz, Solar und Batterie**, in der Mitte der Verbrauch, daneben kWh, Anteil und Euro je Quelle. Er folgt den Reitern oben. Daneben passen zwei weitere Teile: der **Verlauf** als gestapelte Balken (`source_chart: true`, je Stunde, Tag, Monat oder Jahr) und der **Strompreis je Stunde** für heute und morgen (`price_chart: true`, mit Vorschau von Nord Pool, EPEX Spot, Tibber und Co.). Im Editor unter „Alle Felder“.

![Donut der Energiequellen](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/stats-donut.png)

Mehr dazu: [Donut der Energiequellen in der Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md#donut-der-energiequellen-optional-donut).

## Handy und Tablet: eine Karte, zwei Ansichten

Die Energiefluss-Karte erkennt, wie breit der Bildschirm ist, und zeigt die passende Ansicht. Du brauchst **kein zweites Dashboard**.

- **Handy: Kurzansicht.** Solar, Netz und Batterie stehen direkt neben dem Hausverbrauch, die Räume nur mit ihrer Summe. Die Karte ist etwa halb so hoch.
- **Raum antippen:** Ein Fenster zeigt alle Geräte des Raums mit ihren aktuellen Werten und der Summe. Ein Tipp auf ein Gerät zeigt dessen Verlauf.
- **Tablet und PC: ausführliche Ansicht** mit jedem Gerät, Prognosen und der Aufteilung des Solarstroms.

| Handy: Kurzansicht | Handy: Raum angetippt | Tablet: ausführlich |
|---|---|---|
| ![Kurzansicht auf dem Handy](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/kompakt-handy.png) | ![Alle Geräte eines Raums](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/kompakt-fenster.png) | ![Ausführliche Ansicht](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/flow.png) |

**Einschalten:** im Assistenten Schritt *Aussehen* → *Kurzansicht* → **Nur auf dem Handy**, oder im YAML:

```yaml
compact: auto    # Kurzansicht nur auf dem Handy (unter 600 px Breite)
# compact: true  # Kurzansicht überall
# compact: info  # Tablet: flach wie die Kurzansicht, aber mit allen Zeilen (gut mit großer Schrift)
compact_forecast: true   # optional: Prognose heute auch in der Kurzansicht
```

Die Umschaltung richtet sich nach der Breite, nicht nach dem Gerätetyp. Sie funktioniert also auch mit Android-Geräten.

## Der Einrichtungsassistent

Nach dem Hinzufügen einer Karte öffnet sich der Editor im Reiter **Assistent**. Er führt Schritt für Schritt durch die Karte, schlägt passende Sensoren vor und zeigt zu jeder Auswahl den **aktuellen Wert**. So siehst du sofort, ob es der richtige Sensor ist. Im Reiter **Alle Felder** stehen danach alle Optionen für Feinheiten.

| Vorschlag übernehmen | Verbraucher hinzufügen | Farbschema wählen |
|---|---|---|
| ![Assistent: Solar](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/wiz-flow-1-solar.png) | ![Assistent: Verbraucher](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/wiz-flow-5-verbraucher.png) | ![Assistent: Farbschema](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/wiz-flow-7-aussehen.png) |

Bei **Geräte & Verbrauch** legt der Assistent auf Wunsch Räume und Geräte aus den **Bereichen** von Home Assistant an. Alle Schritte mit Bildern stehen in der [Installationsanleitung](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/INSTALLATION.md#5-einrichtungsassistent).

## Passt zu deiner Anlage

Das meiste stellst du im Assistenten ein. Die genauen Einstellungen stehen in der [Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md).

| Deine Anlage | Was die Karte kann | Einstellung |
|---|---|---|
| **Balkonkraftwerk oder zweite PV-Anlage** | Eigene Kachel und Linie, Autarkie und Herkunft rechnen mit der Summe | `pv2` |
| **Mehrere Speicher** | Eine Kachel je Speicher, Ring und Tageswerte rechnen mit der Summe | `batteries` |
| **Gestapelte Batterien an einem Sensor** | Die Leistung zählt nur einmal, die Prognose teilt sie nach Kapazität auf | gleicher Sensor |
| **Speicher vor dem Wechselrichter** (zum Beispiel Marstek B2500) | Weg Solar → Speicher → Haus mit Eingang, Ausgang und Durchleitung | `pv_to_battery: direkt` |
| **Speicher hinter dem Zähler** (zum Beispiel Zendure an der Steckdose) | Ladung zählt als Verbrauch, Abgabe als Quelle | `behind_meter: true` |
| **Hybrid-Wechselrichter**, dessen Ertrag nur die Abgabe zählt | "Solar heute", "Haus heute" und "Autarkie heute" stimmen, in der Statistik auch Autarkie und Aufteilung | `pv.daily_ac`, `pv_ac` |
| **Dynamischer Tarif oder wechselnde Preise** | Fester Preis, Sensor oder Preisverlauf. Mit Preis-Sensor und `hourly_pricing: true` rechnet die Statistik Stunde für Stunde, bei Tarifwechsel mitten in der Stunde in 5-Minuten-Schritten | `grid_price`, `grid_price_ct`, `grid_price_history`, `grid_base_fee`, `hourly_pricing` |
| **Zweiter Netzzähler mit eigenem Tarif** (zum Beispiel Wärmepumpe) | Eigene Kachel mit Linie zum Haus und Kosten pro Stunde, der Bezug zählt zu Hausverbrauch, Ring und Statistik, mit eigenem Preis | `grid2`, in der Statistik `grid2_total` |
| **Jahresziel für den Netzbezug** | Kachel mit Fortschritt, Soll bis heute, Hochrechnung und Abweichung in kWh und Euro, das Soll gleichmäßig oder nach dem Vorjahr | `budget_kwh`, `budget_profile` |
| **Zwei Zähler in Reihe** | Rechnet die Differenz, auch mit eigenem Tarif | `minus`, `energy_minus`, siehe [Anleitung](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/ZWEI-ZAEHLER.md) |
| **Daten aus der Zeit vor Home Assistant** | Langzeit-Ansicht mit importierter PV-Historie, bereits erwirtschaftete Beträge | `long_term`, `pv_history`, `earned_before_eur` |
| **Wandtablet** | Die Karte passt sich der Bildschirmhöhe an. Vollbild ohne Seitenleiste mit der Community-Erweiterung Kiosk Mode (`?kiosk` an die Adresse) | Standard, aus mit `fit_screen: false` |

<details>
<summary><b>Bilder: Speicher und Solaranlagen</b></summary>

| Batterie mit Entladegrenze | Zwei Speicher | Zwei Speicher, Kurzansicht |
|---|---|---|
| ![Batterie mit Entladegrenze](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/batterie-grenze.png) | ![Zwei Speicher](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/batterien-zwei.png) | ![Zwei Speicher, Kurzansicht](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/batterien-zwei-kurz-handy.png) |

| Zwei PV-Anlagen | Mit Verbrauchern und Sammel-Linie |
|---|---|
| ![Dach und Balkonkraftwerk](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/pv2-bkw.png) | ![Zwei PV-Anlagen mit Verbrauchern](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/pv2-bkw-verbraucher.png) |

**Speicher vor dem Wechselrichter:**

| Speicher lädt | Durchleitung (Speicher voll) | Speicher entlädt |
|---|---|---|
| ![Speicher lädt](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/batterie-vorn-laedt.png) | ![Durchleitung](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/batterie-vorn-durchleitung.png) | ![Speicher entlädt nachts](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/batterie-vorn-nachts.png) |

| Auf dem Handy | Kurzansicht |
|---|---|
| ![Speicher vor dem Wechselrichter, Handy](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/batterie-vorn-handy.png) | ![Speicher vor dem Wechselrichter, Kurzansicht](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/batterie-vorn-kurz-handy.png) |

</details>

<details>
<summary><b>Weitere Einstellungen für die Anzeige</b></summary>

| Thema | Einstellung |
|---|---|
| **Warum?-Erklärung** am Netz: wer braucht den Strom, warum liefert die Batterie nichts, warum kein Solar | `why: true` |
| **Zweite Anlage durch einen Speicher**, zum Beispiel Anker SOLIX Solarbank mit eigenen Modulen und AC-Ladung aus dem Haus | `pv2.to_battery`, `batteries[].power_in` |
| **Zusatzwerte und Alarm** an Solar, Netz und Speicher, zum Beispiel Spannung, Strom und Temperatur eines Wechselrichters | `extra`, `alarm` |
| **Gas und Wasser** als eigene Kacheln mit Linie zum Haus (Heizung und Warmwasser getrennt, kWh oder m³), ohne Einfluss auf den Strom | `gas`, `water` |
| **Eigene Farben** für Batterie (laden und entladen), Solar, Netz und Haus, auch in Statistik, Geräte-Karte und Raum-Abrechnung | `colors` |
| **Textgröße** für Handy und Tablet (auch in der Statistik), auch als Zahl für größere Kachelwerte, und **Beschriftungsgröße** getrennt von den Zahlen | `text_size: gross`, `sehr_gross` oder `2`, `label_size: 1.5` |
| **Große Kacheln** für Wärmepumpe oder Wallboxen (beliebig viele), auch eine schmalere Stufe | `consumers[].size: gross` oder `mittel` |
| **Linien zu den Verbrauchern:** eine je Gerät oder eine Sammel-Linie | `groups_lines: direkt` oder `sammel` |
| **Gruppen pro Reihe,** damit Gerätenamen auch auf dem Handy lesbar sind | `groups_columns: 1` |
| **Alles in Watt** statt ab 1000 W in kW | `watt_only: true` |
| **Feste Nachkommastellen,** zum Beispiel immer `10,80 kWh` | `decimals: 2` |
| **Geräte in Gruppen nach Leistung,** die aktiven oben | `consumer_groups_sort: leistung` |
| **Nur die größten Einzelverbraucher,** absteigend nach Leistung, zum Beispiel 8 von 25 | `consumers_top: 8` |
| **Ruhende Verbraucher ausblenden:** Geräte, Gruppen und Einträge unter 10 W verschwinden, bis sie laufen | `hide_zero: true` |
| **Dachfarbe** in der 3D-Ansicht | `roof_color: anthrazit` |
| **Kachel "Nicht erfasst"** ausblenden oder erst ab einem Anteil zeigen, bei einzelnen Verbrauchern ohne Gruppen mit `show_rest: true` einschalten | `hide_rest`, `show_rest`, `rest_min: 10` |
| **Farbe der Zahl beim Haus** nach der größten Quelle (PV gelb, Speicher blau, Netz rot) | `home_color: source` |
| **Statistik** startet mit „Heute“, der Woche oder dem Jahr | `start_period: day` |
| **Donut der Energiequellen** in der Statistik: Netz, Solar und Batterie mit kWh, Anteil und Euro | `donut: true` |
| **Verlauf der Quellen** als gestapelte Balken und **Strompreis je Stunde** (heute und morgen) neben dem Donut | `source_chart: true`, `price_chart: true` |
| **Aktiv ab:** ab welcher Leistung Rahmen und Linie erscheinen | `on_w` |
| **Batterie:** Entladegrenze und Maximalladung, Ladestand im nutzbaren Bereich, Temperatur | `reserve_soc`, `max_soc`, `soc_display: nutzbar`, `temp` |
| **PV-Prognose** für morgen und übermorgen, zum Beispiel von Forecast.Solar oder Solcast | `pv.forecast_tomorrow`, `pv.forecast_day_after` |
| **Prognosen nebeneinander:** unten heute, morgen, übermorgen, „Solar heute“ in der Solar-Kachel | `forecast_swap: true` |
| **Gesamtsensor je Gruppe** (z. B. Zwischenzähler) mit Zeile „Rest“ unter den Geräten | `consumer_groups[].entity`, `rest_name` |
| **Name vor dem Zusatzwert,** zum Beispiel „SoC eAuto 80 %“ | `secondary_name` |
| **Himmelsband** mit dem Wetter des Tages (24 Stunden, Sonnenaufgang und -untergang) | `weather` |
| **Haus heute** aus einem eigenen Sensor | `home.daily` |
| **Unterposten** in der Raum-Abrechnung | `devices[].items` |

Drei Zusatzfunktionen gibt es nur im YAML-Editor: **Müllabfuhr-Hinweis** aus einem HA-Kalender, **Überschuss-Vorschläge** (zum Beispiel "jetzt Waschmaschine starten") und ein **Netzalarm** bei hohem Bezug.

| Textgröße normal | `gross` | `sehr_gross` |
|---|---|---|
| ![Normal](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/text-normal.png) | ![Groß](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/text-gross.png) | ![Sehr groß](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/text-sehr-gross.png) |

| Sammel-Linie | Morgens in Watt | `watt_only: true` und "Haus heute" |
|---|---|---|
| ![Sammel-Linie](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/sammel-breit.png) | ![Energiefluss am Morgen](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/flow-watt.png) | ![Alles in Watt](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/watt-only.png) |

| Handy: Gruppen nebeneinander | Handy: `groups_columns: 1` | Tablet: `groups_columns: 1` |
|---|---|---|
| ![Gruppen nebeneinander](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/gruppen-vorher-handy.png) | ![Eine Gruppe pro Reihe](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/gruppen-reihe-handy.png) | ![Eine Gruppe pro Reihe, breit](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/gruppen-reihe-breit.png) |

</details>

## Raum-Abrechnung

Für einen Raum mit eigenen Zählern, zum Beispiel ein vermietetes Büro oder eine Werkstatt. Die Karte rechnet nach der **Herkunft** der Energie und bewertet nach dem **entgangenen Nutzen**: PV-Strom, den das Haus selbst gebraucht hätte, kostet so viel wie Netzstrom.

<details>
<summary><b>Bilder: alle Bereiche der Raum-Abrechnung</b></summary>

| Bereich | Bild |
|---|---|
| **Abrechnung und Hochrechnung:** Kosten gegen Abschlag, Hochrechnung bis Monatsende, Saldo, Vergleich mit Vormonat und Vorjahr | ![Abrechnung](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/room-abrechnung.png) |
| **Jetzt und heute:** aktuelle Leistung je Bereich mit Ampelfarbe und Tageskurve | ![Live](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/room-live.png) |
| **Herkunft heute:** Anteile Netz, Batterie, PV und das Zeitfenster mit dem geringsten Netzanteil | ![Herkunft](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/room-herkunft.png) |
| **Grundlast nachts:** Leerlauf zwischen 0 und 5 Uhr, hochgerechnet auf kWh und Kosten pro Monat | ![Grundlast](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/room-grundlast.png) |
| **Betriebszeiten:** aktive Stunden und Heatmap Wochentag × Stunde | ![Betriebszeiten](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/room-betriebszeiten.png) |
| **Monatsarchiv:** eingefrorene Monatswerte mit Zählerständen | ![Archiv](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/room-archiv.png) |

</details>

Einrichtung, Mitteilung am Monatsersten und Standby-Warnung: [Anleitung zur Abrechnung](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/ABRECHNUNG.md).

## Farbschemen

Alle fünf Karten gibt es in mehreren Farbschemen, einstellbar im Assistenten (Schritt *Aussehen*) oder mit `theme` im YAML. Die Farben der Quellen (Netz rot, Batterie blau, PV gelb) bleiben überall gleich.

| `theme` | Aussehen |
|---|---|
| `dunkel` | Mitternachtsblau (Standard) |
| `graphit` | Neutrales Dunkelgrau |
| `hell` | Weiß mit kühlem Grau |
| `warm` | Helles Papier |
| `auto` | Folgt dem hellen oder dunklen Design von Home Assistant |
| `ha` | Übernimmt die Farben deines Home-Assistant-Designs |

| Hell | Warm | Graphit |
|---|---|---|
| ![Hell](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/theme-hell-flow.png) | ![Warm](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/theme-warm-flow.png) | ![Graphit](https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/theme-graphit-flow.png) |

## Anleitungen

| Anleitung | Inhalt |
|---|---|
| [Häufige Fragen](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/FAQ.md) | Kurze Antworten: Strich statt Wert, falsche Sensoren, Standby-Hinweis, keine Kosten |
| [Installation](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/INSTALLATION.md) | Installation, Assistent, Aktualisieren und Fehlerbehebung |
| [Konfiguration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md) | Alle Optionen mit Beispielen |
| [Abrechnung](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/ABRECHNUNG.md) | Raum-Karte, Mitteilung am Monatsersten, Standby-Warnung |
| [E-Auto und Wallbox](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/E-AUTO.md) | E-Auto-Karte, Wallbox, Dienstwagen-Abrechnung, Hilfssensor für „Auto zu Hause“ |
| [Zwei Zähler in Reihe](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/ZWEI-ZAEHLER.md) | Zum Beispiel Wärmepumpe oder Wallbox zwischen zwei Zählern |
| [Handout (PDF)](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/Energy-Cockpit-Handout.pdf) | Zum Ausdrucken |
| [Änderungsprotokoll](https://github.com/msucimaker3112/energy-cockpit/blob/main/CHANGELOG.md) | Was sich je Version geändert hat |

**Kleinstes Beispiel im YAML:**

```yaml
type: custom:energy-cockpit-flow-card
pv:
  entity: sensor.pv_leistung
grid:
  entity: sensor.netz_leistung
battery:
  power: sensor.batterie_leistung
  soc: sensor.batterie_ladestand
```

**Gut zu wissen:**

- Kosten erscheinen nur, wenn ein Strompreis eingestellt ist. Es gibt keinen voreingestellten Preis.
- Die Raum-Abrechnung braucht ein bis zwei volle Stunden Daten, bevor Betriebszeiten und Grundlast Werte zeigen. Für die Hochrechnung ist mindestens ein ganzer Messtag nötig.
- Läuft in der Home-Assistant-App auf iPhone, iPad und Android sowie im Browser. Entwickelt und getestet mit Chromium-basierten Browsern (Chrome, Edge) und dem Silk-Browser des Echo Show, im Einsatz auch auf iPhone und iPad. Sehr alte Browser ohne Container-Queries und `color-mix` werden nicht unterstützt.
- Die Karte rechnet höchstens einmal pro Sekunde neu. Wird dein Gerät trotzdem warm, schalte dort "Bewegung reduzieren" ein, dann stehen die Animationen still.

## Ein Stern hilft mehr, als du denkst

Energy-Cockpit baue ich in meiner Freizeit, es ist kostenlos und ohne Werbung. Mein einziger Lohn ist, wenn die Karte jemandem das Zuhause ein Stück verständlicher macht. Viele von euch nutzen sie inzwischen, das freut mich riesig. Auf GitHub sehe ich davon aber nur die Sterne.

Jeder Stern sorgt dafür, dass andere die Karte beim Suchen finden, und er sagt mir, dass sich die viele Arbeit lohnt. Wenn sie dir gefällt, nimm dir bitte zehn Sekunden und klick oben rechts auf das ⭐. Das ist die einfachste Art, mir zu danken. Vielen Dank, das bedeutet mir wirklich viel.

## Mitmachen und unterstützen

Fehlt dir etwas oder passt etwas bei dir nicht? Schau zuerst in die [häufigen Fragen](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/FAQ.md), dann schreib ein [Issue](https://github.com/msucimaker3112/energy-cockpit/issues). Viele Funktionen sind genau so entstanden, zuletzt die Kosten pro Verbraucher.

**Unterstützen:** Energy-Cockpit ist kostenlos und bleibt es. Es steckt aber viel Zeit in Entwicklung, Tests, Doku und Antworten auf eure Fragen. Wenn du mir ein Dankeschön geben möchtest, freue ich mich sehr: [Mit PayPal spenden](https://www.paypal.com/donate/?hosted_button_id=DTCAKWGEZ23SN). Danke!

**Du kannst programmieren?** Übersetzung, neue Ideen, Fehlerbehebung: Forks und Pull Requests sind willkommen. Wie du ohne Home Assistant loslegst, steht in [CONTRIBUTING.md](https://github.com/msucimaker3112/energy-cockpit/blob/main/CONTRIBUTING.md).

## English

**Energy flow, devices, statistics, room billing and EV cards for Home Assistant.** Free, MIT licensed, with a setup wizard that suggests matching sensors, so no YAML is needed.

**Video:** [Energy-Cockpit: SO wünsche ich mir das Home Assistant Energie-Dashboard!](https://youtu.be/7N2tMd_jk_s) by [Smart-Live](https://www.youtube.com/@smartlivenet) (in German).

- **Energy flow:** animated solar, grid, one or more batteries (with discharge limit and forecast), home and consumers, surplus hint, second PV system (e.g. balcony solar). Optional 3D view with `style: 3d`.
- **One card, two views:** with `compact: auto` the card shows a compact overview on phones and the full view on tablets and PCs. Tap a room on the phone to see all its devices.
- **Full screen on a wall tablet or TV:** the cards cannot hide the sidebar and header themselves, but the community add-on **Kiosk Mode** can. Append `?kiosk` to the dashboard address (`?hide_sidebar` or `?hide_header` for only one of them). See [docs/INSTALLATION.md](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/INSTALLATION.md).
- **New in 0.53.0: one look for all cards.** Statistics, devices, room billing and the EV card now look like the energy flow: glass-style donuts, tinted tiles, the same period switcher and bars with gradients. To keep the previous look of a card, set `look: classic` (editor: "Look" → "Classic (previous look)").
- **New: heat pump and generator.** With `gas.fuel: heatpump` the heating tile becomes a heat pump (in 3D an outdoor unit with a spinning fan, `gas.status` shows heating, hot water or defrost). A `generator` tile shows a generator or backup power with daily energy and tank level. Off-grid systems can leave out `grid`.
- **New: EV & wallbox card.** A card of its own for your electric car (or several cars sharing one wallbox, each charge is assigned to the right car): live charging with car and wallbox as a picture, where the power comes from (solar, battery, grid), cost and savings per week, month and year from Home Assistant's long-term statistics, latest charges, optional wallbox controls (mode, current, start/stop) and a **company car statement** at your employer's rate, as a list to copy or a CSV file. It counts only what the wallbox delivers at home, and with the car's own charging power as condition only your company car, permanently and for past months too. An energy flow consumer can show an EV battery bar as well (`ev:`). See [docs/E-AUTO.md](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/E-AUTO.md) (German).
- **New: gas and water.** Own tiles for a gas boiler (heating and hot water, kWh or m³) and water (flow and daily use), each with a line to the house. They do not count towards electricity. In 3D: a boiler with a flame and a water meter (`gas`, `water`).
- **New: the card explains itself.** A "?" on the grid, solar and battery tiles tells you in plain language why power is coming from the grid or going to it, why solar is producing so little and what the battery is doing: which consumers use it, why the battery is not delivering, why there is no solar (night, weather, forecast). Rule-based, no AI, no cloud. Turn it on with `why: true`.
- **Optional extras:** a weather band under the header (`weather`), extra values and an alarm on the solar, grid and battery tiles (`extra`, `alarm`), your own colors (`colors`), large consumer tiles (`size: gross`), separate label size (`label_size`) and a storage with its own solar modules such as the Anker SOLIX Solarbank (`pv2.to_battery`). See the [configuration](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md) (German).
- **Devices & consumption, statistics** (savings, self-sufficiency, payback, cost per consumer) and **room billing** (cost per room, source grid/battery/PV, base load, monthly archive).
- **New: energy sources donut in the statistics.** With `donut: true` a donut shows where your energy came from in the selected period (grid, solar, battery) with the total in the middle and kWh, share and cost/savings per source. Next to it: a stacked history chart (`source_chart: true`) and the hourly electricity price for today and tomorrow (`price_chart: true`, reads Nord Pool, EPEX Spot, Tibber and similar forecast attributes). `colors` now also works in the room billing card.
- **New: time-of-use and dynamic tariffs in the statistics.** With `hourly_pricing: true` and a `grid_price` sensor with long-term statistics, grid cost, solar savings and feed-in revenue are priced hour by hour at that hour's price, so cheap overnight charging shows its real cost. Hours where the price changes mid-hour (e.g. at 23:30) are priced in 5-minute slices while Home Assistant still keeps short-term statistics (the recorder's `purge_keep_days`, 10 days by default). Solar self-use is counted per hour, so battery export outside solar hours no longer reduces it. It is off by default, and without price statistics nothing changes.
- **Older wall tablets:** `animations: off` stops all motion, including the counting numbers, and roughly halves the card's CPU load. The card also pauses its animations while it is not visible.

**Install:** Energy-Cockpit is in the default catalog. On Home Assistant 2026.11 or newer open **Settings > Marketplace** (HACS is built in under this name), search for *energy-cockpit* and install it. On 2026.10 or older open HACS, search for *energy-cockpit* and download it. Then reload the browser. Then add a card and search for *Energy-Cockpit*. To try a beta or go back to a specific version: Marketplace ⋮ → *Install another version*, HACS ⋮ → *Redownload* → *Show beta versions* (see the [installation guide](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/INSTALLATION.md), in German).

**ioBroker:** There is a community port for ioBroker by Andreas ([Landixus](https://github.com/Landixus)): [ioBroker Energy-Cockpit](https://github.com/Landixus/ioBroker.energy-cockpit) (early alpha, maintained independently; please report ioBroker questions there).

**A personal request:** I build Energy-Cockpit in my free time, it is free and has no ads. If you like it, a ⭐ at the top right of this page means a lot to me. It helps others find the card and tells me the work is worth it. Thank you!

Card runtime text is available in **German, English, Dutch, French, Finnish, Spanish, Ukrainian and Danish**, selected from Home Assistant's language. Missing texts and unsupported languages fall back to German. You can fix the language per card with `language: de`, `en`, `nl`, `fr`, `fi`, `es`, `uk`, `da` or `auto` (default), and numbers and clock follow the number and time format of your Home Assistant profile. A language switch at the top of the wizard sets the same language: wizard and card forms follow German, English or Ukrainian; other editor languages stay German. Issues and pull requests in English are welcome.

Finnish installation and update guide (Asennusohje): [docs/fi/ASENNUS.md](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/fi/ASENNUS.md).

## Українською

**Картки потоку енергії, пристроїв, статистики, розрахунку кімнати та електромобіля для Home Assistant.** Безкоштовно, ліцензія MIT, із майстром налаштування, який пропонує відповідні датчики — YAML не потрібен.

**Відео:** [Energy-Cockpit: SO wünsche ich mir das Home Assistant Energie-Dashboard!](https://youtu.be/7N2tMd_jk_s) від [Smart-Live](https://www.youtube.com/@smartlivenet) (німецькою).

- **Потік енергії:** анімовані сонце, мережа, один або кілька накопичувачів (з лімітом розряду і прогнозом), будинок і споживачі, підказка надлишку, друга СЕС (наприклад балконна). За бажанням 3D з `style: 3d`.
- **Одна картка, два вигляди:** з `compact: auto` на телефоні короткий огляд, на планшеті й ПК — повний. Торкніться кімнати, щоб побачити її пристрої.
- **Повний екран на настінному планшеті чи ТВ:** самі картки не ховають бічну панель і заголовок, але це вміє розширення **Kiosk Mode**. Додайте `?kiosk` до адреси панелі (`?hide_sidebar` або `?hide_header` — лише одне з них). Див. [docs/INSTALLATION.md](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/INSTALLATION.md).
- **Нове в 0.53.0: єдиний вигляд усіх карток.** Статистика, пристрої, розрахунок кімнати й картка електромобіля тепер виглядають як потік енергії: «скляні» donut, тоновані плитки, однаковий перемикач періоду. Щоб залишити попередній вигляд картки: `look: classic`.
- **Нове: тепловий насос і генератор.** З `gas.fuel: heatpump` плитка опалення стає тепловим насосом (у 3D — зовнішній блок із вентилятором). Плитка `generator` показує генератор або резервне живлення з добовою енергією та рівнем пального. Автономні системи можуть не вказувати `grid`.
- **Нове: картка електромобіля й зарядної станції.** Заряджання наживо, звідки береться енергія (сонце, акумулятор, мережа), витрати й заощадження, останні заряджання, за бажанням керування станцією та **розрахунок за службове авто** за ставкою роботодавця (список або CSV). Див. [docs/E-AUTO.md](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/E-AUTO.md) (німецькою).
- **Нове: газ і вода.** Окремі плитки для газової термо (опалення й гаряча вода, кВт·год або м³) і води (потік і денне споживання), кожна з лінією до будинку. До електрики не входять. У 3D: термо з полум’ям і лічильник води (`gas`, `water`).
- **Нове: картка пояснює себе.** «?» на плитці мережі, сонця й акумулятора простою мовою каже, чому струм іде з мережі чи в мережу, чому сонце дає мало і що робить акумулятор. За правилами, без ШІ і без хмари. Увімкнення: `why: true`.
- **Додатково:** смуга погоди під заголовком (`weather`), додаткові значення й тривога на плитках сонця, мережі й акумулятора (`extra`, `alarm`), власні кольори (`colors`), великі плитки споживачів (`size: gross`), окремий розмір підписів (`label_size`) і накопичувач із власними модулями, наприклад Anker SOLIX Solarbank (`pv2.to_battery`). Див. [конфігурацію](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/KONFIGURATION.md) (німецькою).
- **Пристрої та споживання, статистика** (економія, автономність, окупність, вартість за споживачем) і **розрахунок кімнати** (вартість кімнати, джерело мережа/акумулятор/СЕС, базове навантаження, архів місяців).
- **Нове: donut джерел у статистиці.** З `donut: true` показує, звідки бралась енергія за період (мережа, сонце, акумулятор). Поруч: гістограма (`source_chart: true`) і погодинна ціна на сьогодні й завтра (`price_chart: true`).
- **Нове: погодинні й динамічні тарифи в статистиці.** З `hourly_pricing: true` і датчиком `grid_price` з довгою статистикою вартість рахується по годинах. За замовчуванням вимкнено.
- **Старі настінні планшети:** `animations: off` зупиняє рух і приблизно вдвічі знижує навантаження на CPU.

**Встановлення:** Energy-Cockpit є в офіційному каталозі. На Home Assistant 2026.11 або новішому: **Налаштування → Marketplace**, пошук *energy-cockpit*, встановити. До 2026.10 — через HACS. Потім оновіть браузер і додайте картку *Energy-Cockpit*. Деталі: [інструкція з встановлення](https://github.com/msucimaker3112/energy-cockpit/blob/main/docs/INSTALLATION.md) (німецькою).

**ioBroker:** окремий порт від Andreas ([Landixus](https://github.com/Landixus)): [ioBroker Energy-Cockpit](https://github.com/Landixus/ioBroker.energy-cockpit). Питання щодо ioBroker залишайте там.

**Прохання автора:** Energy-Cockpit зібрано у вільний час, без реклами. Зірка ⭐ угорі праворуч допомагає іншим знайти картку.

Тексти карток є **німецькою, англійською, нідерландською, французькою, фінською, іспанською, українською й данською** — за мовою профілю Home Assistant. Відсутні рядки й непідтримувані мови показують німецьку. Мову картки можна зафіксувати: `language: de`, `en`, `nl`, `fr`, `fi`, `es`, `uk`, `da` або `auto` (стандарт). Угорі майстра є перемикач мови: майстер і форми йдуть німецькою, англійською або українською; інші мови редактора лишаються німецькими.

## Lizenz

MIT, siehe [LICENSE](https://github.com/msucimaker3112/energy-cockpit/blob/main/LICENSE).

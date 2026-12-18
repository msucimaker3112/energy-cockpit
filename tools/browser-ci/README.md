# Browserprüfungen

Die Demo- und Selbsttestseiten bleiben in `test/`. `tools/browser-tests.mjs` ist weiterhin der Einstiegspunkt. Die Erweiterung erfasst alle HTML-Seiten, auch die mit abweichenden Ergebnisformaten oder ohne eigenen Selbsttest. Die zusätzlichen Smoke-Prüfungen benutzen ausschließlich die Beispieldaten der vorhandenen Seiten.

## Aufruf

Aus dem Repository-Hauptverzeichnis auf einem sauberen Git-Checkout (inklusive der mitgebauten, versionierten dist-Dateien):

```sh
npm ci --prefix tools/browser-ci --include=dev --ignore-scripts
node tools/browser-ci/node_modules/playwright-core/cli.js install chromium
node tools/build.mjs
node tools/browser-tests.mjs                 # alle Referenzprüfungen
node tools/browser-tests.mjs stats-costs     # Dateipräfix, wie bisher
node tools/browser-tests.mjs --shard=S4      # eine fachliche Gruppe
node tools/browser-tests.mjs --part=S4-2     # ein CI-Teiljob
node tools/browser-tests.mjs --system       # gesondertes Schriftprofil
```

Der Browserlauf lädt keine externen Ressourcen; die versionierten MDI-Symbole werden aus der lokalen Testabhängigkeit bereitgestellt. Home Assistant wird nicht benötigt. Playwright, MDI und Inter sind nur im Unterordner für Tests installiert, nicht im Produkt.

Inter ist die verbindliche Referenzschrift. Der gesonderte Systemschriftlauf meldet alle Abweichungen und hat beim manuellen Aufruf einen echten Fehler-Exitcode. In CI sind vollständige, technisch einwandfreie Systemschrift-Assertion-Abweichungen Hinweise; fehlende Prüfungen, Timeouts oder Infrastrukturfehler bleiben Fehler.

Die Nachweise landen standardmäßig in einem neuen temporären Verzeichnis; der Pfad wird ausgegeben. Optional `EC_EVIDENCE_DIR` auf ein Verzeichnis außerhalb des Checkouts setzen. `CHROME`, `PLAYWRIGHT`, `PORT` und `TO` sind beim manuellen Aufruf weiterhin möglich (PORT standardmäßig automatisch, TO ersetzt die Seitenzeitlimits); CI verwendet ausschließlich die festgelegte Umgebung. `EC_INTER_FONT` kann eine lokale Inter-Datei für manuelle Diagnose angeben. Ein schmutziger Checkout oder ein fehlendes Inventar ist ein Fehler, damit die Nachweise einer eindeutigen Quelle zugeordnet werden können.

## Testliste pflegen

`browser-test-manifest.json` enthält die vorhandenen Seiten, Szenarien, URL-Parameter, Zeitlimits, Sollzahlen (einschließlich kalenderabhängiger Varianten) und die Zuordnung zu den sechs Gruppen und ihren Teiljobs. Auf dem Stand der Einführung: 115 HTML-Seiten, 122 Szenarien, nominal 1.874 Browserprüfungen, 58 Node-Tests. Die tatsächliche Browserzahl kann kalenderabhängig abweichen. Neue oder entfernte Seiten und veränderte Sollzahlen müssen in der Testliste nachvollzogen werden; es gibt keine stillen Ausnahmen. Die Teiljobs in der Workflow-Matrix müssen der Liste entsprechen. Die Git-Blob- und SHA256-Prüfsummen stammen dagegen automatisch aus dem aktuellen Checkout, nicht aus einem historischen Main-Stand.

## Sollzahlen aktualisieren

Nach Änderungen an bereits registrierten, zählbaren Selbsttests: Testquellcode und gebautes `dist` zuerst auf einem sauberen Git-Checkout committen und die oben genannten Testabhängigkeiten installieren. Dann:

```sh
node tools/browser-ci/update-manifest.mjs --dry-run
node tools/browser-ci/update-manifest.mjs
node tools/browser-ci/update-manifest.mjs stats-battery flow-3d
node tools/browser-ci/update-manifest.mjs stats-battery --dry-run
```

Ohne Seitennamen startet das Werkzeug alle Inter-Referenzszenarien; mit einem oder mehreren exakten HTML-Seitennamen (mit oder ohne .html) nur die zugehörigen Szenarien. Es verwendet den normalen strengen Runner. Nicht ausgewählte Sollzahlen bleiben unverändert. Es akzeptiert nur vollständige erfolgreiche Resultate bzw. eindeutig belegte reine Sollzahlabweichungen. Die Sollzahlen, Gruppensummen und Teiljobsummen werden neu berechnet. Eine bewusst reduzierte Anzahl muss pro Szenario mit `--allow-decrease=ID` bestätigt werden. Ein Fehler oder fehlender Nachweis verhindert jede Änderung. Die Nachweise und der Manifest-Vorschlag stehen in einem separaten temporären Verzeichnis. Danach `git diff` prüfen, das Manifest committen und die normale CI laufen lassen. GitHub Actions darf nur den Dry-Run ausführen.

Wenn Playwrights Chromium in der lokalen Umgebung nicht heruntergeladen werden kann, lässt sich stattdessen ein bereits installiertes Chrome/Chromium verwenden. Die Testabhängigkeiten (`npm ci`) sind weiterhin erforderlich; der Chromium-Download ist dann für diesen lokalen Aufruf nicht notwendig. `CHROME` muss der absolute Pfad zur vorhandenen ausführbaren Datei sein, kein Verzeichnis oder bloßer Programmname.

```sh
CHROME="/usr/bin/google-chrome" node tools/browser-ci/update-manifest.mjs stats-gridcharge --dry-run
```

Unter Windows (PowerShell) beispielsweise:

```powershell
$env:CHROME = "C:\Program Files\Google\Chrome\Application\chrome.exe"
node tools/browser-ci/update-manifest.mjs stats-gridcharge --dry-run
Remove-Item Env:CHROME
```

Nach Kontrolle des Dry-Runs kann der gleiche lokale Aufruf ohne `--dry-run` verwendet werden. Die Nachweise enthalten Browserquelle und Browserversion in `changes.json`. Inter, alle strengen Ergebnisprüfungen, die Zeitlimits und die übrigen Override-Sperren bleiben unverändert. In GitHub Actions ist `CHROME` auch für Dry-Runs weiterhin gesperrt; die reguläre CI nutzt ausschließlich das festgelegte Playwright-Chromium. Ein installierter Browser muss mit der festgelegten Playwright-Version kompatibel sein.

Neue/entfernte Seiten, Änderungen an kalenderabhängigen Sollzahlen, Sonderformaten oder Teiljobzuordnungen erfordern in dieser ersten Ausbaustufe weiterhin eine ausdrückliche Pflege der Definitionen; keine automatische Übernahme unbekannter Prüfsemantik. Node-Sollzahlen bleiben unverändert. Die normale CI übernimmt niemals automatisch neue Sollwerte. Bei vollständig belegten reinen Sollzahlabweichungen zeigt der fehlgeschlagene Referenzjob im GitHub-Log z. B. `Sollzahl geändert: stats-battery 8 → 13, zum Übernehmen: node tools/browser-ci/update-manifest.mjs stats-battery`. Bei tatsächlichen Fehlern des betreffenden Szenarios, Zeitüberschreitungen oder fehlenden Nachweisen gibt es keinen solchen Aktualisierungsbefehl. Kalenderabhängige Änderungen erfordern eine gesonderte Prüfung.

## GitHub Actions

Der Workflow prüft Branch-Pushes, Pull Requests gegen main und manuelle Ausführung. 13 Referenzjobs plus ein Systemschriftjob, maximal vier parallel und 30 Minuten je Job. Die bestehenden Node-Tests laufen einmal in S1-1. Build und Syntaxprüfung laufen in jedem Prüfjob. Der unabhängige Abschlussjob überprüft die vollständige Zuordnung, Einzelberichte, Sollzahlen, Quell- und Bundle-Integrität, Exitcodes und Artefaktprüfsummen. Testnachweise bleiben sieben Tage verfügbar. Der bisherige HACS-Validate-Workflow bleibt unverändert.

Keine Produktdatei oder Release-Version wird durch diese CI geändert. Die Browser-Testabhängigkeiten werden nicht mit der Karte ausgeliefert.

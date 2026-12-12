# Glossar: Begriffe und Schreibweise

Diese Seite erklärt, was die Begriffe in den Karten genau bedeuten, und legt fest, wie die Oberfläche geschrieben wird. Sie hilft, wenn zwei Zahlen ähnlich heißen (Eigenverbrauch und Autarkie), und dient als Maßstab, wenn jemand einen anderen Begriff wünscht.

## Die Kacheln im Energiefluss

| Begriff | Bedeutung |
|---|---|
| **Solar** | Leistung der Solaranlage. In Oberflächentexten steht „Solar“, nicht „PV“. |
| **Netz** | Austausch mit dem Stromnetz. Zustände: **Bezug** (du nimmst Strom aus dem Netz), **Einspeisung** (du gibst Strom ab), **Ausgeglichen** (praktisch null). |
| **Batterie** | Stromspeicher. In Texten „Batterie“, nicht „Akku“. Zustände: **Ladung**, **Entladung**, **Inaktiv** (nicht „Standby“), bei Speichern vor dem Wechselrichter **Durchleitung**. |
| **Hausverbrauch** | Alles, was das Haus gerade verbraucht, einschließlich Verbrauchern, die du nicht einzeln misst. |
| **Nicht erfasst** | Hausverbrauch minus die Summe der einzeln gemessenen Verbraucher. |

## Quoten und Tageswerte

| Begriff | Bedeutung |
|---|---|
| **Erzeugung** | Von der Solaranlage erzeugte Energie (kWh). |
| **Bezug** | Aus dem Netz bezogene Energie (kWh). |
| **Einspeisung** | Ins Netz abgegebene Energie (kWh). |
| **Selbst genutzt** | Menge (kWh) der Solarenergie, die im Haus verbraucht oder in der Batterie gespeichert wurde, also nicht eingespeist. |
| **Eigenverbrauch** | **Quote in Prozent:** Anteil der Solarerzeugung, den du selbst nutzt. Selbst genutzt ÷ Erzeugung. |
| **Autarkie** | **Quote in Prozent:** Anteil des Verbrauchs, den die eigene Anlage deckt. Wer 100 % hat, braucht gerade oder heute keinen Netzstrom. |
| **Eigenverbrauch / Autarkie (Blasen oben in der Energiefluss-Karte)** | Dieselben Quoten, aber für die aktuelle Leistung, nicht für den ganzen Tag. Die Blasen heißen bis 0.51.0 „Eigenverbrauch jetzt“ und „Autarkie jetzt“. |
| **Solar-Eingang / Ausgang** | Bei Speichern vor dem Wechselrichter: Leistung der Solarmodule am Speicher (Eingang) und was der Speicher ins Haus abgibt (Ausgang). |
| **Grundlast** | Der niedrigste Stundenmittelwert zwischen 0 und 5 Uhr (Median der letzten sieben Nächte): was das Haus nachts mindestens braucht. Farbe wie „Haus“. |
| **Eigenbedarf** | Strom, den der Speicher selbst verbraucht (Elektronik, Wechselrichter). Nicht zu verwechseln mit Eigenverbrauch. |

## Batterie

| Begriff | Bedeutung |
|---|---|
| **Ladestand** | Ladezustand in Prozent. |
| **Nutzbar / Reserve** | Nutzbare Energie oberhalb der Entladegrenze, und die Reserve darunter. |
| **Voll um / Voll in, Leer um / Leer in** | Geschätzte Uhrzeit und Dauer bis voll oder leer, bei gleichbleibender Leistung. |

## Kosten und Ersparnis

| Begriff | Bedeutung |
|---|---|
| **Stromkosten Netz** | Kosten für den Strom aus dem Netz. „Netzkosten“ wird bewusst nicht benutzt, weil es wie Netzentgelte klingt. |
| **Solar-Ersparnis** | Was die Solaranlage an Strombezug erspart: selbst genutzte Energie mal Bezugspreis. |
| **Einspeiseerlös** | Vergütung für eingespeisten Strom. |

## Schreibregeln

- Du-Form, kurze Sätze.
- Dezimalkomma, Tausenderpunkt; Einheit mit Leerzeichen („3,2 kWh“, „450 W“).
- „pro“ statt „je“ („Kosten pro Verbraucher“, „pro Jahr“).
- „Solar“ statt „PV“, „Batterie“ statt „Akku“, „Inaktiv“ statt „Standby“, „Ersparnis“ statt „gespart“.
- Die Oberfläche ist deutsch, die Übersetzungen (Englisch, Niederländisch, Französisch, Finnisch) behalten Platzhalter und Formatierung des deutschen Textes.

## Änderungen an Begriffen

Wortlaut-Wünsche sind willkommen. Sie werden im Sammel-Issue „Design-Feinschliff“ gesammelt und gebündelt umgesetzt, damit nicht jede Kleinigkeit ein eigenes Update braucht. Entscheidend ist, dass ein Begriff **an jeder Stelle** gleich benutzt wird und mit dieser Seite übereinstimmt.

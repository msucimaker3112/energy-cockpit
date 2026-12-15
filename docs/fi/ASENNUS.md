# Asennusohje

> Suomennos saksankielisestä ohjeesta [INSTALLATION.md](../INSTALLATION.md). Jos ohjeet eroavat, alkuperäinen on ajantasaisempi. Korttien omat tekstit näkyvät suomeksi, kun Home Assistantin kieli on suomi, mutta editori ja asennusapuri ovat toistaiseksi vain saksaksi. Siksi apurin painikkeiden ja kenttien nimet on tässä jätetty saksaksi ja selitetty suomeksi.

Kesto: noin 10 minuuttia. Tarvitset Home Assistantin ylläpitäjän oikeudet.

## 1. Tarkista vaatimukset

- **Home Assistant** ajantasaisena versiona (kortit on kehitetty ja testattu ajantasaisilla versioilla).
- Home Assistant 2026.11:stä alkaen **Marketplace** (ennen HACS) on sisäänrakennettu. Versioon 2026.10 asti tarvitset **HACSin** (https://hacs.xyz). Jos kumpaakaan ei ole, siirry kohtaan "Manuaalinen asennus". Versiosi näet kohdasta *Asetukset → Tietoja*.
- **Kojelauta**, johon saat lisätä kortteja.

## 2. Asennus (suositeltu)

Energy-Cockpit on virallisessa luettelossa, jota Marketplace ja HACS käyttävät yhdessä.

### Home Assistant 2026.11 ja uudemmat: Marketplace

HACS on nyt nimeltään **Marketplace** ja sisäänrakennettu. Sitä ei voi enää asentaa erikseen. Jos HACS oli jo käytössä, se siirretään päivityksessä automaattisesti, ja asennetut kortit säilyvät.

1. Avaa **Asetukset → Marketplace** (vain ylläpitäjälle).
2. Lue ja hyväksy ensimmäisellä avauskerralla yhteisön sisältöä koskeva ilmoitus. Ennen sitä mitään ei voi asentaa.
3. Hae **energy-cockpit** ja avaa merkintä.
4. Valitse **Asenna** ja vahvista.
5. Lataa selain uudelleen: **Ctrl + F5** (Mac: Cmd + Shift + R). Home Assistant -sovelluksessa: käynnistä sovellus kokonaan uudelleen.

Marketplace luo resurssin automaattisesti (kansio `www/community/`, osoite `/local/community/…`). Vanha `/hacsfiles/…`-merkintä toimii edelleen.

### Home Assistant 2026.10 ja vanhemmat: HACS

1. Avaa Home Assistantissa **HACS**.
2. Kirjoita hakuun **energy-cockpit** ja avaa merkintä.
3. Valitse **Lataa** (oikealla alhaalla) ja vahvista.
4. Tyhjennä selaimen välimuisti: **Ctrl + F5** (Mac: Cmd + Shift + R). Home Assistant -sovelluksessa: sovelluksen asetukset → tyhjennä välimuisti tai käynnistä sovellus uudelleen.

Jos haku ei löydä korttia, HACSin luettelo ei ole vielä ajan tasalla. Odota hetki tai lisää kortti kerran käsin: oikealta ylhäältä kolme pistettä (⋮) → **Mukautetut tietovarastot** → tietovarasto `https://github.com/msucimaker3112/energy-cockpit`, luokka `Dashboard` → **Lisää**.

HACS luo resurssin automaattisesti. Voit tarkistaa sen kohdasta *Asetukset → Kojelaudat → ⋮ → Resurssit*. Siellä pitää olla `/hacsfiles/energy-cockpit/energy-cockpit.js` tyyppinä **JavaScript-moduuli**.

### Beta tai tietty versio

Uudet ominaisuudet tulevat usein ensin **esiversiona** (beta, esim. `v0.50.0-beta.1`). Sitä ei tarjota automaattisesti, vaan valitset sen itse. Samalla tavalla pääset takaisin vanhempaan versioon.

**Marketplace (Home Assistant 2026.11 ja uudemmat):**

1. **Asetukset → Marketplace** → avaa merkintä **energy-cockpit**.
2. Oikealta ylhäältä kolme pistettä (⋮) → **Asenna toinen versio**.
3. Valitse haluamasi versio (betat ovat samassa listassa) ja vahvista.
4. Lataa selain uudelleen (Ctrl + F5), sovelluksessa käynnistä sovellus kokonaan uudelleen.

**HACS (Home Assistant 2026.10 ja vanhemmat):**

1. **HACS** → avaa merkintä **energy-cockpit**.
2. Oikealta ylhäältä kolme pistettä (⋮) → **Lataa uudelleen**.
3. Kytke ikkunassa päälle **Näytä beta-versiot** (tarvitaan vain betoja varten) ja valitse versio.
4. **Lataa**, sen jälkeen lataa selain uudelleen (Ctrl + F5).

**Takaisin tavalliseen versioon:** tee samoin ja valitse uusin versio, jossa ei ole sanaa "beta". Kun beta julkaistaan tavallisena versiona, Marketplace tai HACS tarjoaa päivitystä tavalliseen tapaan. Heti julkaisun jälkeen näkymässä voi vielä hetken lukea vanha versio: valitse silloin uusi versio itse yllä kuvatulla tavalla.

**Ilman Marketplacea ja HACSia:** julkaisusivulla ovat `energy-cockpit.js` ja `energy-cockpit.zip` (ZIP = pääfile + `i18n/`): https://github.com/msucimaker3112/energy-cockpit/releases. Home Assistant **2026.12**:stä alkaen Marketplace asentaa ZIP:n automaattisesti, jotta käännökset tulevat mukaan.

## 3. Manuaalinen asennus (ilman HACSia)

1. Hae uusimmasta julkaisusta **`energy-cockpit.zip`** ja pura se (sisältää `energy-cockpit.js` ja kielitiedostot `i18n/`). Vaihtoehtoisesti kopioi koko `dist/`-kansio repositoriosta. Pelkkä yksi JS-tiedosto ei riitä: käännökset ladataan tarvittaessa kansiosta `i18n/`.
2. Kopioi se Home Assistant -asennuksesi kansioon `config/www/energy-cockpit/` (Samban, SSH:n tai *File editor* -lisäosan kautta), niin että esim. `config/www/energy-cockpit/energy-cockpit.js` ja `config/www/energy-cockpit/i18n/en.js` ovat paikallaan. Kansio `www` näkyy osoitteessa `/local/`.
3. *Asetukset → Kojelaudat → ⋮ → Resurssit → Lisää resurssi*:
   - **URL:** `/local/energy-cockpit/energy-cockpit.js`
   - **Tyyppi:** `JavaScript-moduuli`
4. Tyhjennä selaimen välimuisti (Ctrl + F5).

Jos valikosta puuttuu "Resurssit": kytke profiilissasi päälle **edistynyt tila**.

## 4. Lisää kortti

1. Avaa kojelauta → **Muokkaa** (kynä) → **Lisää kortti**.
2. Hae **Energy-Cockpit**. Kortteja on neljä (valintalistassa nimet ovat saksaksi, suluissa kortin suomenkielinen otsikko):
   - **Energy-Cockpit Energiefluss** (Energiavirta)
   - **Energy-Cockpit Geräte & Verbrauch** (Laitteet ja kulutus)
   - **Energy-Cockpit Statistik** (Tilastot)
   - **Energy-Cockpit Raum-Abrechnung** (Huonekohtainen kulutus)
3. Editori avautuu **asennusapuriin** (ks. seuraava kohta). Valitse anturit ja tallenna.

**Vinkki:** Seinätabletissa aseta näkymän tyypiksi **Paneeli** (yksi kortti, koko leveys). Kortit täyttävät silloin koko näytön korkeuden.

**Vinkki: koko näyttö ilman sivupalkkia ja otsikkoriviä (seinätabletti, televisio).** Energy-Cockpit ei osaa tätä itse, mutta yhteisön laajennus **Kiosk Mode** (tekijä NemesisRE) osaa. Asennuksen jälkeen lisää kojelaudan osoitteen perään `?kiosk`, esimerkiksi `http://homeassistant.local:8123/lovelace/0?kiosk`. Pelkkä sivupalkki piiloon: `?hide_sidebar`. Pelkkä otsikkorivi: `?hide_header`. Muokataksesi avaa osoite ilman parametria. Tallenna parametrillinen osoite selaimen tai tabletin kioskisovelluksen aloitussivuksi. (Ilman lisälaajennusta onnistuu vain sivupalkin piilotus: Profiili → "Piilota sivupalkki aina", ja se koskee yhtä laitetta kerrallaan.)

## 5. Asennusapuri

Kun lisäät kortin ensimmäistä kertaa (tai valitset **Muokkaa** vielä tyhjästä kortista), editori avautuu välilehdelle **Assistent**. Ylhäällä ovat kortin vaiheet painikkeina, ja voit hypätä niiden välillä milloin tahansa. Jokainen muutos tallentuu heti.

**Mitä näet jokaisessa vaiheessa:**

- Valintalistan, jossa ovat ensin **ehdotukset** (sopivimmat anturit) ja niiden alla kaikki muut sopivat anturit.
- Heti valinnan alla anturin **nykyisen arvon** ja entiteetin tunnuksen. Näin näet saman tien, onko anturi oikea.
- Painikkeen **Vorschlag übernehmen** (ota ehdotus käyttöön), joka lisää todennäköisimmän anturin yhdellä napautuksella.
- Alhaalla **Zurück** ja **Weiter** (edellinen ja seuraava), viimeisessä vaiheessa **Fertig: alle Felder anzeigen** (valmis: näytä kaikki kentät).

![Apuri, vaihe Solar](../img/wiz-flow-1-solar.png)

### Energiavirta (9 vaihetta)

| Vaihe | Tehtävä |
|---|---|
| 1. Solar (aurinko) | Valitse aurinkosähkön teho (W tai kW). Päivän tuotto ja ennuste ovat valinnaisia, mutta päivän tuotto tarvitaan yhdessä päivän ostosähkön (*Netzbezug heute*) kanssa ruutuun "Omavaraisuus tänään" (ilman niitä siinä näkyy viiva). Jos päivän tuotto lasketaan ilman akun latausta, sille on oma kytkin. Toinen järjestelmä (esimerkiksi parvekevoimala) saa oman ruudun, ja tase lasketaan niiden summalla. |
| 2. Netz (verkko) | Valitse verkon teho. Päivän ostosähkö (kWh) on valinnainen, mutta sitä tarvitaan ruutuun "Omavaraisuus tänään". Jos osto näkyy myyntinä: **Vorzeichen umkehren** (käännä etumerkki). Alhaalla voit valinnaisesti lisätä **toisen sähkömittarin** (esimerkiksi lämpöpumppu omalla mittarilla ja tariffilla), nimen ja hinnan kanssa. |
| 3. Batterie (akku) | Valitse teho ja varaustaso listasta (tässä ei ole automaattista ehdotusta). Ilman akkua ohita vaihe. Jos ohitat vaiheen, akkua ei näytetä. |
| 4. Weitere Speicher (muut akut) | Valinnainen. Jos sinulla on useampi akku, lisää toinen ja kolmas tässä. Jokainen saa oman ruudun. |
| 5. Haus (talo) | Valinnainen. Jos tätä ei anneta, talon kulutus lasketaan. |
| 6. Verbraucher (kuluttajat) | Lisää yksittäiset kuluttajat, joilla on oma tehoanturi (lämpöpumppu, latausasema, …). Tässä valitset myös, saako jokainen ryhmä oman viivan vai syöttääkö yksi yhteinen viiva koko alueen. |
| 7. Preise (hinnat) | Ostosähkön hinta ja myyntihinta kustannuksia ja säästöä varten. |
| 8. Aussehen (ulkoasu) | Valitse värimaailma (esikatseluruuduista), teho aina watteina, **tiivis näkymä** (pois, vain puhelimessa, aina), tekstikoko (normaali, suuri, hyvin suuri, kaksin- tai kolminkertainen, myös ruutujen luvut), **Miksi?-selitys** verkolle ("?" selittää verkosta oton) ja valinnaisesti **sää** (taivasnauha päivän säällä, ks. [Himmelsband](../KONFIGURATION.md#himmelsband-weather)). Asetuksella "vain puhelimessa" sama kortti näyttää puhelimessa tiiviin yleiskuvan ja tabletissa kaikki tiedot, ks. [Kurzansicht](../KONFIGURATION.md#kurzansicht-fürs-handy-compact). |
| 9. Fertig (valmis) | Yhteenveto. Ryhmät löytyvät tämän jälkeen kohdasta *Alle Felder* (kaikki kentät). |

![Netz](../img/wiz-flow-2-netz.png)

![Weitere Speicher](../img/wiz-flow-4-weitere-speicher.png)

![Verbraucher hinzufügen](../img/wiz-flow-5-verbraucher.png)

![Preise](../img/wiz-flow-6-preise.png)

![Farbschema wählen](../img/wiz-flow-7-aussehen.png)

![Zusammenfassung](../img/wiz-flow-8-fertig.png)

### Laitteet ja kulutus

**Apuri** luo huoneet ja laitteet Home Assistantin alueista: jokainen laite, jolla on tehoanturi, menee alueensa huoneeseen, ja saman laitteen kytkimet ja energiamittarit otetaan mukaan. Sen jälkeen muokkaat nimiä, kuvakkeita ja logoja alla olevalla lomakkeella.

![Huoneet alueista](../img/wiz-devices-assistent.png)

### Tilastot

Kolme kokonaismittaria (aurinkosähkön tuotto, ostosähkö, myyty sähkö) ovat pakollisia, akku, päiväarvot, hinnat ja järjestelmän hinta ovat valinnaisia. Aurinkojärjestelmän **hankintahinnan** syötät vaiheessa *Preise* euromääränä (esimerkiksi `18000`). Siitä kortti laskee takaisinmaksun. Ilman hankintahintaa kortti piilottaa takaisinmaksuruudun.

Muut vaiheet ovat valinnaisia:

| Vaihe | Tehtävä |
|---|---|
| 1. Zähler (mittarit) | Aurinkosähkön tuotto, ostosähkö ja myyty sähkö kokonaismittareina (kWh). |
| 2. Zähler 2 (mittari 2) | Toinen sähkömittari omalla tariffilla, esimerkiksi lämpöpumpulle, nimen ja hinnan kanssa. Sen osto lasketaan sähkökustannuksiin, omavaraisuuteen ja vuosibudjettiin. |
| 3. Batterie (akku) | Latauksen ja purun kokonaismittarit, kapasiteetti ja lämpötila. |
| 4. Heute (tänään) | Päiväarvot välilehdelle "Tänään". |
| 5. Preise (hinnat) | Ostosähkön hinta, myyntihinta, hankintahinta ja valinnaisesti **ostosähkön vuositavoite** (vuosibudjetti), tavoite tasaisena tai edellisen vuoden mukaan. |
| 6. Kosten (kustannukset) | Kustannukset kuluttajittain, esimerkiksi sähköauto tai lämpöpumppu (enintään neljä kuluttajaa). |
| 7. Langzeit (pitkä aikaväli) | Kaikki vuodet pitkän aikavälin tilastoista. |
| 8. Aussehen (ulkoasu) | Värimaailma. Välilehden, jolta kortti aloittaa (`start_period`), asetat kohdassa *Alle Felder*. |
| 9. Fertig (valmis) | Yhteenveto. |

![Tilastot: kokonaismittarit](../img/wiz-stats-1-zaehler.png)

### Huonekohtainen kulutus (7 vaihetta)

| Vaihe | Tehtävä |
|---|---|
| 1. Raum (huone) | Otsikko, alaotsikko ja logo. |
| 2. Zähler (mittarit) | Alueiden energiamittarit (kWh), enintään 8. Yhden mittarin takana voi olla kuinka monta laitetta tahansa. |
| 3. Herkunft (alkuperä) | Talon mittarit aurinkosähkölle, ostolle, myynnille ja akulle, jotta kortti voi laskea verkon, akun ja aurinkosähkön osuuden. |
| 4. Preis (hinta) | Ostohinta, myyntihinta, arvotus ja perusmaksu. |
| 5. Auswertung (analyysi) | Ennakkomaksu, valmiustilan raja, aktiivisuuden raja ja arkistoanturi (kaikki valinnaisia). |
| 6. Aussehen (ulkoasu) | Värimaailma ja korostusväri. |
| 7. Fertig (valmis) | Yhteenveto. Alueiden tehoanturit löytyvät kohdasta *Alle Felder*. |

![Huone: mittarit](../img/wiz-room-2-zaehler.png)

![Huone: alkuperä](../img/wiz-room-3-herkunft.png)

![Huone: hinta ja arvotus](../img/wiz-room-4-preis.png)

![Huone: analyysi](../img/wiz-room-5-auswertung.png)

Niin kauan kuin korttia ei ole määritetty, se näyttää ohjeen virheilmoituksen sijaan. Ilmoituksen, arkiston ja valmiustilavaroituksen määrittäminen on kuvattu ohjeessa [ABRECHNUNG.md](../ABRECHNUNG.md) (saksaksi).

## 6. Asetukset tarkemmin (Energiavirta)

Valitse vähintään toinen antureista **PV** (aurinkosähkö) tai **Netz** (verkko):

| Kenttä | Merkitys | Yksikkö |
|---|---|---|
| PV | Nykyinen tuotto | W tai kW |
| Netz | Verkon teho (osto positiivinen, myynti negatiivinen). Jos toisin päin: **Vorzeichen umkehren** | W tai kW |
| Batterie: Leistung | Akun teho: lataus positiivinen, purku negatiivinen (muuten käännä) | W tai kW |
| Batterie: Ladestand | Akun varaustaso | % |
| Hausverbrauch | Talon kulutus, valinnainen; jos puuttuu, se lasketaan aurinkosähkön, verkon ja akun tehoista | W tai kW |

### Missä sähkön hinta asetetaan?

**Oletushintaa ei ole.** Kustannukset, säästö ja takaisinmaksu näkyvät vasta, kun annat hinnan. Syötät sen itse jokaiseen korttiin, apurissa vaiheessa **Preise** (huonekohtainen kulutus: vaihe **Preis**):

| Vaihtoehto | Näin se tehdään |
|---|---|
| **Kiinteä hinta** | Kenttä *oder fester Strompreis (Cent pro kWh)*: syötä laskun mukainen hinta, esimerkiksi `34`. Sama koskee myyntihintaa (`feed_in_ct`). |
| **Anturi tai apuri** | Kenttä *Strompreis Bezug*: valitse anturi tai `input_number` (euroa per kWh). Kätevä pörssisähkössä tai kun useampi kortti käyttää samaa hintaa. |

**Ostosähkön hinta** (`grid_price` tai `grid_price_ct`) ottaa kustannukset käyttöön, **myyntihinta** (`feed_in` tai `feed_in_ct`) säästölaskelman. Anturi menee kiinteän hinnan edelle.

## 7. Päivittäminen

- **Marketplace (2026.11 ja uudemmat):** Uudet versiot näkyvät kohdassa *Asetukset → Päivitykset*. Asenna, sen jälkeen Ctrl + F5.
- **HACS (2026.10 asti):** Uudesta versiosta tulee ilmoitus *HACSiin*. Valitse **Päivitä**, sen jälkeen Ctrl + F5.
- **Manuaalisesti:** Korvaa tiedosto `www`-kansiossa, Ctrl + F5. Jos selain näyttää vanhan tiedoston, lisää resurssin osoitteen perään `?v=2`.

## 8. Poistaminen

Marketplace: avaa merkintä kohdassa *Asetukset → Marketplace* → ⋮ → **Poista asennus**. HACS: avaa merkintä → ⋮ → **Poista**. Manuaalisesti: poista resurssi ja tiedosto `www`-kansiosta. Poista sen jälkeen kortit kojelaudoilta.

## Vianetsintä

Lyhyet vastaukset yleisimpiin kysymyksiin ovat myös [usein kysytyissä kysymyksissä](../FAQ.md) (saksaksi).

| Ongelma | Syy ja ratkaisu |
|---|---|
| Puhelin tai tabletti lämpenee, kun Energiavirta-kortti on auki | Päivitä vähintään versioon 0.18.2, jossa kortti laskee selvästi säästeliäämmin. Jos se ei auta, kytke laitteelta päälle "Vähennä liikettä": silloin animaatiot pysähtyvät. Kerro siitä mielellään issuessa ja mainitse, mitä laitetta ja korttia se koskee. |
| "Omavaraisuus tänään" on 0 % ja "Kulutus tänään" on aivan liian pieni | Invertterisi päivän tuotto lasketaan luultavasti ilman akun latausta. Kytke vaiheessa "Solar" päälle asetus "Tagesertrag zählt ohne Batterie-Ladung" (`pv.daily_ac`), ks. [Konfiguration](../KONFIGURATION.md#tagesertrag-von-hybrid-wechselrichtern). |
| Kortti ei näy valintalistassa | Resurssi puuttuu tai välimuisti. Tarkista resurssit, Ctrl + F5, tarvittaessa käynnistä sovellus uudelleen |
| "Mukautettua elementtiä ei ole olemassa: energy-cockpit-…" | Resurssia ei ole ladattu: tyypin pitää olla *JavaScript-moduuli*, tarkista URL tarkasti |
| Kortti näyttää "—" arvojen sijaan | Anturi ei ole käytettävissä tai yksikkö on väärä. Tarkista anturi kehittäjätyökaluista |
| Verkko näyttää oston myyntinä | Kytke verkolle **Vorzeichen umkehren** |
| Akku latautuu, mutta näyttää purkua | **Vorzeichen umkehren** akulle |
| Kustannuksia ei näy | Syötä sähkön hinta: `grid_price` (anturi) tai `grid_price_ct` (sentteinä), lisäksi `feed_in` |
| Tilastojen pylväät ovat tyhjiä | Mittarit tarvitsevat pitkän aikavälin tilastot (`state_class`), vähintään yhden täyden päivän |
| Virheilmoitus "Määritä vähintään pv tai grid" | Energiavirrassa pitää olla määritetty aurinkosähkö tai verkko |
| Virheilmoitus "rooms puuttuu" | Lisää Laitteet ja kulutus -korttiin vähintään yksi huone |
| Huonekohtainen kulutus ei näytä mitään käyttötunneissa ja peruskuormassa | Mittarit tarvitsevat ensin yhdestä kahteen täyttä tuntia pitkän aikavälin tilastoja. Ennusteeseen tarvitaan kokonainen mittauspäivä |
| Hetkellinen teho näyttää "–" | Lisää välilehdellä *Alle Felder* jokaiselle alueelle tehoanturi (W) |
| Kuukausiarkisto pysyy tyhjänä | Sen täyttää vain kuukauden ensimmäisen päivän automaatio, ks. [ABRECHNUNG.md](../ABRECHNUNG.md) |
| Kortti täyttää vain puolet tai kolmanneksen leveydestä | Näkymän tyyppi on *Osiot*. Vaihda näkymän tyypiksi **Paneeli** (muokkaa näkymää → näkymän tyyppi), tai levitä osio useammalle sarakkeelle (`column_span`) ja anna kortille `grid_options: {columns: full}` |
| Kortti on liian pieni tai liian suuri | Aseta `fit_screen: false` ja säädä kortin korkeutta kojelaudassa |
| Echo Show sammuttaa näytön | Aseta `keep_awake: true` ja napauta kerran (vain Silk-selain) |

## Apua

Ilmoita virheet ja toiveet issuena: https://github.com/msucimaker3112/energy-cockpit/issues (myös englanniksi).
Liitä mukaan Home Assistantin versio, selain, kortin YAML (ilman tunnuksia) ja kuvakaappaus.

# Klusjesgame

Taken afvinken, avondrondje en levels. Gewone HTML/CSS/JS met Supabase voor inloggen en gegevens.

- `js/regels.js`: levels, vaste plekken (5, 10, 15 ...) en welke taken op een dag horen. Testen: `node --test app/test/`.
- `js/app.js`: schermen. `js/figuur.js`: tekent de kinderen. `js/api.js`: inloggen en gegevens.
- `spel.html`, `js/spel.js`: paleis (slaapkamer, badkamer, balzaal, keuken; zie `KAMERS`), turnzaal (`SPRONGEN`, balk en radslag in `toestel`) en voetbalveld (`LESSEN`). Slot van hoofdstuk 1 op level 10: turnshow (`show` in `turn`) en toernooi (`RONDES`, `T` in `voetbal`); die kosten één hele beurt.
- Hoofdstuk 2 (level 11-20): `js/kamers2.js` heeft de nieuwe kamers, spullen en de pony; ook de voetbalwereld heeft nu kamers. Turnen op tijd staat in `REEKS`, nieuwe voetbaloefeningen in `truc2()`. Slot op level 20: regiokampioenschap (`kampioen`, twee onderdelen zelf kiezen) en bekertoernooi (`BEKER`, bij gelijk strafschoppen).
- Hoofdstuk 3-8 (level 21-80, 500 punten per level): `js/turn3.js` en `js/voetbal3.js` (nieuwe oefeningen), `js/lijf.js` (houdingen van de turnster), `js/shows.js` (kampioenschappen en toernooien op level 30, 40 ... 80), `js/kamers3.js` t/m `js/kamers5.js` (kamers en spullen; sjablonen in `js/teken.js`), `js/catalogus3.js` (180 keuzes per wereld met kleuren en patronen in `STIJL`) en `js/maken.js` (taart, schilderij, interview). Vanaf level 21 kan een kind bij het andere kind op bezoek (`opBezoek`): kijken mag, opslaan is dan geblokkeerd. Na level 80 blijft alles speelbaar, maar komt er niets nieuws bij.
- `js/spelregels.js`: de 240 keuzes per wereld (de eerste 30 per 50 punten, tot en met 60 per 100, daarna 3 per level van 500; ook bewaakt in `kg_kies`), wanneer oefeningen opengaan en hoeveel stof of modder er ligt. `js/gegevens.js`: haalt alles op voor app en spel.
- `test/proef.html`: opent app of spel met een nagebootste database. `test/speler.js` speelt vanzelf en maakt met `reeks()` een beeldreeks om een beweging te controleren en met `kamers()` een overzicht van kamers; zet daarvoor tijdelijk een testhaakje `window.__proef` in `spel.js`. Samen spelen: `eigenKlok()` en dan `samenbot()`.
- `js/plaatjes.js`: plaatjes bij taken. Kolom `plaatje` in `kg_taken`; leeg = gekozen op naam met `raad()`.
- `js/melding.js`: avondmelding per telefoon (`kg_push`). Elk kwartier kijkt de database (`gezin.kg_melden`, cron `klusjes-melden`) of er een rondje openstaat en roept dan de serverfunctie `klusjes-melden` aan.
- Weekoverzicht: `weekVan()` in `js/regels.js`. Samen een weekdoel: `samenVan()`, drie kwart van de verwachte klusjes; gehaalde weken staan in `kg_samen`. Het feest staat in `js/feest.js` (6 thema's om de beurt) en blijft open tot het eind van de week erna.
- Rondjes: `rondjeVan()` maakt het ochtendrondje (taken met `ochtend`) en het avondrondje. Antwoorden: ja, nee of later ("Komt nog"); zolang er iets op later staat, is de dag niet klaar.
- Pauze: `kg_pauzes` onthoudt welke dagen vrij waren; die tellen nergens mee (`opPauze()`).
- Pincode voor ouders: geldt voor het hele gezin, staat versleuteld in de database (`kg_pin_*`). Vergeten: opnieuw inloggen met het wachtwoord. Zonder pincode blijft de som staan.
- `js/stem.js`: voorlezen met de stem van de telefoon, per telefoon aan of uit. Uitleg per taak: kolom `uitleg`, één stap per regel.
- `js/samen.js`: samen spelen op één telefoon (strafschoppen en turnwedstrijd). Leent `voetbal` en `turn` uit `spel.js`; kost het kind van dit spel één beurt. Training telt hier niet mee, zodat het eerlijk blijft.
- `js/samenwerk.js`: samenwerken op één telefoon (`duoG` overgooien, `duoS` samen turnshow). Links tikt het ene kind, rechts het andere, ook tegelijk. De beker komt bij allebei in `kg_oefeningen` als `samen-gooien` en `samen-spring`.
- `js/race.js`: opruimrace van vijf minuten, met zelfgemaakte muziek. Werkt in de app (daarna afvinken, met pincode) en in het spel.
- `js/groei.js`: ideeën voor moeilijkere taken. Elk half jaar na de start stelt de app er een voor; het antwoord staat in `kg_groei`.
- Briefjes van papa of mama: `kg_briefjes`. Ze liggen in de eigen kamer (`BRIEF` in `spel.js`) en staan na het lezen in het album.
- Reeksen: `kg_reeksen` telt per dagtaak hoeveel dagen op rij; stickers bij `MIJLPALEN` in `js/regels.js`. Een dag missen kost niets, de reeks begint opnieuw. Vrije en niet ingevulde dagen breken de reeks niet.
- Moeilijkheid per kind: kolom `moeilijk` in `kg_kinderen`, `ruimteVan()` in `js/spelregels.js` (makkelijk 1,4 keer zoveel ruimte, moeilijk 0,75). Alleen de oefeningen veranderen, de punten niet. Bij 'Tegen elkaar' heeft elk kind zijn eigen stand.
- Speeltijd: `speeltijd` (minuten per dag) en `speel_tot` in `kg_kinderen`, leeg = geen grens. `speelruimte()` in `js/regels.js` beslist, `kg_speeltijd` telt per dag (`kg_speel`), ouders geven extra tijd met `kg_speel_extra`. Is de tijd op, dan komt `js/slapen.js`; een oefening die al loopt mag af. Tekenen, album en briefjes tellen niet mee.
- `js/ouders.js`: papa en mama doen mee. Poppetje en roepnaam in `kg_ouders`, taken in `kg_oudertaken`, afvinken door een kind met `kg_ouder_vink` (`kg_oudergedaan`). Alle dagtaken klaar = op de tribune bij turnshow, toernooi en samen turnshow. Geen punten.
- `js/post.js`: tekening of plaatjes van een kind naar de ouders (`kg_post`, hoogstens 10 per dag per kind). Openen kan alleen aan de ouderkant.
- `js/kopie.js`: reservekopie van alle `kg_*`-tabellen in één json-bestand, zonder pincode en meldadressen. Nieuwe tabel? Zet hem in `TABELLEN`. Terugzetten heeft geen knop en gaat met de hand, in de volgorde van `TABELLEN`.
- `js/album.js`: fotoalbum. Foto's staan in `kg_fotos` (hoogstens 80 per kind); bekers, vaste levels en feesten worden getekend uit de gewone gegevens.
- `js/versie.js`: zet een nieuwe versie vanzelf aan als er niets open staat.
- Terugknop van de telefoon in het spel: `waak()` en `stapTerug()` in `spel.js`.
- `sw.js`: offline openen. Bestand gewijzigd? Verhoog `CACHE`; nieuw bestand? Zet het ook in `BESTANDEN`.

## Database
Zelfde Supabase-project als de Gezinsplanner, tabellen `kg_kinderen`, `kg_taken`, `kg_dagen`, `kg_regels`, `kg_spel` (beurten en inrichting), `kg_keuzes`, `kg_oefeningen`, `kg_pauzes`, `kg_fotos`, `kg_briefjes`, `kg_groei`, `kg_speeltijd`, `kg_ouders`, `kg_oudertaken`, `kg_oudergedaan`, `kg_post`.
Beurten worden in de database geteld bij elke gedane taak (hoogstens 10). Spelen loopt via `kg_beurt`, `kg_oefening` en `kg_kies`.
Alleen accounts in `gezin.leden` hebben toegang. Invullen loopt via `kg_begin`, `kg_zet`, `kg_rondje`, `kg_luister` en `kg_herstel`; die bewaken de spelregels.
Punten staan per regel vast: een taak later aanpassen verandert oude punten niet. Het level wordt in de app nagerekend uit `kg_totalen`.

## Lokaal bekijken
Startconfiguratie `klusjesgame`, daarna http://localhost:8210/app/

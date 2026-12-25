# Klusjesgame

Taken afvinken, avondrondje en levels. Gewone HTML/CSS/JS met Supabase voor inloggen en gegevens.

- `js/regels.js`: levels, vaste plekken (5, 10, 15 ...) en welke taken op een dag horen. Testen: `node --test app/test/`.
- `js/app.js`: schermen. `js/figuur.js`: tekent de kinderen. `js/api.js`: inloggen en gegevens.
- `spel.html`, `js/spel.js`: paleis (slaapkamer, badkamer, balzaal, keuken; zie `KAMERS`), turnzaal (`SPRONGEN`, balk en radslag in `toestel`) en voetbalveld (`LESSEN`). Slot van hoofdstuk 1 op level 10: turnshow (`show` in `turn`) en toernooi (`RONDES`, `T` in `voetbal`); die kosten één hele beurt.
- Hoofdstuk 2 (level 11-20): `js/kamers2.js` heeft de nieuwe kamers, spullen en de pony; ook de voetbalwereld heeft nu kamers. Turnen op tijd staat in `REEKS`, nieuwe voetbaloefeningen in `truc2()`. Slot op level 20: regiokampioenschap (`kampioen`, twee onderdelen zelf kiezen) en bekertoernooi (`BEKER`, bij gelijk strafschoppen).
- Hoofdstuk 3-8 (level 21-80, samen 22.500 punten): `js/turn3.js` en `js/voetbal3.js` (nieuwe oefeningen), `js/lijf.js` (houdingen van de turnster), `js/shows.js` (kampioenschappen en toernooien op level 30, 40 ... 80), `js/kamers3.js` t/m `js/kamers5.js` (kamers en spullen; sjablonen in `js/teken.js`), `js/catalogus3.js` (180 keuzes per wereld met kleuren en patronen in `STIJL`) en `js/maken.js` (taart, schilderij, interview). Vanaf level 21 kan een kind bij het andere kind op bezoek (`opBezoek`): kijken mag, opslaan is dan geblokkeerd. Na level 80 blijft alles speelbaar, maar komt er niets nieuws bij.
- `js/spelregels.js`: de 240 keuzes per wereld (de eerste 30 per 50 punten, daarna per 100; ook bewaakt in `kg_kies`), wanneer oefeningen opengaan en hoeveel stof of modder er ligt. `js/gegevens.js`: haalt alles op voor app en spel.
- `test/proef.html`: opent app of spel met een nagebootste database. `test/speler.js` speelt vanzelf en maakt met `reeks()` een beeldreeks om een beweging te controleren en met `kamers()` een overzicht van kamers; zet daarvoor tijdelijk een testhaakje `window.__proef` in `spel.js`.
- `js/plaatjes.js`: plaatjes bij taken. Kolom `plaatje` in `kg_taken`; leeg = gekozen op naam met `raad()`.
- `js/melding.js`: avondmelding per telefoon (`kg_push`). Elk kwartier kijkt de database (`gezin.kg_melden`, cron `klusjes-melden`) of er een rondje openstaat en roept dan de serverfunctie `klusjes-melden` aan.
- Weekoverzicht: `weekVan()` in `js/regels.js`. Samen een weekdoel: `samenVan()`, drie kwart van de verwachte klusjes; gehaalde weken staan in `kg_samen`. Het feest staat in `js/feest.js` (6 thema's om de beurt) en blijft open tot het eind van de week erna.
- `sw.js`: offline openen. Bestand gewijzigd? Verhoog `CACHE`.

## Database
Zelfde Supabase-project als de Gezinsplanner, tabellen `kg_kinderen`, `kg_taken`, `kg_dagen`, `kg_regels`, `kg_spel` (beurten en inrichting), `kg_keuzes`, `kg_oefeningen`.
Beurten worden in de database geteld bij elke gedane taak (hoogstens 10). Spelen loopt via `kg_beurt`, `kg_oefening` en `kg_kies`.
Alleen accounts in `gezin.leden` hebben toegang. Invullen loopt via `kg_begin`, `kg_zet`, `kg_rondje`, `kg_luister` en `kg_herstel`; die bewaken de spelregels.
Punten staan per regel vast: een taak later aanpassen verandert oude punten niet. Het level wordt in de app nagerekend uit `kg_totalen`.

## Lokaal bekijken
Startconfiguratie `klusjesgame`, daarna http://localhost:8210/app/

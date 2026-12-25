# Klusjesgame

Taken afvinken, avondrondje en levels. Gewone HTML/CSS/JS met Supabase voor inloggen en gegevens.

- `js/regels.js`: levels, vaste plekken (5, 10, 15 ...) en welke taken op een dag horen. Testen: `node --test app/test/`.
- `js/app.js`: schermen. `js/figuur.js`: tekent de kinderen. `js/api.js`: inloggen en gegevens.
- `spel.html`, `js/spel.js`: paleis (slaapkamer, badkamer, balzaal, keuken; zie `KAMERS`), turnzaal (`SPRONGEN`, balk en radslag in `toestel`) en voetbalveld (`LESSEN`). Slot van hoofdstuk 1 op level 10: turnshow (`show` in `turn`) en toernooi (`RONDES`, `T` in `voetbal`); die kosten één hele beurt.
- Hoofdstuk 2 (level 11-20): `js/kamers2.js` heeft de nieuwe kamers, spullen en de pony; ook de voetbalwereld heeft nu kamers. Turnen op tijd staat in `REEKS`, nieuwe voetbaloefeningen in `truc2()`. Slot op level 20: regiokampioenschap (`kampioen`, twee onderdelen zelf kiezen) en bekertoernooi (`BEKER`, bij gelijk strafschoppen). Na level 20 is er nog geen nieuwe inhoud.
- `js/spelregels.js`: de 60 keuzes per wereld (de eerste 30 per 50 punten, daarna per 100; ook bewaakt in `kg_kies`), wanneer oefeningen opengaan en hoeveel stof of modder er ligt. `js/gegevens.js`: haalt alles op voor app en spel.
- `test/proef.html`: opent app of spel met een nagebootste database. `test/speler.js` speelt vanzelf en maakt met `reeks()` een beeldreeks om een beweging te controleren en met `kamers()` een overzicht van kamers; zet daarvoor tijdelijk een testhaakje `window.__proef` in `spel.js`.
- `sw.js`: offline openen. Bestand gewijzigd? Verhoog `CACHE`.

## Database
Zelfde Supabase-project als de Gezinsplanner, tabellen `kg_kinderen`, `kg_taken`, `kg_dagen`, `kg_regels`, `kg_spel` (beurten en inrichting), `kg_keuzes`, `kg_oefeningen`.
Beurten worden in de database geteld bij elke gedane taak (hoogstens 10). Spelen loopt via `kg_beurt`, `kg_oefening` en `kg_kies`.
Alleen accounts in `gezin.leden` hebben toegang. Invullen loopt via `kg_begin`, `kg_zet`, `kg_rondje`, `kg_luister` en `kg_herstel`; die bewaken de spelregels.
Punten staan per regel vast: een taak later aanpassen verandert oude punten niet. Het level wordt in de app nagerekend uit `kg_totalen`.

## Lokaal bekijken
Startconfiguratie `klusjesgame`, daarna http://localhost:8210/app/

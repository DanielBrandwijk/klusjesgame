# Klusjesgame

Taken afvinken, avondrondje en levels. Gewone HTML/CSS/JS met Supabase voor inloggen en gegevens.

- `js/regels.js`: levels, vaste plekken (5, 10, 15 ...) en welke taken op een dag horen. Testen: `node --test app/test/`.
- `js/app.js`: schermen. `js/figuur.js`: tekent de kinderen. `js/api.js`: inloggen en gegevens.
- `sw.js`: offline openen. Bestand gewijzigd? Verhoog `CACHE`.

## Database
Zelfde Supabase-project als de Gezinsplanner, tabellen `kg_kinderen`, `kg_taken`, `kg_dagen`, `kg_regels`.
Alleen accounts in `gezin.leden` hebben toegang. Invullen loopt via `kg_begin`, `kg_zet`, `kg_rondje`, `kg_luister` en `kg_herstel`; die bewaken de spelregels.
Punten staan per regel vast: een taak later aanpassen verandert oude punten niet. Het level wordt in de app nagerekend uit `kg_totalen`.

## Lokaal bekijken
Startconfiguratie `klusjesgame`, daarna http://localhost:8210/app/

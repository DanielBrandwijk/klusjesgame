// Keuzes van hoofdstuk 3 tot en met 8: per wereld 30 per hoofdstuk. Alleen gegevens, geen scherm.
// Een regel is 'id|naam|kleur|tweede kleur|patroon|extra kleur'. Het slot staat ervoor; het id krijgt het slot als begin.

const PALEIS = [
  { // hoofdstuk 3
    ding: ['gitaar|Een gitaar|21', 'viool|Een viool|21', 'grammofoon|Oude platenspeler|21', 'leeslamp|Leeslamp|23', 'boekenworm|Een boekenworm|23', 'theekar|Theekarretje|23', 'pinguin|Een pinguïn|25', 'sneeuwpop|Een sneeuwpop|25', 'snoeppot|Potten met snoep|27', 'cupcakes|Toren van cakejes|27'],
    jurk: ['stippen|Stippenjurk|e8336f|ff9cc2|stip', 'zonnig|Zonnige jurk|f2a516|ffe08a|bloem|ffffff', 'ijs|IJsjurk|4aa8e0|c9ecff|sneeuw', 'hartjes|Hartjesjurk|d6336c|ffc0d8|hart', 'mint|Mintgroene jurk|2fb59a|c2f2e2|ruit'],
    pak: ['stip|Turnpakje met stippen|e8336f|ffffff|stip', 'bliksem|Bliksempakje|2f55c9|ffd23f|bliksem', 'mint|Mintgroen turnpakje|2fb59a|ffffff|baan'],
    kroon: ['ijs|IJskroon|bfe6fb|4aa8e0|sneeuw', 'blad|Bladerkroon|3fa85c|ffc533|blad'],
    haar: ['roze|Roze haar|f078ae'],
    cape: ['rood|Rode mantel|d6336c|ffc533|mantel', 'vlinder|Vlindervleugels|b48cff|ff9cc2|vlinder'],
    stok: ['ster|Toverstaf|ffc533|b48cff|ster'],
    behang: ['sneeuw|Sneeuwbehang|9fcdf0|b8dcf6|sneeuw|3f78c0', 'bloem|Bloemenbehang|ffc2d4|ffd3e0|bloem|c2255c'],
    vloer: ['schaak|Schaakvloer|ffffff|c9a7e8|ruit'], zaal: ['mint|Mintgroene turnzaal|d2f5ec|a5e6d4|ster|7a45e6'],
    zadel: ['groen|Groen zadel|2fa85a'], manen: ['blauw|Blauwe manen|4aa8e0']
  },
  { // hoofdstuk 4
    ding: ['orchidee|Een orchidee|31', 'schildpad|Een schildpad|31', 'vijver|Visvijver|31', 'octopus|Een octopus|33', 'zeepaard|Een zeepaardje|33', 'duikhelm|Oude duikhelm|33', 'kleibeeld|Konijn van klei|35', 'verfkleed|Verfkleed|35', 'ziekepoes|Poes in een mandje|37', 'papegaai|Een papegaai|37'],
    jurk: ['zeemeermin|Zeemeerminjurk|1f9fa8|7fe0cf|schub', 'golven|Golvenjurk|2277dd|9fd0ff|golf', 'verf|Jurk met verfspetters|eef2fa|ffd0e0|spetter', 'vlinder|Vlinderjurk|8a5be0|ffc0d8|vlinder', 'koraal|Koraaljurk|ff6f5a|ffd0b8|schub'],
    pak: ['schub|Zeemeerminpakje|1f9fa8|7fe0cf|schub', 'golf|Golvenpakje|2f6fd0|bfe6fb|golf', 'spetter|Pakje met spetters|34204a|ffffff|spetter'],
    kroon: ['schelp|Schelpenkroon|ff9cc2|ffffff|schelp', 'vlinder|Vlinderkroon|b48cff|ffc533|vlinder'],
    haar: ['turquoise|Turquoise haar|2fb5b8'],
    cape: ['zee|Zeeblauwe mantel|1f86ba|7fe0cf|mantel', 'fee|Feeënvleugels|bff0e4|7fe0cf|fee'],
    stok: ['kwast|Reuzenkwast|a8683a|ff5d7a|kwast'],
    behang: ['zee|Behang met golven|7fcfe6|98dcee|golf|1f86ba', 'vlinder|Vlinderbehang|cdb8f5|dccbfa|vlinder|6a3fd0'],
    vloer: ['zee|Zeeblauwe tegels|d5f2f7|8fd0e0|ruit'], zaal: ['zee|Zeeblauwe turnzaal|c9eef7|9adcec|golf|e8336f'],
    zadel: ['paars|Paars zadel|7a45e6'], manen: ['groen|Groene manen|3fb87a']
  },
  { // hoofdstuk 5
    ding: ['spotlicht|Een schijnwerper|41', 'trompet|Een trompet|41', 'maskers|Toneelmaskers|41', 'knuffelberg|Berg met knuffels|43', 'blokken|Blokkentoren|43', 'tol|Een tol|43', 'eenhoornband|Eenhoornband|45', 'strandbal|Een strandbal|45', 'vleermuis|Een vleermuis|47', 'lichtzwam|Lichtgevende paddenstoelen|47'],
    jurk: ['ster|Sterrenjurk|2b3a8f|8fa2f0|ster|ffd23f', 'circus|Circusjurk|d92f3f|fff0d0|streep', 'snoep|Snoepjurk|ff7ab0|c9f5ea|streep', 'kristal|Kristaljurk|8a6fe0|d5c8ff|diamant', 'zwaan|Zwanenjurk|e6ecf8|ffffff|veer|b9c6e6'],
    pak: ['ster|Sterrenpakje|2b3a8f|ffd23f|ster', 'circus|Circuspakje|d92f3f|ffffff|streep', 'kristal|Kristalpakje|8a6fe0|e6dcff|diamant'],
    kroon: ['kristal|Kristallen kroon|b48cff|ffffff|diamant', 'veer|Verenkroon|ffffff|ff9cc2|veer'],
    haar: ['paars|Paars haar|8a55d6'],
    cape: ['ster|Sterrenmantel|2b3a8f|ffd23f|mantel', 'zwaan|Zwanenvleugels|ffffff|d5def0|veer'],
    stok: ['ballon|Een ballon|ffffff|ff5d7a|ballon'],
    behang: ['ster|Sterrenbehang|5a64b8|6871c4|ster|2b3a8f', 'circus|Circusbehang|ffdf9a|fff0c8|ruit|d92f3f'],
    vloer: ['circus|Circusvloer|fff0d0|f29a8a|ruit'], zaal: ['circus|Circusturnzaal|ffe6b0|ffc98a|streep|d92f3f'],
    zadel: ['ster|Sterrenzadel|2b3a8f'], manen: ['wit|Witte manen|f4f6fc']
  },
  { // hoofdstuk 6
    ding: ['windzak|Een windzak|51', 'ooievaar|Een ooievaar|51', 'wonderlamp|Een wonderlamp|53', 'palmpot|Palm in een pot|53', 'slee|Een slee|55', 'zeehond|Een zeehond|55', 'luiaard|Een luiaard|57', 'toekan|Een toekan|57'],
    jurk: ['woestijn|Woestijnjurk|d98a3c|ffe0a8|ruit', 'jungle|Junglejurk|2f8f55|a5e69a|blad', 'noorderlicht|Noorderlichtjurk|1f8f8a|b27aff|golf', 'tijger|Tijgerjurk|f2963a|fff0d0|tijger', 'sari|Goudroze jurk|c2255c|ffc533|visgraat', 'wolk|Wolkenjurk|7cc4ff|ffffff|wolk'],
    pak: ['tijger|Tijgerpakje|f2963a|34204a|tijger', 'jungle|Junglepakje|2f8f55|c9f5b0|blad', 'licht|Noorderlichtpakje|1f8f8a|b27aff|golf'],
    kroon: ['zon|Zonnekroon|ffc533|ff7a2a|zon', 'jungle|Junglekroon|2f8f55|ff7eae|bloem'],
    haar: ['wit|Zilverwit haar|e6eaf6', 'vlecht|Lange vlecht|80441f||vlecht'],
    cape: ['bont|Warme wintermantel|4a78b8|ffffff|mantel', 'toekan|Regenboogvleugels|ff6f91|ffd23f|regenboog'],
    stok: ['parasol|Een parasol|ffc533|ff7eae|parasol'],
    behang: ['jungle|Junglebehang|8fd08a|a2dc9a|blad|2f8f55', 'woestijn|Woestijnbehang|f2cf8a|f8dda5|ruit|c2622a'],
    vloer: ['mozaiek|Mozaïekvloer|fff0d2|5fb8b0|ruit'], zaal: ['jungle|Jungleturnzaal|d5f2c9|aede9c|blad|e8891a'],
    zadel: ['tapijt|Oranje zadel|e8762a'], manen: ['vuur|Vuurmanen|ff7a2a']
  },
  { // hoofdstuk 7
    ding: ['drakenei|Een drakenei|61', 'ridder|Een ridder|61', 'bezem|Vliegende bezem|63', 'toveruil|Een wijze uil|63', 'sterrenvis|Hengel voor sterren|65', 'regenboogbank|Regenboog|65', 'krab|Een krab|67', 'strandpalm|Een palmboom|67'],
    jurk: ['draak|Drakenjurk|2f9f6a|ffe27a|schub', 'heks|Toverjurk|4b3bb0|ffc533|ster', 'regenboog|Regenboogjurk|ff6f91|ffe36b|regenboog', 'schelp|Schelpenjurk|ff9cc2|fff0e6|schelp', 'maan|Maanjurk|2b2f66|d9dcf5|maan', 'vuur|Vuurjurk|e2402a|ffc533|vlam'],
    pak: ['draak|Drakenpakje|2f9f6a|ffe27a|schub', 'regenboog|Regenboogpakje|ff6f91|ffffff|regenboog', 'vuur|Vuurpakje|e2402a|ffc533|vlam'],
    kroon: ['hoorn|Eenhoornhoorn|ffffff|ffc533|hoorn', 'maan|Maankroon|d9dcf5|8fa2f0|maan'],
    haar: ['regenboog|Regenbooghaar|ff6f91|ffd23f|regenboog', 'knot|Hoge knot|80441f||knot'],
    cape: ['draak|Drakenvleugels|2f9f6a|ffe27a|draak', 'tover|Tovermantel|4b3bb0|ffc533|mantel'],
    stok: ['lantaarn|Een lantaarn|ffc533|ffe9a6|lantaarn'],
    behang: ['wolk|Wolkenbehang|a5ccf8|b8d8fb|wolk|6fa8e8', 'tover|Toverbehang|6a55b8|7863c4|maan|3a2d80'],
    vloer: ['wolk|Hemelsblauwe vloer|e6f2ff|b5d5f8|ruit'], zaal: ['tover|Toverturnzaal|dcd0ff|bda8f2|ster|34204a'],
    zadel: ['draak|Drakenzadel|2f9f6a'], manen: ['tover|Paarse manen|8a55d6']
  },
  { // hoofdstuk 8
    ding: ['wachter|Een paleiswachter|71', 'rozenhaag|Rozen in een pot|71', 'feesttafel|Een feestmaal|71', 'scepter|Koninklijke staf|73', 'schatmuis|Een muis|73', 'maanwagen|Een maanwagen|75', 'maanvlag|Vlag op de maan|75', 'fluit|Bord voor de juf|77', 'diplomas|Diploma’s|77'],
    jurk: ['koningin|Koninginnenjurk|8e2f63|ffc533|visgraat', 'diamant|Diamantenjurk|7fc4e6|ffffff|diamant', 'melkweg|Melkwegjurk|1f1a4a|b48cff|spetter', 'rozen|Rozenjurk|c2255c|ffd9e6|bloem', 'parel|Pareljurk|f2e6ee|ffffff|stip|d9b8cc', 'feest|Feestjurk|ff5d7a|ffe36b|slinger'],
    pak: ['kampioen|Kampioenspakje|c2255c|ffc533|visgraat', 'melkweg|Melkwegpakje|1f1a4a|b48cff|spetter', 'diamant|Diamantpakje|3f9fd0|ffffff|diamant'],
    kroon: ['keizer|Keizerskroon|ffc533|c2255c|keizer', 'melkweg|Planetenkroon|8fa2f0|ffc533|planeet'],
    haar: ['goud|Gouden haar|f2c14a'],
    cape: ['koningin|Koninginnenmantel|a8204f|ffffff|hermelijn', 'goud|Gouden vleugels|ffd23f|fff3c0|veer'],
    stok: ['scepter|Gouden scepter|ffc533|5fc4ff|scepter'],
    behang: ['goud|Goudbehang|f2d58a|f8e2a8|visgraat|c98a00', 'melkweg|Melkwegbehang|2b2560|352e70|spetter|8a6fe0'],
    vloer: ['goud|Gouden vloer|fff4d6|f0c860|ruit'], zaal: ['goud|Gouden turnzaal|fff0c4|f5d88a|ster|c2255c'],
    zadel: ['konings|Koningszadel|a8204f'], manen: ['melkweg|Nachtblauwe manen|3a46b0']
  }
];
const VOETBAL = [
  { // hoofdstuk 3
    ding: ['springtouw|Een springtouw|21', 'stootkussen|Een stootkussen|21', 'waterflessen|Waterflessen|21', 'koptelefoon|Een koptelefoon|23', 'busleeuw|Leeuw in de bus|23', 'tassen|Sporttassen|23', 'camera|Televisiecamera|27', 'koekjes|Koekjes voor de pers|27'],
    shirt: ['baan|Shirt met banen|d92f3f|ffffff|baan', 'schuin|Shirt met schuine band|2f55c9|ffd23f|sjerp', 'half|Half om half shirt|14806a|ffffff|half', 'bliksem|Bliksemshirt|2b2740|ffd23f|bliksem', 'mint|Mintgroen shirt|3fc9a8|ffffff|vee'],
    broek: ['geel|Gele broek|f2c21a', 'groen|Groene broek|1f8f5a'],
    schoen: ['zwartgeel|Zwart met gele schoenen|2b2740|ffd23f', 'paars|Paarse schoenen|8a45e0|ffffff', 'turquoise|Turquoise schoenen|1fb5b8|ffffff'],
    bal: ['ster|Sterrenbal|ffffff|2f6fd0|ster', 'zwart|Zwarte bal|3a3550|ffd23f|vijf', 'streep|Gestreepte bal|ffffff|d92f3f|baan'],
    haar: ['zwart|Zwart haar|2b2027', 'stekels|Stekels|80441f||stekel'],
    nummer: ['1|Rugnummer 1', '14|Rugnummer 14'], trui: ['paars|Paarse keeperstrui|8a45e0'], juich: ['vuist|Juichen met je vuist'],
    sok: ['wit|Witte sokken|ffffff'], hand: ['rood|Rode handschoenen|e0333f'], training: ['keep-1|Beter keepen']
  },
  { // hoofdstuk 4
    ding: ['massage|Massagetafel|31', 'badeend5|Keeperseend|31', 'wereldkaart|Een wereldkaart|33', 'koffers|Koffers|33', 'foamhand|Reuzenhand|35', 'poppetjes|Poppetjes van het team|35', 'standbeeld|Oud standbeeld|37', 'fotoboek|Een fotoboek|37'],
    shirt: ['ruit|Geblokt shirt|d92f3f|ffffff|ruit', 'smal|Shirt met smalle strepen|2277dd|ffffff|streep', 'zonsop|Zonsopkomstshirt|ff6a4a|ffd23f|regen', 'ster|Sterrenshirt|24408f|ffffff|ster', 'kraag|Ouderwets shirt|7a2436|f2dfb0|sjerp'],
    broek: ['paars|Paarse broek|6a3fc0', 'oranje|Oranje broek|f27a1a'],
    schoen: ['oranje|Oranje schoenen|ff7a1a|ffffff', 'zilver|Zilveren schoenen|b9c6e0|ffffff', 'leer|Ouderwetse schoenen|7a4a28|f2dfb0'],
    bal: ['leer|Ouderwetse bal|b5723a|7a4a28|streep', 'roze|Roze bal|ff8fc0|ffffff|vijf', 'wereld|Wereldbal|4db5f0|3fa85c|wereld'],
    haar: ['oranje|Oranje haar|f2762a', 'blauw|Blauw haar|3f8fe8'],
    nummer: ['8|Rugnummer 8', '23|Rugnummer 23'], trui: ['oranje|Oranje keeperstrui|ff7a1a'], juich: ['dans|Overwinningsdans'],
    sok: ['zwart|Zwarte sokken|2b2740'], hand: ['groen|Groene handschoenen|2fa85a'], training: ['keep-2|Nog beter keepen']
  },
  { // hoofdstuk 5
    ding: ['hotelkat|De hotelkat|41', 'spelcomputer|Een spelcomputer|41', 'surfplank|Een surfplank|43', 'parasol|Een parasol|43', 'tvcamera|Studiocamera|45', 'herhaling|Scherm met herhaling|45', 'leeuw|Oranje leeuw|47', 'trainerbord|Bord van de trainer|47'],
    shirt: ['golf|Golvenshirt|1f86ba|bfe6fb|golf', 'leeuw|Oranje leeuwenshirt|ff6a1a|2f55c9|vee', 'zebra|Zebrashirt|ffffff|2b2740|tijger', 'neon|Neonshirt|b8f02a|2b2740|schuin', 'nacht|Nachtshirt|1f2a5c|5fc4ff|half'],
    broek: ['wijn|Donkerrode broek|7a2436', 'turquoise|Turquoise broek|1fa5a8'],
    schoen: ['neon|Neonschoenen|b8f02a|2b2740', 'leeuw|Oranje met blauwe schoenen|ff6a1a|2f55c9', 'strand|Zandgele schoenen|f0cf8a|ffffff'],
    bal: ['strand|Strandbal|ffffff|ff5d7a|strand', 'neon|Neonbal|c9f53a|2b2740|vijf', 'oranje2|Oranje kampioensbal|ff7a1a|ffffff|ster'],
    haar: ['groen|Groen haar|4ab84a', 'lang|Lang haar|80441f||lang'],
    nummer: ['5|Rugnummer 5', '77|Rugnummer 77'], trui: ['zwart|Zwarte keeperstrui|3a3550'], juich: ['gitaar|Juichen met luchtgitaar'],
    sok: ['oranje|Oranje sokken|ff7a1a'], hand: ['goud|Gouden handschoenen|ffc533'], training: ['keep-3|Topkeeper']
  },
  { // hoofdstuk 6
    ding: ['sneeuwkeeper|Sneeuwpop als keeper|51', 'chocomel|Chocomel|51', 'oase|Een oase|53', 'schorpioen|Een schorpioen|53', 'duif|Een duif|55', 'neonbord|Bord met lichtjes|55', 'papegaai5|Een papegaai|57', 'krokodil|Een krokodil|57'],
    shirt: ['sneeuw|Sneeuwshirt|7cb8ea|ffffff|sneeuw', 'woestijn|Woestijnshirt|e0a854|7a4a28|ruit', 'tijger|Tijgershirt|f2963a|2b2740|tijger', 'jungle|Jungleshirt|2f8f55|a5e69a|blad', 'stad|Stadsshirt|4a5080|ffe08a|stip'],
    broek: ['sneeuw|Lichtblauwe broek|a5d2f5', 'jungle|Junglebroek|2f6f45'],
    schoen: ['sneeuw|IJsblauwe schoenen|a5d8fb|ffffff', 'tijger|Tijgerschoenen|f2963a|2b2740', 'jungle|Jungleschoenen|2f8f55|ffd23f'],
    bal: ['sneeuw|Sneeuwbal|e6f3fd|7cb8ea|sneeuw', 'tijger|Tijgerbal|f2a54a|2b2740|tijger', 'kokos|Kokosnoot|8a5a36|5f3a20|kokos'],
    haar: ['wit|Wit haar|e6eaf2', 'krulrood|Rode krullen|c4522a||krul'],
    nummer: ['3|Rugnummer 3', '20|Rugnummer 20'], trui: ['tijger|Tijgertrui voor de keeper|f2963a'], juich: ['aap|Juichen als een aap'],
    sok: ['geel|Gele sokken|f7c81e'], hand: ['blauw|Blauwe handschoenen|2f8fe8'], veld: ['donker|Donkergroen gras|1f8f4a|1a7f40']
  },
  { // hoofdstuk 7
    ding: ['grijper|Een grijpkast|61', 'robot|Een robot|61', 'droogkap|Een droogkap|63', 'poedel|Een poedel|63', 'schoenendoos|Berg schoenendozen|65', 'ontwerp|Tekening van een schoen|65', 'ijskar|Een ijskar|67', 'straathond|Een straathond|67'],
    shirt: ['pixel|Pixelshirt|3a2d6b|5fe0ff|pixel', 'vuur|Vuurshirt|d92f1a|ffc533|vlam', 'regenboog|Regenboogshirt|ff6f91|ffffff|regenboog', 'graffiti|Graffitishirt|34304a|ff7ac0|spetter', 'draak|Drakenshirt|1f8f6a|ffe27a|schub'],
    broek: ['pixel|Neonblauwe broek|2fb8e8', 'vuur|Vuurrode broek|e2402a'],
    schoen: ['vuur|Vuurschoenen|e2402a|ffc533', 'pixel|Lichtgevende schoenen|5fe0ff|ff7ac0', 'regenboog|Gele met roze schoenen|ffe36b|ff6f91'],
    bal: ['vuur|Vuurbal|ff7a2a|ffd23f|vlam', 'pixel|Pixelbal|3a2d6b|5fe0ff|pixel', 'regenboog|Regenboogbal|ffffff|ff6f91|regenboog'],
    haar: ['vuur|Vuurkuif|e2502a||kam', 'paars|Paars haar|8a55d6'],
    nummer: ['4|Rugnummer 4', '88|Rugnummer 88'], trui: ['pixel|Lichtblauwe keeperstrui|3fc4f0'], juich: ['breek|Juichen met breakdance'],
    sok: ['paars|Paarse sokken|8a45e0'], hand: ['zwart|Zwarte handschoenen|34304a'], veld: ['blokken|Geblokt gras|3fb85c|2f9f4c|ruit']
  },
  { // hoofdstuk 8
    ding: ['ballenkar|Kar vol ballen|71', 'schoolvlag|Vlag van je school|71', 'gouden-telefoon|Gouden telefoon|73', 'skyconfetti|Confetti|73', 'stertegel|Ster in de stoep|75', 'goudenschoen|De gouden schoen|77', 'filmdoek|Film van je goals|77'],
    shirt: ['goud|Gouden shirt|e8a81a|ffffff|vee', 'legende|Legendenshirt|2b2740|ffc533|sjerp', 'diamant|Diamantshirt|3f9fd0|ffffff|diamant', 'melkweg|Melkwegshirt|1f1a4a|b48cff|spetter', 'konings|Koningsshirt|8e2f63|ffc533|visgraat'],
    broek: ['goud|Gouden broek|e8a81a', 'zilver|Zilveren broek|b9c6e0'],
    schoen: ['diamant|Diamantschoenen|7fd0f0|ffffff', 'legende|Zwart met gouden schoenen|2b2740|ffc533', 'melkweg|Melkwegschoenen|3a2f8a|b48cff'],
    bal: ['diamant|Diamantbal|8fd8f5|ffffff|diamant', 'legende|Legendenbal|2b2740|ffc533|ster', 'melkweg|Melkwegbal|1f1a4a|b48cff|spetter'],
    haar: ['goud|Gouden haar|f2c14a', 'zilver|Zilveren stekels|b9c3d6||stekel'],
    nummer: ['50|Rugnummer 50', '100|Rugnummer 100'], trui: ['goud|Gouden keeperstrui|e8a81a'], juich: ['koning|Juichen als een koning', 'vuurwerk|Juichen met een sterrensprong'],
    sok: ['goud|Gouden sokken|ffc533'], hand: ['wit|Witte handschoenen|eef2fa'], veld: ['goud|Gras met een gouden glans|7fb83f|6fa835|ruit']
  }
];
/* zoveel dingen komen er vrij op level x1 tot en met x8 */
const PER_LEVEL = [8, 4, 4, 3, 4, 2, 3, 2];

export const STIJL = {};
function maak(hoofdstukken) {
  const uit = [];
  hoofdstukken.forEach((h, n) => {
    const begin = 21 + n * 10, dingen = h.ding.map((r) => { const [id, naam, v] = r.split('|'); return { id, slot: 'ding', naam, vanaf: +v }; });
    /* de rest om en om, zodat er steeds iets anders te kiezen is */
    const rest = [], slots = Object.keys(h).filter((s) => s !== 'ding');
    for (let i = 0; i < 8; i++) for (const s of slots) if (h[s][i]) {
      const [id, naam, a, b, p, extra] = h[s][i].split('|'), item = { id: s === 'training' ? id : `${s}-${id}${s === 'nummer' ? '' : '-' + (n + 3)}`, slot: s, naam };
      if (/^keep-[23]$/.test(id)) item.na = 'keep-' + (id.slice(-1) - 1);
      if (a) STIJL[item.id] = { slot: s, k: '#' + a, k2: b ? '#' + b : '', p: p || '', k3: extra ? '#' + extra : '' };
      rest.push(item);
    }
    PER_LEVEL.forEach((aantal, i) => {
      const nu = dingen.filter((d) => d.vanaf === begin + i);
      uit.push(...nu, ...rest.splice(0, aantal - nu.length).map((x) => ({ ...x, vanaf: begin + i })));
    });
    uit.push(...rest.map((x) => ({ ...x, vanaf: begin + 7 })));
  });
  return uit;
}
export const CATALOGUS3 = { paleis: maak(PALEIS), voetbal: maak(VOETBAL) };

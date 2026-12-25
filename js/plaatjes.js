// Plaatjes bij de taken, zodat een kind dat nog niet leest ook ziet wat er moet gebeuren.
const I = '#34204a', lijn = (d, k = I, w = 3) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, vlak = (d, k) => `<path d="${d}" fill="${k}"/>`, rond = (x, y, r, k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k}"/>`, blok = (x, y, w, h, r, k) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${k}"/>`;
const borstel = `<g transform="rotate(-38 24 28)">${blok(5, 27, 38, 6, 3, '#2f9be8')}${blok(7, 17, 15, 10, 2, '#ffffff')}${lijn('M11 18V26M15 18V26M19 18V26', '#7fd4fb', 2)}${lijn('M7 17H22', '#e23a78', 3)}</g>`;
const PLAATJES = {
  tandochtend: ['Tanden, ochtend', rond(37, 12, 7, '#ffc533') + lijn('M37 1.500V2M26.500 12H26M47 12H46.500M29.500 4.500L30 5M44.500 4.500L44 5M44.500 19.500L44 19', '#ffb01f', 3) + borstel],
  tandavond: ['Tanden, avond', vlak('M40 3a10 10 0 1 0 6 15a9 9 0 0 1-6-15Z', '#7a6be0') + rond(28, 6, 1.6, '#ffc533') + rond(46, 5, 1.6, '#ffc533') + borstel],
  kleren: ['Kleren aan', vlak('M16 7L4 15l5 9 5-2v20h20V22l5 2 5-9L32 7c-2 5-14 5-16 0Z', '#ff7a3d') + lijn('M16 7c2 6 14 6 16 0', '#c94f16', 3) + rond(24, 24, 1.8, '#fff') + rond(24, 32, 1.8, '#fff')],
  bed: ['Bed', blok(4, 10, 5, 30, 2.5, '#a8683a') + blok(39, 20, 5, 20, 2.5, '#a8683a') + blok(7, 27, 34, 9, 2, '#c98c5f') + blok(10, 19, 12, 9, 4, '#ffffff') + vlak('M19 22h16a5 5 0 0 1 5 5v5H19Z', '#7a45e6') + lijn('M19 23V31', '#b48cff', 4) + `<rect x="10" y="19" width="12" height="9" rx="4" fill="none" stroke="#b9a8c9" stroke-width="1.500"/>`],
  wc: ['Wc', blok(8, 4, 13, 20, 3, '#d5e4f2') + rond(14.5, 9, 2, '#2f9be8') + vlak('M8 23h33c0 9-6 13-12 14l2 8H14l1-9C10 34 8 30 8 23Z', '#cfe0ef') + vlak('M7 21h36v4H7Z', '#2f9be8') + lijn('M11 27c1 4 3 6 6 8', '#9bb8d3', 2.5)],
  was: ['Wasmand', vlak('M12 20c-3-9 8-14 12-7 5-8 16-1 12 7Z', '#e23a78') + vlak('M23 20c0-8 9-10 13-4l1 4Z', '#ffc533') + vlak('M6 19h36l-4 23a3 3 0 0 1-3 2H13a3 3 0 0 1-3-2Z', '#d79a5e') + lijn('M9 27H39M10 35H38M18 21l2 22M30 21l-2 22', '#a8683a', 2.5)],
  kamer: ['Kamer opruimen', rond(16, 15, 7, '#e23a78') + lijn('M10 12c4 1 8 1 12 0', '#fff', 2) + blok(25, 8, 12, 12, 2, '#2f9be8') + lijn('M29 14h4', '#fff', 2) + vlak('M5 20h38v20a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z', '#55c96b') + blok(3, 18, 42, 7, 3, '#2fa85a') + `<path d="M24 28l2 4 4.500.500-3.300 3 1 4.500-4.200-2.300-4.200 2.300 1-4.500-3.300-3 4.500-.500Z" fill="#ffdc6e"/>`],
  vouwen: ['Kleren vouwen', blok(6, 32, 36, 10, 4, '#2f9be8') + blok(8, 21, 32, 10, 4, '#ffc533') + blok(6, 10, 36, 10, 4, '#e23a78') + lijn('M30 15h7M28 26h7M30 37h7', '#ffffff', 2.5)],
  dekken: ['Tafel dekken', rond(24, 24, 13, '#d5e4f2') + rond(24, 24, 8.5, '#ffffff') + lijn('M5 8v8M9 8v8M7 8v32M5 16h4', '#7d6b90', 2.6) + lijn('M42 40V8c-4 3-4 12-1 16', '#7d6b90', 3)],
  afruimen: ['Tafel afruimen', `<ellipse cx="22" cy="38" rx="18" ry="5" fill="#b4cbe0"/><ellipse cx="22" cy="33" rx="18" ry="5" fill="#ffffff" stroke="#b4cbe0" stroke-width="1.500"/><ellipse cx="22" cy="28" rx="18" ry="5" fill="#d5e4f2"/><ellipse cx="22" cy="26" rx="11" ry="2.600" fill="#fff"/>` + vlak('M13 7h14l-2 16H15Z', '#7fd4fb') + lijn('M36 20V6M31 11l5-5 5 5', '#2fa85a', 4)],
  douche: ['Wassen of douchen', vlak('M10 18a14 9 0 0 1 28 0Z', '#8fa6bd') + lijn('M24 9V4h12', '#8fa6bd', 4) + lijn('M14 24v4M24 24v4M34 24v4M19 32v4M29 32v4M14 39v3M24 39v3M34 39v3', '#2f9be8', 3.500)],
  handen: ['Handen wassen', vlak('M8 26c0-4 5-4 6 0V12a3 3 0 0 1 6 0V9a3 3 0 0 1 6 0v2a3 3 0 0 1 6 0v4a3 3 0 0 1 6 0v15c0 9-6 14-14 14S11 36 8 26Z', '#f8cda9') + lijn('M20 12v10M26 11v11M32 15v8', '#c98c5f', 2) + rond(38, 38, 6, '#bfe9ff') + rond(9, 38, 4.500, '#bfe9ff') + rond(41, 9, 3.500, '#bfe9ff')],
  schoenen: ['Schoenen en jas', vlak('M4 33V15h12c1 7 8 10 18 11 7 1 10 4 10 9v2H4Z', '#2f9be8') + blok(3, 35, 42, 6, 3, '#34204a') + lijn('M18 20l5-3M22 24l5-3', '#fff', 2.500)],
  tas: ['Tas', lijn('M17 12V8a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v4', '#8f1746', 3.500) + blok(8, 10, 32, 34, 9, '#e23a78') + blok(13, 26, 22, 14, 4, '#ff9fc4') + lijn('M13 19h22', '#8f1746', 3) + rond(24, 32, 2, '#8f1746')],
  huiswerk: ['Lezen of huiswerk', vlak('M24 13C18 8 10 8 4 10v28c6-2 14-2 20 3 6-5 14-5 20-3V10c-6-2-14-2-20 3Z', '#2f9be8') + vlak('M24 15C19 11 13 10 7 12v23c6-1 12 0 17 3 5-3 11-4 17-3V12c-6-2-12-1-17 3Z', '#ffffff') + lijn('M24 15v22M11 18h8M11 24h8M29 18h8M29 24h8', '#b9a8c9', 2)],
  dier: ['Huisdier', rond(12, 20, 5, '#a8683a') + rond(21, 12, 5, '#a8683a') + rond(31, 13, 5, '#a8683a') + rond(38, 22, 5, '#a8683a') + vlak('M25 21c7 0 12 9 11 14-1 6-7 4-12 4s-10 3-12-3c-1-5 5-15 13-15Z', '#a8683a')],
  plant: ['Planten', vlak('M24 26C10 27 7 17 8 9c10 0 16 5 16 17Z', '#55c96b') + vlak('M24 24c0-10 6-15 16-15 1 9-4 16-16 15Z', '#2fa85a') + lijn('M24 31V20', '#2fa85a', 3) + vlak('M12 30h24l-3 13a2 2 0 0 1-2 1H17a2 2 0 0 1-2-1Z', '#d9743a') + blok(10, 28, 28, 6, 2, '#b9582a')],
  vuilnis: ['Afval', blok(9, 10, 30, 6, 3, '#4d6376') + blok(19, 5, 10, 6, 3, '#4d6376') + vlak('M12 18h24l-2 24a3 3 0 0 1-3 2H17a3 3 0 0 1-3-2Z', '#7e95a8') + lijn('M20 23l1 15M28 23l-1 15', '#ffffff', 2.500)],
  eten: ['Eten', vlak('M24 14c-6-5-17-2-17 11 0 10 7 19 12 19 2 0 3-1 5-1s3 1 5 1c5 0 12-9 12-19 0-13-11-16-17-11Z', '#e2384d') + lijn('M24 14c0-5 1-8 4-10', '#a8683a', 3) + vlak('M27 9c2-5 7-6 11-5-1 5-6 8-11 5Z', '#55c96b')],
  slapen: ['Op tijd naar bed', vlak('M30 5a20 20 0 1 0 14 29A17 17 0 0 1 30 5Z', '#7a6be0') + lijn('M31 14h7l-7 8h7M39 5h5l-5 6h5', '#ffb01f', 2.800)],
  ster: ['Iets anders', vlak('M24 4l6 13 14 2-10 10 2 15-12-7-12 7 2-15L4 19l14-2Z', '#ffb91f')]
};
const HERKEN = [
  [/tand.*avond|avond.*tand/, 'tandavond'], [/tand|poets/, 'tandochtend'], [/wc|toilet|plas/, 'wc'], [/handen/, 'handen'], [/douche|bad\b|wassen|haren/, 'douche'],
  [/vouw/, 'vouwen'], [/wasmand|wasgoed|kleren op/, 'was'], [/bed op/, 'bed'], [/slapen|naar bed/, 'slapen'], [/kleren|kleding|aankleden|pyjama/, 'kleren'], [/afruim|vaatwas|afwas/, 'afruimen'], [/dekken/, 'dekken'],
  [/schoen|jas/, 'schoenen'], [/tas/, 'tas'], [/huiswerk|lezen|lees|oefenen/, 'huiswerk'], [/hond|kat\b|poes|konijn|vis|dier|cavia/, 'dier'], [/plant|bloem|tuin/, 'plant'], [/vuilnis|afval|prullenbak|papier/, 'vuilnis'],
  [/kamer|speelgoed|opruim/, 'kamer'], [/\beten|fruit|drinken|broodtrommel/, 'eten'], [/\bbed\b/, 'bed']
];
export const raad = (naam) => (HERKEN.find(([r]) => r.test(String(naam).toLowerCase())) || [0, 'ster'])[1];
export const KEUZES = Object.entries(PLAATJES).map(([id, [naam]]) => ({ id, naam }));
export const teken = (id) => `<svg class="plaatje" viewBox="0 0 48 48" aria-hidden="true">${(PLAATJES[id] || PLAATJES.ster)[1]}</svg>`;
export const plaatje = (taak) => teken(taak.plaatje || raad(taak.naam));

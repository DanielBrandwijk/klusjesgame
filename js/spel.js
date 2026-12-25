// Het spel: paleiskamer, turnzaal en voetbalveld, met oefenbeurten, keuzes en vlekken.
import * as api from './api.js';
import { lees, bewaar as onthoud, meld } from './hulp.js';
import { haalAlles, afdruk, volg } from './gegevens.js';
import { aantalStickers, speelruimte } from './regels.js';
import { minuut } from './datum.js';
import { CATALOGUS, SLOTNAAM, opties, opSlot, juryCijfers, showMedaille, tussenstand, wedstrijd, strafserie, ruimteVan, grensMet } from './spelregels.js';
import { HOUDING, mengH, zacht, heupHoogte, skelet, rolTabel, uitTabel, vloeiend, ZIJ } from './lijf.js';
import { REEKS3, SPRONGEN3, eigenTruc, EIGEN } from './turn3.js';
import { TURNSHOWS, TOERNOOIEN } from './shows.js';
import { LESSEN3, truc3 } from './voetbal3.js';
import { kamers2, dingen2, pony, PAS_PONY } from './kamers2.js';
import { kamers3, dingen3 } from './kamers3.js';
import { kamers4, dingen4 } from './kamers4.js';
import { kamers5, dingen5 } from './kamers5.js';
import { maken } from './maken.js';
import { feest as samenfeest, thema } from './feest.js';
import { kanLezen, vanzelf, zetVanzelf, zeg, zwijg, LUID } from './stem.js';
import { houdBij } from './versie.js';
import { samenspel, SPELEN } from './samen.js';
import { samenwerk } from './samenwerk.js';
import { album, bekerTitel, briefje, envelop } from './album.js';
import { race, racekaart } from './race.js';
import { slapen } from './slapen.js';
import { tribune, ouderLook } from './ouders.js';
import { post } from './post.js';
import { plaatje as taakplaatje } from './plaatjes.js';
import { STIJL, motief, klem, mix, K, licht, donker, rh, boog, pen, laag, wisLagen, wisHouding, figuur, uiterlijk } from './figuur.js';

const $=i=>document.getElementById(i),PI=Math.PI,{sin,cos,abs,min,max,random,hypot}=Math;
let kid=null,inr={},ik=null; // kind, inrichting en hoe het figuur eruitziet
const aan=slot=>(inr.aan||{})[slot]||'';
const heeft=id=>kid.gekozen.includes(id)&&!(inr.uit||[]).includes(id);
let hoed=''; // uit de verkleedkist, tot het spel dichtgaat
let samen={};let kids=[],ouders=[],gast=null; // gast = het eigen kind, zolang het bij het andere kind op bezoek is
let versie=0; // telt op bij andere kleren, dan worden de plaatjes opnieuw getekend
const kleed=()=>{versie++;ik=uiterlijk(kid.wereld,inr);if(kid.wereld==='paleis')ik.hoed=gast?'':hoed;else if(kid.stand.level>=15)ik.strepen=1};
const mij=()=>gast?gast.ik:ik;
/* opslaan gebeurt na elkaar, zodat een oude stand nooit een nieuwe overschrijft */
let rij=Promise.resolve();
const sla=werk=>{rij=rij.then(werk).catch(fout)};
const bewaar=()=>{if(gast)return;const p=JSON.parse(JSON.stringify(inr));sla(()=>api.wijzig('kg_spel','kind_id=eq.'+kid.id,{inrichting:p}))};
function fout(e){if(e.uitgelogd||!api.ingelogd()){location.replace('./');return}meld(e.message,true)}

/* ---- geluid ---- */
let ac=null,stil=!!lees('stil');
/* voorlezen, alleen als dat op deze telefoon aan staat */
const voor=(...t)=>{if(!stil&&vanzelf())zeg(...t)};
function toon(f,d=.12,na=0,soort='triangle'){
  if(stil)return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
    const t=ac.currentTime+na,o=ac.createOscillator(),g=ac.createGain();
    o.type=soort;o.frequency.value=f;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}
}
const juich=()=>[523,659,784,1047].forEach((f,i)=>toon(f,.22,i*.09));

/* ---- tekenhulpjes ---- */
function rond(c,x,y,r,k){c.fillStyle=k;c.beginPath();c.arc(x,y,max(0,r),0,7);c.fill()}
function lijn(c,p,k,b){c.strokeStyle=k;c.lineWidth=b;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}
let snip=[];
const feest=(x,y,n=50)=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;for(let i=0;i<n;i++)snip.push({x,y,vx:(random()-.5)*420,vy:-random()*420-60,l:1.5,k:['#ffc93c','#e64980','#4dabf7','#51cf66','#fff'][i%5]})};
function snippers(c,dt){snip=snip.filter(s=>(s.l-=dt)>0);for(const s of snip){s.vy+=700*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;c.save();c.translate(s.x,s.y);c.rotate(s.l*9);c.fillStyle=s.k;c.fillRect(-5,-3,10,6);c.restore()}}
function beker(P,x,y,s,m){
  const k=['','#c77b43','#b8c2d0',K.goud][m],q=(a,b)=>[x+a*s,y+b*s];
  P.b([q(-20,-62),q(-36,-58),q(-32,-36),q(-14,-30)],6*s,k);P.b([q(20,-62),q(36,-58),q(32,-36),q(14,-30)],6*s,k);
  P.v(`M ${x-24*s} ${y-70*s} L ${x+24*s} ${y-70*s} Q ${x+22*s} ${y-26*s} ${x} ${y-22*s} Q ${x-22*s} ${y-26*s} ${x-24*s} ${y-70*s} Z`,k);
  P.v(rh(x-4*s,y-24*s,8*s,14*s,2),k);P.v(rh(x-18*s,y-12*s,36*s,12*s,3),donker(k,.25));
}
const tip=t=>{if($('tip').textContent!==t)$('tip').textContent=t};

/* ---- leerlijn en oefenbeurten ---- */
const OP='De oefenbeurten zijn op. Met een klusje krijg je er weer een.';
const beurtTekst=()=>`${kid.beurten} ${kid.beurten===1?'oefenbeurt':'oefenbeurten'}`;
let net=null; // de oefening die zojuist gelukt is
const leer=(items,nodig)=>{
  const keer=id=>(kid.oefeningen[id]||{}).gelukt||0,gelukt=i=>keer(items[i].id),slot=i=>opSlot(items,i,kid.stand.level,keer,nodig),open=i=>!slot(i);
  return{items,nodig,gelukt,open,
    tel(i){const id=items[i].id,o=kid.oefeningen[id]=kid.oefeningen[id]||{gelukt:0,best:0};o.gelukt++;net=id},
    /* wat er nog moet gebeuren voor de volgende oefening */
    volgende(i){const r=items[i+1]&&slot(i+1),n=items[i+1]&&items[i+1].naam;if(!r||items[i].show&&r.startsWith('eerst'))return'';return r.startsWith('eerst')?`Nog ${max(1,nodig-gelukt(i))} keer, dan gaat ‘${n}’ open.`:`${n} komt ${r.startsWith('hoofdstuk')?'in ':''}${r}.`},
    toon(spel,kop,uitleg){
      let nuNr=0;items.forEach((_,i)=>{if(open(i))nuNr=i});const kan=spel.over>0||kid.beurten>0;
      $('kk').textContent=kop;$('ku').textContent=kan?`${uitleg} Je hebt nog ${spel.over?`${spel.over} keer over`:beurtTekst()}.`:OP;
      $('sprongen').replaceChildren(...items.map((q,i)=>{const b=document.createElement('button'),n=document.createElement('span'),t=document.createElement('i'),g=min(nodig,gelukt(i)),r=slot(i);
        b.className='sprong'+(i===nuNr&&kan?' nu':'')+(r?' dicht':'');b.disabled=!!r||!kan;n.textContent=`${i+1}. ${q.naam}`;t.textContent=r||(q.show?['','brons','zilver','goud'][(kid.oefeningen[q.id]||{}).best||0]:'★'.repeat(g)+'☆'.repeat(nodig-g));if(q.show){t.className='woord';if(!kid.beurten)b.disabled=true}
        /* een kopje per hoofdstuk; hoofdstukken die nog ver weg zijn blijven dicht */
        const h=Math.ceil((q.vanaf||1)/10),vorig=i?Math.ceil((items[i-1].vanaf||1)/10):0;if(h!==vorig)b.dataset.h='Hoofdstuk '+h;b.hidden=h>Math.ceil(kid.stand.level/10)+1;
        b.append(n,t);b.onclick=()=>spel.speel(i);return b}));
      voor(kop,$('ku').textContent);$('uitslag').hidden=true;$('keuze').hidden=false;const hier=$('sprongen').querySelector('.nu');if(hier)hier.scrollIntoView({block:'center'});
    }}
};
let bezig=false;
/* een beurt is 3 keer turnen of 1 voetbaloefening */
async function starten(spel,i){
  if(bezig)return;
  const groot=spel.L.items[i].show; // een show of toernooi kost een hele beurt
  if(groot||!spel.over){
    if(dicht())return naarBed(); // de speeltijd is op; een beurt die al loopt mag wel af
    bezig=true;
    try{await rij;kid.beurten=await api.rpc('kg_beurt',{p_kind:kid.id});if(!groot)spel.over=spel.per}
    catch(e){if(/beurten/.test(e.message))kid.beurten=0;fout(e);if(api.ingelogd())spel.kies();return}
    finally{bezig=false}
    if(nu!==spel)return;
  }
  if(!groot)spel.over--;spel.zet(i);voor(spel.L.items[i].naam,$('tip').textContent);
}

/* ================= PALEIS ================= */
const BEHANG={'':['#f59ac0','#f8b2d0','#e23a78'],'behang-paars':['#a58bea','#b8a2f2','#6a3fd0'],'behang-mint':['#7fd3c6','#97e0d4','#0f9d8a'],'behang-geel':['#ffd071','#ffdc93','#e8891a'],'behang-blauw':['#8cc4f5','#a8d5fb','#2f6fd0'],'behang-koraal':['#ff9a85','#ffb3a1','#d9482f']};
const VLOER={'':['#c67b4e','#b56a40'],'vloer-lila':['#efe6fa','#d5c4ea'],'vloer-paars':['#8d5a94','#7a4a82'],'vloer-mint':['#cdeee4','#a9d9cb'],'vloer-roze':['#ffd9e6','#f5b6cc']};
const STOF=[[165,478],[350,556],[640,486],[540,556],[900,520]];
function stofwolk(P,x,y,t){
  P.grond(x,y+3,26,6);const z=sin(t*2+x)*1.5;
  for(const q of[[-16,-7,11],[16,-7,11],[0,-12,16],[-8,-4,10],[9,-4,10]])P.e(x+q[0],y+q[1]+z*.4,q[2],q[2]*.85,'#a79fae',{plat:1});
  for(const e of[-5,5])P.e(x+e,y-13+z*.4,2.2,3,K.ink,{plat:1,egaal:1});P.b([[x-4,y-6],[x,y-8],[x+4,y-6]],1.6,K.ink,{plat:1});
}
/* ---- kamers: open vanaf een level, dicht als het level zakt ---- */
const deur=(P,k,x,tekst)=>{k.save();k.translate(x-815,0);
  P.v(boog(752,168,126,206),K.goud);P.v(boog(763,181,104,193),'#8a4f2b',{diep:.4});P.b([[815,186],[815,372]],3,'#5f3319',{plat:1});for(const x of[773,823])for(const y of[232,302])P.v(rh(x,y,34,56,6),'#a5663a',{diep:.4});P.e(805,296,5,5,K.goud);P.e(825,296,5,5,K.goud);
  P.v(rh(752,126,126,34,12),K.wit);k.fillStyle=K.ink;k.font='800 20px "Baloo 2",sans-serif';k.textAlign='center';k.fillText(tekst,815,150);k.restore()};
const vloerLijnen=(P,B,k)=>{for(let i=-6;i<B/40;i++)P.b([[B/2+(i*75-B/2)*.75,374],[i*105-210,700]],2.5,k,{plat:1});for(const y of[395,430,480,550,630])P.b([[0,y],[B,y]],2.5,k,{plat:1})};
const uitzicht=(P,k,d,x,y,w,h,licht_)=>{k.save();k.clip(new Path2D(d));P.v(rh(x,y,w,h),licht_?K.lucht:'#1d2466',{plat:1});
  if(licht_){P.e(x+w*.72,y+h*.24,w*.1,w*.1,K.goud,{plat:1});P.e(x+w*.3,y+h*.3,w*.17,w*.06,K.wit,{plat:1})}else{P.e(x+w*.7,y+h*.25,w*.1,w*.1,'#fff3bf',{plat:1});for(const q of[[.2,.2],[.45,.35],[.3,.55]])P.ster(x+w*q[0],y+h*q[1],4,'#ffffff',{plat:1})}
  P.e(x+w*.2,y+h*1.08,w*.55,h*.32,licht_?K.groen:'#23604f',{plat:1});P.e(x+w*.85,y+h*1.1,w*.5,h*.28,licht_?K.groen2:'#17483f',{plat:1});k.restore()};
const KAMERS={
  slaap:{naam:'Slaapkamer',de:'de slaapkamer',vanaf:1,B:1200,deur:[815,'Turnzaal'],lamp:[450]},
  bad:{naam:'Badkamer',de:'de badkamer',vanaf:3,B:900,deur:[790,'Slaapkamer'],lamp:[450],teken(P,k,licht_){
    P.v(rh(0,0,900,372),'#a9dfee',{plat:1});for(let y=20;y<372;y+=44)for(let x=(y/44|0)%2*30-60;x<900;x+=60)P.v(rh(x+2,y+2,56,40,5),(x*7+y*3)%11<2?'#8fd0e6':'#c3ebf5',{plat:1});
    P.v(rh(0,262,900,14),K.wit,{diep:.4});P.v(rh(0,276,900,98),'#6fbfdc',{plat:1});for(let x=14;x<900;x+=74)P.v(rh(x,288,60,76,6),'#86cde6',{diep:.3});
    P.v(rh(0,372,900,340),'#f4fbff');for(let i=0;i<5;i++){const y=[374,404,446,506,592][i],h=[30,42,60,86,108][i],w=[62,74,90,112,140][i];for(let j=-8;j<9;j++)if((i+j)%2===0)P.v(rh(450+j*w,y,w,h),'#bfe4f0',{plat:1})}
    P.v(rh(0,0,900,16),K.goud);
    P.e(200,150,74,74,K.goud);k.save();const d='M 262 150 A 62 62 0 1 1 138 150 A 62 62 0 1 1 262 150 Z';uitzicht(P,k,d,138,88,124,124,licht_);k.restore();P.b([[200,90],[200,210]],5,K.goud,{plat:1});P.b([[140,150],[260,150]],5,K.goud,{plat:1});
    P.v(rh(570,150,130,12,4),K.hout);[[588,K.rood2,34],[616,K.jurk2,26],[642,K.goud,38],[672,K.groen,28]].forEach(q=>{P.v(rh(q[0]-9,150-q[2],20,q[2],6),q[1]);P.v(rh(q[0]-4,143-q[2],10,8,2),K.wit)});
    deur(P,k,790,'Slaapkamer')}},
  bal:{naam:'Balzaal',de:'de balzaal',vanaf:5,B:1100,deur:[985,'Slaapkamer'],lamp:[290,690],teken(P,k,licht_){
    P.v(rh(0,0,1100,372),'#f6dfa4',{plat:1});P.v(rh(0,300,1100,74),'#e9c77b',{plat:1});for(let x=20;x<1100;x+=92)P.v(rh(x,312,76,48,5),'#f3d998',{diep:.3});
    for(const x of[130,410,690]){P.v(boog(x-8,66,136,246),K.goud);const d=boog(x,76,120,232);uitzicht(P,k,d,x,60,120,250,licht_);P.b([[x+60,80],[x+60,306]],5,K.goud,{plat:1});P.b([[x,190],[x+120,190]],5,K.goud,{plat:1});
      P.v(`M ${x-26} 52 L ${x+44} 52 Q ${x+20} 160 ${x-14} 214 L ${x-10} 322 L ${x-30} 322 Z`,'#c2255c');P.v(`M ${x+146} 52 L ${x+76} 52 Q ${x+100} 160 ${x+134} 214 L ${x+130} 322 L ${x+150} 322 Z`,'#c2255c');P.v(`M ${x-32} 46 L ${x+152} 46 L ${x+152} 66 Q ${x+106} 94 ${x+60} 66 Q ${x+14} 94 ${x-32} 66 Z`,'#e64980')}
    for(const x of[48,338,618,888]){P.v(rh(x-17,44,34,326,4),'#fffaf0');for(const e of[-7,1])P.b([[x+e,70],[x+e,350]],2.5,'#e5d9c2',{plat:1});P.v(rh(x-26,34,52,18,5),K.goud);P.v(rh(x-26,354,52,18,5),K.goud)}
    P.v(rh(0,372,1100,340),'#a86a3c');vloerLijnen(P,1100,'#935a30');P.v(rh(0,0,1100,16),K.goud);
    deur(P,k,985,'Slaapkamer')}},
  keuken:{naam:'Keuken',de:'de keuken',vanaf:7,B:900,deur:[790,'Slaapkamer'],lamp:[450],teken(P,k,licht_){
    P.v(rh(0,0,900,372),'#d9efc4',{plat:1});for(let x=0;x<900;x+=60)P.v(rh(x,0,30,372),'#e6f6d6',{plat:1});P.v(rh(0,322,900,54),K.wit,{diep:.5});
    P.v(rh(0,372,900,340),'#f2e3cd');for(let i=0;i<5;i++){const y=[374,404,446,506,592][i],h=[30,42,60,86,108][i],w=[62,74,90,112,140][i];for(let j=-8;j<9;j++)if((i+j)%2===0)P.v(rh(450+j*w,y,w,h),'#e2866b',{plat:1})}
    P.v(rh(0,0,900,16),K.goud);
    P.v('M 78 196 L 202 196 L 178 140 L 102 140 Z','#c9d3ea');P.v(rh(112,16,56,126,4),'#dfe6f5');P.v(rh(74,192,132,14,5),K.goud);
    P.v(rh(368,96,164,138,10),K.wit);uitzicht(P,k,rh(378,106,144,118,5),378,106,144,118,licht_);P.b([[450,106],[450,224]],6,K.wit,{plat:1});P.b([[378,165],[522,165]],6,K.wit,{plat:1});P.v('M 360 90 L 540 90 L 540 108 Q 525 128 510 108 Q 495 128 480 108 Q 465 128 450 108 Q 435 128 420 108 Q 405 128 390 108 Q 375 128 360 108 Z',K.rood2);
    P.v(rh(574,150,140,12,4),K.hout);for(const[i,x]of[590,624,658,692].entries()){P.v(rh(x-12,120,26,30,6),[K.blauw,K.rood2,K.goud,K.groen][i]);P.e(x+1,119,13,4,licht([K.blauw,K.rood2,K.goud,K.groen][i],.4),{plat:1})}
    P.b([[580,176],[710,176]],4,'#c9d3ea');for(const x of[600,640,680]){P.b([[x,178],[x,206]],4,'#aeb9d3');P.e(x,216,11,12,'#aeb9d3')}
    deur(P,k,790,'Slaapkamer')}},
  ...kamers2({deur,vloerLijnen,uitzicht}),...kamers3({deur,vloerLijnen,uitzicht}),...kamers4({deur,vloerLijnen,uitzicht}),...kamers5({deur,vloerLijnen,uitzicht})
};
const kamerOpen=n=>kid.stand.level>=KAMERS[n].vanaf;
const mijnKamers=()=>Object.entries(KAMERS).filter(([,q])=>!q.terug&&(q.w||'paleis')===kid.wereld),thuis=()=>kid.wereld==='paleis'?'slaap':'kleedkamer';
/* door de sterrenkijker: planeet met ring, maan en sterrenhoop */
function sterrenbeeld(P,x,y,r,t){
  const c=P.c;c.save();P.e(x,y,r+14,r+14,K.goud);c.beginPath();c.arc(x,y,r,0,7);c.clip();P.v(rh(Math.round(x-r),Math.round(y-r),Math.ceil(2*r)+1,Math.ceil(2*r)+1),'#141a52',{plat:1});
  for(let i=0;i<40;i++){const a=i*2.4,q=r*Math.sqrt((i+.5)/40);P.e(x+cos(a)*q,y+sin(a)*q,1.4+i%3*.7,1.4+i%3*.7,'#ffffff',{plat:1,egaal:1})}
  c.translate(x+(t%4-2)*8,y);const n=Math.floor(t/4)%3;
  if(n===0){c.rotate(-.35);c.lineWidth=r*.09;c.strokeStyle='#f4d9a0';c.beginPath();c.ellipse(0,0,r*.72,r*.2,0,PI,2*PI);c.stroke();P.e(0,0,r*.4,r*.4,'#e8b45c');for(const q of[-.16,.02,.2])P.b([[-r*.33,r*q],[r*.33,r*q]],r*.045,'#d39a45',{plat:1});c.lineWidth=r*.09;c.strokeStyle='#f4d9a0';c.beginPath();c.ellipse(0,0,r*.72,r*.2,0,0,PI);c.stroke()}
  if(n===1){P.gloed(0,0,r*.9,'#fff3bf',.4);P.e(0,0,r*.55,r*.55,'#e9e6da');for(const q of[[-.2,-.2,.12],[.18,.05,.16],[-.1,.28,.1],[.25,-.28,.07],[-.36,.06,.06]])P.e(r*q[0],r*q[1],r*q[2],r*q[2]*.9,'#cfcabb',{plat:1})}
  if(n===2)for(let i=0;i<9;i++){const a=i*2.4,q=r*.13*Math.sqrt(i*2.6);P.gloed(cos(a)*q,sin(a)*q,30,'#9fc4ff',.8);P.e(cos(a)*q,sin(a)*q,4,4,'#ffffff',{plat:1,egaal:1})}
  c.restore();
}
/* wat er beweegt aan de spullen van hoofdstuk 2, bovenop het vaste plaatje */
function beweeg(P,d,S){
  const c=P.c,t=S.t,doet=S.p.doet;
  if(d.id==='schommel'){const op=doet==='schommel',a=(op?.62*min(1,S.p.dt/3):.03)*sin(t*2.5);c.save();c.translate(0,-186);c.rotate(-a);for(const e of[-22,22])P.b([[e,0],[e,132]],3.5,'#d9b98a',{plat:1});P.v(rh(-30,130,60,9,4),K.rood);
    if(op)figuur(c,0,177,.95,{look:mij(),houding:{blij:1,smal:1,a:[2.7,.2,-2.7,-.2],b:[1.2+a*.7,-.9+a*1.1,1.05+a*.7,-.8+a*1.1],zwaai:-a*.4}});c.restore()}
  if(d.id==='fontein')for(let i=0;i<14;i++){const k=(t*.9+i/14)%1,e=i%2?1:-1,u=30+i%4*9;P.e(e*u*k,-112-136*k*(1-k)+k*k*76,3.4,4.4,'#d9f4ff',{plat:1,egaal:1})}
  if(d.id==='vlinders')for(let i=0;i<4;i++){const a=t*(.7+i*.13)+i*1.7,x=cos(a)*46,y=-66+sin(a*1.7)*26,w=abs(sin(t*11+i));for(const e of[-1,1])P.e(x+e*5*w,y,6*w+1,8,[K.rood2,K.goud,K.blauw,K.jurk2][i],{plat:1,rot:e*.4});P.b([[x,y-6],[x,y+6]],2,K.ink,{plat:1})}
  if(d.id==='planeten')['#e2684a','#4db5f0','#e8c27a'].forEach((k,i)=>{const a=t*(1.3-i*.32)+i*2,q=30+i*15;c.strokeStyle='#ffd98a88';c.lineWidth=1.5;c.beginPath();c.ellipse(0,-82,q,q*.32,0,0,7);c.stroke();P.e(cos(a)*q,-82+sin(a)*q*.32,5+i*1.5,5+i*1.5,k)});
  if(d.id==='prijzenkast'){const best=id=>(kid.oefeningen[id]||{}).best||0;c.textAlign='center';c.font='700 13px "Baloo 2",sans-serif';
    for(const[x,id,naam]of[[-72,'toernooi','Toernooi'],[72,'bekertoernooi','Bekertoernooi']]){const m=best(id);c.globalAlpha=m?1:.22;beker(P,x,-166,1,m||2);c.globalAlpha=1;c.fillStyle='#fff';c.fillText(naam,x,-140)}
    LESSEN.slice(0,16).filter(q=>!q.show).forEach((q,i)=>{const m=best(q.id),x=-124+i%7*41.3,y=i<7?-112:-38,k=['#3a4b7a','#c77b43','#c3ccd9',K.goud][m];if(m)for(const e of[-1,1])P.b([[x+e*6,y-16],[x,y-4]],5,e<0?K.rood:K.blauw,{plat:1});P.e(x,y+4,11,11,k,{plat:!m});if(m)P.ster(x,y+4,6,'#ffffff',{plat:1})})}
  if(d.bekers){const best=id=>(kid.oefeningen[id]||{}).best||0,l=kid.wereld==='paleis'?SPRONGEN:LESSEN,B=l.filter(q=>q.show),M=l.filter(q=>!q.show),per=Math.ceil(M.length/3);
    B.forEach((q,i)=>{const m=best(q.id);c.globalAlpha=m?1:.2;beker(P,-205+(i+.5)*410/B.length,-222,.78,m||2);c.globalAlpha=1});
    M.forEach((q,i)=>{const m=best(q.id),x=-205+(i%per+.5)*410/per,y=-178+Math.floor(i/per)*70;if(m)for(const e of[-1,1])P.b([[x+e*5,y-15],[x,y-4]],4,e<0?K.rood:K.blauw,{plat:1});P.e(x,y+4,9.5,9.5,['#4a3440','#c77b43','#c3ccd9',K.goud][m],{plat:!m});if(m)P.ster(x,y+4,5,'#ffffff',{plat:1})})}
  if(d.leef)d.leef(P,S);
  if(d.id==='douche'&&doet==='douche'){figuur(c,0,-40,1.02,{look:{...mij(),shirt:0,kous:0,schoen:0,nr:0,arm:0},houding:{blij:1,a:[2.5+sin(t*6)*.2,.6,-2.5-sin(t*6)*.2,-.6]}});for(let i=0;i<12;i++){const k=(t*1.6+i/12)%1;P.b([[-22+i*4,-176+k*70],[-22+i*4,-168+k*70]],2.4,'#e4f8ff',{plat:1})}}
}
/* spullen waar je in of op meebeweegt: plek, grootte, en eventueel de rand waar je achter staat */
const BINNEN={luchtballon:{x:0,y:-14,s:1,rand:-60},tapijt:{x:0,y:4,s:1.05,zit:1},bezem:{x:-8,y:-20,s:1,zit:1},helikopter:{x:-44,y:-22,s:.66,rand:-50},liaan:{x:0,y:4,s:1,hang:1}};
const PRINS={huid:K.huid2,haar:'#34204a',kapsel:'kort',shirt:'#2f6fd0',lang:1,broek:'#24407c',schoen:'#34204a',kroon:'goud'};
/* een briefje van papa of mama ligt op de vloer van de eigen kamer */
const BRIEF={id:'brief',vast:1,x:338,y:550,w:84,h:62,teken(P){envelop(P,0,-28,1)},leef(P,S){P.gloed(0,-28,74+sin(S.t*3)*8,'#fff3b0',.7);for(let i=0;i<3;i++){const k=(S.t*.5+i/3)%1;P.c.globalAlpha=sin(PI*k);P.ster(-32+i*32,-52-k*26,5,K.goud,{plat:1});P.c.globalAlpha=1}}};
const paleis={
  kamer:'slaap',get B(){return KAMERS[this.kamer].B},cam:0,volg:true,licht:true,schuif:false,t:0,
  p:{x:300,y:470,kijk:1,doel:null,doet:null,dt:0},hart:[],
  get dingen(){const l=this.alle.filter(d=>(d.in||'slaap')===this.kamer&&(d.basis||d.in||heeft(d.id)));return!gast&&kid.briefjes.length&&this.kamer===thuis()?[...l,BRIEF]:l},
  alle:[
    ...dingen2,...dingen3,...dingen4,...dingen5,
    {id:'kast',basis:1,x:95,y:392,w:110,h:200,teken(P){P.v(rh(-55,-190,110,186,10),'#fff3e2');P.v(rh(-47,-178,44,162,7),'#ffdcb5',{diep:.4});P.v(rh(3,-178,44,162,7),'#ffdcb5',{diep:.4});for(const x of[-25,25])P.ster(x,-120,10,K.rood2,{plat:1});P.e(-9,-92,4.5,4.5,K.goud);P.e(9,-92,4.5,4.5,K.goud);P.v('M -60 -184 L -60 -196 Q -32 -196 -22 -210 Q 0 -232 22 -210 Q 32 -196 60 -196 L 60 -184 Z',K.goud);P.e(0,-206,7,7,K.rood);P.v(rh(-52,-6,16,9,3),K.goud);P.v(rh(36,-6,16,9,3),K.goud)}},
    {id:'bed',basis:1,x:245,y:440,w:200,h:135,teken(P){P.v('M -104 0 L -104 -106 Q -104 -136 -92 -136 Q -80 -136 -80 -106 L -80 0 Z',K.goud);P.e(-92,-138,8,8,K.rood);P.v(rh(84,-74,18,74,8),K.goud);P.e(93,-78,7,7,K.rood);P.v(rh(-88,-46,178,32,8),'#ffffff');P.v(rh(-82,-68,52,28,13),'#ffd9e8')},
      voor(P){P.v('M -30 -56 Q -28 -66 -16 -66 L 74 -66 Q 88 -66 88 -54 L 88 -18 Q 74 -10 60 -17 Q 44 -9 30 -17 Q 14 -9 0 -17 Q -16 -9 -30 -17 Z',K.rood);P.v(rh(-32,-68,122,16,8),'#ffd0e2');for(let i=0;i<4;i++)P.ster(-8+i*26,-36,6,K.rood2,{plat:1})}},
    {id:'spiegel',x:420,y:395,w:86,h:170,teken(P){P.b([[-24,0],[0,-34],[24,0]],8,'#d99a1c');P.e(0,-96,45,70,K.goud);P.e(0,-96,35,60,'#c4ecfb',{diep:.3});P.b([[-14,-108],[10,-136]],7,'#ffffff',{plat:1});P.b([[-10,-84],[18,-116]],4,'#ffffff',{plat:1});P.e(0,-168,9,9,K.rood)}},
    {id:'kleed',basis:1,x:480,y:500,w:210,h:50,plat:1,teken(P){P.e(0,-22,105,27,K.jurk);P.e(0,-22,92,22,K.goud,{plat:1});P.e(0,-22,83,18,K.rood,{plat:1});P.e(0,-22,38,8,K.rood2,{plat:1})}},
    {id:'troon',x:600,y:425,w:104,h:172,teken(P){P.v('M -44 -4 L -44 -112 Q -44 -142 -24 -146 Q 0 -166 24 -146 Q 44 -142 44 -112 L 44 -4 Z',K.goud);P.v('M -32 -56 L -32 -110 Q -30 -130 0 -136 Q 30 -130 32 -110 L 32 -56 Z',K.rood,{diep:.4});for(const q of[[-15,-104],[15,-104],[0,-86]])P.e(q[0],q[1],3,3,K.goud,{egaal:1});P.v(rh(-40,-62,80,20,9),K.rood2);P.v(rh(-52,-82,15,82,6),K.goud);P.v(rh(37,-82,15,82,6),K.goud);P.v(rh(-44,-44,88,16,5),K.goud);P.e(0,-152,9,9,K.blauw)}},
    {id:'plant',x:690,y:400,w:80,h:130,teken(P){for(const a of[-1.05,-.6,.6,1.05,-.25,.25]){P.c.save();P.c.translate(0,-42);P.c.rotate(a);P.v('M 0 4 C -17 -22 -14 -58 0 -82 C 14 -58 17 -22 0 4 Z',abs(a)<.5?K.groen:K.groen2);P.b([[0,-4],[0,-62]],1.6,licht(K.groen,.3),{plat:1});P.c.restore()}P.v('M -26 -46 L 26 -46 L 18 0 L -18 0 Z',K.blauw);P.v(rh(-29,-52,58,13,6),licht(K.blauw,.2))}},
    {id:'hond',x:450,y:562,w:92,h:74,dier:1,teken(P){const k='#b9793f';P.b([[34,-26],[50,-40],[46,-54]],8,k);P.v('M -22 -40 Q 38 -46 38 -22 L 38 -2 L 26 -2 L 24 -14 L -6 -14 L -8 -2 L -20 -2 Z',k);P.e(-26,-46,20,18,k);P.v('M -14 -62 Q 2 -58 -2 -34 Q -12 -34 -16 -48 Z',donker(k,.3));P.v('M -38 -62 Q -52 -56 -48 -34 Q -38 -36 -36 -48 Z',donker(k,.3));P.e(-28,-38,10,8,'#ffffff',{plat:1});P.e(-28,-42,4,3,K.ink,{plat:1,egaal:1});for(const e of[-34,-20])P.e(e,-50,2.6,3.6,K.ink,{plat:1,egaal:1});P.b([[-20,-29],[-10,-26]],5,K.rood,{plat:1})}},
    {id:'konijn',x:985,y:505,w:56,h:76,dier:1,teken(P){const k='#f4ecf4';P.e(18,-14,8,8,'#ffffff');P.e(2,-18,20,18,k);for(const e of[-14,0]){P.e(e,-66,5.5,17,k,{rot:e?-.12:.12});P.e(e,-65,2.6,11,'#ffb9d0',{plat:1,egaal:1,rot:e?-.12:.12})}P.e(-7,-40,17,15,k);for(const e of[-13,-1])P.e(e,-42,2.5,3.6,K.ink,{plat:1,egaal:1});P.e(-7,-36,2.8,2.1,K.rood2,{plat:1,egaal:1});P.e(-6,-2,9,4,k);P.e(12,-2,9,4,k)}},
    {id:'beer',x:215,y:540,w:64,h:72,dier:1,teken(P){const k='#c98a52';for(const e of[-1,1]){P.e(e*15,-60,8,8,k);P.e(e*15,-60,4,4,licht(k,.5),{plat:1});P.e(e*20,-26,8,11,k,{rot:-e*.5});P.e(e*15,-6,11,8,k);P.e(e*15,-6,5,4,licht(k,.5),{plat:1})}P.e(0,-22,19,19,k);P.e(0,-20,11,12,licht(k,.45),{plat:1});P.e(0,-48,20,17,k);P.e(0,-43,9,7,licht(k,.5),{plat:1});P.e(0,-46,3.4,2.6,K.ink,{plat:1,egaal:1});for(const e of[-8,8])P.e(e,-52,2.5,3.3,K.ink,{plat:1,egaal:1});P.v('M 0 -31 L -10 -37 L -10 -25 Z M 0 -31 L 10 -37 L 10 -25 Z',K.rood)}},
    {id:'bloemen',x:500,y:392,w:60,h:112,teken(P){for(const q of[[-20,-82],[0,-98],[20,-84],[-9,-70],[11,-68]])P.b([[0,-40],[q[0]*.6,(q[1]-40)/2],q],3,K.groen2,{plat:1});P.v('M -16 -48 L 16 -48 Q 26 -20 14 0 L -14 0 Q -26 -20 -16 -48 Z',K.blauw);P.v(rh(-18,-54,36,9,4),licht(K.blauw,.35));[[-20,-82,K.rood2],[0,-98,K.goud],[20,-84,K.jurk2],[-9,-70,'#ffffff'],[11,-68,K.rood]].forEach(q=>{for(let i=0;i<6;i++)P.e(q[0]+cos(i*1.047)*7,q[1]+sin(i*1.047)*7,5,5,q[2],{plat:1});P.e(q[0],q[1],4.5,4.5,'#ffe9a6',{plat:1,egaal:1})})}},
    {id:'piano',x:1090,y:430,w:170,h:128,teken(P){const k='#6b3a8c';P.v(rh(-84,-122,168,72,8),k);P.v(rh(-74,-112,148,36,5),licht(k,.2),{diep:.3});P.v(rh(-40,-110,80,30,3),'#fff6e0',{diep:.3});for(const y of[-102,-94,-86])P.b([[-34,y],[34,y]],1.5,'#8d7aa0',{plat:1});P.v(rh(-86,-56,172,24,5),donker(k,.15));P.v(rh(-78,-54,156,16,2),'#ffffff',{plat:1});for(let i=0;i<15;i++){P.b([[-68+i*10.4,-54],[-68+i*10.4,-38]],1,'#b9a8c9',{plat:1});if(i%7!==2&&i%7!==6)P.v(rh(-71+i*10.4,-54,6,9),K.ink,{plat:1})}for(const x of[-80,68])P.v(rh(x,-34,12,34,4),k);P.v(rh(-60,-34,120,22,3),donker(k,.3));P.v(rh(-34,-20,68,10,5),K.rood);for(const x of[-28,20])P.v(rh(x,-12,8,12,2),K.goud)}},
    {id:'boekenkast',x:960,y:392,w:104,h:180,teken(P){P.v(rh(-52,-176,104,174,8),K.hout);for(let r=0;r<3;r++){const y=-164+r*54;P.v(rh(-44,y,88,46,3),donker(K.hout,.35),{plat:1});let x=-42;[12,9,14,10,13,9,11].forEach((w,i)=>{const h=30+((i*7+r*5)%13);if(x+w<44&&!(r===1&&i>4))P.v(rh(x,y+46-h,w-1,h,2),[K.rood,K.blauw,K.goud,K.groen,K.jurk2,K.rood2][(i+r*2)%6],{plat:1});x+=w});if(r===1)P.e(32,y+34,10,12,K.jurk,{plat:1})}P.v(rh(-56,-182,112,10,4),licht(K.hout,.15))}},
    {id:'hobbelpaard',x:1040,y:535,w:116,h:104,teken(P){const k='#fff3e2';P.b([[-54,-10],[0,8],[54,-10]],8,K.rood);for(const x of[-26,26])P.b([[x*.8,-36],[x,-6]],9,k);P.e(0,-46,34,17,k);P.v('M 14 -52 L 30 -92 Q 40 -104 52 -92 L 62 -78 Q 58 -68 48 -74 L 40 -40 Z',k);P.v('M 30 -96 Q 12 -84 16 -54 L 24 -56 L 34 -90 Z',K.rood2);P.b([[-32,-50],[-50,-44],[-48,-24]],9,K.rood2);P.e(46,-86,2.6,3.6,K.ink,{plat:1,egaal:1});P.v(rh(-16,-66,28,14,7),K.jurk);P.b([[50,-76],[26,-62]],2.5,K.goud,{plat:1})}},
    {id:'lamp',x:893,y:400,w:54,h:150,teken(P){P.b([[0,-6],[0,-112]],6,K.goud);P.e(0,-5,22,7,K.goud);P.ster(0,-122,27,'#ffe27a');P.gloed(0,-122,70,'#ffd56b',.7)}},
    /* badkamer */
    {id:'bad',in:'bad',x:200,y:450,w:200,h:100,teken(P){P.b([[-78,-60],[-78,-112],[-58,-118],[-50,-104]],8,K.goud);P.e(6,-66,96,17,'#dfeaf5');P.e(6,-64,84,12,'#8fd8f2',{plat:1})},
      voor(P){P.v('M -92 -66 Q 6 -44 104 -66 Q 104 -14 70 -10 L -58 -10 Q -92 -14 -92 -66 Z','#ffffff');P.b([[-92,-66],[6,-44],[104,-66]],8,'#ffffff');for(const x of[-54,66]){P.e(x,-6,11,8,K.goud)}for(const q of[[-40,-34],[0,-28],[42,-34]])P.ster(q[0],q[1],7,K.rood2,{plat:1})}},
    {id:'wastafel',in:'bad',x:420,y:395,w:90,h:226,teken(P){P.e(0,-178,42,48,K.goud);P.e(0,-178,34,40,'#d7f2fb',{diep:.3});P.b([[-12,-184],[8,-204]],6,'#ffffff',{plat:1});P.v('M -13 -66 L 13 -66 L 18 0 L -18 0 Z','#ffffff');P.v('M -46 -92 L 46 -92 Q 42 -58 0 -56 Q -42 -58 -46 -92 Z','#ffffff');P.e(0,-91,36,6,'#bfe4f0',{plat:1});P.b([[0,-92],[0,-112],[12,-112],[12,-104]],6,K.goud);P.v(rh(-40,-114,16,20,4),K.rood2);P.b([[-35,-114],[-40,-132]],3.5,K.blauw,{plat:1});P.b([[-29,-114],[-25,-131]],3.5,K.groen,{plat:1})}},
    {id:'wc',in:'bad',x:560,y:400,w:78,h:128,teken(P){P.v(rh(-30,-126,60,52,8),'#ffffff');P.e(0,-128,7,4,K.goud);P.v(rh(-25,-86,50,34,14),'#f3e3f3');P.v('M -34 -54 L 34 -54 Q 34 -24 16 -20 L 18 0 L -18 0 L -16 -20 Q -34 -24 -34 -54 Z','#ffffff');P.e(0,-54,37,10,'#ffffff');P.e(0,-54,25,5.5,'#9fd6e4',{plat:1});P.e(54,-76,11,11,'#ffffff');P.e(54,-76,4,4,'#d9c9b8',{plat:1})}},
    {id:'handdoek',in:'bad',x:672,y:392,w:70,h:112,teken(P){for(const e of[-32,32])P.b([[e,0],[e,-106]],6,K.goud);P.b([[-32,-104],[32,-104]],6,K.goud);P.v(rh(-24,-106,48,70,5),K.rood2);P.v(rh(-24,-52,48,7,2),'#ffffff',{plat:1});P.b([[-32,-22],[32,-22]],5,K.goud)}},
    {id:'eend',in:'bad',dier:1,x:345,y:540,w:56,h:52,teken(P){P.e(4,-14,24,15,'#ffd23f');P.v('M 20 -18 Q 34 -26 32 -34 Q 22 -30 12 -26 Z','#ffd23f');P.e(-10,-34,14,13,'#ffd23f');P.v('M -22 -36 L -34 -32 L -21 -28 Z','#ff8a2a');P.e(-13,-37,2.4,3.2,K.ink,{plat:1,egaal:1});P.e(8,-15,11,7,'#f5b81f',{plat:1})}},
    /* balzaal */
    {id:'dansvloer',in:'bal',plat:1,x:500,y:560,w:330,h:96,teken(P){P.e(0,-46,165,46,K.goud);P.e(0,-46,155,41,'#fff4d6',{plat:1});P.e(0,-46,118,30,'#f3a7c4',{plat:1});P.e(0,-46,108,27,'#fff4d6',{plat:1});P.c.save();P.c.translate(0,-46);P.c.scale(1,.27);P.ster(0,0,82,K.goud,{plat:1});P.c.restore()}},
    {id:'harp',in:'bal',x:240,y:405,w:104,h:166,teken(P){P.v(rh(-44,-12,86,12,5),K.goud);for(let i=0;i<8;i++)P.b([[-26+i*8,-18-i*7],[-26+i*8,-132+i*3.4]],1.4,'#8d6a1c',{plat:1});P.b([[36,-12],[38,-150]],11,K.goud);P.b([[-36,-14],[34,-82]],15,'#d99a1c');P.b([[-38,-20],[-46,-150],[36,-146]],11,K.goud);P.e(38,-154,9,9,K.rood)}},
    {id:'hapjes',in:'bal',x:800,y:425,w:150,h:142,teken(P){P.v('M -70 -62 L 70 -62 L 74 -4 Q 56 -12 37 -4 Q 18 -12 0 -4 Q -18 -12 -37 -4 Q -56 -12 -74 -4 Z','#ffffff');P.e(0,-62,71,11,'#fff3f8');P.v(rh(-34,-90,68,28,6),K.rood2);P.v(rh(-25,-112,50,24,6),'#fff6e4');P.v(rh(-16,-132,32,22,6),K.rood2);for(const q of[[-34,-88,68],[-25,-110,50],[-16,-130,32]])for(let i=0;i<5;i++)P.e(q[0]+q[2]*(i+.5)/5,q[1],q[2]/10,5,'#ffffff',{plat:1});P.e(0,-137,6,6,'#d92f3f');for(const x of[-56,54]){P.v(`M ${x-8} -92 L ${x+8} -92 L ${x+3} -76 L ${x-3} -76 Z`,'#ffcf5a');P.b([[x,-76],[x,-66]],2.5,'#c9d3ea',{plat:1})}}},
    /* keuken */
    {id:'fornuis',in:'keuken',x:140,y:395,w:112,h:140,teken(P){P.v(rh(-54,-92,108,90,8),'#ffffff');P.v(rh(-56,-98,112,12,4),'#5a6b8c');P.v(rh(-40,-62,80,48,7),'#34415e',{diep:.4});P.v(rh(-32,-54,64,32,5),'#ff9a4a',{plat:1});P.b([[-34,-69],[34,-69]],4,K.goud);for(let i=0;i<4;i++)P.e(-33+i*22,-79,5,5,K.rood);P.v(rh(-34,-130,50,32,7),K.rood);P.e(-9,-130,26,6,'#ffcf7a');P.b([[16,-118],[30,-118]],6,'#34415e');P.b([[-2,-130],[8,-152]],4,K.hout)}},
    {id:'koelkast',in:'keuken',x:262,y:392,w:90,h:186,teken(P){P.v(rh(-42,-184,84,180,12),'#8fd6ea');P.b([[-42,-118],[42,-118]],3,'#5fb3cc',{plat:1});P.b([[30,-172],[30,-132]],6,'#ffffff');P.b([[30,-104],[30,-52]],6,'#ffffff');P.v(rh(-28,-98,30,24,2),'#ffffff',{diep:.3});P.e(-18,-88,5,5,K.goud,{plat:1});P.v('M -26 -76 L -16 -86 L -4 -76 Z',K.groen,{plat:1});P.ster(-14,-150,9,K.rood2,{plat:1})}},
    {id:'gootsteen',in:'keuken',x:450,y:392,w:180,h:118,teken(P){P.v(rh(-88,-84,176,80,6),'#b67a48');for(const x of[-82,-26,30]){P.v(rh(x,-72,52,60,5),'#cf9560',{diep:.4});P.e(x+44,-44,4,4,K.goud)}P.v(rh(-92,-94,184,14,5),'#fff6e6');P.e(0,-91,38,5,'#9fc4d6',{plat:1});P.b([[0,-92],[0,-120],[18,-120],[18,-108]],6,'#c9d3ea');for(let i=0;i<3;i++)P.e(62,-98-i*6,20,5,['#ffffff','#bfe4f0','#ffd9e8'][i]);P.v(rh(-72,-116,16,24,5),K.groen);P.v(rh(-68,-123,8,8,2),'#ffffff')}},
    {id:'tafel',in:'keuken',x:480,y:535,w:190,h:112,teken(P){for(const x of[-74,74])P.b([[x,-60],[x,-4]],11,'#8a5530');P.v(rh(-94,-72,188,18,8),'#b67a48');P.v('M -52 -73 L 52 -73 L 44 -48 L 22 -56 L 0 -46 L -22 -56 L -44 -48 Z',K.rood2);P.e(-6,-73,34,6,'#ffffff');P.v(rh(-32,-100,52,26,6),'#fff1d0');P.v('M -32 -96 Q -32 -104 -24 -104 L 12 -104 Q 20 -104 20 -96 L 20 -88 Q 14 -80 7 -88 Q 0 -80 -6 -88 Q -13 -80 -19 -88 Q -26 -80 -32 -88 Z','#8a4b2a');P.e(-6,-108,5,5,'#d92f3f');P.e(58,-78,20,7,K.blauw);for(const q of[[50,-88,'#d92f3f'],[66,-88,K.groen],[58,-97,K.goud]])P.e(q[0],q[1],9,9,q[2])}},
    {id:'kat',x:700,y:515,w:76,h:68,teken(P){P.e(6,-20,25,21,K.kat);P.e(4,-13,12,12,licht(K.kat,.6),{plat:1});P.v('M -37 -42 L -35 -66 L -20 -53 Q -13 -55 -6 -53 L 9 -66 L 11 -42 Q 11 -20 -13 -20 Q -37 -20 -37 -42 Z',K.kat);P.e(-21,-41,2.6,3.8,K.ink,{plat:1,egaal:1});P.e(-5,-41,2.6,3.8,K.ink,{plat:1,egaal:1});P.b([[-19,-32],[-13,-28],[-7,-32]],1.8,K.ink,{plat:1});P.e(-13,-35,2.8,2.1,K.rood,{plat:1});P.e(-6,-1,8,4.5,licht(K.kat,.4));P.e(12,-1,8,4.5,licht(K.kat,.4))}}
  ],
  plekken(){
    /* wat niet verschoven is, staat op zijn eigen plek (ook na een bezoek aan het andere kind) */
    const q=inr.plek||{};for(const d of this.alle){d.x0??=d.x;d.y0??=d.y;d.x=d.x0;d.y=d.y0;const z=!d.vast&&q[d.id];if(Array.isArray(z)){d.x=klem(+z[0]||d.x,50,KAMERS[d.in||'slaap'].B-50);d.y=klem(+z[1]||d.y,390,545)}}
  },
  begin(){
    this.plekken();if(gast||!kamerOpen(this.kamer)||(KAMERS[this.kamer].w||'paleis')!==kid.wereld)this.kamer=thuis();this.tover='';this.p.x=min(this.p.x,this.B-60);this.p.wat=null;this.schuif=false;this.volg=true;this.p.doel=this.p.doet=null;this.knoppen();tip(gast?`Je bent op bezoek bij ${kid.naam}`:kid.briefjes.length&&this.kamer===thuis()?'Er ligt een briefje voor je op de vloer':kid.vlekken&&kid.wereld==='paleis'?'Er ligt stof. Met een klusje poets je het weg':'Tik op de vloer om te lopen');
  },
  naar(n){const B=KAMERS[n].B;if(n!==this.kamer)wisLagen();Object.assign(this,{kamer:n,schuif:false,volg:true,hart:[]});Object.assign(this.p,{x:n==='slaap'?760:B/2,y:470,doel:null,doet:null,wat:null,kijk:1});this.cam=this.p.x;this.knoppen();toon(660,.12);toon(880,.16,.1);tip('Welkom in '+KAMERS[n].de)},
  knoppen(){
    zetKnoppen([
      ['Andere kamer',()=>kiesKamer()],
      ...gast?[]:[[this.schuif?'Klaar met schuiven':'Meubels schuiven',()=>{this.schuif=!this.schuif;this.p.doel=this.p.doet=null;toon(520);tip(this.schuif?'Sleep de meubels naar een mooie plek':'Tik op een meubel om het te gebruiken');this.knoppen()},this.schuif]]
    ]);
  },
  sc(H){return H/640},
  zoek(x,y){return [...this.dingen].sort((a,b)=>(a.plat?-1e3:a.y)-(b.plat?-1e3:b.y)).reverse().find(d=>abs(x-d.x)<d.w/2+6&&y<d.y+8&&y>d.y-d.h-6)},
  down(x,y,W,H){const s=this.sc(H);this.g={x,y,cam:this.cam,w:0};const wx=x/s+this.cam,wy=y/s;if(this.schuif){const d=this.zoek(wx,wy);if(d&&!d.vast)Object.assign(this.g,{d,ox:d.x-wx,oy:d.y-wy})}},
  move(x,y,W,H){const g=this.g;if(!g)return;const s=this.sc(H);g.nx=x;g.ny=y;if(hypot(x-g.x,y-g.y)>10)g.w=1;if(g.w&&!g.d){this.volg=false;this.cam=g.cam-(x-g.x)/s}},
  up(x,y,W,H){
    const g=this.g;this.g=null;if(!g)return;
    if(g.d){(inr.plek=inr.plek||{})[g.d.id]=[Math.round(g.d.x),Math.round(g.d.y)];bewaar();toon(300);return}
    if(g.w||this.schuif)return;
    const s=this.sc(H),wx=x/s+this.cam,wy=y/s,p=this.p;
    if(KAMERS[this.kamer].lamp.some(x=>hypot(wx-x,wy-110)<75)){this.licht=!this.licht;toon(this.licht?880:330);tip(this.licht?'Het licht is aan':'Welterusten, het is nacht');return}
    p.doet=null;this.volg=true;
    const dx=KAMERS[this.kamer].deur[0];if(abs(wx-dx)<60&&wy>120&&wy<380){p.doel={x:dx,y:392,deur:1};const t=KAMERS[this.kamer].terug||thuis();tip(this.kamer===thuis()?gast?'Dag, tot de volgende keer!':this.kamer==='slaap'?'Op naar de turnzaal!':'Op naar het veld!':'Terug naar '+KAMERS[t].de);return}
    const d=this.zoek(wx,wy);toon(440,.06);
    if(d){const st={bed:[0,22],troon:[0,6],kat:[-58,0],hond:[-70,2],konijn:[-52,0],beer:[-54,0],hobbelpaard:[-80,0],kleed:[0,-20],dansvloer:[-30,-40],eend:[-54,0],harp:[-66,20],bad:[0,16],tafel:[-116,-4],plant:[-50,14]}[d.id]||d.sta||[0,26];p.doel={x:klem(d.x+st[0],30,this.B-30),y:klem(d.y+st[1],392,550),d}}
    else p.doel={x:klem(wx,30,this.B-30),y:klem(wy,392,550)};
  },
  gebruik(d){
    const p=this.p;p.doet=d.id;p.dt=0;p.wat=d.tip?d:null;
    if(gast&&(['kast','rek','kluisjes','kist'].includes(d.id)||d.wissel||d.maak)){p.wat=null;toon(500);tip(`Dit is van ${kid.naam}. Kijken mag`);return}
    if(d===BRIEF){p.doet=null;return leesBrief()}
    if(d.naar){toon(262,.2);toon(330,.2,.15);return this.naar(d.naar)}
    if(d.id==='kast'){const l=['',...CATALOGUS.paleis.filter(x=>x.slot==='jurk'&&kid.gekozen.includes(x.id)).map(x=>x.id)];if(l.length>1){inr.aan={...inr.aan,jurk:l[(l.indexOf(aan('jurk'))+1)%l.length]};kleed();bewaar();feest(p.x,p.y-60,26);juich();tip('Een andere jurk!')}else{toon(500);tip('Er hangt nog maar één jurk in de kast')}}
    if(d.id==='bad'){p.x=d.x;tip('Lekker in bad, helemaal schoon');for(let i=0;i<6;i++)toon(500+random()*500,.07,i*.11,'sine')}
    if(d.id==='wastafel'){p.kijk=1;tip('Goed poetsen, overal bij');for(let i=0;i<8;i++)toon(i%2?1500:1300,.05,i*.16,'square')}
    if(d.id==='wc'){tip('Doorspoelen en daarna handen wassen');for(let i=0;i<9;i++)toon(420-i*32,.16,i*.09,'sawtooth')}
    if(d.id==='handdoek'){tip('Lekker droog en zacht');toon(620,.15)}
    if(d.id==='dansvloer'){p.kijk=1;tip('Dansen met de prins');[392,523,523,659,587,587,698,659,659,784,659,523].forEach((f,i)=>toon(f,.24,i*.26))}
    if(d.id==='harp'){p.kijk=1;tip('Wat klinkt dat mooi');[523,659,784,1047,1319,1047,784,659,523].forEach((f,i)=>toon(f,.6,i*.13,'sine'))}
    if(d.id==='hapjes'){tip('Feest! Een stukje taart');toon(700,.1);toon(880,.14,.12)}
    if(d.id==='fornuis'){p.kijk=1;tip('Roeren in de soep');[0,1,2,3].forEach(i=>toon(300+i%2*60,.12,i*.25))}
    if(d.id==='koelkast'){tip('Even kijken wat we gaan eten');toon(240,.2)}
    if(d.id==='gootsteen'){tip('De afwas is zo klaar');for(let i=0;i<5;i++)toon(800+i%2*200,.07,i*.17,'sine')}
    if(d.id==='tafel'){p.kijk=1;tip('Mmm, zelfgebakken taart');toon(560,.12);toon(700,.14,.14)}
    if(d.id==='bed'){p.x=d.x;tip('Slaap lekker')}
    if(d.id==='troon'){p.kijk=1;toon(392,.2);toon(523,.3,.15);tip('Koninklijk zitten')}
    if(d.id==='spiegel'){tip('Draai maar rond');toon(700)}
    if(d.id==='kleed'){tip('Dansen!');[523,587,659,587,523,659,784].forEach((f,i)=>toon(f,.18,i*.18))}
    if(d.id==='kat'||d.dier){p.kijk=1;tip({kat:'De kat spint',hond:'Woef! De hond is blij',konijn:'Wat is het konijn zacht',beer:'Een dikke knuffel',eend:'Kwaak, zegt de badeend'}[d.id]||'');d.id==='hond'?[0,.22].forEach(q=>toon(240,.1,q,'square')):toon(d.id==='kat'?110:660,d.id==='kat'?.7:.2,0,d.id==='kat'?'sawtooth':'triangle');for(let i=0;i<6;i++)this.hart.push({x:d.x-10+random()*20,y:d.y-55,l:1.2+i*.25})}
    if(d.id==='bloemen'){tip('Mmm, dat ruikt lekker');toon(784,.15);toon(988,.2,.15)}
    if(d.id==='piano'){tip('Muziek!');[523,523,784,784,880,880,784,0,698,698,659,659,587,587,523].forEach((f,i)=>f&&toon(f,.22,i*.26))}
    if(d.id==='boekenkast'){tip('Een mooi verhaal uitzoeken');toon(440,.1);toon(550,.1,.12)}
    if(d.id==='hobbelpaard'){tip('Hop, hop, paardje');[0,.18,.36,.54].forEach(q=>toon(q%.36?330:262,.08,q,'square'))}
    if(d.id==='lamp'){this.licht=!this.licht;tip(this.licht?'Het licht is aan':'Alleen de ster geeft licht');toon(880)}
    if(d.id==='plant'){tip('Dank je voor het water');toon(900,.1);toon(1100,.1,.12)}
    if(!d.tip)return;
    p.kijk=1;tip(d.tip);(d.klank||[]).forEach(([f,na,du,s])=>toon(f,du,na,s));
    if(d.id==='pony'){this.rit={dir:(this.rit||{dir:1}).dir,l:0};p.x=d.x}
    if(d.id==='kist'){const l=['tover','piraat','kat','cowboy',''];hoed=l[(l.indexOf(hoed)+1)%l.length];kleed();feest(p.x,p.y-90,30);tip({tover:'Hocus pocus, een tovenaar!',piraat:'Ahoi, een piraat!',kat:'Miauw, jij bent een kat!',cowboy:'Jihaa, een cowboy!','':'Weer een echte prinses'}[hoed])}
    if(d.tover){const l=['groot','klein','groen',''];this.tover=l[(l.indexOf(this.tover||'')+1)%4];feest(p.x,p.y-60,30);tip({groot:'Poef! Je bent ineens heel groot',klein:'Poef! Nu ben je heel klein',groen:'Poef! Je bent zo groen als een kikker','':'Poef! Weer gewoon jezelf'}[this.tover])}
    if(d.maak){p.doet=null;ateliers[d.maak]();return}
    const slot={rek:'jurk',kluisjes:'shirt'}[d.id]||d.wissel;
    if(slot){const l=['',...CATALOGUS[kid.wereld].filter(x=>x.slot===slot&&kid.gekozen.includes(x.id)).map(x=>x.id)];if(l.length>1){inr.aan={...inr.aan,[slot]:l[(l.indexOf(aan(slot))+1)%l.length]};kleed();bewaar();feest(p.x,p.y-60,26);juich()}else tip(slot==='haar'?'Kies eerst een nieuw kapsel uit':slot==='schoen'?'Kies eerst nieuwe schoenen uit':`Er hangt nog maar één ${slot}`)}
  },
  toets(k){const p=this.p,m={ArrowLeft:[-70,0],ArrowRight:[70,0],ArrowUp:[0,-40],ArrowDown:[0,40]}[k];if(m){p.doet=null;this.volg=true;p.doel={x:klem(p.x+m[0],30,this.B-30),y:klem(p.y+m[1],392,550)}}},
  upd(dt,W,H){
    const p=this.p,s=this.sc(H),vb=W/s,g=this.g;this.t+=dt;p.dt+=dt;
    if(p.doel){const dx=p.doel.x-p.x,dy=p.doel.y-p.y,l=hypot(dx,dy),st=(KAMERS[this.kamer].glij?290:210)*dt;if(abs(dx)>2)p.kijk=dx>0?1:-1;
      if(l<=st){p.x=p.doel.x;p.y=p.doel.y;const q=p.doel;p.doel=null;if(q.deur){if(this.kamer!==thuis())return this.naar(KAMERS[this.kamer].terug||thuis());if(gast)return menu();p.x-=60;p.y=430;return ga(kid.wereld==='paleis'?'turn':'voetbal')}if(q.d)this.gebruik(q.d)}else{p.x+=dx/l*st;p.y+=dy/l*st}}
    for(const d of this.dingen)if(d.zweef||d.til){const doel=p.doet===d.id?1:0;d.op=mix(d.op||0,doel,min(1,dt*1.8));if(d.op<.004)d.op=0}
    if(p.doet==='pony'){const d=this.dingen.find(q=>q.id==='pony'),R=this.rit,v=95*min(1,p.dt);if(d.x>780)R.dir=-1;if(d.x<150)R.dir=1;d.x+=R.dir*v*dt;R.l+=v*dt;p.x=d.x;p.kijk=R.dir}
    if(g&&g.d&&g.w){if(g.nx>W-45)this.cam+=260*dt;if(g.nx<45)this.cam-=260*dt;this.volg=false;g.d.x=klem(g.nx/s+this.cam+g.ox,50,this.B-50);g.d.y=klem(g.ny/s+g.oy,390,545)}
    if(this.volg)this.cam=mix(this.cam,p.x-vb/2,min(1,dt*5));
    this.cam=vb>=this.B?(this.B-vb)/2:klem(this.cam,0,this.B-vb);
    this.hart=this.hart.filter(h=>{h.l-=dt;h.y-=45*dt;return h.l>0});
  },
  held(c){
    const p=this.p;if(['bed','bad','pony','schommel','douche'].includes(p.doet)||BINNEN[p.doet])return;const wat=p.doet?p.wat:null,dans=p.doet==='kleed'||p.doet==='dansvloer'||wat&&wat.dans;
    let x=p.x,y=p.y,kijk=p.kijk,h={};const t=this.t,ijs=KAMERS[this.kamer].glij;
    if(p.doel&&ijs){const z=sin(t*5);h={rot:.13,b:[z*.55,-.25,-z*.55,-.25],a:[-z*.6,.2,z*.6,.2]}}
    else if(p.doel){const z=sin(t*11);h={b:[z*.6,-max(0,-z)*.6,-z*.6,-max(0,z)*.6],a:[-z*.7,.3,z*.7,.3]};y-=abs(z)*3}
    else if(p.doet==='troon'||wat&&wat.zit){y=p.y-(wat?8:14);h={b:[1.25,-1.25,1.05,-1.05],a:[.5,.6,-.4,.4],smal:1}}
    else if(wat&&wat.draait){const q=cos(t*8);kijk=q<0?min(q,-.3):max(q,.3);h={a:[2.75,.15,-2.75,-.15],b:[.08,0,-.9,1.3]}}
    else if(wat&&wat.rent){const z=sin(t*13);y-=abs(z)*7;h={rot:.08,b:[z*.95,-max(.15,-z)*1.1,-z*.95,-max(.15,z)*1.1],a:[-z*.9,1,z*.9,1]}}
    else if(wat&&wat.skate){const a=sin(t*1.9);x+=a*84;y-=a*a*a*a*58+7;kijk=cos(t*1.9)<0?-1:1;h={rot:-kijk*a*a*a*.5*kijk,b:[.55,-.75,-.35,-.35],a:[1.35,.2,-1.35,-.2]}}
    else if(wat&&wat.til){const k=.5-.5*cos(min(p.dt,4.6)*2.72),q=mix(.55,2.85,k);h={a:[q,0,-q,0],b:[.28,-.2,-.28,.2]};this.tilt=k}
    else if(p.doet==='spiegel'){kijk=cos(t*6)||.01;h={a:[1.7,.3,-1.7,-.3]}}
    else if(p.doet==='wastafel'&&p.dt<5)h={a:[1.4+sin(t*16)*.09,2,-.2,-.1]};
    else if(dans){const z=sin(t*7);y-=abs(z)*14;kijk=sin(t*1.8)>0?1:-1;h={a:[2+z*.3,.4,-2+z*.3,-.4],b:[.35+z*.3,-.3,-.35+z*.3,.2]}}
    else if((['kat','hond','konijn','beer','bloemen','piano','hobbelpaard','eend','wc','handdoek','harp','hapjes','fornuis','koelkast','gootsteen','tafel'].includes(p.doet)||wat)&&p.dt<(p.doet==='piano'||p.doet==='fornuis'?4:wat&&wat.hou||2)){h={a:[1.1+sin(t*9)*.15,-.3,-.2,-.1]}}
    else h={a:[.25+sin(t*2)*.05,.15,-.25,-.15]};
    const loopt=!!p.doel;this.zw=mix(this.zw||0,loopt?-.12:dans?sin(t*7)*.16:p.doet==='spiegel'?.1:sin(t*1.6)*.015,.15);h.zwaai=this.zw;h.blij=!!p.doet&&p.doet!=='troon';
    const maatje=(1.12+(p.y-470)/900)*({groot:1.55,klein:.55}[this.tover]||1),P0=pen(c);P0.grond(x,p.y+1,p.doet==='troon'?0:34,7);
    if(wat&&wat.skate){c.save();c.translate(x,y+3);P0.v(rh(-27,-1,54,6,3),K.rood);for(const e of[-16,16])P0.e(e,7,4.5,4.5,K.goud);c.restore()}
    figuur(c,x,y,maatje,{id:'prinses',look:{...mij(),...(this.tover==='groen'?{huid:'#8fd67a'}:{}),...(ijs?{schoen:'#ffffff',schoen2:'#7f9cc4'}:{})},houding:h,kijk});
    if(wat&&wat.flits&&p.dt>.35&&p.dt<.6){c.fillStyle='#fff';c.globalAlpha=1-(p.dt-.35)/.25;c.fillRect(this.cam-50,0,2000,700);c.globalAlpha=1}
    if(p.doet==='wastafel'&&p.dt<5&&!loopt){const P=pen(c),z=1.12+(p.y-470)/900,w=sin(t*16)*3;P.b([[p.x+(6+w)*z,p.y-95*z],[p.x+(24+w)*z,p.y-88*z]],4*z,K.blauw,{plat:1});for(const q of[[2,-92],[7,-89],[4,-96]])P.e(p.x+q[0]*z,p.y+q[1]*z,3*z,2.6*z,'#ffffff',{plat:1,egaal:1})}
  },
  draw(c,W,H){
    const s=this.sc(H),bi=aan('behang'),vi=aan('vloer'),bs=STIJL[bi],vs=STIJL[vi],bh=bs?[bs.k,bs.k2,bs.k3]:BEHANG[bi]||BEHANG[''],vl=vs?[vs.k,vs.k2]:VLOER[vi]||VLOER[''],licht_=this.licht;
    c.fillStyle=donker({bad:'#a9dfee',bal:'#f6dfa4',keuken:'#d9efc4'}[this.kamer]||KAMERS[this.kamer].kleur||bh[0],.35);c.fillRect(0,0,W,H);c.save();c.scale(s,s);c.translate(-this.cam,0);const P=pen(c);
    const KM=KAMERS[this.kamer],B=this.B,slaap=this.kamer==='slaap';if(!slaap)laag(c,'kamerlaag',this.kamer+licht_+(KM.w?ik.shirt:''),0,0,B,700,(P,k)=>KM.teken(P,k,licht_,ik));else laag(c,'kamer',`${bi}${vi}${licht_}${!!gast}`,0,0,1200,700,(P,k)=>{
      P.v(rh(0,0,1200,372),bh[0],{plat:1});for(let x=0;x<1200;x+=80)P.v(rh(x,0,40,372),bh[1],{plat:1});
      if(bs){P.v(rh(0,0,1200,372),bh[0],{plat:1});motief(k,bs.p,0,18,1200,306,bs.p==='ruit'?bh[1]:licht(bh[1],.3),44)}else for(let x=20;x<1200;x+=80)for(let y=50;y<320;y+=74)P.ster(x,y,6,licht(bh[1],.4),{plat:1});
      P.v(rh(0,322,1200,54),K.wit,{diep:.5});for(let x=14;x<1200;x+=98)P.v(rh(x,333,84,32,5),licht(bh[1],.45),{diep:.3});
      P.v(rh(0,372,1200,340),vl[0]);if(vs)for(let r=0;r<5;r++){const y=[374,404,446,506,592][r],h=[30,42,60,86,108][r],w=[62,74,90,112,140][r];for(let j=-11;j<12;j++)if((r+j)%2===0)P.v(rh(600+j*w,y,w,h),vl[1],{plat:1})}else{for(let i=-6;i<30;i++)P.b([[450+(i*75-450)*.75,374],[i*105-210,700]],2.5,vl[1],{plat:1});for(const y of[395,430,480,550,630])P.b([[0,y],[1200,y]],2.5,vl[1],{plat:1})}
      P.v(rh(0,0,1200,16),K.goud);
      /* raam */
      k.save();k.translate(150,-4);P.v(boog(48,72,164,262),K.goud);k.save();k.clip(new Path2D(boog(60,86,140,238)));
      P.v(rh(50,60,170,270),licht_?K.lucht:'#1d2466',{plat:1});
      if(licht_){P.e(172,150,19,19,K.goud,{plat:1});P.e(98,152,26,10,K.wit,{plat:1});P.e(114,144,16,11,K.wit,{plat:1})}else{P.e(168,150,17,17,'#fff3bf',{plat:1});P.gloed(168,150,60,'#fff3bf',.7);for(const q of[[90,150],[112,190],[186,206],[140,130],[78,220]])P.ster(q[0],q[1],4,'#ffffff',{plat:1})}
      P.e(80,330,90,66,licht_?K.groen:'#23604f',{plat:1});P.v('M 132 290 L 132 246 L 140 232 L 148 246 L 156 246 L 156 224 L 166 204 L 176 224 L 176 290 Z',licht_?K.jurk2:'#4c3f94',{plat:1});P.e(190,342,90,62,licht_?K.groen2:'#17483f',{plat:1});k.restore();
      P.b([[130,80],[130,325]],6,K.goud);P.b([[58,214],[202,214]],6,K.goud);
      P.v('M 30 62 L 128 62 C 118 150 74 190 58 250 L 62 345 Q 44 352 26 345 Z',bh[2]);P.v('M 230 62 L 132 62 C 142 150 186 190 202 250 L 198 345 Q 216 352 234 345 Z',bh[2]);
      P.v('M 22 52 L 238 52 L 238 74 Q 211 96 184 74 Q 157 96 130 74 Q 103 96 76 74 Q 49 96 22 74 Z',licht(bh[2],.35));P.b([[34,250],[59,250]],7,K.goud);P.b([[201,250],[226,250]],7,K.goud);k.restore();
      /* schilderij */
      P.v(rh(548,112,104,114,9),K.goud);k.save();k.clip(new Path2D(rh(559,123,82,92,4)));P.v(rh(559,123,82,92),'#bfe9ff',{plat:1});P.e(622,140,8,8,K.goud,{plat:1});P.e(580,218,50,26,K.groen,{plat:1});P.v('M 576 206 L 576 172 L 586 156 L 596 172 L 604 172 L 604 160 L 614 142 L 624 160 L 624 206 Z',K.jurk2,{diep:.3});k.restore();
      /* deur */
      deur(P,k,815,gast?'Uitgang':'Turnzaal');
      if(licht_)P.straal([[235,384],[350,384],[540,690],[330,690]],.3);
    });
    if(KM.leef)KM.leef(P,this);
    if(kid.wereld==='paleis'&&!gast)for(let i=0;i<kid.vlekken;i++)stofwolk(P,min(STOF[i][0],B-60),STOF[i][1],this.t);
    /* dingen en figuur op diepte */
    const rij=[...this.dingen.filter(d=>d.plat),...[...this.dingen.filter(d=>!d.plat),{held:1,y:this.p.doet==='troon'||this.p.doet&&this.p.wat&&this.p.wat.zit?this.p.y+3:this.p.y},...(this.kamer==='bal'?[{prins:1,y:this.p.doet==='dansvloer'?this.p.y-1:440}]:[])].sort((a,b)=>a.y-b.y)];
    for(const d of rij){if(d.held){this.held(c);continue}
      if(d.prins){const dans=this.p.doet==='dansvloer',z=sin(this.t*7),x=dans?this.p.x+84:640,y=d.y-(dans?abs(z)*12:0);P.grond(x,d.y,28,7);figuur(c,x,y,1.14+(d.y-470)/900,{id:'prins',look:PRINS,kijk:-1,houding:dans?{blij:1,a:[1.5+z*.2,.2,-2+z*.3,-.4],b:[.3+z*.3,-.2,-.3+z*.3,.2]}:{a:[.25+sin(this.t*2)*.05,.15,-.25,-.15]}});continue}
      const vak=[-d.w/2-24,-d.h-50,d.w+48,d.h+76],slaapt=d.id==='bed'&&this.p.doet==='bed',baadt=d.id==='bad'&&this.p.doet==='bad';
      const in_=BINNEN[d.id],bezet=in_&&this.p.doet===d.id&&!this.schuif;
      c.save();c.translate(d.x,d.y);if(!d.plat)P.grond(0,0,d.w/2,9);
      if(d.zweef&&d.op&&d.id!=='liaan')c.translate(sin(this.t*.8)*14*d.op,-(d.zweef+sin(this.t*1.7)*9)*d.op);
      if(d.til&&d.op)c.translate(0,-(mix(54,118,this.tilt||0)-22)*d.op);
      if(d.id==='liaan'){c.translate(0,-250);c.rotate((bezet?.42:.03)*sin(this.t*2.1));c.translate(0,250)}
      if(this.schuif){P.gloed(0,-d.h/2,d.w*.75,'#fff6c0',.55);c.translate(0,-5-abs(sin(this.t*4+d.x))*5)}
      if(d.id==='kat'){const z=sin(this.t*3)*7;P.b([[24,-12],[56,-16],[42+z,-52]],9,K.kat)}
      if(d.id==='pony'){const rijdt=this.p.doet==='pony',R=this.rit||{l:0,dir:1};c.save();c.scale(R.dir,1);
        pony(P,{stap:R.l,loop:rijdt?min(1,this.p.dt*2):0,zadel:aan('zadel'),manen:aan('manen'),t:this.t});
        if(rijdt)figuur(c,-3,-42-abs(sin(R.l/PAS_PONY*2*PI))*1.6,1,{look:mij(),houding:{blij:1,smal:1,a:[1.15,.35,1,.35],b:[.62,-.5,.55,-.45],zwaai:sin(R.l/PAS_PONY*2*PI)*.04}});c.restore()}
      else laag(c,d.id,KM.w||d.deel?versie:0,...vak,(P,k)=>d.teken(P,k,ik));
      beweeg(P,d,this);
      if(bezet){const w=sin(this.t*6)*.12;c.save();if(in_.rand){c.beginPath();c.rect(-200,-420,400,420+in_.rand);c.clip()}figuur(c,in_.x,in_.y,in_.s,{look:mij(),houding:in_.zit?{blij:1,smal:1,b:[1.25,-1.1,1.05,-.95],a:[1.1,.3,.8,.3]}:in_.hang?{blij:1,a:[2.95,.1,2.85,.1],b:[.35+w,-.5,.1+w,-.6]}:{blij:1,a:[2.4+w*2,.2,-.6,-.3]}});c.restore()}
      if(slaapt)figuur(c,-14,1+sin(this.t*2),.95,{look:{...mij(),kroon:0,cape:0},houding:{rot:-PI/2,dicht:1,smal:1,a:[.1,.1,-.1,-.1]}});
      if(baadt){c.save();c.beginPath();c.rect(-120,-320,240,266);c.clip();figuur(c,8,8+sin(this.t*2)*2,1.02,{id:'bad',look:{...mij(),jurk:0,shirt:0,kous:0,cape:0,pak:'#ffffff',schoen:0},houding:{blij:1,a:[1.9+sin(this.t*5)*.2,.5,-1.2,-.6]}});c.restore()}
      if(d.id==='bad')for(let i=0;i<9;i++)P.e(-66+i*18,-66-(i%3)*4+sin(this.t*1.5+i)*1.5,baadt?15:9,baadt?12:7,'#ffffff');
      if(d.voor)laag(c,d.id+'voor',KM.w||d.deel?versie:0,...vak,(P,k)=>d.voor(P,k,ik));
      if(baadt)for(let i=0;i<5;i++){const k=(this.t*.35+i*.23)%1;c.globalAlpha=.7*(1-k);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(-60+i*32+sin(this.t+i)*8,-85-k*90,5+i%3*3,0,7);c.stroke();c.globalAlpha=1}
      if(d.id==='fornuis'&&!this.schuif)for(let i=0;i<3;i++){const k=(this.t*.4+i/3)%1;c.globalAlpha=.5*(1-k);P.e(-14+i*9+sin(this.t*2+i)*4,-140-k*46,6+k*7,5+k*6,'#ffffff',{plat:1,egaal:1});c.globalAlpha=1}
      c.restore();
      if(slaapt){c.fillStyle='#fff';c.font='800 26px "Baloo 2",sans-serif';for(let i=0;i<3;i++){const k=(this.t*.5+i/3)%1;c.globalAlpha=1-k;c.fillText('z',d.x-70+k*40,d.y-100-k*70)}c.globalAlpha=1}}
    if(!licht_){c.fillStyle='#17124a80';c.fillRect(0,0,B,700);if(slaap)P.straal([[235,384],[350,384],[540,690],[330,690]],.3)}
    /* lampen: kroonluchter in het paleis, een gewone kap in de stal en bij de club */
    if(KM.kap)for(const lx of KM.lamp){P.b([[lx,0],[lx,70]],4,'#7b8bb0');P.v(`M ${lx-15} 68 L ${lx+15} 68 L ${lx+44} 108 L ${lx-44} 108 Z`,KM.kap);P.e(lx,109,26,7,licht_?'#fff3b0':'#cbb98c',{plat:1,egaal:1});if(licht_)P.gloed(lx,120,120,'#fff0b0',.45)}
    else if(!KM.buiten)for(const lx of KM.lamp){c.save();c.translate(lx,0);c.rotate(sin(this.t*.9+lx)*.012);
    P.b([[0,0],[0,62]],4,K.goud);P.b([[-52,88],[0,136],[52,88]],7,K.goud);P.b([[0,60],[0,122]],7,K.goud);P.e(0,128,8,8,K.goud);
    for(const x of[-52,0,52]){const y=x?86:58;P.v(rh(x-5,y-24,10,24,3),K.wit);if(licht_){const f=1+sin(this.t*9+x)*.07;P.e(x,y-35,6*f,11*f,'#ff9a2e');P.e(x,y-32,3,6,'#fff0a8',{egaal:1});P.gloed(x,y-34,66*f,'#ffd56b',.6)}}
    c.restore()}
    for(const h of this.hart){c.globalAlpha=min(1,h.l);c.save();c.translate(h.x,h.y);P.v('M 0 15 C -20 0 -12 -13 0 -4 C 12 -13 20 0 0 15 Z',K.rood);c.restore();c.globalAlpha=1}
    if(licht_&&slaap)for(let i=0;i<9;i++){const k=(this.t*.05+i*.37)%1;P.gloed(240+i*34+sin(this.t*.6+i*2)*22,600-k*430,8,'#fff3b0',.75*sin(PI*k))}
    if(this.p.doet==='kijker'&&this.p.dt<12){const vb=W/s;sterrenbeeld(P,this.cam+vb/2,310,min(vb*.4,180),this.p.dt)}
    snippers(c,1/60);c.restore();
  }
};

/* ================= TURNZAAL ================= */
function romphuls(q){
  q.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const kr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=l=>{const u=[];for(const p of l){while(u.length>1&&kr(u[u.length-2],u[u.length-1],p)<=0)u.pop();u.push(p)}u.pop();return u};
  return half(q).concat(half(q.reverse()));
}
const HUIDKAP=(()=>{const u=[],A=1.36;for(let r=0;r<=6;r++)for(let i=0;i<28;i++){const a=A*r/6,t=i/28*2*PI;u.push([sin(a)*cos(t),sin(a)*sin(t),cos(a)])}const f=-.62;return u.map(([x,y,z])=>[x,y*cos(f)+z*sin(f),-y*sin(f)+z*cos(f)])})();
/* x,y = heupen op het scherm; gier = draai om de lengteas; salto = draai over de kop */
function turner(c,x,y,s,o){
  const P=pen(c),h=o.h,huid=K.huid,haar=o.haar||(kid.wereld==='paleis'&&ik.haar)||'#80441f',ps=o.pak&&o.pak.k?o.pak:0,pak=ps?ps.k:o.pak||'#e8336f',lichaam=[];
  const om=(v,a,m=0)=>{const Y=v[1]-m;return[v[0],Y*cos(a)-v[2]*sin(a)+m,Y*sin(a)+v[2]*cos(a)]};
  const sc=o.schroef||0,beeld=v0=>{const v=sc?[v0[0]*cos(sc)+v0[2]*sin(sc),v0[1],v0[2]*cos(sc)-v0[0]*sin(sc)]:v0,q=om(v,o.salto||0,20),g=o.gier;return[q[0]*cos(g)+q[2]*sin(g),-q[1],-q[0]*sin(g)+q[2]*cos(g)]};
  const romp=v=>beeld(om(v,h[6])),richt=(voor,zij,kant)=>[sin(zij)*kant,-cos(zij)*cos(voor),cos(zij)*sin(voor)],plus=(a,b,l)=>a.map((v,i)=>v+b[i]*l);
  const diepte3=q=>q.reduce((a,b)=>a+b[2],0)/q.length;
  for(const kant of[-1,1]){const h=kant>0&&o.r?o.r:o.h,A=22*(o.arm||1);
    const s0=[kant*13,39,0],e=plus(s0,richt(h[0],h[1],kant),A),d2=richt(h[0]+h[2],h[1]*mix(.7,1,klem((h[1]-.7)/.5,0,1)),kant),m=plus(e,d2,A),arm=[s0,e,m].map(romp);
    lichaam.push([diepte3(arm)+1,()=>{P.b([arm[0],arm[1],arm[1],arm[2]],9.5,huid);P.e(arm[2][0],arm[2][1],5.6,5.6,huid)}]);
    const h0=[kant*6.5,0,0],k=plus(h0,richt(h[3],h[4],kant),35),d3=richt(h[3]-h[5],h[4],kant),v=plus(k,d3,35),plat=o.plat&&abs(h[3])<1?1:0,teen=plus(v,plat?[kant*.15,-.1,1]:d3,plat?9:11),been=[h0,k,v,teen].map(beeld);
    lichaam.push([diepte3(been),()=>{P.b([been[0],been[1],been[1],been[2]],13.5,huid);P.b([been[2],been[3]],8.5,huid)}]);
  }
  /* romp */
  const hoek=[[-7,40,0],[7,40,0],[6,20,0],[6.5,1,0],[-6.5,1,0],[-6,20,0]].map(romp);
  lichaam.push([diepte3(hoek)+2,()=>{
    c.lineJoin='round';c.beginPath();hoek.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.strokeStyle=c.fillStyle=pak;c.lineWidth=15;c.stroke();c.fill();
    if(ps){const a=[0,1,2].map(i=>(hoek[0][i]+hoek[1][i])/2),b=[0,1,2].map(i=>(hoek[3][i]+hoek[4][i])/2),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,l=hypot(a[0]-b[0],a[1]-b[1]),dik=max(8,abs(hoek[0][0]-hoek[1][0])/2+7);
      if(l>14){c.save();c.translate(mx,my);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0])-PI/2);c.beginPath();c.ellipse(0,0,dik,l/2+6,0,0,7);c.clip();motief(c,ps.p,-15,-l/2-7,30,l+14,ps.k2,['streep','baan'].includes(ps.p)?5:9);c.restore()}}
    if(!ps)for(const[y0,k,b]of[[31,K.goud,3],[24,'#ffffff',2]]){const l=[-11,-6,0,6,11].map(q=>romp([q,y0-(1-abs(q)/11)*7,8.5*cos(q/11)]));if(l[2][2]>1)P.b([l[0],l[1],l[1],l[2]],b,k,{plat:1}),P.b([l[2],l[3],l[3],l[4]],b,k,{plat:1})}
  }]);
  const nek=[[0,44,0],[0,58,0]].map(romp);lichaam.push([diepte3(nek)-1,()=>P.b(nek,11,donker(huid,.08),{plat:1})]);
  /* hoofd: elk deel zit op een bol en draait dus echt mee */
  const mid=romp([0,79,1]),R=24,om2=v=>{const a=romp([0,0,0]),b=romp(v);return[b[0]-a[0],b[1]-a[1],b[2]-a[2]]},op=(lon,lat)=>{const v=om2([sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat)]);return[mid[0]+v[0]*R*.97,mid[1]+v[1]*R*.97,v[2]]};
  const boven=om2([0,1,0]),rol=Math.atan2(boven[0],-boven[1]);
  lichaam.push([mid[2]+4,()=>{
    P.e(mid[0],mid[1],R,R*1.03,haar);
    const punten=HUIDKAP.map(om2).filter(v=>v[2]>=-.02);for(let i=0;i<44;i++){const t=i/44*2*PI,v=[cos(t),sin(t),0],m=om2([0,-.581,.814]);if(v[0]*m[0]+v[1]*m[1]>cos(1.36))punten.push(v)}
    if(punten.length>3){const u=romphuls(punten);const g=c.createLinearGradient(0,mid[1]-R,0,mid[1]+R);g.addColorStop(0,licht(huid,.25));g.addColorStop(1,donker(huid,.06));c.fillStyle=g;c.beginPath();u.forEach((q,i)=>c[i?'lineTo':'moveTo'](mid[0]+q[0]*R*.985,mid[1]+q[1]*R));c.fill()}
    const stip=(lon,lat,a,b,k)=>{const q=op(lon,lat);if(q[2]>.12)P.e(q[0],q[1],a*Math.sqrt(q[2]),b,k,{egaal:1,rot:rol})},streep=(l,w,k)=>{const q=l.map(z=>op(...z));if(q.every(z=>z[2]>.1))P.b(q,w,k,{plat:1})};
    for(const e of[-1,1]){stip(e*.62,-.3,5,3.4,'#f58f8f');if((performance.now()%3600)<130)streep([[e*.36-.14,0],[e*.36,-.07],[e*.36+.14,0]],2,K.ink);else{stip(e*.36,.02,3.3,4.6,K.ink);stip(e*.36+.05,.1,1.2,1.5,'#ffffff')}streep([[e*.36-.17,.31],[e*.36,.38],[e*.36+.17,.31]],2,donker(haar,.2))}
    streep([[-.05,-.16],[.03,-.21],[.07,-.15]],1.6,donker(huid,.25));
    if(o.oeps)stip(0,-.5,3.8,4.4,'#a3324a');
    else{const q=[[-.32,-.38],[-.16,-.44],[0,-.46],[.16,-.44],[.32,-.38],[.2,-.62],[0,-.7],[-.2,-.62]].map(z=>op(...z));if(q.every(z=>z[2]>.05)){c.fillStyle='#a3324a';c.beginPath();q.forEach((z,i)=>c[i?'lineTo':'moveTo'](z[0],z[1]));c.fill()}}
  }]);
  /* staart hangt aan het achterhoofd en zwaait met de sprong mee */
  const st=op(PI,.62),st2=om2([0,.35,-1]);if(!o.kort)lichaam.push([mid[2]+st[2]*R,()=>{
    const z=o.staart||0,ro=o.rol||0,zak=(v,g)=>[st[0]+v+g*sin(ro),st[1]+g*cos(ro)],b=zak(st2[0]*20,st2[1]*8-z*8-2),e=zak(st2[0]*34,22-z*46);
    for(const[w,t]of[[15,.55],[11,.8],[6,1]]){const m=[mix(st[0],b[0],t),mix(st[1],b[1],t)],u=[mix(st[0],e[0],t),mix(st[1],e[1],t)];P.b([[st[0],st[1]],m,u],w,haar)}
    P.e(st[0],st[1],6,6,K.goud)}]);
  c.save();c.translate(x,y);c.rotate(o.rol||0);c.scale(s,s);lichaam.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());c.restore();
}

const VT=1.05,CT=.24,GT=2.5;
/* ruim = hoeveel speling bij het tikken, tot = hoeveel er gedraaid wordt */
const SPRONGEN=[
  {id:'strek',naam:'Streksprong',hoog:190,ruim:1.7},
  {id:'hurk',naam:'Hurksprong',knop:'Hurk!',wat:'Tik om je knieën op te trekken',vanaf:2,hoog:210,ruim:1.5},
  {id:'spreid',naam:'Spreidhoeksprong',knop:'Spreid!',wat:'Tik en raak je tenen aan',vanaf:4,hoog:225,ruim:1.4},
  {id:'balk',naam:'Evenwichtsbalk',toestel:'Balk',vanaf:5,ruim:1.4},
  {id:'half',naam:'Halve draai',knop:'Draai!',wat:'Tik voor een halve draai',vanaf:6,hoog:235,ruim:1.25,tot:PI},
  {id:'heel',naam:'Hele draai',knop:'Draai!',wat:'Tik voor een hele draai',vanaf:8,hoog:250,ruim:1.1,tot:2*PI},
  {id:'radslag',naam:'Radslag',toestel:'Rad',vanaf:9,ruim:1.3},
  {id:'turnshow',naam:'Turnshow',vanaf:10,show:['spreid','balk','heel','radslag']},
  {id:'koprol',naam:'Koprol',toestel:'Reeks',vanaf:11,ruim:1.4},
  {id:'handstand',naam:'Handstand',toestel:'Reeks',vanaf:12,ruim:1.35},
  {id:'salto',naam:'Salto',knop:'Salto!',wat:'Tik om over de kop te gaan',vanaf:14,hoog:275,ruim:1.15,tot:2*PI,over:1},
  {id:'brug',naam:'Brug',toestel:'Reeks',vanaf:16,ruim:1.3},
  {id:'arabier',naam:'Arabier',toestel:'Reeks',vanaf:18,ruim:1.25},
  {id:'paard',naam:'Overslag',toestel:'Reeks',vanaf:19,ruim:1.2},
  {id:'kampioen',show:1},
  ...SPRONGEN3.map(q=>({toestel:'Reeks',ruim:1.2,over:q.tot?1:0,...q}))
].map(q=>TURNSHOWS[q.id]?{...q,...TURNSHOWS[q.id],toestel:0,show:1}:q);
const PAK={'':'#e8336f','pak-blauw':'#2277dd','pak-paars':'#7a45e6','pak-goud':'#e39a10','pak-groen':'#12977f','pak-zilver':'#8494b8'};
const pakNu=()=>STIJL[aan('pak')]||PAK[aan('pak')];
const ZAAL={'':['#ffdcae','#ffc988',K.mat],'zaal-roze':['#ffd9ea','#ffb9d7','#8a5be0'],'zaal-blauw':['#d3edff','#a9d8fb','#1c9a86'],'zaal-paars':['#e6dbff','#cdbaf8','#3f7fd6'],'zaal-groen':['#def5d5','#b9e5ab','#d9713f']};
const LT=leer(SPRONGEN,3),isOpen=LT.open;
/* ---- evenwichtsbalk: stap, stap, zweefstand, stap en een streksprong eraf ----
   duur van elk deel en het moment waarop de ring dicht is */
const BALK=[
  {duur:1.4,tik:.8,wat:'Zet je voet neer als de ring dicht is',knop:'Stap!',goed:'Mooie stap!'},
  {duur:1.4,tik:.8,wat:'Nog een stap',knop:'Stap!',goed:'Rustig zo!'},
  {duur:3,tik:1.25,wat:'Zweefstand: strek je been naar achter',knop:'Zweef!',goed:'Wat een zweefstand!'},
  {duur:1.4,tik:.8,wat:'De laatste stap',knop:'Stap!',goed:'Goed zo!'},
  {duur:1.95,tik:1.05,wat:'Spring van de balk af',knop:'Spring!',goed:'Hoog!'}
];
const PAS=46,BALKHOOGTE=80;
/* sta = standbeen, zwaai = andere been; h = heuphoogte boven de voet, x = heupen vooruit vanaf het begin van het deel (in lichaamsmaten) */
const been=(v,buig=0)=>[v+buig/2,.03,buig];
function balkBeeld(n,t){
  const armen=[.05,1.45,.05],uit={x:0,y:0,sta:been(0),zwaai:been(0),romp:0,armen,op:0};
  if(n===2){
    /* zweefstand: romp en been kantelen samen, het standbeen blijft recht */
    const k=zacht((t-.15)/1.05)*(1-zacht((t-2.1)/.8));
    return{...uit,romp:1.12*k,zwaai:[-1.42*k,.03,0],y:70*cos(0)+5};
  }
  if(n===4){
    if(t<1.05){const k=zacht((t-.25)/.45)*(1-zacht((t-.8)/.25)),b=1.3*k,q=[b/2,.05,b];return{...uit,sta:q,zwaai:q,romp:.3*k,armen:[mix(.05,-.7,k)+3*zacht((t-.8)/.25),mix(1.45,.35,zacht((t-.25)/.4)),.05],y:70*cos(b/2)+5}}
    const p=min(1,(t-1.05)/.9),b=.5*zacht((p-.8)/.2),q=[b/2+.12*zacht((p-.75)/.2),.04,b];
    return{...uit,op:1,x:92*p,sta:q,zwaai:q,armen:[3.05-1.6*zacht((p-.7)/.3),.35,0],y:mix(75,70*cos(b/2)+5-BALKHOOGTE,p)+4*78*p*(1-p)};
  }
  /* stap en bijsluiten: de voet op de balk blijft echt op zijn plek */
  const q=klem((t-.25)/1.1,0,1),e=q-sin(2*PI*q)/(2*PI)*.5,x=PAS*e,voor=q<.5;
  if(voor){const w=zacht(q/.5),a=-Math.asin(x/70),d=PAS*w-x;return{...uit,x,sta:been(a),zwaai:been(Math.asin(klem(d/70,-1,1)),.8*sin(PI*w)),y:70*cos(a)+5}}
  const w=zacht((q-.5)/.5),a=Math.asin(klem((PAS-x)/70,-1,1)),d=PAS*w-x;return{...uit,wissel:1,x,sta:been(a),zwaai:been(Math.asin(klem(d/70,-1,1)),.8*sin(PI*w)),y:70*cos(a)+5};
}
/* ---- radslag: het lichaam rolt over voet, hand, hand, voet, voet; wat de mat raakt blijft liggen ---- */
const RAD={wacht:1.5,duur:2.7};
function radHouding(r){
  const op=(1-cos(r))/2,open=zacht(r/1)*zacht((2*PI-r)/1);
  return{been:mix(.08,.98,open),arm:mix(1,1.66,op),zij:.27};
}
const RADTABEL=(()=>{
  const lijst=[];let steun=-1,cx=0,x=0;
  for(let i=0;i<=360;i++){
    const r=i/360*2*PI,h=radHouding(r),L=22*h.arm,punten=[];
    for(const k of[1,-1])punten.push([k*(6.5+sin(h.been)*70),cos(h.been)*70+5],[k*(13+L*sin(h.zij)+(L+5)*sin(h.zij*.7)),-(39+L*cos(h.zij)+(L+5)*cos(h.zij*.7))]);
    const q=punten.map(([a,b])=>[a*cos(r)-b*sin(r),a*sin(r)+b*cos(r)]);let n=0;q.forEach((z,j)=>{if(z[1]>q[n][1]+(j===steun?0:.001))n=j});
    if(n!==steun){steun=n;cx=x+q[n][0]}
    x=cx-q[n][0];lijst.push({x,y:q[n][1],r,h,steun});
  }
  return lijst;
})();
const RADWEG=RADTABEL[360].x;
const toestel={
  updBalk(dt){
    if(this.fase==='land')return this.t>1.6&&!this.klaar&&this.af();
    const d=BALK[this.deel];this.knop(d.knop);tip(d.wat);
    if(!this.raak&&this.t>d.tik+.32){this.raak=1;if(this.meet(9)===1)this.wieb=1}
    this.wieb=max(0,this.wieb-dt*.8);
    if(this.t>=d.duur){this.t-=d.duur;this.raak=0;if(this.deel<4)this.bx+=this.deel===2?0:PAS;
      if(this.deel===4){this.fase='land';this.t=0;this.p1=0;this.bil=this.sc3[4]===1;toon(this.bil?120:170,.25);if(!this.bil){juich();feest(110,430)}}else{if(this.deel!==2)this.links=!this.links;this.deel++}}
  },
  tikBalk(){if(this.fase!=='warm'||this.raak)return;const d=BALK[this.deel],e=d.tik-this.t;if(e>.42){this.oord='Wacht nog even';this.oordT=.5;return}this.raak=1;const q=this.meet(e);if(q===1)this.wieb=1;else if(q===3)this.oord=d.goed},
  updRad(dt){
    if(this.fase==='land')return this.t>1.5&&!this.klaar&&this.af();
    const tik=[RAD.wacht,RAD.wacht+RAD.duur/2,RAD.wacht+RAD.duur-.12][this.deel];this.knop(['Radslag!','Strek!','Landen!','Hoera!'][this.deel]);
    tip(['Tik om te beginnen','Benen wijd en strak','Tik om te landen','Armen omhoog!'][this.deel]);
    if(!this.deel&&this.t>tik+.3){this.t=0;return}
    if(this.deel<3&&this.t>tik+.3){if(this.deel===1)this.krom=1;this.meet(9);this.deel++}
    if(this.t>=RAD.wacht+RAD.duur+(this.deel<3?.2:0)){if(this.deel<3)this.meet(9);this.fase='land';this.t=0;this.p1=0;this.bil=false;this.deel=3;juich();feest(RADWEG*.35,430)}
  },
  tikRad(){if(this.fase!=='warm'||this.deel>2)return;const e=[RAD.wacht,RAD.wacht+RAD.duur/2,RAD.wacht+RAD.duur-.12][this.deel]-this.t;if(e>.45){this.oord='Wacht nog even';this.oordT=.5;return}const q=this.meet(e);if(this.deel===1&&q===1)this.krom=1;this.deel++},
  tekenRing(c,x,y,rest,dl){
    if(rest<-.3)return;const dicht=abs(rest)<.13*ruimte(),r=62+110*klem(rest/dl,0,1);c.lineWidth=5;c.strokeStyle='#ffffffcc';c.beginPath();c.arc(x,y,62,0,7);c.stroke();
    c.lineWidth=dicht?12:8;c.strokeStyle=dicht?'#2f9e44':'#ff922b';c.beginPath();c.arc(x,y,r,0,7);c.stroke();
  },
  tekenBalk(c,P){
    const s=.8,MAT=577,B=MAT-BALKHOOGTE*s,g=.85,f=s*sin(g),x0=-70;
    for(const x of[-104,6]){P.b([[x,B+14],[x-14,MAT-2]],8,K.nacht);P.b([[x,B+14],[x+14,MAT-2]],8,K.nacht)}
    P.v(rh(-130,B-2,162,18,6),'#c98a52');P.v(rh(-130,B-4,162,7,3),'#f0c795',{plat:1});
    const land=this.fase==='land',b=land?null:balkBeeld(this.deel,this.t);let h,r,y,x,oeps=false;
    if(land){const q=this.t;x=x0+(this.bx+92)*f;
      const basis=this.bil?mengH([1.45,.35,0,.37,.04,.5,0],HOUDING.zit,zacht(q/.12)):q<.35?mengH([1.45,.35,0,.37,.04,.5,0],HOUDING.buig,sin(PI*q/.35)):mengH(HOUDING.land,HOUDING.strek,zacht((q-.35)/.25));
      h=r=basis;y=this.bil?mix(66,9,zacht(q/.12)):heupHoogte(basis);oeps=this.bil&&q<.8;P.grond(x,MAT,34,6)}
    else{x=x0+(this.bx+b.x)*f;y=b.y+BALKHOOGTE;const w=this.wieb*sin(this.klok*15),a=[...b.armen];a[1]+=w*.5;
      const s1=[...a,...b.sta,b.romp],s2=[...a,...b.zwaai,b.romp];s2[1]-=w;/* links en rechts wisselen per stap */
      const st=!!this.links!==!!b.wissel;h=st?s1:s2;r=st?s2:s1;if(this.wieb>.5)oeps=true;if(b.op)P.grond(x,MAT,max(10,34-(y-75)*.15),5)}
    this.st=mix(this.st||0,land||!b.op?0:klem((b.x/92-.5)*1.6,-.8,.8),.15);
    turner(c,x,MAT-y*s,s,{h,r,gier:g,plat:!(b&&b.op&&b.x>4&&b.x<84),platL:this.deel!==2||land,oeps,staart:this.st,rol:land?0:this.wieb*sin(this.klok*11)*.05,pak:pakNu()});
    if(!land&&!this.raak){const d=BALK[this.deel];this.tekenRing(c,x,MAT-y*s-20,d.tik-this.t,d.tik)}
  },
  tekenRad(c,P){
    const s=.7,MAT=577,q=klem((this.t-RAD.wacht)/RAD.duur,0,1),land=this.fase==='land',e=land?1:q-sin(2*PI*q)/(2*PI)*.3,i=min(359.999,e*360),a=RADTABEL[Math.floor(i)],b=RADTABEL[Math.floor(i)+1],k=i%1;
    const r=mix(a.r,b.r,k),y=mix(a.y,b.y,k),x=(mix(a.x,b.x,k)-RADWEG/2)*s,p=radHouding(r),krom=this.krom&&r>PI*1.02&&r<PI*1.62?sin(PI*(r-PI*1.02)/(PI*.6)):0;
    const h=[PI,p.zij,0,krom*.55,p.been*(1-krom*.35),krom*1.1,0],staan=r<.35||r>2*PI-.35;
    P.grond(x,MAT,46,6);turner(c,x,MAT-y*s,s,{h,gier:0,plat:staan,oeps:krom>.4,staart:0,rol:r,arm:p.arm,pak:pakNu()});
    if(!land&&this.deel<3){const t=[RAD.wacht,RAD.wacht+RAD.duur/2,RAD.wacht+RAD.duur-.12][this.deel];this.tekenRing(c,x,MAT-y*s,t-this.t,this.deel?RAD.duur/2:RAD.wacht)}
  }
};
/* ---- hoofdstuk 2: koprol, handstand, brug, arabier en overslag ----
   Wat de mat of het toestel raakt, blijft echt op zijn plek. */
const WACHT=1.5;
const rolPose=vloeiend([
  [0,0,HOUDING.strek],[.16,.3,[1.5,.25,0,1.95,.12,2.3,.55]],[.31,1.25,[2.35,.3,.25,2.05,.1,1.55,.8]],[.45,2.45,[2.3,.3,.5,1.95,.08,1.35,.8]],
  [.6,3.9,[1.2,.16,.5,2.2,.07,2.15,.55]],[.75,5.15,[1.25,.16,.3,2.3,.07,2.4,.5]],[.87,6.05,[1.5,.2,0,2.05,.09,2.35,.5]],[1,2*PI,HOUDING.strek]]);
const KOPROL=rolTabel(q=>({...rolPose(q),gier:ZIJ}));
/* handstand: standbeen blijft staan, zwaaibeen gaat voor, dan komen de handen op de mat */
const op=[3.05,.2,-.04],standPose=vloeiend([
  [0,0,[...op,0,.03,0,0]],[.18,.5,[...op,-.35,.03,.15,0],[...op,.85,.03,.7,0]],[.38,1.3,[...op,-.3,.03,.1,0],[...op,1.75,.03,.85,0]],
  [.56,2.05,[...op,-.25,.03,.05,0],[...op,2.35,.03,.75,0]],[.76,2.7,[...op,-.12,.03,0,0],[...op,1.2,.03,.5,0]],[1,PI,[...op,0,.03,0,0]]]);
const HANDSTAND=rolTabel(q=>{const o=standPose(q);return{...o,gier:ZIJ,arm:mix(1,1.6,(1-cos(o.salto))/2)}});
/* arabier: begint als radslag, dan draait het lichaam een kwart en landen beide voeten samen */
const ARABIER=rolTabel(q=>{const r=2*PI*q,open=.98*zacht(r)*(1-zacht((r-3.1)/.9)),pike=1.05*zacht((r-3.4)/1)*(1-zacht((r-5.1)/1.15));
  return{rol:r,salto:0,gier:-ZIJ*zacht((r-2.7)/1.5),arm:mix(1,1.66,(1-cos(r))/2),h:[PI,.27,0,pike,.06+open,0,0]}});
/* hang aan de brug en de overslag over het paard: de handen zitten vast op (X,Y) */
const aanHand=(o,X,Y,s)=>{const q=skelet(o).hand;return[X-(q[0][0]+q[1][0])/2*s,Y-(q[0][1]+q[1][1])/2*s]};
const MATY=577,BRUG={x:-44,y:392,T:1.9,s:.7},PAARD={x:14,top:494,s:.6,plank:-84};
const staY=(h,s)=>MATY-heupHoogte(h)*s;
const REEKS={
  koprol:{s:.72,duur:WACHT+2.7,bil:1,tikken:[[WACHT,'Rol!','Tik om te beginnen'],[WACHT+1.2,'Rond!','Maak je rug lekker rond'],[WACHT+2.3,'Sta op!','Tik om te gaan staan']],
    beeld(t){const b=uitTabel(KOPROL,(t-WACHT)/2.7);return{...b,x:(b.x-KOPROL.at(-1).x/2)*.72,y:MATY-b.y*.72}}},
  handstand:{s:.72,duur:WACHT+4,tikken:[[WACHT,'Zwaai!','Tik en zwaai je been omhoog'],[WACHT+1.3,'Recht!','Maak je zo lang als een plank'],[WACHT+2.6,'Zak!','Rustig terug op je voeten']],
    beeld(t,T){const p=t-WACHT,q=p<1.3?p/1.3:p<2.6?1:1-(p-2.6)/1.4,e=q-sin(2*PI*klem(q,0,1))/(2*PI)*.35,b=uitTabel(HANDSTAND,e),w=p>1.3&&p<2.6?sin(p*9)*(T.mis[1]?.1:.018):0;return{...b,x:(b.x-HANDSTAND.at(-1).x*.6)*.72+w*70,y:MATY-b.y*.72,rol:w,oeps:T.mis[1]&&p>1.3&&p<2.6}}},
  arabier:{s:.68,duur:WACHT+2.7,bil:1,tikken:[[WACHT,'Spring in!','Tik om te beginnen'],[WACHT+1.35,'Sluit!','Voeten tegen elkaar en draai'],[WACHT+2.5,'Landen!','Land op twee voeten']],
    beeld(t,T){const q=klem((t-WACHT)/2.7,0,1),b=uitTabel(ARABIER,q-sin(2*PI*q)/(2*PI)*.3),r=b.rol,krom=T.mis[1]?sin(PI*klem((r-3.2)/2,0,1)):0;if(krom)b.h=b.h.map((v,i)=>i===5?v+krom:i===3?v+krom*.5:v);return{...b,x:(b.x-ARABIER.at(-1).x/2)*.68,y:MATY-(b.y+16*sin(PI*klem((r-4)/1.1,0,1)))*.68,oeps:krom>.4,eindGier:-ZIJ}}},
  brug:{s:BRUG.s,duur:WACHT+BRUG.T*2.19+.95,bil:1,tikken:[[WACHT,'Zwaai!','Tik als je onderaan bent'],[WACHT+BRUG.T,'Zwaai!','Nog hoger'],[WACHT+BRUG.T*2.19,'Los!','Laat los als je voor bent']],
    beeld(t,T){const p=max(0,t-WACHT),los=BRUG.T*2.19,hoek=p=>(.32+.62*zacht(p/(BRUG.T*2)))*sin(2*PI*p/BRUG.T),lijf=p=>{const f=hoek(p),v=.22*cos(2*PI*p/BRUG.T)*min(1,p*2);return{gier:ZIJ,salto:-f,arm:1.6,h:[3.05,.16,0,v,.03,T.mis[1]&&p>BRUG.T?.9:0,0]}};
      if(p<los){const o=lijf(p),[x,y]=aanHand(o,BRUG.x,BRUG.y,BRUG.s);return{...o,x,y,los:1,oeps:T.mis[1]&&p>BRUG.T&&p<BRUG.T*1.6}}
      const a=lijf(los),[x0,y0]=aanHand(a,BRUG.x,BRUG.y,BRUG.s),k=min(1,(p-los)/.95),h=mengH(mengH(a.h,HOUDING.strek,zacht(k*2)),HOUDING.land,zacht((k-.75)/.25));
      return{gier:ZIJ,salto:mix(a.salto,0,zacht(k*1.1)),arm:mix(1.6,1,k),h,x:mix(x0,104,k),y:mix(y0,staY(HOUDING.land,BRUG.s),k)-4*30*k*(1-k),los:1}}},
  paard:{s:PAARD.s,duur:WACHT+2.3,bil:1,tikken:[[WACHT,'Spring!','Tik op de springplank'],[WACHT+1.05,'Duw!','Duw je af op het paard'],[WACHT+2.25,'Landen!','Tik om te landen']],
    beeld(t,T){const s=PAARD.s,p=t-WACHT,lijf=(a,h)=>({gier:ZIJ,salto:a,arm:mix(1,1.55,(1-cos(a))/2),h:h||[3.05,.2,0,-.06,.03,T.mis[1]&&p>1.05?.9*(1-zacht((p-1.8)/.4)):0,0]});
      if(p<0){const z=sin(t*13),q=[z*.9,.2,1.2,.1+z*.75,.03,.45+z*.3,.12],r=[-z*.9,.2,1.2,.1-z*.75,.03,.45-z*.3,.12],k=zacht((t-1.28)/.22),b=mengH(q,HOUDING.buig,k),b2=mengH(r,HOUDING.buig,k),o={gier:ZIJ,h:b,r:b2};let y=-99;for(const v of skelet(o).voet)y=max(y,v[1]+v[2]);return{...o,x:mix(-250,PAARD.plank,t/WACHT),y:MATY-y*s-abs(z)*3*(1-k)-10*k}}
      const A1=2.25,A2=3.65,een=lijf(A1),twee=lijf(A2),h1=aanHand(een,PAARD.x,PAARD.top-3,s),h2=aanHand(twee,PAARD.x,PAARD.top-3,s);
      if(p<.8){const k=p/.8,h=mengH(HOUDING.buig,een.h,zacht(k*4));return{...lijf(A1*k*k*(1.6-.6*k),h),x:mix(PAARD.plank,h1[0],k),y:mix(staY(HOUDING.buig,s)-10,h1[1],k)-4*22*k*(1-k),los:1}}
      if(p<1.3){const o=lijf(mix(A1,A2,(p-.8)/.5)),[x,y]=aanHand(o,PAARD.x,PAARD.top-3,s);return{...o,x,y,los:1,oeps:T.mis[1]&&p>1.1}}
      const k=min(1,p-1.3),o=lijf(mix(A2,2*PI,1-(1-k)*(1-k)*.35-.65*(1-k)));o.h=mengH(o.h,HOUDING.land,zacht((k-.72)/.28));return{...o,x:mix(h2[0],112,k),y:mix(h2[1],staY(HOUDING.land,s),k)-4*30*k*(1-k),los:1}}}
};
Object.assign(REEKS,REEKS3);
const eigenReeks={k:null,r:null};
/* eigen vloeroefening: drie bewegingen, muziek en een slot */
const VLOERKEUS=['koprol','handstand','arabier','flikflak','achterover','spagaat','overslag','serie','losrad','doorrol','serie3','strek2','schroef2','dubbel2'];
const LIEDJES=[['Vrolijk',[523,659,784,659,698,880,784,0,523,659,784,659,587,494,523,0],.24],['Sprookje',[659,784,880,784,659,587,523,587,659,880,988,880,784,659,587,523],.32],['Stoer',[262,262,392,262,466,392,349,262,262,262,392,523,466,392,349,392],.2]];
const SLOT=[['Armen omhoog',HOUDING.strek],['Buiging',[-.6,1.1,0,.1,.03,.1,.95]],['Ster',[2.4,1,0,0,.38,0,0]]];
const mijnVloer=()=>{const v=inr.vloer||{},ok=(v.rij||[]).filter(q=>VLOERKEUS.includes(q)&&REEKS[q]);return{rij:ok.length===3?ok:['koprol','flikflak','achterover'],lied:LIEDJES[v.lied]?+v.lied:0,slot:SLOT[v.slot]?+v.slot:0}};
const speelLied=(n,van=0)=>{const[,l,s]=LIEDJES[n];for(let i=0;i<24;i++){const f=l[(i+van)%l.length];if(f){toon(f,s*1.3,i*s,'triangle');if(i%4===0)toon(f/2,s*2,i*s,'sine')}}};
Object.assign(toestel,{
  rid(){return this.truc.toestel==='Vloer'?this.vl.rij[this.vi]:this.truc.id},
  R(){const id=this.rid();if(id!=='eigen')return REEKS[id];const k=JSON.stringify(inr.truc||{});if(eigenReeks.k!==k)Object.assign(eigenReeks,{k,r:eigenTruc(inr.truc)});return eigenReeks.r},
  updVloer(dt){
    if(this.fase==='land'&&this.vi<2){if(this.t>.75){this.vi++;Object.assign(this,{t:0,fase:'warm',deel:0,mis:[],bil:false,xo:undefined});speelLied(this.vl.lied,this.vi*5)}return}
    this.updReeks(dt);
  },
  tikVloer(){this.tikReeks()},tekenVloer(c,P){this.tekenReeks(c,P)},
  updReeks(dt){
    const R=this.R(),d=R.tikken[this.deel];if(this.fase==='land')return this.t>1.5&&!this.klaar&&this.af();
    this.knop(d?d[1]:'Hoera!');tip(d?d[2]:'Armen omhoog!');
    if(!this.deel&&this.t>d[0]+.3){this.t=0;return}
    if(d&&this.t>d[0]+.3){this.mis[this.deel]=1;this.meet(9);this.deel++}
    if(this.t>=R.duur&&(this.deel>=R.tikken.length||this.t>R.duur+.25)){while(this.deel<R.tikken.length){this.mis[this.deel]=1;this.meet(9);this.deel++}
      this.fase='land';this.t=0;this.p1=0;this.bil=!!R.bil&&this.sc3.at(-1)===1;toon(this.bil?120:170,.25);if(!this.bil){juich();feest(0,400)}}
  },
  tikReeks(){const R=this.R(),d=R.tikken[this.deel];if(this.fase!=='warm'||!d)return;const e=d[0]-this.t;if(e>.42){this.oord='Wacht nog even';this.oordT=.5;return}if(this.meet(e)===1)this.mis[this.deel]=1;this.deel++},
  tekenToestel(P,R,s,vb){
    const q=R.toestel;if(!q)return;const x=q.x*s,y=MATY-q.y*s;
    if(q.soort==='brug'){for(const e of[-1,1])P.b([[x,y],[x+e*34,MATY-2]],7,'#8fa0c4');P.b([[x-20,mix(y,MATY,.6)],[x+20,mix(y,MATY,.6)]],5,'#8fa0c4')}
    if(q.soort==='balk'){const h=MATY-R.vloer*s,l=-vb/2-20,r=R.bil?26:vb/2+20;for(const z of R.bil?[-60,6]:[-92,92]){P.b([[z,h+14],[z-14,MATY-2]],8,K.nacht);P.b([[z,h+14],[z+14,MATY-2]],8,K.nacht)}P.v(rh(Math.round(l),h,Math.round(r-l),17,5),'#c98a52');P.v(rh(Math.round(l),h-1,Math.round(r-l),7,3),'#f0c795',{plat:1})}
    if(q.soort==='paard'){const px=q.px*s;P.v(`M ${px-34} ${MATY} L ${px+26} ${MATY} L ${px+26} ${MATY-q.plank*s-5} Z`,K.goud);for(const e of[-24,24])P.b([[x+e,y+20],[x+e*1.25,MATY-2]],9,K.nacht);P.v(rh(x-44,y+3,88,30,13),'#c26a3a');P.v(rh(x-36,y+6,72,7,4),'#e79a68',{plat:1})}
  },
  tekenReeks(c,P){
    const id=this.rid(),R=this.R(),s=R.s,land=this.fase==='land',nw=!!R.nw,vloer=this.truc.toestel==='Vloer',b=R.beeld(land?R.duur:this.t,this),vb=this.vb||330;
    c.save();const lim=max(60,vb/2-105),cam=R.cam?b.x-klem(b.x,-lim,lim):0;
    if(R.cam){P.v(rh(-Math.ceil(vb/2)-5,548,Math.ceil(vb)+10,48),K.rood);P.v(rh(-Math.ceil(vb/2)-5,548,Math.ceil(vb)+10,12),licht(K.rood,.35),{plat:1});for(let i=-6;i<8;i++){const x=i*70-((cam%70)+70)%70;P.b([[x,562],[x,594]],4,donker(K.rood,.2),{plat:1})}c.translate(-cam,0)}
    if(id==='brug'){for(const e of[-1,1])P.b([[BRUG.x,BRUG.y],[BRUG.x+e*34,MATY-2]],7,'#8fa0c4');P.b([[BRUG.x-20,496],[BRUG.x+20,496]],5,'#8fa0c4')}
    if(id==='paard'){P.v(`M ${PAARD.plank-34} ${MATY} L ${PAARD.plank+26} ${MATY} L ${PAARD.plank+26} ${MATY-15} Z`,K.goud);const x=PAARD.x;for(const e of[-24,24])P.b([[x+e,PAARD.top+20],[x+e*1.25,MATY-2]],9,K.nacht);P.v(rh(x-46,PAARD.top,92,30,13),'#c26a3a');P.v(rh(x-38,PAARD.top+3,76,7,4),'#e79a68',{plat:1})}
    if(nw)this.tekenToestel(P,R,s,vb);
    let{x,y,h,r,gier,salto=0,rol=0,schroef=0,arm=1,oeps}=b,plat=!b.los&&cos(salto)*cos(rol)>.92;rol+=b.rolA||0;const H=MATY-(R.blijf?R.vloer:0)*s;
    if(land){const q=this.t,k0=heupHoogte(HOUDING.land),eind=vloer&&this.vi===2?SLOT[this.vl.slot][1]:HOUDING.strek;
      if(R.toestel&&R.toestel.soort==='brug'&&R.blijf){plat=false}
      else{r=null;if(nw)schroef=0;salto=rol=0;arm=1;
        if(this.bil){h=nw?b.h:mengH(HOUDING.land,HOUDING.zit,zacht(q/.12));y=nw?b.y:MATY-mix(k0,9,zacht(q/.12))*s;oeps=q<.8;plat=false}
        else{h=!nw&&(b.los||id==='arabier')?q<.35?mengH(HOUDING.land,HOUDING.buig,sin(PI*q/.35)):mengH(HOUDING.land,eind,zacht((q-.35)/.25)):mengH(b.h,eind,zacht(q/.3));y=H-heupHoogte(h)*s;plat=true}
        gier=mix(b.gier,b.gier<0?-.5:b.gier>4?ZIJ*.4+2*PI:gier>.5?.5:gier,zacht((q-.5)/.4))}
    }else if(vloer&&this.t<1.35){ /* dansen op de muziek tot de beweging begint */
      const k=zacht((1.35-this.t)/.25),z=sin(this.klok*6);h=mengH(h,[1.6+z*1.2,.9,0,.12+z*.1,.05,.24+z*.2,z*.08],k);r=r&&mengH(r,[1.6-z*1.2,.9,0,.12-z*.1,.05,.24-z*.2,z*.08],k);y=mix(y,MATY-heupHoogte(h)*s,k)}
    P.grond(x,(b.los||!R.vloer?MATY:H),b.los&&!land?26:42,6);this.st=mix(this.st||0,land?0:klem(-(x-(this.xo===undefined?x:this.xo))*.1,-.7,.7),.2);this.xo=x;
    if(R.extra&&!land)R.extra(P,this.t,this,b,false);
    turner(c,x,y,s,{h,r,gier,salto,rol,schroef,arm,oeps,plat,staart:salto||rol?0:this.st,pak:pakNu()});
    if(R.extra)R.extra(P,land?R.duur:this.t,this,b,true);
    if(id==='brug')P.e(BRUG.x,BRUG.y,6,6,K.goud);if(nw&&R.toestel&&R.toestel.soort==='brug')P.e(R.toestel.x*s,MATY-R.toestel.y*s,6,6,K.goud);
    const d=R.tikken[this.deel];if(!land&&d){const voor=this.deel?R.tikken[this.deel-1][0]:0;this.tekenRing(c,R.cam?x:klem(x,-110,110),y-14,d[0]-this.t,max(.6,d[0]-voor))}
    c.restore();
  },
  /* ---- lint: volg de ster met je vinger ---- */
  beginLint(){this.lt={n:0,t:0,f:null,spoor:[],raak:0,aan:0}},
  lintPad(n,k){const a=2*PI*k;return n===0?[cos(a*2-PI/2)*95*(1-k*.45),330+sin(a*2-PI/2)*95*(1-k*.45)]:n===1?[sin(a*1.5)*112,330+sin(a*3)*62]:[-125+250*(.5-.5*cos(a)),330+sin(a*4)*58]},
  tikLint(x,y,W,H){if(x===undefined||this.fase!=='warm')return;this.beweegLint(x,y,W,H);this.lt.aan=1},
  beweegLint(x,y,W,H){const s=H/700;this.lt.f=[(x-W/2)/s,y/s]},
  updLint(dt){
    const q=this.lt;if(this.fase==='land')return this.t>1.4&&!this.klaar&&this.af();this.knop('Volg de ster');tip(q.aan?`Lint ${q.n+1} van 3. Blijf bij de ster`:'Leg je vinger op de ster en volg hem');
    const ster=this.lintPad(q.n,min(1,q.t/5));if(!q.aan)return;q.t+=dt;if(q.f){q.spoor.push([...q.f]);if(q.spoor.length>46)q.spoor.shift();if(hypot(q.f[0]-ster[0],q.f[1]-ster[1])<44*ruimte())q.raak+=dt}
    if(q.t>=5){const d=q.raak/5,m=d>.72?3:d>.42?2:1;this.sc3.push(m);this.oord=['','Oeps!','Goed!','Perfect!'][m];this.oordT=.9;toon([0,220,520,780][m],.18);Object.assign(q,{n:q.n+1,t:0,raak:0,aan:0});if(q.n>2){this.fase='land';this.t=0;this.bil=false;juich();feest(0,330)}}
  },
  tekenLint(c,P){
    const q=this.lt,s=.72,klaar=this.fase==='land',n=min(2,q.n),ster=this.lintPad(n,min(1,q.t/5)),f=klaar?[0,300]:q.f&&q.aan?q.f:ster,sx=10*s,sy=MATY-114*s,zij=Math.atan2(f[0]-sx,-(sy-f[1])),h=[.3,1.1,.3,0,.05,0,0];
    if(!klaar){c.setLineDash([3,13]);lijn(c,Array.from({length:61},(_,i)=>this.lintPad(n,i/60)),'#ffffff',7);c.setLineDash([])}
    P.grond(0,MATY,42,6);turner(c,0,MATY-75*s,s,{h,r:[0,zij,0,0,.05,0,0],gier:0,plat:1,staart:sin(this.klok*2)*.2,pak:pakNu()});
    const hx=sx+sin(zij)*46*s,hy=sy+cos(zij)*46*s;P.b([[hx,hy],[hx+sin(zij)*26,hy+cos(zij)*26]],4,K.goud);
    const l=klaar?Array.from({length:40},(_,i)=>[hx+sin(i*.35+this.t*9)*i*2.2,hy-30+i*4.5]):q.spoor;for(let i=1;i<l.length;i++)lijn(c,[l[i-1],l[i]],i%8<4?'#ff5d9b':'#ff9cc2',4+i/l.length*8);if(l.length&&!klaar)lijn(c,[l.at(-1),[hx+sin(zij)*26,hy+cos(zij)*26]],'#ff5d9b',5);
    if(!klaar){P.gloed(ster[0],ster[1],60,'#fff0b0',.8);P.e(ster[0],ster[1],19,19,'#ffffff',{plat:1,egaal:1});c.save();c.translate(...ster);P.ster(0,0,17,K.goud,{plat:1});c.restore()}
  },
  /* ---- zweefstand: tik op de kant waar je heen wilt leunen ---- */
  beginZweef(){this.zw={a:.05,v:0,m:0,n:0,t:0,op:0}},
  tikZweef(x,y,W){if(this.fase!=='warm'||x===undefined)return;this.duw(x<W/2?-1:1)},
  duw(k){const q=this.zw;q.v+=k*.62;toon(k<0?330:440,.06)},
  updZweef(dt){
    const q=this.zw,z=ruimte();if(this.fase==='land')return this.t>1.4&&!this.klaar&&this.af();tip(this.t<1.2?'Val je naar links? Tik dan rechts':'Blijf in het midden');q.op=min(1,q.op+dt*1.4);if(this.t<1.2)return;
    q.t+=dt;q.v+=(q.a*2.6+sin(this.klok*1.9)*.32+sin(this.klok*3.1)*.22)/max(1,z)*dt;q.v*=1-dt*.7;q.a+=q.v*dt;q.m=max(q.m,abs(q.a));
    if(abs(q.a)>.62){this.oord='Oeps!';this.oordT=.8;toon(200,.25);Object.assign(q,{a:0,v:0,m:9,op:0})}
    if(q.t>=3.4){const m=q.m<.26*z?3:q.m<.5*z?2:1;this.sc3.push(m);this.oord=['','Oeps!','Goed!','Perfect!'][m];this.oordT=.9;toon([0,220,520,780][m],.18);Object.assign(q,{t:0,m:abs(q.a),n:q.n+1});if(q.n>2){this.fase='land';this.t=0;this.bil=false;juich();feest(0,400)}}
  },
  tekenZweef(c,P){
    const s=.85,land=this.fase==='land',q=this.zw,k=land?1-zacht(this.t/.6):q.op,a=land?q.a*k:q.a,h=[mix(3,.05,k),mix(.4,1.45,k),0,0,.03,0,1.12*k],r=[mix(3,.05,k),mix(.4,1.45,k),0,-1.42*k,.03,0,1.12*k],y=75*s;
    P.grond(0,MATY,46,6);c.save();c.translate(0,MATY);c.rotate(a);turner(c,0,-y,s,{h,r,gier:.95,plat:1,oeps:abs(a)>.42,staart:0,pak:pakNu()});c.restore();
    if(land)return;P.v(rh(-120,262,240,20,10),K.wit);P.v(rh(-40,262,80,20,6),K.groen,{plat:1});P.e(klem(a/.62,-1,1)*112,272,13,13,abs(a)<.26*ruimte()?'#2f9e44':abs(a)<.5*ruimte()?'#ff922b':'#e03131');for(let i=0;i<3;i++)rond(c,(i-1)*30,304,8,i<this.sc3.length?'#ffc93c':'#ffffff99');
  }
});
/* de zaal met de mat; show = met publiek en spandoek, mb = breedte van de trampoline */
function zaal(c,vb,mb,show){
  const l=-vb/2;
  const zs=STIJL[aan('zaal')],zk=zs?[zs.k,zs.k2,zs.k3]:ZAAL[aan('zaal')]||ZAAL[''];laag(c,'zaal',vb.toFixed(0)+aan('zaal')+(show?show.id+Math.round(mb):''),l,0,vb,700,(P,k)=>{
    P.v(rh(l,0,vb,430),zk[0],{plat:1});if(zs)motief(k,zs.p,l,20,vb,280,licht(zk[1],.25),38);P.v(rh(l,300,vb,130),zk[1],{plat:1});
    for(let i=-3;i<=3;i++){const x=i*150-52;P.v(rh(x,82,104,128,10),K.wit);P.v(rh(x+9,91,86,110,5),K.lucht,{diep:.3});k.save();k.clip(new Path2D(rh(x+9,91,86,110,5)));P.e(x+30,200,34,24,K.groen,{plat:1});P.e(x+74,206,30,20,K.groen2,{plat:1});k.restore();P.b([[x+52,91],[x+52,201]],6,K.wit,{plat:1});P.b([[x+9,146],[x+95,146]],6,K.wit,{plat:1})}
    P.straal([[-70,84],[70,84],[190,690],[-190,690]],.3);
    P.b([[l+14,232],[l+14,430]],9,K.hout);P.b([[l+82,232],[l+82,430]],9,K.hout);for(let y=246;y<424;y+=25)P.b([[l+14,y],[l+82,y]],6,licht(K.hout,.2));
    if(show){ /* publiek achter een hekje, spandoek en schijnwerpers */
      let z=17;const w=()=>(z=(z*16807)%2147483647)/2147483647;P.v(rh(l,296,vb,132),donker(zk[1],.35),{plat:1});
      for(let j=0;j<4;j++)for(let i=0;i<Math.ceil(vb/27)+1;i++){const x=l+(i+(j%2)*.5)*27,y=316+j*26+w()*5;P.e(x,y+17,12,13,[K.rood,K.goud,K.blauw,K.groen,K.wit][Math.floor(w()*5)],{plat:1});P.e(x,y,8.5,9,w()<.65?K.huid:K.huid2,{plat:1})}
      P.v(rh(l,410,vb,16,0),K.wit);P.v(rh(-122,112,244,58,12),K.rood);k.fillStyle='#fff';const bord=show.q.bord||'TURNSHOW',px=min(38,Math.floor(350/bord.length));k.font=`800 ${px}px "Baloo 2",sans-serif`;k.textAlign='center';k.fillText(bord,0,141+px*.34);
    }
    P.v(rh(l,425,vb,280),zk[2]);for(let i=-5;i<=5;i++)P.b([[i*80,427],[i*135,700]],2.5,donker(zk[2],.15),{plat:1});
    const bx=-l-128;if(!show){P.b([[bx+18,436],[bx+10,466]],8,K.hout);P.b([[bx+104,436],[bx+112,466]],8,K.hout);P.v(rh(bx,418,140,18,8),'#ffd79c')}else for(const e of[-1,1])P.straal([[e*vb*.4-16,0],[e*vb*.4+16,0],[e*-20+110,640],[e*-20-110,640]],.22);
    const n=Math.ceil(vb/240);for(let j=0;j<n;j++){const w=vb/n,x0=l+j*w;P.b(Array.from({length:13},(_,i)=>[x0+w*i/12,44+4*i/12*(1-i/12)*26]),2.5,K.hout,{plat:1});for(let i=0;i<7;i++){const u=(i+.5)/7,x=x0+w*u,y=44+4*u*(1-u)*26;P.v(`M ${x-12} ${y} L ${x+12} ${y} L ${x} ${y+25} Z`,[K.rood,K.goud,K.blauw,K.groen][(i+j)%4],{diep:.5})}}
    P.v(rh(-mb/2-34,548,mb+68,48,14),K.rood);P.v(rh(-mb/2-34,548,mb+68,14,7),licht(K.rood,.35),{plat:1});
  });
  if(show)tribune(c,pen(c),ouders,{vb,y:410,t:performance.now()/1000,blij:!!nu&&(nu.fase==='prijs'||!!(nu.show&&nu.show.nu))});
}
function trampoline(c,P,mb,diep,M=510){
  for(const e of[-1,1])P.b([[e*mb/2,M],[e*(mb/2+14),562]],9,K.nacht);
  c.beginPath();c.moveTo(-mb/2,M);c.quadraticCurveTo(0,M-26,mb/2,M);c.quadraticCurveTo(0,M+22+diep*2,-mb/2,M);c.fillStyle=K.nacht2;c.fill();
  c.strokeStyle=K.nacht;c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(-mb/2,M);c.quadraticCurveTo(0,M+22+diep*2,mb/2,M);c.stroke();c.strokeStyle=K.goud;c.lineWidth=9;c.beginPath();c.moveTo(-mb/2,M);c.quadraticCurveTo(0,M-26,mb/2,M);c.stroke();
  for(const e of[-1,1])P.b([[e*(mb/2+4),M],[e*(mb/2-30),M+4+diep*.3]],13,K.goud);
}
const turn={
  ...toestel,
  show:null,over:0,per:3,t:0,fase:'warm',vlucht:true,rij:false,sc3:[],klok:0,oord:'',oordT:0,nr:0,truc:SPRONGEN[0],
  begin(){this.show=null;if(this.truc.show)this.truc=SPRONGEN[0];this.nogeens();this.kies()},
  L:LT,ander:'Andere oefening',kies(){LT.toon(this,'Kies je oefening','Eén beurt is 3 keer oefenen.')},
  speel(i){const q=SPRONGEN[i],door=()=>starten(this,i);if(!q.show&&this.over<1&&!kid.beurten)return door();if(q.id==='vloer')return maakVloer(door);if(q.id==='eigen')return maakTruc(door);if(!q.kies)return door();if(kid.beurten)kiesTwee(q,l=>{this.eigen=l;door()})},
  zet(i){this.nr=i;const q=SPRONGEN[i];this.show=q.show?{nr:0,ronde:0,id:q.id,q,rij:q.rondes?[...(q.kies?this.eigen:[]),...q.rondes[0].rij]:q.show,rivalen:q.rivalen,cijfers:[],delen:[]}:null;this.truc=q.show?this.deelVan(0):q;$('keuze').hidden=$('uitslag').hidden=true;toon(600);this.nogeens()},
  /* ---- turnshow: vier onderdelen, na elk onderdeel cijfers van de jury ---- */
  deelVan(n){return SPRONGEN.find(q=>q.id===this.show.rij[n])},
  jury(){
    const w=this.show,c=juryCijfers(this.sc3),q=w.q;w.cijfers.push(...c);w.nu=c;w.delen.push((c[0]+c[1]+c[2])/3);if(q.rondes)w.stand=tussenstand(kid.naam,w.delen,w.rivalen);w.t=this.klok;c.forEach((q,i)=>toon(q>8?784:q>6?587:440,.2,.3+i*.35));
    const nog=w.nr+1<w.rij.length,ronde=q.rondes&&q.rondes.length>1?q.rondes[w.ronde].naam+'. ':'',meer=q.rondes&&w.ronde+1<q.rondes.length,plek=w.stand&&w.stand.findIndex(q=>q.ik)+1;tip(`${ronde}Onderdeel ${w.nr+1} van ${w.rij.length}: ${this.truc.naam.toLowerCase()}`);
    const verder=()=>{w.nu=null;
      if(nog){w.nr++;this.truc=this.deelVan(w.nr);return this.nogeens()}
      if(!meer)return this.prijzen();
      if(plek>q.door){this.fase='prijs';this.t=0;w.uit=1;w.plek=plek;w.gem=w.delen.reduce((a,b)=>a+b,0)/w.delen.length;return uitslag(w.id,1,`${plek}e in de ${q.rondes[w.ronde].naam.toLowerCase()}`,`De beste ${q.door} gaan door. Tik als de ring dicht is, dan wordt je cijfer hoger.`)}
      w.rivalen=[...w.rivalen].slice(0,max(3,w.rivalen.length-2));w.ronde++;w.nr=0;w.rij=q.rondes[w.ronde].rij;w.delen=[];w.stand=null;this.truc=this.deelVan(0);this.nogeens();juich();this.oord='Door naar de '+q.rondes[w.ronde].naam.toLowerCase()+'!';this.oordT=1.4;
    };
    zetKnoppen([[nog?'Volgende onderdeel':!meer?'Naar de prijzen':plek>q.door?'Klaar':'Naar de '+q.rondes[w.ronde+1].naam.toLowerCase(),verder,false,'groot']]);
  },
  prijzen(){
    const w=this.show,q=w.q;w.gem=q.rondes?w.delen.reduce((a,b)=>a+b,0)/w.delen.length:w.cijfers.reduce((a,b)=>a+b,0)/w.cijfers.length;w.m=showMedaille(w.gem);w.tekst=w.gem.toFixed(1).replace('.',',');
    if(w.stand){w.plek=w.stand.findIndex(q=>q.ik)+1;w.m=[3,2,1,1][min(3,w.plek-1)]}
    this.fase='prijs';this.t=0;tip('Wat een applaus!');juich();feest(-90,330,60);feest(90,330,60);
    zetKnoppen([['Klaar',()=>{if(w.m>1)LT.tel(this.nr);const straks=LT.volgende(this.nr);if(w.stand)return uitslag(w.id,w.m,q.titels[min(3,w.plek-1)],w.plek===1?`Een ${w.tekst} van de jury. ${q.uit}`:`Een ${w.tekst} van de jury. ${w.plek===2?'Bijna goud! Ga je ook voor de eerste plek?':'Tik als de ring dicht is, dan wordt je cijfer hoger.'}`);uitslag('turnshow',w.m,`Een ${w.tekst} van de jury`,w.m===3?`De turnshow is van jou! ${straks}`:w.m===2?'Heel knap gedaan. Ga je ook voor goud?':'Je hebt de hele show geturnd. Tik als de ring dicht is, dan wordt je cijfer hoger.')},false,'groot']]);
  },
  tekenJury(c,P){
    const w=this.show;if(!w||!w.nu)return;const t=this.klok-w.t;
    if(w.stand&&t>1.4){const n=w.stand.length,dy=n>6?19:n>4?21:26;P.v(rh(-140,n>4?66:102,280,n*dy+14,14),K.ink,{plat:1});c.font=`700 ${n>4?17:20}px "Baloo 2",sans-serif`;w.stand.forEach((q,i)=>{const y=(n>4?88:128)+i*dy;if(q.ik)P.v(rh(-132,y-(n>4?16:19),264,n>4?dy:25,8),K.goud,{plat:1});c.fillStyle=q.ik?K.ink:'#fff';c.textAlign='left';c.fillText(`${i+1}. ${q.naam.slice(0,14)}`,-122,y);c.textAlign='right';c.fillText(q.cijfer.toFixed(1).replace('.',','),122,y)})}
    w.nu.forEach((q,i)=>{const k=zacht((t-.3-i*.35)/.25);if(!k)return;const x=(i-1)*96,y=268+(1-k)*40;c.globalAlpha=k;P.b([[x,y+30],[x,y+62]],8,K.hout);P.v(rh(x-38,y-34,76,66,12),K.wit);c.fillStyle=q>8?'#1f7f42':K.ink;c.font='800 46px "Baloo 2",sans-serif';c.textAlign='center';c.fillText(q,x,y+15);c.globalAlpha=1});
  },
  tekenPrijs(c,P){
    if(this.show.uit)return;const w=this.show,y=548,v=abs(sin(this.t*4))*(this.t<2.4?10:0);
    P.v(rh(-150,y-34,96,34,6),'#b8c2d0');P.v(rh(54,y-22,96,22,6),'#c77b43');P.v(rh(-54,y-58,108,58,6),K.goud);
    c.fillStyle=K.ink;c.font='800 34px "Baloo 2",sans-serif';c.textAlign='center';c.fillText('★',0,y-18);
    if(w.stand){
      const plekken=[[0,58],[-102,34],[102,22],[50,-40]],h=HOUDING.strek,L=[['#80441f','#2fa85a'],['#e8b448','#2277dd'],['#34204a','#7a45e6']];let n=0;
      w.stand.forEach((q,i)=>{const[x,o]=plekken[min(3,i)],u=L[n%3];if(!q.ik)n++;if(i>2&&!q.ik)return;const hh=q.ik?h:HOUDING.rust;P.grond(x,y-o,30,5);turner(c,x,y-o-(q.ik?v:0)-heupHoogte(hh)*.72,.72,{h:hh,gier:0,plat:1,staart:0,pak:q.ik?pakNu():u[1],haar:q.ik?0:u[0]})});
      if(w.plek<4)beker(P,plekken[w.plek-1][0]+(w.plek===1?0:0),y+42,.8,w.m);
      P.v(rh(-78,226,156,78,16),K.wit);c.fillStyle='#c2255c';c.font='800 58px "Baloo 2",sans-serif';c.textAlign='center';c.fillText(w.tekst,0,285);return;
    }
    beker(P,-102,y-34,1.05,w.m);P.grond(0,y-58,34,5);
    const h=HOUDING.strek;turner(c,0,y-58-v-heupHoogte(h)*.76,.76,{h,gier:0,plat:!v,staart:0,pak:pakNu()});
    P.v(rh(-78,226,156,78,16),K.wit);c.fillStyle='#c2255c';c.font='800 58px "Baloo 2",sans-serif';c.fillText(w.tekst,0,285);
  },
  doel(){return this.truc.knop?this.p1+.55:.84},
  nogeens(){Object.assign(this,{t:0,fase:'warm',vlucht:true,rij:false,sc3:[],oordT:0,p1:null,p2:null,ang:0,klaar:0,deel:0,raak:0,wieb:0,krom:0,bx:0,links:false,bil:false,st:0,mis:[],xo:undefined,vi:0,vl:mijnVloer()});snip=[];
    const T=this.truc.toestel;if(T==='Lint')this.beginLint();if(T==='Vloer')speelLied(this.vl.lied);
    if(T==='Zweef'){this.beginZweef();zetKnoppen([['Links',()=>this.duw(-1),false,'half'],['Rechts',()=>this.duw(1),false,'half']])}else zetKnoppen([['Spring!',()=>{},false,'groot','tikknop']]);tip('Tik als de ring dicht is')},
  knop(t){const b=$('tikknop');if(b&&b.textContent!==t)b.textContent=t},
  meet(e){const a=abs(e)/(this.truc.ruim*ruimte()),q=a<.13?3:a<.28?2:1;this.sc3.push(q);this.oord=['','Oeps!','Goed!','Perfect!'][q];this.oordT=.9;toon([0,220,520,780][q],.18);return q},
  down(x,y,W,H){
    if(this.fase==='prijs')return;
    if(this.truc.toestel)return this['tik'+this.truc.toestel](x,y,W,H);
    if(this.fase==='warm'&&!this.rij){
      const voor=this.vlucht?VT-this.t+CT/2:CT/2-this.t,na=this.vlucht?this.t+CT/2:9;
      if(!this.vlucht||voor<.42){this.meet(voor);this.rij=true}
      else if(na<.3){this.meet(na);this.start()}
      else{this.oord='Wacht nog even';this.oordT=.6}
    }else if(this.fase==='groot'){
      const p=this.t/GT;
      if(this.p1===null){if(p<.06)return;this.p1=p;this.meet((p-.25)*GT)}
      else if(this.p1>=0&&this.p2===null){if(p<this.doel()-.25){if(p-this.p1>.12){this.oord='Wacht nog even';this.oordT=.5}return}this.p2=p;this.a2=this.ang;this.q2=this.meet((p-this.doel())*GT)}
    }
  },
  move(x,y,W,H){if(this.truc.toestel==='Lint'&&this.lt.aan)this.beweegLint(x,y,W,H)},up(){},toets(k){if(this.truc.toestel==='Zweef'&&/Left|Right/.test(k))return this.duw(k==='ArrowLeft'?-1:1);if(k===' '||k==='Enter')this.down()},
  start(){this.fase='groot';if(!this.truc.knop)this.p1=0;this.vlucht=true;this.rij=false;toon(300,.25);toon(450,.25,.08)},
  upd(dt){
    this.klok+=dt;this.oordT-=dt;this.t+=dt;if(this.fase==='prijs')return;
    if(this.truc.toestel&&!$('keuze').hidden){this.t=0;return}
    if(this.truc.toestel)return this['upd'+this.truc.toestel](dt);
    if(this.fase==='warm'){
      if(this.vlucht&&this.t>=VT){this.vlucht=false;this.t-=VT;toon(150,.12)}
      else if(!this.vlucht&&this.t>=CT){this.vlucht=true;this.t-=CT;if(this.rij)this.start()}
      this.knop('Spring!');
    }else if(this.fase==='groot'){
      const p=min(1,this.t/GT);
      if(this.p1===null){if(p>.5){this.p1=this.p2=-1;this.sc3.push(1,1);this.oord='Mooie streksprong!';this.oordT=1.2}}
      else if(this.p1>=0){
        if(this.p2===null){this.ang=(this.truc.tot||0)*(this.truc.over?min(.97,.87*(p-this.p1)/.55):zacht((p-this.p1)/.55));if(p>.965){this.p2=p;this.a2=this.ang;this.q2=1;this.sc3.push(1);this.oord='Oeps!';this.oordT=.9}}
        else{const k=klem((p-this.p2)/max(.01,.98-this.p2),0,1),eind=this.truc.tot||0;this.ang=mix(this.a2,eind,1-(1-k)*(1-k))}
      }
      this.knop(this.p1===null?this.truc.knop:this.p2===null?'Landen!':'Hoera!');
      tip(this.p1===null?this.truc.wat:this.p2===null?'Tik om te landen':'Armen omhoog!');
      if(p>=1){this.fase='land';this.t=0;this.bil=this.p1>=0&&this.q2===1;toon(this.bil?120:170,.25);if(!this.bil){juich();feest(0,430)}}
    }else if(this.fase==='land'&&this.t>1.7&&!this.klaar)this.af();
  },
  /* klaar met een oefening: medaille en wat er nu open is */
  af(){
      this.klaar=1;if(this.show)return this.jury();
      const q=this.truc,i=this.nr,n=this.sc3.reduce((a,b)=>a+b,0)/this.sc3.length,m=n>=2.6?3:n>=2?2:1,mis=this.p1<0,goed=m>1&&!mis&&!this.bil;
      const dicht=i<SPRONGEN.length-1&&!isOpen(i+1);if(goed)LT.tel(i);
      const nieuw=dicht&&isOpen(i+1)?SPRONGEN[i+1]:null,straks=LT.volgende(i);
      uitslag(q.id,mis||this.bil?1:m,nieuw?'Nieuwe oefening!':mis?'Streksprong':this.bil?'Zachte landing':goed?q.naam+' gelukt':'Bijna!',
        nieuw?nieuw.show?`Je mag nu meedoen: ${nieuw.naam}!`:`Je kunt nu de ${nieuw.naam.toLowerCase()} leren.`:mis?`Tik in de lucht, dan wordt het een ${q.naam.toLowerCase()}.`:this.bil?'Je zat op je billen! Tik pas als de ring dicht is.':!goed?'Tik als de ring dicht is.':straks?straks:m===3?'Wat knap gedaan!':'Ga je ook voor goud?',
        nieuw&&[nieuw.show?'Naar de wedstrijd':'Volgende oefening',()=>this.speel(i+1)]);
  },
  draw(c,W,H){
    const s=H/700,vb=W/s,mb=min(330,vb*.84),M=510;this.vb=vb;
    c.save();c.scale(s,s);c.translate(vb/2,0);const l=-vb/2;
    const P=pen(c);
    zaal(c,vb,mb,this.show);
    const tekst=oy=>{if(this.oordT>0){c.font='800 38px "Baloo 2",sans-serif';c.textAlign='center';c.lineWidth=9;c.lineJoin='round';c.strokeStyle='#fff';c.fillStyle='#c2255c';c.strokeText(this.oord,0,oy);c.fillText(this.oord,0,oy)}};
    if(this.fase==='prijs'){this.tekenPrijs(c,P);snippers(c,1/60);c.restore();return}
    if(this.truc.toestel){this['teken'+this.truc.toestel](c,P);this.tekenJury(c,P);if(!this.show||!this.show.nu)tekst(300);snippers(c,1/60);c.restore();return}
    /* hoogte */
    let y=0,h=HOUDING.strek,hh=75,oeps=false,plat=false,salto=0,gier={hurk:1.05,spreid:.3,}[this.truc.id]||(this.truc.over?PI/2-.02:.35),schroef=0;
    const veer=q=>-34*sin(PI*q);
    if(this.fase==='warm'){
      if(this.vlucht){const p=this.t/VT,k=4*p*(1-p);y=100*k;h=mengH(HOUDING.rust,HOUDING.strek,k)}
      else{const q=this.t/CT;y=veer(q);h=mengH(HOUDING.rust,HOUDING.buig,sin(PI*q));hh=heupHoogte(h);plat=true}
    }else if(this.fase==='groot'){
      const p=min(1,this.t/GT),id=this.truc.id;y=this.truc.hoog*4*p*(1-p);
      h=mengH(mengH(HOUDING.rust,HOUDING.strek,zacht(p/.12)),HOUDING.land,zacht((p-.9)/.1));
      if(this.p1!==null&&this.p1>=0&&this.truc.knop){
        /* hurk en spreidhoek zijn op het hoogste punt en strekken ruim voor de landing weer uit */
        const over=this.truc.over,sc=this.truc.schroef,open=over?(this.p2===null?1:this.p2):min(this.p2===null?1:this.p2,this.p1+.34),k=zacht((p-this.p1)/.09)*(1-zacht((p-open)/.09));
        h=mengH(h,sc?[.9,.25,1.9,0,.02,0,0]:HOUDING[over?'hurk':id==='half'||id==='heel'?'draai':id],k);
        if(over)salto=this.ang;if(sc)schroef=sc*zacht(this.ang/this.truc.tot);
      }
    }else{
      const q=this.t;y=q<.35?veer(q/.35):12*abs(sin((q-.35)*9))*Math.exp(-(q-.35)*4);
      if(this.bil){h=mengH(HOUDING.land,HOUDING.zit,zacht(q/.12));hh=mix(60,9,zacht(q/.12));oeps=q<.8}
      else{h=q<.35?mengH(HOUDING.land,HOUDING.buig,sin(PI*q/.35)):mengH(HOUDING.land,HOUDING.strek,zacht((q-.35)/.25));hh=heupHoogte(h);plat=true}
    }
    if(this.fase!=='warm'&&(this.truc.id==='half'||this.truc.id==='heel'))gier+=this.ang;
    const diep=max(0,-y);
    /* trampoline */
    trampoline(c,P,mb,diep,M);
    if(y>0)P.grond(0,M-2,max(8,46-y*.12),6);
    if(this.fase==='groot'&&this.t<.7)for(const x of[-40,0,40]){c.globalAlpha=1-this.t/.7;P.b([[x*.8,M-20],[x,M-20-min(y,110)*(x?.7:1)]],5,'#ffffff',{plat:1});c.globalAlpha=1}
    const vy=y-(this.yo===undefined?y:this.yo);this.yo=y;this.st=mix(this.st||0,klem(-vy*.11,-.8,.8),.2);
    /* ring */
    let rest=null,dl=1,ry=M,br=30;
    if(this.fase==='warm'&&!this.rij){rest=this.vlucht?VT-this.t+CT/2:max(0,CT/2-this.t);dl=.95}
    else if(this.fase==='groot'){ry=M-y-52;br=68;if(this.p1===null){dl=.25*GT;rest=dl-this.t}else if(this.p2===null){dl=.5*GT;rest=this.doel()*GT-this.t}}
    if(rest!==null){const dicht=abs(rest)<.13*ruimte();c.lineWidth=5;c.strokeStyle='#ffffffcc';c.beginPath();c.ellipse(0,ry,br,br===30?12:br,0,0,7);c.stroke();
      const r=br+110*klem(rest/dl,0,1);c.lineWidth=dicht?12:8;c.strokeStyle=dicht?'#2f9e44':'#ff922b';c.beginPath();c.ellipse(0,ry,r,br===30?r*.4:r,0,0,7);c.stroke()}
    turner(c,0,M-y-1-hh*.76,.76,{h,gier,salto,schroef,oeps,plat,staart:this.st,pak:pakNu(),...this.wie});
    this.tekenJury(c,P);if(!this.show||!this.show.nu)tekst(this.fase==='groot'&&y<170?190:400);
    snippers(c,1/60);c.restore();
  }
};

/* ================= VOETBAL ================= */
const maat2=()=>({huid:K.huid2,haar:'#34204a',kapsel:'kort',shirt:ik.shirt,kous:ik.shirt,broek:'#ffffff',schoen:K.goud,nr:'8'});
const TRUI={'trui-geel':'#f2b705','trui-groen':'#2fa85a','trui-roze':'#f0589a'};
const keeper=()=>({huid:K.huid2,haar:'#34204a',kapsel:'kort',shirt:(STIJL[aan('trui')]||{}).k||TRUI[aan('trui')]||K.blauw,lang:1,broek:K.nacht,schoen:'#34204a',hand:'#ffffff'});
const BAL={'':'#ffffff','bal-oranje':'#ff9a3c','bal-blauw':'#7cc4ff','bal-goud':'#ffd24a','bal-rood':'#ff7466','bal-groen':'#8fe07a'};
/* juichdans na een doelpunt */
function juichen(t,j=aan('juich')){
  const w=sin(t*8);
  if(j==='juich-vlieg')return{h:{a:[1.57,.02,-1.57,-.02],rot:sin(t*4)*.22,b:[w*.35,-.3,-w*.35,-.3]},y:0};
  if(j==='juich-robot'){const k=Math.floor(t*4)%2?1:-1;return{h:{a:[1.35,1.55*k,-1.35,1.55*k],b:[.12+.1*k,0,-.12+.1*k,0]},y:0}}
  if(j==='juich-draai')return{h:{a:[2,.4,-2,-.4]},y:abs(sin(t*5))*8,draai:t*7};
  if(j==='juich-golf')return{h:{a:[2.2+sin(t*7)*.6,sin(t*7-1)*.7,-2.2+sin(t*7)*.6,sin(t*7-1)*.7]},y:abs(sin(t*3.5))*8};
  if(j==='juich-vuist-3')return{h:{a:[2.9-abs(sin(t*6))*1.1,.9,-.5,-.7],b:[.25,-.3,-.25,.2]},y:abs(sin(t*6))*13};
  if(j==='juich-dans-4')return{h:{a:[1.5+w*.9,.7,-1.5+w*.9,-.7],b:[.3+max(0,w)*.7,-max(0,w)*1.1,-.3-max(0,-w)*.7,max(0,-w)*1.1],rot:w*.1},y:abs(w)*9};
  if(j==='juich-gitaar-5')return{h:{a:[1.05+sin(t*18)*.2,1.1,1.9,-.5],b:[.45,-.35,-.3,-.1],rot:-.14+sin(t*5)*.07},y:abs(sin(t*5))*4};
  if(j==='juich-aap-6')return{h:{a:[.75,1.9+sin(t*13)*.25,-.75,-1.9-sin(t*13)*.25],b:[.55,-1,-.55,1]},y:abs(sin(t*6.5))*12-6};
  if(j==='juich-breek-7')return{h:{a:[1.6+w*.4,1.3*sin(t*8-1),-1.6+w*.4,1.3*sin(t*8-1)],b:[.9*w,-.6,-.9*w,.3],rot:sin(t*4)*.35},y:abs(sin(t*8))*10,draai:t*4};
  if(j==='juich-koning-8')return{h:{a:[1.9+sin(t*9)*.22,1,-.7,1.7],b:[.05,0,-.05,0]},y:0};
  if(j==='juich-vuurwerk-8'){const k=abs(sin(t*3.6));return{h:{a:[2.35,0,-2.35,0],b:[.95*k,0,-.95*k,0]},y:k*46}}
  return{h:{a:[2,.4,-2,-.4]},y:abs(w)*24};
}
const gras=()=>{const q=STIJL[aan('veld')];return q?[q.k,q.k2]:[K.gras,K.gras2]};
/* training die gekozen is: 0, 1, 2 of 3 */
let eerlijk=false; // bij samen spelen telt training niet mee
/* hoeveel speling het kind krijgt dat nu speelt */
const ruimte=()=>ruimteVan(eerlijk?duo.beurt():kid),knalZone=()=>[.79-.13*ruimte(),.79+.13*ruimte()]; // het groene stuk van de krachtbalk
const kracht=s=>eerlijk?0:kid.gekozen.filter(x=>x.startsWith(s+'-')).length;
const DOELEN=[[-.36,.68],[.36,.68],[-.37,.26],[.37,.26],[0,.24]];
/* snel = hoe snel de keeper duikt; zonder snel is er geen keeper */
const LESSEN=[
  {id:'dribbel',naam:'Dribbelen',soort:'dribbel',tip:'Schuif je vinger door de poortjes'},
  {id:'pass',naam:'Passen',vanaf:2,soort:'pass',tip:'Veeg de bal naar je maatje'},
  {id:'leeg',naam:'Leeg doel',vanaf:3,soort:'schot',tip:'Veeg de bal in het doel'},
  {id:'mik',naam:'Mikken',vanaf:4,soort:'schot',ring:1,tip:'Veeg de bal door de ring'},
  {id:'keeper',naam:'Met keeper',vanaf:6,soort:'schot',snel:.16,tip:'Schiet langs de keeper'},
  {id:'schaar',naam:'Schaar',vanaf:7,soort:'schaar',tip:'Tik op de gele kant als de ring dicht is'},
  {id:'top',naam:'Topschutter',vanaf:8,soort:'schot',snel:.36,ring:1,tip:'Langs de keeper en door de ring'},
  {id:'vrij',naam:'Vrije trap',vanaf:9,soort:'schot',snel:.2,ring:1,muur:1,tip:'Veeg over het muurtje'},
  {id:'toernooi',naam:'Toernooi',vanaf:10,show:1},
  {id:'hoog',naam:'Hooghouden',vanaf:11,soort:'hoog',tip:'Tik als de ring om de bal dicht is'},
  {id:'straf',naam:'Strafschop',vanaf:12,soort:'schot',snel:.9,straf:1,tip:'Kijk waar de keeper leunt en schiet de andere kant op'},
  {id:'panna',naam:'Panna',vanaf:14,soort:'panna',tip:'Tik als zijn benen wijd staan'},
  {id:'kop',naam:'Koppen',vanaf:16,soort:'schot',snel:.3,actie:'kop',tip:'Tik op de vrije kant als de ring dicht is'},
  {id:'voorzet',naam:'Voorzet geven',vanaf:18,soort:'pass',voorzet:1,tip:'Veeg de bal naar je maatje, hij loopt!'},
  {id:'volley',naam:'Volley',vanaf:19,soort:'schot',snel:.3,actie:'volley',tip:'Tik op de vrije kant als de ring dicht is'},
  {id:'bekertoernooi',naam:'Bekertoernooi',vanaf:20,show:1},
  ...LESSEN3.map(q=>q.show?{...q,naam:TOERNOOIEN[q.id].naam,vanaf:TOERNOOIEN[q.id].vanaf}:q)
];
/* de club groeit mee: [vanaf level, naam] */
const CLUBS=[[1,'Pleintje'],[5,'Dorpsclub'],[15,'Stadsclub'],[25,'Topclub'],[35,'Euroclub'],[45,'Sterrenclub'],[55,'Wereldclub'],[65,'Superclub'],[75,'Legendenclub']];
const clubTrap=()=>CLUBS.filter(q=>q[0]<=kid.stand.level).length-1,clubNaam=()=>CLUBS[max(1,clubTrap())][1];
const les=id=>LESSEN.find(q=>q.id===id);
/* ---- hoofdstuk 2: hooghouden, panna, koppen en volley ---- */
const HOOG={s:1.75,y:612,n:10};
/* voet- en kniepunt van het figuur (zie figuur.js: heupen op 75*F, benen van 2 keer 35) */
const beenPunt=(a,b,s,y,knie)=>{const f=.68*s,hy=y-75*f;return knie?[(7+35*sin(a))*f,hy+35*cos(a)*f]:[(7+35*sin(a)+35*sin(a+b))*f,hy+(35*cos(a)+35*cos(a+b))*f]};
const VOET=[.95,-.35],KNIE=[1.5,-1.5];
const raakPunt=knie=>{const q=beenPunt(...(knie?KNIE:VOET),HOOG.s,HOOG.y,knie);return knie?[q[0]-4,q[1]-30]:[q[0]+5,q[1]-29]};
const truc2=()=>({
  kant:-1,hint:1,
  /* nieuwe bal: gewone bal ligt klaar, strafschop kiest een hoek, kopbal en volley komen eraan */
  start(){
    this.fase=this.les.actie?'aan':'mik';this.t=0;this.een=this.les.een2?1:0;if(this.les.soort==='keep')return this.beginKeep();this.kant=this.les.voorzet||this.les.lang||this.les.hoek?-this.kant:random()<.5?-1:1;this.hint=random()<.5?-1:1;this.tik=null;this.draai=0;this.slag=0;this.wachtS=1.1+random()*1.3;
  },
  /* ---- hooghouden: 10 keer, bij 4 en 8 met de knie ---- */
  beginHoog(){this.hz={t:0,T:1.25,van:raakPunt(0),hoog:0,tik:null,los:0}},
  metKnie(){return this.n%4===3},
  tikHoog(){
    const z=this.hz;if(this.klaar||z.los||z.tik)return;const e=z.T-z.t;
    if(e>.3||z.t<z.dicht){z.dicht=z.t+.25;tip('Wacht tot de ring dicht is');return} // steeds maar tikken helpt niet
    z.tik=abs(e)<(.1+.02*kracht('controle'))*ruimte()?2:1;if(e<=0)this.raakHoog();
  },
  raakHoog(){
    const z=this.hz,knie=this.metKnie(),top=z.tik===2;this.uit.push(top?3:1);this.score++;this.oord=top?(knie?'Knie!':['Hop!','Mooi!','Ja!'][this.n%3]):'Net aan!';toon(480+this.n*40,.12);this.n++;this.t=0;
    this.hz={t:0,T:max(.8,1.05-.025*this.n),van:raakPunt(knie),hoog:1,tik:null,los:0,been:knie?KNIE:VOET};
  },
  updHoog(dt){
    const z=this.hz;if(this.klaar)return;z.t+=dt;if(this.t>.5&&!z.los)this.oord='';
    if(this.n>=HOOG.n){if(this.t>.55){const g=this.score,k=g>=9?3:g>=6?2:1;if(k>1)feest(0,300);this.einde(k,`${g} van de 10 keer`,k===3?'De bal valt nooit meer op de grond!':k===2?'Goed gedaan. Haal je ze alle tien?':'Wacht rustig tot de ring dicht is.')}return}
    if(z.los){if(z.t>1.25){this.n++;this.oord='';this.t=.6;this.hz={t:0,T:1.25,van:raakPunt(0),hoog:0,tik:null,los:0}}return}
    if(z.tik&&z.t>=z.T)this.raakHoog();
    else if(z.t>z.T+.12*max(1,ruimte())){this.uit.push(0);this.oord='Gevallen!';toon(190,.25);z.los=1;z.t=0;tip('Tik als de ring om de bal dicht is')}
  },
  tekenHoog(c,P){
    const z=this.hz,naar=raakPunt(this.metKnie()),H=230*z.T*z.T,k=z.t/z.T;let bx,by;
    if(z.los){const t=z.t,y0=naar[1]+6,val=.09;bx=naar[0]+t*70;by=t<val?mix(y0,596,t/val):596-abs(sin((t-val)*6))*46*Math.exp(-2.2*t)}
    else if(z.hoog){bx=mix(z.van[0],naar[0],k);by=mix(z.van[1],naar[1],k)-4*H*k*(1-k)}
    else{bx=naar[0];by=mix(naar[1]-330,naar[1],k*k)}
    /* het been komt omhoog vlak voor de bal er is en zakt daarna weer */
    const knie=this.metKnie(),doel=knie?KNIE:VOET,op=z.los?1-zacht(z.t/.3):zacht(1-(z.T-z.t)/.26),na=z.hoog?1-zacht(z.t/.26):0,b=op>=na?doel.map(v=>v*op):z.been.map(v=>v*na),w=sin(this.klok*3)*.06;
    P.grond(0,HOOG.y+4,46,9);P.grond(bx,HOOG.y+6,klem(26-(HOOG.y-by)*.03,12,26),5);
    figuur(c,0,HOOG.y,HOOG.s,{look:ik,houding:{oeps:z.los,b:[b[0]+.04,b[1],-.06,0],a:[.75+w,.35,-.75+w,-.35]}});
    this.bal(c,bx,by,21,this.klok*3);
    if(!z.los&&this.n<HOOG.n){const e=z.T-z.t,dicht=abs(e)<.1*ruimte();c.lineWidth=4;c.strokeStyle='#ffffffcc';c.beginPath();c.arc(bx,by,33,0,7);c.stroke();c.lineWidth=dicht?10:7;c.strokeStyle=dicht?'#2f9e44':'#ff922b';c.beginPath();c.arc(bx,by,33+95*klem(e/.9,0,1),0,7);c.stroke()}
    for(let i=0;i<HOOG.n;i++){const p=this.uit[i];rond(c,(i-4.5)*27,672,10,p===undefined?'#ffffff44':p===3?'#ffc93c':p?'#fff':'#1f6b2d')}
  },
  /* ---- panna: bal door de benen, zelf eromheen. Het kind staat schuin voor de tegenstander, zodat je zijn benen ziet ---- */
  nieuwePanna(){const k=this.n%2?1:-1,oud=this.pz&&this.n?this.pz.eind:null;this.pz={z:3.6,t:0,open:0,v:2.3+.28*this.n,uit:null,k,oud:oud===null?k*66:oud,eind:-k*60,rt:0}},
  tikPanna(){
    const q=this.pz;if(q.uit||this.klaar)return;if(q.z>.8){tip('Kom eerst wat dichterbij');return}
    this.pannaKlaar(q.open>grensMet(.72,ruimte())-.05*kracht('controle')?3:q.open>grensMet(.42,ruimte())?1:0);
  },
  pannaKlaar(pt,te){
    const q=this.pz;q.uit={t:0,pt};this.uit.push(pt);this.score+=pt;this.oord=pt===3?'Panna!':pt?'Er net door!':'Bal kwijt!';this.t=0;
    tip(pt===3?'3 sterren erbij':pt?'1 ster, wacht tot zijn benen heel wijd staan':te||'Zijn benen waren dicht');if(pt){juich();feest(0,420,pt===3?50:20)}else toon(200,.3);
  },
  updPanna(dt){
    const q=this.pz,U=q.uit;if(this.klaar)return;q.rt+=dt;const v=U?U.pt?1.6:0:q.z>.75?1.7:0;q.z-=dt*v;this.d+=dt*v;
    if(!U){if(q.z<=.8)q.t+=dt;q.open=(1-cos(q.t*q.v))/2;if(q.t>9)this.pannaKlaar(0,'Tik als zijn benen wijd staan');return}
    U.t+=dt;if(U.t>.95)this.oord='';if(U.t>1.75){this.n++;if(this.n>=5){this.n=4;const v=this.score/15,k=this.medaille(v);return this.einde(k,`${this.score} van de 15 sterren`,k===3?'Jij bent de koning van de panna!':k===2?'Goed gedaan. Ga je ook voor goud?':'Tik als zijn benen heel wijd staan.')}
      if(!U.pt)q.eind=q.k*66;this.nieuwePanna();this.meld()}
  },
  tekenPanna(c,m){
    const P=pen(c),q=this.pz,U=q.uit,z=q.z,rood=ik.shirt==='#d92f3f'?'#2277dd':'#d92f3f',raak=U&&U.pt,x0=q.k*66,t=U?U.t:0;
    /* de heupen zakken als de benen wijd gaan, zodat de voeten op het gras blijven */
    const man=()=>{if(z<-.5||z>10)return;const k=diepte(z),y=grond(z),a=.1+.72*q.open,s=1.42*k,f=raak?zacht((t-.2)/.3):0;P.grond(0,y,(22+42*q.open)*k,8*k);
      figuur(c,0,y+70*(1-cos(a))*.68*s,s,{look:{huid:K.huid2,haar:'#34204a',kapsel:'kort',shirt:rood,kous:rood,broek:'#24407c',schoen:'#34204a',nr:'4'},kijk:q.k,houding:{oeps:raak,blij:U&&!raak,a:raak?[.5+f*.6,.6,-.5-f*.6,-.6]:[.9,.5,-.9,-.5],b:[a,0,-a,0]}})};
    /* bal: in één rechte lijn van de voet door de benen, en daar komt het kind weer bij */
    const loopt=U?raak:z>.75,w=loopt?sin(this.klok*13):0,naast=x=>x+(q.k<0?1:-1)*20,om=zacht((t-.42)/.5);
    const px=raak?mix(x0,q.eind,om):mix(q.oud,x0,zacht(q.rt/.9));let bz=0,wx=naast(px);
    if(U){const u=raak?1.9*(1-(1-min(1,t/.7))**2):.85*zacht(t/.25);bz=max(0,.75*u-(raak?1.6*t:0));wx=naast(x0)*(1-u);if(raak&&bz<=0)wx=mix(wx,naast(px),zacht((t-.88)/.25))}
    const bk=diepte(bz),br=19*bk,bx=wx*bk,by=grond(bz)-(bz?br*.8:16)-(loopt&&!U?abs(sin(this.klok*6.5))*4:0);
    const bal=()=>{P.grond(bx,by+br,br*.9,br*.28);this.bal(c,bx,by,br,this.d*5+t*6)},kind=()=>{P.grond(px,610,36,8);const duw=U&&t<.3?sin(PI*t/.3):0,kant=q.k<0?1:-1;
      figuur(c,px,606-abs(w)*4,1.42,{id:'speler',look:ik,rug:1,kijk:kant,houding:{oeps:U&&!raak,rot:raak?.2*sin(2*PI*klem((t-.42)/.55,0,1)):0,b:duw?[.15+duw*.75,-.2,-.15,-.1]:loopt?[w*.45,-.5-w*.3,-w*.45,-.5+w*.3]:[.12,0,-.12,0],a:[.5+w*.5,.5,-.5+w*.5,-.5]}})};
    /* wie het verst weg is wordt het eerst getekend */
    [[z,man],[U?bz:-.01,bal],[.0,kind]].sort((a,b)=>b[0]-a[0]).forEach(l=>l[1]());
    if(!U&&z<=.8){const ok=q.open>grensMet(.72,ruimte()),k=diepte(z);c.lineWidth=ok?9:5;c.strokeStyle=ok?'#2f9e44':'#ffffffcc';c.beginPath();c.arc(0,grond(z)-4,58*k,PI,2*PI);c.stroke()}
    for(let i=0;i<5;i++){const p=this.uit[i];rond(c,(i-2)*32,672,12,p===undefined?'#ffffff44':p===3?'#ffc93c':p?'#fff':'#1f6b2d')}
  },
  /* ---- kopbal en volley: de bal komt van opzij, tik op de vrije hoek ---- */
  D:1.7,
  plekActie(m){if(!['kop','volley'].includes(this.les.actie))return{nw:1,...this.plekActie3(this.les.actie,m)};const kop=this.les.actie==='kop',W0=[this.kant*min(m.vb*.4,250),452,12];return{kop,W0,C:kop?[this.kant*4,412,20]:[this.kant*66,555,22]}},
  tikActie(kant){
    if(this.fase!=='aan'||this.tik)return;if(this.les.actie==='stift'){this.tik={d:this.t-this.wachtS};this.slag=this.t+.3;return}const e=this.D-this.t;if(e>.32){tip('Wacht tot de ring dicht is');return}
    this.tik={kant,max:abs(e)<.1*ruimte()?3:1};
  },
  updActie(m){
    const q=this.plekActie(m),kk=-this.hint,so=this.les.actie;
    if(so==='stift'){
      const d=this.t-this.wachtS;this.kduik=zacht(d/.3)*(1-zacht((d-1)/.4));this.kx=d>0?this.hint*m.gb*.2*this.kduik:sin(this.klok*2)*m.gb*.04;
      if(this.tik&&this.t>=this.slag){const u=this.tik.d,te=u<-.12?'Te vroeg, wacht tot hij duikt':u>.75?'Te laat, hij staat alweer':'';this.schot={x:te?this.kx:-this.hint*m.gb*.06,y:m.top+m.gh*(te?.6:.42),F:.75,bocht:0,boog:85,van:q.C,max:u<.42*ruimte()?3:1,pak:te};this.fase='vlucht';this.t=0;this.k0=this.kx;toon(330,.12);if(te)tip(te)}
      else if(!this.tik&&d>1.35){this.schot={x:0,y:572,af:'mis',gemist:1,van:q.C,stil:1};this.uit.push(0);this.oord='Te laat!';toon(200,.3);this.fase='na';this.t=0;this.k0=this.kx;tip('Tik als de keeper op de grond ligt')}
      return;
    }
    this.kx=this.hint*m.gb*.22*zacht(this.t/.5);
    if(this.tik&&this.t>=this.D){
      const vrij=this.tik.kant===kk;this.schot={x:this.tik.kant*m.gb*(vrij?.33:.25),y:m.top+m.gh*(q.nw?{omhaal:.34,hak:.76,duik:.62}[so]:q.kop?.5:.3),F:q.kop||so==='hak'?.5:.42,bocht:0,boog:q.kop?14:so==='hak'?2:8,van:q.C,max:this.tik.max};this.k0=this.kx;this.fase='vlucht';this.t=0;toon(q.kop?260:130,.12,0,'square');tip('Daar gaat hij!');
    }else if(this.t>this.D+.13*max(1,ruimte())){
      this.schot={x:-this.kant*m.vb*.8,y:q.kop||so==='duik'?520:600,af:'mis',gemist:1,van:q.C};this.uit.push(0);this.oord='Gemist!';toon(200,.3);this.fase='na';this.t=0;this.k0=this.kx;tip('Tik op het moment dat de ring dicht is');
    }
  },
  tekenActie(c,P,m,teken,blij){
    const so=this.les.actie,stift=so==='stift',q=this.plekActie(m),S=this.schot,y0=604,e=stift&&this.fase==='aan'?this.tik?this.slag-this.t:9:this.fase==='aan'?this.D-this.t:this.fase==='vlucht'?-this.t:q.nw&&S?S.gemist?stift?9:-.15-this.t:-(S.F||0)-this.t:-9,kijk=this.kant<0&&!q.kop?-1:1;
    /* het maatje dat de voorzet gaf */
    const w=this.fase==='aan'?klem(1-this.t*3,0,1):0,mx=q.W0[0]+this.kant*26,my=so==='hak'?512:470;if(!stift){P.grond(mx,my,24,6);figuur(c,mx,my,.92,{id:'gever',look:maat2(),kijk:-this.kant,houding:{blij,b:[.1+w*1.1,-.1,-.15,0],a:blij?[2.2,.3,-2.2,-.3]:[.5,.3,-.6,-.3]}})}
    if(this.fase==='stand')return;
    let kk=kijk,x=0,y=y0,h={a:[.5,.4,-.5,-.4],b:[.1,0,-.1,0]},om=0;
    if(q.nw){const p=this.poseActie(so,e,this.kant,this.tik,this.t,S);x=p.x||0;y=p.y;h=p.h;kk=p.kijk||(so==='omhaal'||stift?1:this.kant<0?-1:1)}
    else if(q.kop){ /* sprong: hoogste punt als de bal er is */
      const u=(.42-e)/.84;if(u>0&&u<1){y-=4*34*u*(1-u);h={a:[1.2,.5,-1.2,-.5],b:[.25,-.75,-.1,-.6],rot:(this.tik?this.tik.kant:0)*.16*sin(PI*u)}}else if(e<.7&&e>=.42)h={a:[-.7,-.2,-1.1,-.2],b:[.3,-.55,.2,-.5]};
    }else{ /* been eerst naar achter, dan door de bal heen */
      const terug=zacht((.55-e)/.3),zwaai=zacht((.2-e)/.2),uit=zacht((-e-.25)/.35);
      if(e<.55&&uit<1){const a=mix(mix(-.75*terug,1,zwaai),0,uit)+klem(-e*2,0,.45)*(1-uit);h={a:[-.8*terug,-.2,-1.5*terug-.3,-.3],b:[a,mix(-.9*terug,-.1,zwaai)*(1-uit),-.05,-.05],rot:-.14*zwaai*(1-uit)}}
    }
    const na=this.fase==='na'&&!(S&&S.gemist);if(na&&blij&&(!q.nw||this.t>(so==='hak'||stift?.3:.75))){const j=juichen(this.t);x*=.5;y=y0-j.y;h=j.h;om=j.draai||0}
    if(stift&&(this.fase==='aan'||S&&S.gemist)){P.grond(0,592,23,6);this.bal(c,0,572,23,0);this.balNu=[0,572]}
    else if(this.fase==='aan'){const u=this.t/this.D,[a,b]=[q.W0,q.C],bx=mix(a[0],b[0],u),by=mix(a[1],b[1],u)-4*(q.nw?q.hoog:q.kop?95:120)*u*(1-u),r=mix(a[2],b[2],u);P.grond(mix(a[0],b[0],u),mix(so==='hak'?514:476,606,u),r,r*.25);this.bal(c,bx,by,r,this.t*7);this.balNu=[bx,by]}
    else if(S&&S.gemist){const t=this.t;if(t<1){const bx=q.C[0]-this.kant*t*330,by=min(596,q.C[1]+260*t*t+40*t);P.grond(bx,606,20,5);this.bal(c,bx,by,q.C[2],t*9)}}
    else if(this.fase!=='vlucht'||!q.kop)0;
    P.grond(x,612,36,8);figuur(c,x,y,1.42,{id:'speler',look:ik,rug:om?cos(om)>0:['hak','omhaal'].includes(so)?0:1,kijk:om?(sin(om)<0?-1:1):kk,houding:h});
    if(this.fase==='aan'&&!stift){const[bx,by]=this.balNu,d=abs(e)<.1*ruimte();c.lineWidth=4;c.strokeStyle='#ffffffcc';c.beginPath();c.arc(...q.C.slice(0,2),32,0,7);c.stroke();c.lineWidth=d?10:7;c.strokeStyle=d?'#2f9e44':'#ff922b';c.beginPath();c.arc(...q.C.slice(0,2),32+110*klem(e/1.4,0,1),0,7);c.stroke();
      const vx=-this.hint*m.gb*.33,vy=m.top+m.gh*.5;c.globalAlpha=.5+.3*sin(this.klok*7);c.lineWidth=6;c.strokeStyle='#ffc93c';c.beginPath();c.arc(vx,vy,m.gb*.09,0,7);c.stroke();c.globalAlpha=1}
  }
});
const LV=leer(LESSEN,2),POORT=10;
const extra=truc3({get ik(){return ik},keeper,maat2,toon:(...a)=>toon(...a),tip:t=>tip(t),juich:()=>juich(),feest:(...a)=>feest(...a),rond:(...a)=>rond(...a),zetKnoppen:l=>zetKnoppen(l),kracht:q=>kracht(q),ruimte:()=>ruimte(),grond:z=>grond(z),diepte:z=>diepte(z)});
const MAATJES=[[-.24,440],[.26,430],[-.32,395],[.33,390],[0,410]];
const diepte=z=>1/(1+max(-.6,z)*.85),grond=z=>345+262*diepte(z);
const voetbal={
  ...truc2(),...extra,T:null,kt:null,ban:0,over:0,per:1,nr:0,les:LESSEN[0],L:LV,ander:'Andere oefening',
  kies(){LV.toon(this,'Kies je oefening','Eén beurt is 1 oefening.')},
  speel(i){return starten(this,i)},
  zet(i){this.nr=i;this.les=LESSEN[i];const q=TOERNOOIEN[this.les.id];this.T=this.les.show?{r:0,tegen:0,q,rondes:q.rondes,serie:null,punten:0}:null;this.kt=this.les.keten?{i:0,som:0,max:0,l:this.les.keten}:null;$('keuze').hidden=$('uitslag').hidden=true;toon(600);this.nogeens()},
  begin(){this.T=this.kt=null;this.ban=0;if(!this.les.soort)this.les=LESSEN[0];this.nogeens();this.kies()},
  /* ---- toernooi: drie wedstrijden van 4 kansen, bij gelijk een extra bal ---- */
  voor(){return this.uit.filter(Boolean).length},
  kans(){const T=this.T,q=T.rondes[T.r];if(q.kansen){const l=T.serie?les('straf'):les(q.kansen[this.n]);return['straf','stift'].includes(l.id)||l.soort!=='schot'?l:{...l,ring:l.schijf,moet:l.schijf,snel:l.schijf?0:l.lob?l.snel:q.snel}}const muur=this.T.r>0&&this.n===2;return{soort:'schot',snel:q.snel,muur,tip:muur?'Veeg over het muurtje':'Schiet langs de keeper'}},
  naKans(){
    const T=this.T,q=T.rondes[T.r];this.oord='';this.schot=null;
    if(T.serie){const raak=this.uit.pop();T.serie.push(raak);const u=strafserie(T.serie);if(u!=='verder')return this.naWedstrijd(u==='winst');this.kansKlaar();return}
    if(q.tegen.includes(this.n)&&this.fase!=='tegen'){T.tegen++;this.fase='tegen';this.t=0;this.oord='Tegengoal!';tip(`${/s$|en$/.test(q.club)&&!/land$/.test(q.club)?`De ${q.club} scoren`:`${q.club} scoort`} ook`);toon(220,.3);return}
    this.n++;const v=this.voor(),u=wedstrijd(this.n,v,T.tegen);
    if(q.poule&&u!=='verder')return this.naWedstrijd(v>T.tegen?1:v===T.tegen?.5:0);
    if(u==='extra'&&q.kansen)T.serie=[];
    if(u==='verder'||u==='extra')return this.kansKlaar();
    if(u==='verlies'&&this.voor()===T.tegen)T.tegen++; // extra bal gemist, zij scoren die van hen
    this.naWedstrijd(u==='winst');
  },
  kansKlaar(){this.les=this.kans();this.start();this.meld()},
  /* win: 1 = gewonnen, 0,5 = gelijk (alleen in een poule), 0 = verloren */
  naWedstrijd(win){
    win=+win;const T=this.T,Q=T.q,q=T.rondes[T.r],laatste=T.r===T.rondes.length-1,volg=T.rondes[T.r+1],stand=`${this.voor()} tegen ${T.tegen}${T.serie?' en strafschoppen':''}`;this.fase='stand';this.t=0;this.les={soort:'schot',snel:.2};
    if(win){juich();feest(0,300,win===1?70:20)}else toon(200,.3);this.oord=win===1?'Gewonnen!':win?'Gelijk!':'Verloren!';
    const verder=t=>zetKnoppen([[t,()=>{T.r++;T.serie=null;this.nogeens()},false,'groot']]),klaar=(m,kop,te)=>zetKnoppen([['Klaar',()=>this.einde(m,kop,te),false,'groot']]);
    if(q.poule){
      T.punten+=win===1?3:win?1:0;T.bord=1;const kan=Q.stand?this.plaats()===1:T.punten>=Q.nodig,pt=T.punten===1?'1 punt':T.punten+' punten';
      if(volg&&volg.poule){tip(`${stand}. Jullie hebben ${pt}`);return verder('Volgende wedstrijd')}
      if(!kan){tip(`${stand}. ${pt}, net te weinig`);const pl=this.plaats();return klaar(pl===2?2:1,pl?`${['','Eerste','Tweede','Derde','Vierde','Vijfde','Zesde'][pl]} van het land`:'Net niet door',Q.stand?`Jullie hebben ${pt}. Win nog een wedstrijd meer, dan ben je kampioen.`:`Jullie hebben ${pt}. Met ${Q.nodig} punten ga je door.`)}
      if(laatste)return this.kampioen(stand);
      tip(`${stand}. Met ${pt} gaan jullie door!`);return verder('Naar de '+volg.naam.toLowerCase());
    }
    if(win&&laatste)return this.kampioen(stand);
    tip(win?`${stand}. Jullie zijn door!`:`${stand}. Goed gestreden!`);
    if(win)return verder('Naar de '+volg.naam.toLowerCase());
    klaar(laatste?2:1,laatste?'Tweede geworden':q.naam+' gehaald',laatste?'Bijna kampioen! Ga je ook voor goud?':'Kies steeds de kant waar de keeper niet is.');
  },
  /* de stand in de competitie: de anderen krijgen er elke wedstrijd wat bij */
  stand(){const T=this.T,l=(T.q.stand||[]).map(([n,p])=>[n,Math.round(p*(T.r+1)/5)]);return l.length?[...l,[T.q.team||clubNaam(),T.punten,1]].sort((a,b)=>b[1]-a[1]||(b[2]||0)-(a[2]||0)):[]},
  plaats(){return this.stand().findIndex(q=>q[2])+1},
  tekenStand(c,P){
    const l=this.stand();if(!l.length){const T=this.T,q=T.rondes[T.r];if(!q.poule)return;P.v(rh(-120,176,240,44,12),K.ink,{plat:1});c.font='700 19px "Baloo 2",sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(`${T.punten} ${T.punten===1?'punt':'punten'}, ${T.q.nodig} nodig`,0,205);return}
    P.v(rh(-140,176,280,24+l.length*30,14),K.ink,{plat:1});c.font='700 18px "Baloo 2",sans-serif';l.forEach((q,i)=>{const y=206+i*30;if(q[2])P.v(rh(-132,y-21,264,28,8),K.goud,{plat:1});c.fillStyle=q[2]?K.ink:'#fff';c.textAlign='left';c.fillText(`${i+1}. ${q[0]}`,-122,y);c.textAlign='right';c.fillText(q[1],122,y)});c.textAlign='center';
  },
  kampioen(stand){this.fase='prijs';this.les={soort:'schot'};tip(`${stand}. De beker is voor jullie!`);feest(-90,250,60);feest(90,250,60);
    zetKnoppen([['Klaar',()=>this.einde(3,'Kampioen!',this.T.q.uit),false,'groot']])},
  tekenPrijs(c,P){
    const w=this.t,s=abs(sin(w*5));
    for(const e of[-1,1]){const y=560-abs(sin(w*5+e))*16;P.grond(e*92,562,30,7);figuur(c,e*92,y,1.15,{id:'maat'+e,look:{...maat2(),nr:e>0?'8':'5',huid:e>0?K.huid2:K.huid},houding:{blij:1,a:[2.3,.3,-2.3,-.3]}})}
    P.grond(0,612,40,8);const y=608-s*12;figuur(c,0,y,1.42,{id:'winnaar',look:ik,houding:{blij:1,a:[2.3,.3,-2.3,-.3]}});beker(P,43,y-143,.85,3);
  },
  scorebord(c,P){
    const T=this.T,q=T.rondes[T.r];P.v(rh(-152,100,304,58,12),K.ink,{plat:1});c.textAlign='center';c.font='700 16px "Baloo 2",sans-serif';c.fillStyle='#ffd86b';c.fillText(T.serie&&this.fase!=='prijs'?`Strafschoppen: ${T.serie.filter(Boolean).length} raak, ${T.serie.filter(x=>!x).length} mis`:q.naam,0,118);
    c.fillStyle='#fff';c.font='800 26px "Baloo 2",sans-serif';c.fillText(`${this.voor()} - ${T.tegen}`,0,146);c.font='700 15px "Baloo 2",sans-serif';c.fillText(T.q.team||clubNaam(),-90,144,104);c.fillText(q.club,90,144,104);if(T.bord&&this.fase==='stand')this.tekenStand(c,P);
  },
  dek(m){return[-1,0,1].map(i=>i*min(m.vb*.31,190)+sin(this.rt*1.3+this.n)*min(m.vb*.15,90))},
  maatje(m){if(this.les.een2)return{x:this.kant*min(m.vb*.33,190),y:470};if(this.les.diep)return{x:sin(this.rt*.6+this.n*2)*min(m.vb*.24,150),y:392};if(this.les.lang)return{x:sin(this.rt*.95+this.n*1.7)*min(m.vb*.34,210),y:384};if(this.les.voorzet)return{x:sin(this.rt*1.25+this.n*1.9)*min(m.vb*.3,150)-this.kant*20,y:428};const q=MAATJES[this.n%5],w=this.n===4?sin(this.rt*1.1)*.3:0;return{x:(q[0]+w)*min(m.vb,520),y:q[1]}},
  einde(m,kop,tekst,v){
    if(this.kt)return this.ketenDoor(v??m/3);
    this.klaar=1;const i=this.nr,goed=m>1,dicht=i<LESSEN.length-1&&!LV.open(i+1);if(goed)LV.tel(i);
    const nieuw=dicht&&LV.open(i+1)?LESSEN[i+1]:null;
    const straks=LV.volgende(i);uitslag(LESSEN[i].id,m,nieuw?'Nieuwe oefening!':kop,nieuw?`${kop}. ${nieuw.show?`Je mag nu meedoen: ${nieuw.naam.toLowerCase()}.`:`‘${nieuw.naam}’ is nu open.`}`:goed&&straks?straks:tekst,nieuw&&[nieuw.show?'Meedoen!':'Volgende oefening',()=>this.speel(i+1)]);
  },
  /* ---- ketting: stukjes van andere oefeningen achter elkaar ---- */
  ketenDoor(v){
    const k=this.kt,n=k.l.length;k.som+=v;k.i++;if(k.i<n)return this.nogeens();
    const g=k.som/n,m=this.medaille(g);this.kt=null;this.oord='';this.einde(m,`${Math.round(g*100)} van de 100`,m===3?'Alles achter elkaar, wat knap!':m===2?'Goed gedaan. Ga je ook voor goud?':'Oefen de losse stukjes nog eens.',g);
  },
  /* ---- schaar: met je voet om de bal heen, dan de andere kant op ---- */
  nieuweMan(){this.sdir=random()<.5?-1:1;this.sz=4.3;this.tk=null;this.sv=1.3+.1*this.n;this.t=0},
  tikSchaar(kant){
    if(this.tk||this.klaar)return;const rest=(this.sz-.95)/this.sv;
    if(rest>.5){tip('Wacht tot de ring dicht is');return}
    const goed=kant===this.sdir||this.les.truc==='regen',pt=goed?(abs(rest)<(.17+.03*kracht('controle'))*ruimte()?3:1):0;this.schaarKlaar(pt,goed?'':'Daar staat hij al! Kies de gele kant');
  },
  schaarKlaar(pt,uitleg){
    this.tk={t:0,pt};this.uit.push(pt);this.score+=pt;this.oord=pt===3?this.les.truc?'Wat een truc!':'Wat een schaar!':pt?'Erlangs!':'Bal kwijt!';this.t=0;
    tip(pt===3?'3 sterren erbij':pt?'1 ster, tik als de ring dicht is':uitleg);if(pt){juich();feest(0,420,pt===3?50:20)}else toon(200,.3);
  },
  updSchaar(dt,W,H){
    const m=this.maat(W,H),b=this.baan(m),T=this.tk;if(this.klaar)return;this.d+=dt*(T&&!T.pt?.2:this.sv);
    if(!T||T.pt)this.sz-=dt*this.sv*(T?1.25:1);
    if(!T&&this.sz<.95-.33*max(1,ruimte())*this.sv)this.schaarKlaar(0,this.les.tip);
    let doel=0;if(T){T.t+=dt;if(T.pt)doel=T.t>.38&&T.t<1.15?this.sdir*b*.62:0;
      if(T.t>.9)this.oord='';if(T.t>1.75){this.n++;if(this.n>=this.tot()){this.n--;return this.uitslagSter('Niemand houdt je tegen!',this.les.tip+'.')}this.nieuweMan();this.meld()}}
    const o=this.px;this.px=mix(this.px,doel,min(1,dt*7));this.schuin=mix(this.schuin,klem((this.px-o)/max(dt,.001)/650,-.28,.28),min(1,dt*10));
  },
  tekenSchaar(c,m){
    const P=pen(c),b=this.baan(m),T=this.tk,dir=this.sdir,z=this.sz,rood=(ik.shirt==='#d92f3f')?'#2277dd':'#d92f3f';
    const man=()=>{if(z<-.45||z>10)return;const k=diepte(z),y=grond(z),f=T?zacht(T.t/.4):0,af=T&&!T.pt,over=this.les.truc==='regen',x=over?0:(-dir*b*.34*(1-(af?f*.75:0))-(T&&T.pt?dir*b*.42*f:0))*k,w=sin(this.klok*9);
      if(!T&&!over){c.lineWidth=5*k+1;c.strokeStyle='#ffd23f';c.fillStyle='#ffd23f55';c.beginPath();c.ellipse(dir*b*.6*k,y,b*.3*k,13*k+2,0,0,7);c.fill();c.stroke()}
      P.grond(x,y,34*k,8*k);figuur(c,x,y,1.36*k,{id:'man',look:{huid:K.huid2,haar:'#34204a',kapsel:'kort',shirt:rood,kous:rood,broek:'#24407c',schoen:'#34204a',nr:'4'},kijk:-dir,houding:{oeps:T&&T.pt,blij:af,rot:T&&T.pt&&!over?.55*f:0,a:over&&T&&T.pt?[2.4,.3,-2.4,-.3]:[1.2+w*.1,.3,-1.2-w*.1,-.3],b:T&&T.pt?[1.1*f+.2,-.2,-.7*f-.2,-.2]:[.35+w*.12,-.45,-.35+w*.12,.45]}})};
    if(z>0)man();
    /* schaar: de ene voet draait vóór de bal langs naar buiten, de andere duwt de bal de vrije kant op */
    const w=sin(this.klok*13);let h={rot:this.schuin,b:[w*.45,-.5-w*.3,-w*.45,-.5+w*.3],a:[.5+w*.5,.5,-.5+w*.5,-.5]},bx=this.px,by=590-abs(sin(this.klok*6.5))*4,px=this.px,py=606-abs(w)*4,om=0,br=0;
    const tr=this.les.truc;
    if(tr&&T&&T.pt&&T.t<.75){
      const q=this.trucBeeld(tr,T.t,dir,this.px,z);h=q.h;bx=q.bx;by=q.by;py=q.py;px+=q.dx||0;om=q.om||0;
    }else if(T&&T.pt&&T.t<.75){
      const u=klem(T.t/.38,0,1),d=klem((T.t-.38)/.3,0,1),zw=mix(.55,-.95,zacht(u))*(1-d),til=-.55*sin(PI*u),duw=.75*sin(PI*d),l=[zw,til],q=[duw+.1*u,-.25*u];
      const links=dir>0?l:q,rechts=dir>0?q:l,mm=dir>0?1:-1;h={rot:mm*(-.17*sin(PI*min(1,u))*(1-d)+.16*d),b:[rechts[0]*mm,rechts[1]*mm,links[0]*mm,links[1]*mm],a:[.9,.4,-.9,-.4]};
      px-=dir*14*sin(PI*u)*(1-d);py=606;bx=this.px*.35+dir*zacht(d)*46+this.px*.65*d;by=584;
    }else if(T&&T.pt)bx=this.px+dir*({elastiek:58,draai:36,schijn:78}[tr]||30)*max(0,1-(T.t-.75)*2);
    if(tr==='regen'&&T&&T.pt&&T.t>.34){const k=klem((T.t-.34)/.95,0,1);bx=mix(this.px+12,this.px+4,k)*(1-.7*sin(PI*k));by=mix(546,588,k)-4*300*k*(1-k);br=19-8*sin(PI*k)}
    else if(T){const k=zacht(T.t/.35),dk=diepte(z);bx=mix(this.px,-dir*b*.1*dk,k);by=mix(590,grond(z)+6,k);h={rot:0,oeps:1,b:[.15,0,-.15,0],a:[.5,.5,-.5,-.5]};py=606}
    P.grond(px,610,36,8);const bal=()=>{P.grond(bx,br?606:by+18,17,5);this.bal(c,bx,by,br||(T&&!T.pt?mix(19,14,zacht(T.t/.35)):19),this.d*6)};
    if(T&&!T.pt)bal();const voorB=om&&sin(om)>0;if(voorB)bal();figuur(c,px,py,1.42,{id:'speler',look:ik,rug:cos(om)>=0?1:0,kijk:sin(om)<0?-1:1,houding:h});if((!T||T.pt)&&!voorB)bal();
    if(z<=0)man();
    if(!T){const rest=(z-.95)/this.sv,dicht=abs(rest)<.17*ruimte();c.lineWidth=4;c.strokeStyle='#ffffffcc';c.beginPath();c.arc(bx,by,34,0,7);c.stroke();c.lineWidth=dicht?11:7;c.strokeStyle=dicht?'#ffffff':'#ff922b';if(dicht){c.beginPath();c.arc(bx,by,36,0,7);c.stroke();c.lineWidth=6;c.strokeStyle='#2f9e44'}c.beginPath();c.arc(bx,by,34+120*klem(rest/2,0,1),0,7);c.stroke()}
    this.stippen(c);
  },
  /* ---- vrije trap: over of om het muurtje ---- */
  muur(m){const r=this.ring(m);return{x:r.x*.55+m.bx*.45,y:438,hoog:!this.les.effect&&!this.les.hoek&&DOELEN[this.n%5][1]<.45,ring:r}},
  tekenMuur(c,m){
    const q=this.muur(m),S=this.schot,t=this.fase==='vlucht'?this.t:9,op=this.fase==='vlucht'?max(0,sin(PI*klem((t-.1)/.5,0,1)))*13:0,rood=this.T?this.T.rondes[this.T.r].kleur:(ik.shirt==='#d92f3f')?'#2277dd':'#d92f3f',P=pen(c);
    for(const i of this.les.effect?[-1.5,-.5,.5,1.5]:this.les.hoek?[-.5,.5]:[-1,0,1]){const x=q.x+i*30;P.grond(x,q.y,20,5);figuur(c,x,q.y-op,.76,{id:'muur'+i,look:{huid:i>0&&i<1?K.huid:i?K.huid2:K.huid,haar:i>0?'#e8b448':'#34204a',kapsel:'kort',shirt:rood,kous:rood,broek:'#24407c',schoen:'#34204a',nr:String(Math.round(4+i))},houding:{oeps:this.fase==='na'&&S&&S.af==='in',a:[-.35,-.9,.35,.9],b:[.06,0,-.06,0]}})}
  },
  /* dribbelen */
  stuur(x,W,H){const m=this.maat(W,H);this.doelx=klem(x/m.s-m.vb/2,-this.baan(m)-20,this.baan(m)+20)},
  baan:m=>min(200,m.vb*.4),
  updDribbel(dt,W,H){
    const m=this.maat(W,H),b=this.baan(m);this.d+=dt*(.6+.02*this.uit.length);const o=this.px;
    this.px=mix(this.px,this.doelx,min(1,dt*9));this.schuin=mix(this.schuin,klem((this.px-o)/max(dt,.001)/500,-.25,.25),min(1,dt*10));
    for(const q of this.poorten)if(q.r===undefined&&q.z<=this.d){
      q.r=abs(this.px+14-q.x*b)<b*(.33+.035*kracht('controle'))*ruimte()?1:0;this.uit.push(q.r);this.score+=q.r;this.oord=q.r?['Mooi!','Goed zo!','Lekker!'][this.uit.length%3]:'Oeps!';this.t=0;
      if(q.r){toon(520+this.uit.length*35,.14)}else toon(180,.2)}
    if(this.t>.6)this.oord='';
    if(this.uit.length===this.poorten.length&&this.t>1.1&&!this.klaar){const n=this.poorten.length,g=this.score,k=g>=n*.9?3:g>=n*.6?2:1;if(k>1)feest(0,300);this.einde(k,`${g} van de ${n} poortjes`,k===3?'De bal plakt aan je voet!':k===2?'Goed gedribbeld. Pak je ze allemaal?':'Kijk alvast naar het volgende poortje.',g/n)}
  },
  loopt(){return['dribbel','schaar','panna','pak'].includes(this.les.soort)},
  tekenDribbel(c,m,erbij){
    const l=-m.vb/2,b=this.baan(m),f=this.d%1;
    for(let i=-1;i<14;i++){const z0=i-f,y1=grond(z0),y0=grond(z0+.5);c.fillStyle=gras()[1];c.fillRect(l,y0,m.vb,y1-y0)}
    erbij();
    for(const x of[-1.5,1.5])lijn(c,[[x*b*diepte(12),grond(12)],[x*b*diepte(-.5),grond(-.5)]],'#ffffffaa',4);
    if(this.les.soort==='schaar')return this.tekenSchaar(c,m);if(this.les.soort==='panna')return this.tekenPanna(c,m);if(this.les.soort==='pak')return this.tekenPak(c);
    const kegel=(x,y,k,om,kl)=>{c.save();c.translate(x,y);if(om)c.rotate(om);c.scale(k,k);const P=pen(c);P.grond(0,0,18,5);P.v(rh(-17,-5,34,8,3),donker(kl,.12));P.v('M -12 -4 L -4 -37 Q 0 -42 4 -37 L 12 -4 Z',kl);P.v('M -9.5 -14 L -7 -24 L 7 -24 L 9.5 -14 Z','#ffffff');c.restore()};
    const poort=q=>{const z=q.z-this.d;if(z>9||z<-.42)return;const k=diepte(z),y=grond(z),mis=q.r===0;for(const e of[-1,1])kegel((q.x*b+e*b*.4*klem(ruimte(),.8,1.25))*k,y,k*1.1,mis?e*1.3:0,q.r?K.goud:K.shirt)};
    [...this.poorten].reverse().filter(q=>q.z>this.d).forEach(poort);
    const z=sin(this.klok*13);pen(c).grond(this.px,610,36,8);
    figuur(c,this.px,606-abs(z)*4,1.42,{id:'speler',look:ik,rug:1,houding:{rot:this.schuin,b:[z*.45,-.5-z*.3,-z*.45,-.5+z*.3],a:[.5+z*.5,.5,-.5+z*.5,-.5]}});
    const bx=this.px+26,by=596-abs(sin(this.klok*6.5))*7;pen(c).grond(bx,616,18,5);this.bal(c,bx,by,18,this.klok*9);
    this.poorten.filter(q=>q.z<=this.d).forEach(poort);
    for(let i=0,n=this.poorten.length;i<n;i++){const u=this.uit[i];rond(c,(i-(n-1)/2)*27,672,10,u===undefined?'#ffffff44':u?'#ffc93c':'#1f6b2d')}
  },
  n:0,t:0,fase:'mik',score:0,klok:0,kx:0,uit:[],oord:'',
  nogeens(){
    if(this.kt){const k=this.kt,[id,n]=k.l[k.i];this.les={...les(id),max:n};this.ban=1.5}else this.ban=0;
    let x=0;const poorten=Array.from({length:this.les.max||POORT},(_,i)=>{x=i?(random()<(x>0?.7:.3)?-1:1)*(.45+random()*.3):0;return{x,z:3+i}});
    Object.assign(this,{n:0,score:0,fase:'mik',t:0,rt:0,kx:0,uit:[],oord:'',veeg:null,klaar:0,schot:null,d:0,px:0,doelx:0,schuin:0,poorten});if(this.T){this.T.tegen=0;this.les=this.kans()}if(this.les.soort==='schaar')this.nieuweMan();if(this.les.soort==='hoog')this.beginHoog();if(this.les.soort==='panna')this.nieuwePanna();if(this.les.soort==='pak')this.beginPak();this.kant=-1;this.start();snip=[];wisHouding('speler');zetKnoppen([]);const b={rondo:'beginRondo',tennis:'beginTennis',simon:'beginSimon'}[this.les.soort];if(b)this[b]();this.meld()},
  meld(){tip(this.T&&this.T.serie?this.T.serie.length?'Nog een strafschop. '+this.les.tip:'Gelijk! Schiet er 2 raak':this.T?this.n===4?'Gelijk! De extra bal beslist':`Kans ${this.n+1} van 4. ${this.les.tip}`:this.loopt()||['hoog','rondo','tennis','simon'].includes(this.les.soort)?this.les.tip:`Bal ${min(this.tot(),this.n+1)} van ${this.tot()}. ${this.les.een2?this.een===2?'Schiet snel langs de keeper':this.les.tip:this.les.muur&&!this.les.effect&&!this.les.hoek&&DOELEN[this.n%5][1]>.45?'Veeg met een boog om het muurtje':this.les.tip}`)},
  maat(W,H){const s=H/700,vb=W/s,gb=min(440,vb*.88)*(this.les.id==='ver'?.74:1),b=this.les.hoek?.41:this.les.voorzet||this.les.lang?.3:0;return{s,vb,gb,gh:gb*.42,top:350-gb*.42,g:350,bx:b?this.kant*min(vb*b,this.les.hoek?240:170):0,by:this.les.hoek?530:572}},
  ring(m){
    const q=this.les,n=this.n%5,g=(x,y,r)=>({x:x*m.gb,y:m.top+y*m.gh,r:m.gb*r*(1+.12*kracht('mik'))*ruimte()});
    if(q.effect)return g(n%2?.35:-.35,.64,.11);if(q.lob)return g([-.15,.17,-.3,.3,0][n],.24,.11);if(q.schijf)return g(sin(this.rt*(1.1+.15*n)+n)*.35,[.62,.4,.66,.28,.5][n],.13);
    if(q.hoek)return g(-this.kant*.32,.5,.13);if(q.lat)return g([-.3,.3,0,-.2,.2][n],0,.13);
    const d=DOELEN[this.n%5],w=this.n===4&&this.les.snel?sin(this.rt*1.6)*.33:0;return g(d[0]+w,d[1],this.les.snel?.1:.14)},
  rt:0,
  down(x,y,W,H){
    if(this.ban>0)return;const so=this.les.soort;if(['keep','rondo','tennis','pak','simon'].includes(so)){const m=this.maat(W,H),X=x/m.s-m.vb/2,Y=y/m.s;if(so==='pak')return this.tikPak();if(so==='rondo')return this.tikRondo(X,Y,m);if(so==='tennis'){this.doelx=X;this.glijdt=1;return}if(so==='keep'&&this.fase==='keep')return this.tikKeep(X,Y);return}
    if(so==='schaar')return this.tikSchaar(x<W/2?-1:1);if(this.les.soort==='hoog')return this.tikHoog();if(this.les.soort==='panna')return this.tikPanna();if(this.les.actie)return this.tikActie(x<W/2?-1:1);if(this.les.soort==='dribbel')return this.stuur(x,W,H);if(this.fase!=='mik')return;const m=this.maat(W,H),X=x/m.s-m.vb/2,Y=y/m.s;if(hypot(X-m.bx,Y-m.by)<95)this.veeg={t:performance.now(),p:[[X,Y]]};else tip('Begin met je vinger op de bal')},
  move(x,y,W,H){if(this.les.soort==='tennis'){if(this.glijdt){const m=this.maat(W,H);this.doelx=x/m.s-m.vb/2}return}if(this.les.soort==='dribbel')return this.stuur(x,W,H);const v=this.veeg;if(!v)return;const m=this.maat(W,H);v.p.push([x/m.s-m.vb/2,y/m.s]);if(!v.los&&hypot(v.p.at(-1)[0]-m.bx,v.p.at(-1)[1]-m.by)>70){v.los=1;v.t2=performance.now()}},
  up(x,y,W,H){
    this.glijdt=0;const v=this.veeg;this.veeg=null;if(!v||this.fase!=='mik')return;
    const m=this.maat(W,H),X=x/m.s-m.vb/2,Y=y/m.s,dy=m.by-Y,dx=X-m.bx,pas=this.les.soort==='pass'||this.een===1;
    if(dy<50){tip('Veeg omhoog, van je af');return}
    let tx=X,ty=Y;if(Y>m.g-6){const hy=m.top+m.gh*.6;tx=m.bx+dx*(m.by-hy)/dy;ty=hy}
    if(pas){ty=this.maatje(m).y;tx=m.bx+dx*(m.by-ty)/dy}
    if(this.een===1&&abs(tx)>m.vb*.5)tx=Math.sign(tx)*m.vb*.5;
    const tijd=max(.08,(performance.now()-v.t)/1000),snel=hypot(dx,dy)/tijd,h=v.p[Math.floor(v.p.length/2)];
    const mu=this.les.muur&&this.muur(m),bm=this.les.effect?165:mu?125:70,bocht=klem((h[0]-(m.bx+dx*(m.by-h[1])/dy))*(mu?1.9:1),-bm,bm);
    this.schot={x:klem(tx,-m.vb,m.vb),y:max(20,ty),F:klem(300/max(1,snel)+.3,.42,.95)*(1-.08*kracht('schot')),bocht:v.p.length>3&&!pas?bocht:0,boog:35};
    if(mu){const S=this.schot;S.boog=S.y<m.top+m.gh*.45?135:35;S.F=max(.62,S.F);const laag_=this.les.effect||this.les.hoek;if(laag_)S.boog=35;S.dicht=S.boog<100&&abs(m.bx*.45+S.x*.55+S.bocht*.98-mu.x)<(this.les.effect?70:this.les.hoek?40:56);if(!laag_&&S.y<m.top+m.gh*.45)S.bocht=klem(S.bocht,-60,60)}
    if(this.een===1)Object.assign(this.schot,{een:1,boog:0,bocht:0,F:.42,y:ty-4});
    if(this.les.diep)this.schot.boog=0;if(this.les.lang)Object.assign(this.schot,{boog:190,F:1.05,bocht:0});if(this.les.lob){const S=this.schot,h=S.y<m.top+m.gh*.46;S.boog=h?135:20;S.F=h?.85:.5;S.bocht=0}
    if(this.les.knal){const S=this.schot,k=this.kr||0;const[van,tot]=knalZone();S.hard=k>=van&&k<=tot;S.F=S.hard?.32:k<.35?.9:.72;this.kr=0}
    if(this.les.voorzet){const S=this.schot;S.y=ty-92;S.boog=120;S.F=.85;S.bocht=0}
    this.fase='loop';this.t=0;tip('Daar gaat hij!');
  },
  toets(k){if(this.les.soort==='pak')return this.tikPak();if(this.les.soort==='tennis'){this.doelx=klem(this.doelx+({ArrowLeft:-70,ArrowRight:70}[k]||0),-200,200);return}if(this.les.soort==='hoog')return this.tikHoog();if(this.les.soort==='panna')return this.tikPanna();if(this.les.actie){const q={ArrowLeft:-1,ArrowRight:1}[k];if(q)this.tikActie(q);return}if(this.les.soort==='schaar'){const q={ArrowLeft:-1,ArrowRight:1}[k];if(q)this.tikSchaar(q);return}if(this.les.soort==='dribbel')this.doelx=klem(this.doelx+({ArrowLeft:-60,ArrowRight:60}[k]||0),-200,200)},
  upd(dt,W,H){
    const m=this.maat(W,H);this.klok+=dt;if(this.ban>0&&$('keuze').hidden){this.ban-=dt;return}this.t+=dt;if(!$('keuze').hidden)return;
    const eigen={rondo:'updRondo',tennis:'updTennis',simon:'updSimon',pak:'updPak'}[this.les.soort];if(eigen)return this[eigen](dt,W,H);if(this.fase==='keep')return this.updKeep(dt,m);
    if(this.les.soort==='dribbel')return this.updDribbel(dt,W,H);
    if(this.les.soort==='schaar')return this.updSchaar(dt,W,H);
    if(this.les.soort==='hoog')return this.updHoog(dt);
    if(this.les.soort==='panna')return this.updPanna(dt,W,H);
    if(this.fase==='aan')return this.updActie(m);
    if(this.fase==='mik'||this.fase==='loop'||this.fase==='vlucht'&&(this.les.diep||this.les.lang||this.les.schijf))this.rt+=dt;
    if(this.les.knal){const v=this.veeg;if(v&&!v.los){const u=(performance.now()-v.t)/1000%1.9;this.kr=u<1.4?u/1.4:1-(u-1.4)/.5}else if(!v&&this.fase==='mik')this.kr=0}
    if(this.fase==='terug'){if(this.t>.5){this.een=2;this.fase='mik';this.t=0;this.meld()}return}
    if(this.fase==='mik'||this.fase==='loop'){if(this.les.straf)this.kx=this.hint*m.gb*.08*zacht((this.t+(this.fase==='loop'?9:0)-.35)/.4);else if(this.een===2)this.kx=this.kant*m.gb*.27*(1-zacht((this.t-.5)/1.6));else this.kx=(this.een===1?this.kant*zacht(this.t/1.2)*m.gb*.27:sin(this.klok*1.5)*m.gb*.13)}
    if(this.fase==='loop'&&this.t>.32){this.fase='vlucht';this.t=0;this.k0=this.kx;toon(130,.12,0,'square')}
    if(this.fase==='vlucht'){
      const S=this.schot,d=S.x-this.k0,mx=m.gb*(this.les.snel||0)/ruimte()*max(0,this.t-.14);this.kx=this.les.straf?this.k0+this.hint*min(m.gb*.27,mx):this.k0+klem(klem(d,-mx,mx),-m.gb*.45,m.gb*.45);
      if(S.dicht&&this.t>=S.F*.55){S.af='muur';S.mx=S.x*.55+S.bocht*.98;this.oord='In de muur!';this.uit.push(0);toon(200,.3);this.fase='na';this.t=0;tip(DOELEN[this.n%5][1]>.45?'Veeg met een grotere boog':'Veeg hoger, over het muurtje');return}
      if(this.les.diep&&!S.dek&&this.t>=S.F*.5){S.dek=1;const y=450,k=(m.by-y)/(m.by-S.y),x=S.x*k,i=this.dek(m).findIndex(q=>abs(q-x)<27/max(.85,ruimte()));if(i>=0){S.af='muur';S.mx=x;this.oord='Onderschept!';this.uit.push(0);toon(200,.3);this.fase='na';this.t=0;tip('Wacht tot er een gat is, vlak voor je maatje');return}}
      if(S.een&&this.t>=S.F){if(abs(S.x-this.maatje(m).x)<85*ruimte()){this.fase='terug';this.t=0;toon(150,.1,0,'square');tip('Schiet snel langs de keeper!');return}
        S.af='mis';this.oord='Te ver weg!';this.uit.push(0);toon(200,.3);this.fase='na';this.t=0;tip('Veeg eerst naar je maatje');return}
      if(this.t>=S.F){
        const q=this.les;let pt=0,t='';
        if(q.soort==='pass'){const a=abs(S.x-this.maatje(m).x)/ruimte();pt=a<(q.lang?46:34)?3:a<(q.lang?95:80)?1:0;S.af=pt?'in':'mis';this.oord=q.voorzet&&pt?'Ingekopt!':(q.diep||q.lang)&&pt?'Goal!':pt===3?'Precies goed!':pt?'Aangekomen!':'Te ver weg!';t=pt===3?'3 sterren erbij':pt?`1 ster, mik op zijn ${q.voorzet?'hoofd':'voeten'}`:q.voorzet||q.lang?'Veeg naar de plek waar hij heen loopt':'Veeg recht naar je maatje'}
        else{const r=this.ring(m),in_=abs(S.x)<m.gb/2-8&&S.y>m.top+8&&S.y<m.g+4,red=!!q.snel&&in_&&(q.lob?S.y>m.top+m.gh*.46&&abs(S.x-this.kx)<m.gb*.26:q.actie==='stift'?!!S.pak:abs(S.x-this.kx)<m.gb*(q.straf?.13:.085)),raak=in_&&!red&&(!q.ring||hypot(S.x-r.x,S.y-r.y)<r.r+9);
          S.af=!in_?'mis':red?'red':'in';pt=raak?S.max||3:S.af==='in'&&!q.moet?1:0;if(q.moet&&!raak&&in_)S.af='mis';
          if(q.lat){const d=abs(S.y-m.top)/min(1.2,ruimte()),op=abs(S.x)<m.gb/2+4;pt=op&&d<24?d<15&&abs(S.x-r.x)<r.r+8?3:1:0;S.af=pt?'lat':in_?'in':'mis'}
          if(q.lat){this.oord=pt===3?'Tegen de lat!':pt?'Lat!':'Naast de lat!';t=pt===3?'3 sterren erbij':pt?'1 ster, raak het gele stuk':S.y<m.top?'Iets lager, precies op de lat':'Iets hoger, precies op de lat'}else{this.oord=raak&&q.ring?'Door de ring!':S.af==='in'?'Goal!':red?'Gepakt!':'Naast!';t=pt===3?'3 sterren erbij':pt?(q.actie?'1 ster, tik precies als de ring dicht is':'1 ster, mik op de ring'):red?(q.straf?'Schiet naar de kant waar hij niet leunt':q.actie?'Kies de kant waar de keeper niet staat':q.lob?'Hoger, over de keeper heen':q.knal?'Laat los als de balk groen is':'Veeg sneller, dan is de keeper te laat'):q.moet?'Raak de gele ring':'Richt iets meer naar het doel'}}
        this.score+=pt;this.uit.push(pt);if(pt){juich();feest(S.x,S.y,pt===3?60:24)}else toon(200,.3);
        this.fase='na';this.t=0;tip(this.T&&pt?'Doelpunt voor jullie!':t);
      }}
    if(this.T&&(this.fase==='na'||this.fase==='tegen')&&this.t>1.6&&!this.klaar)return this.naKans();
    if(this.fase==='na'&&this.t>1.6&&!this.klaar){this.n++;this.oord='';
      if(this.n>=this.tot()){this.n--;this.uitslagSter('Echt heel knap!',this.les.tip+'. Probeer het nog eens.')}
      else{this.start();this.meld()}}
  },
  bal(c,x,y,r,d){
    const P=pen(c),bs=STIJL[aan('bal')];P.e(x,y,r,r,bs?bs.k:BAL[aan('bal')]||'#ffffff');c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.translate(x,y);c.rotate(d);
    const vijf=(x,y,q,a)=>{c.beginPath();for(let i=0;i<5;i++)c.lineTo(x+cos(a+i*1.2566)*q,y+sin(a+i*1.2566)*q);c.fillStyle=bs?bs.k2:K.ink;c.fill()};
    if(bs&&bs.p!=='vijf'){const p=bs.p,Q=pen(c),e=(a,b,w,h,k)=>Q.e(a*r,b*r,w*r,h*r,k,{plat:1,egaal:1});
      if(p==='wereld'){e(-.35,-.3,.42,.3,bs.k2);e(.4,.1,.3,.45,bs.k2);e(-.3,.55,.34,.2,bs.k2);e(.35,-.75,.3,.14,'#ffffff')}
      else if(p==='strand'){for(let i=0;i<6;i+=2){c.beginPath();c.moveTo(0,0);c.arc(0,0,r*1.1,i*PI/3,(i+1)*PI/3);c.fillStyle=['#ff5d7a','#ffc533','#2f9be8'][i/2];c.fill()}e(0,0,.16,.16,'#ffffff')}
      else if(p==='kokos'){for(const q of[[-.2,-.2],[.2,-.2],[0,.15]])e(q[0],q[1],.12,.14,'#2b1a10');for(let i=0;i<7;i++)lijn(c,[[(-.8+i*.27)*r,-r*.9],[(-.7+i*.25)*r,-r*.55]],bs.k2,r*.05)}
      else if(p==='ster')Q.ster(0,0,r*.72,bs.k2,{plat:1,egaal:1});
      else{c.scale(r/20,r/20);motief(c,p,-20,-20,40,40,bs.k2,['baan','streep'].includes(p)?8:12)}}
    else{vijf(0,0,r*.38,.3);for(let i=0;i<5;i++)vijf(cos(.3+i*1.2566)*r*.97,sin(.3+i*1.2566)*r*.97,r*.34,.3+PI+i*1.2566)}c.restore();
    const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#ffffff66');g.addColorStop(.5,'#ffffff00');g.addColorStop(1,'#1c123640');rond(c,x,y,r,g);
  },
  draw(c,W,H){
    const m=this.maat(W,H),{vb,gb,gh,top,g}=m,l=-vb/2,S=this.schot;c.save();c.scale(m.s,m.s);c.translate(vb/2,0);
    const P=pen(c),blij=this.fase==='prijs'||this.fase==='na'&&!!S&&S.af==='in',vk=vb.toFixed(0);
    /* het veld groeit mee met wat er gekozen is: van pleintje naar stadion */
    const T=this.T,nacht=heeft('lichtmasten')||!!T&&T.r===T.rondes.length-1,stad=kid.stand.level>=15&&!this.klein,trap=this.klein?0:clubTrap(),rijen=stad||T||heeft('tribune-groot')?6:heeft('tribune')?3:0,bord=!!T||stad||heeft('reclame'),vlag=!!T||heeft('vlaggen'),vz=vk+[nacht,rijen,bord,vlag,stad,trap,ik.shirt,kid.stand.level>=5,aan('veld')];
    laag(c,'lucht',vz,l,0,vb,340,(P,k)=>{
      if(nacht){P.v(rh(l,0,vb,340),K.nacht,{plat:1});P.e(0,330,vb*.75,190,K.nacht2,{plat:1});P.gloed(0,250,300,'#5fa8ff',.5)}
      else{const g=k.createLinearGradient(0,0,0,320);g.addColorStop(0,'#5cbcf2');g.addColorStop(1,'#d8f3ff');k.fillStyle=g;k.fillRect(l,0,vb,340);P.e(vb*.3,150,26,26,K.goud,{plat:1});P.gloed(vb*.3,150,90,'#fff0b0',.6);for(const q of[[-.3,130],[.06,176]]){P.e(q[0]*vb,q[1],38,13,K.wit,{plat:1});P.e(q[0]*vb+16,q[1]-9,20,14,K.wit,{plat:1})}}
      if(rijen<6){const d=nacht?.45:0;for(let i=0;i<Math.ceil(vb/92)+1;i++){const x=l+i*92-20,h=[74,96,82,104][i%4];P.v(rh(x,312-h,74,h),donker(['#f2c9a0','#e8a58b','#f4dfb4','#c9d8ea'][i%4],d),{plat:1});P.v(`M ${x-6} ${312-h} L ${x+37} ${312-h-34} L ${x+80} ${312-h} Z`,donker(['#c9573f','#8a4f6b','#b5603a','#5a6f9a'][i%4],d));for(const e of[12,44])P.v(rh(x+e,312-h+16,18,20,2),nacht?'#ffe08a':'#ffffff',{plat:1});P.e(x+86,296,18,24,donker(K.groen2,d),{plat:1})}}
      if(kid.stand.level>=5&&rijen<6){const x=-min(vb*.31,150);P.v(rh(x-62,206,124,106,4),nacht?'#c9b98f':'#fff1d0');P.v(`M ${x-72} 208 L ${x-52} 168 L ${x+52} 168 L ${x+72} 208 Z`,ik.shirt||K.shirt);P.v(rh(x-54,212,108,24,5),K.wit);k.fillStyle=K.ink;k.font='800 17px "Baloo 2",sans-serif';k.textAlign='center';k.fillText('DORPSCLUB',x,230);for(const e of[-46,22])P.v(rh(x+e,248,26,26,3),nacht?'#ffe08a':'#bfe9ff',{plat:1});P.v(rh(x-13,246,26,66,3),K.hout);P.b([[x+52,168],[x+52,120]],3,K.wit);P.v(`M ${x+53} 121 L ${x+86} 130 L ${x+53} 141 Z`,ik.shirt||K.shirt)}
      if(rijen){const y=rijen>3?146:216;P.v(`M ${l} ${y} Q 0 ${y-30} ${-l} ${y} L ${-l} 340 L ${l} 340 Z`,nacht?donker(K.nacht,.25):'#5b6f95')}
      /* het stadion van de stadsclub: dak met pilaren en een naambord */
      if(stad){for(let i=0;i<=6;i++){const x=l+vb*i/6;P.b([[x,120],[x,330]],5,nacht?'#4c6aa5':'#8fa2c6',{plat:1})}P.v(`M ${l} 128 Q 0 86 ${-l} 128 L ${-l} 154 Q 0 116 ${l} 154 Z`,ik.shirt);
        /* hoe groter de club, hoe meer er op en aan het dak zit */
        const dak=x=>128-21*(1-(x/(vb/2))**2);
        if(trap>=8){for(const e of[-1,1])P.straal([[e*vb*.2-6,110],[e*vb*.2+6,110],[e*vb*.5+40,-10],[e*vb*.5-40,-10]],.28)}
        if(trap>=3)for(let i=0;i<=8;i++){const x=l+18+(vb-36)*i/8,y=dak(x)-3;P.b([[x,y],[x,y-30]],3,K.wit,{plat:1});P.v(`M ${x+1} ${y-30} L ${x+20} ${y-24} L ${x+1} ${y-16} Z`,[K.goud,K.rood,K.wit][i%3],{plat:1})}
        if(trap>=4)for(const e of[-1,1]){const x=e*vb*.33;P.v(rh(x-40,150,80,48,6),K.ink);P.v(rh(x-35,155,70,38,3),'#5fc4ff',{plat:1});k.fillStyle='#fff';k.font='800 17px "Baloo 2",sans-serif';k.textAlign='center';k.fillText('HUP HUP',x,180)}
        if(trap>=5)for(let i=0;i<=30;i++){const x=l+vb*i/30;P.e(x,dak(x)+27,4,4,['#fff2b8',K.goud,'#ff9ac0'][i%3],{plat:1,egaal:1})}
        if(trap>=6)P.b(Array.from({length:3},(_,i)=>[l+vb*i/2,i===1?86-1:128]),7,K.goud);
        if(trap>=7)for(const e of[-1,1]){P.v(rh(e*vb*.17-13,108,26,30,5),K.goud);P.ster&&P.ster(e*vb*.17,123,9,K.wit)}
        const naam=(T&&T.q&&T.q.team||clubNaam()).toUpperCase(),br=max(172,naam.length*17+20);P.v(rh(-br/2,92,br,36,8),trap>=6?K.goud:K.wit);k.fillStyle=K.ink;k.font='800 24px "Baloo 2",sans-serif';k.textAlign='center';k.fillText(naam,0,118)}
      if(nacht)for(const e of[-1,1]){const x=e*vb*.36;P.b([[x,170],[x,86]],7,licht(K.nacht2,.2));if(rijen<6)P.b([[x,170],[x,310]],7,licht(K.nacht2,.2));P.v(rh(x-36,58,72,32,7),K.wit);for(let i=0;i<4;i++)P.e(x-25+i*17,74,6.5,6.5,'#fff2b8',{plat:1,egaal:1});P.gloed(x,74,110,'#fff0b0',.8)}
    });
    for(const h of[0,1]){c.save();if(blij)c.translate(0,-abs(sin(this.klok*9+h*1.6))*9);
      laag(c,'publiek'+h,vz,l,130,vb,200,P=>{let z=11+h;const w=()=>(z=(z*16807)%2147483647)/2147483647,r0=6-(rijen||1);for(let r=0;r<6;r++)for(let i=0;i<Math.ceil(vb/20);i++){const k=w(),q=w(),g=w();if((i+r)%2!==h||r<r0||(!rijen&&(i*7+3)%5>1))continue;const x=l+(i+.5+(r%2)*.4)*20,y=164+r*23-12*cos(PI*x/vb)+g*4;P.e(x,y+12,8.5,9,[ik.shirt||K.shirt,K.wit,ik.shirt||K.shirt,K.goud,K.blauw][Math.floor(k*5)],{plat:1,egaal:1});P.e(x,y,6,6.5,q<.7?K.huid:K.huid2,{plat:1,egaal:1})}});c.restore()}
    laag(c,'veld',vz,l,60,vb,640,(P,k)=>{
      if(bord){P.v(rh(l,306,vb,36),K.shirt,{diep:.6});k.font='800 21px "Baloo 2",sans-serif';k.textAlign='center';k.fillStyle='#4a1d00';for(let x=-3;x<=3;x++)k.fillText('HUP HUP HUP',x*170,331)}
      else{P.b([[l,318],[-l,318]],5,donker(K.hout,.1),{plat:1});P.b([[l,332],[-l,332]],5,donker(K.hout,.1),{plat:1});for(let x=l+5;x<-l+16;x+=17)P.v(`M ${x-6} 342 L ${x-6} 311 L ${x} 304 L ${x+6} 311 L ${x+6} 342 Z`,licht(K.hout,.35),{diep:.4})}
      const[g1,g2]=gras();P.v(rh(l,340,vb,370),g1);[[354,18],[394,26],[450,40],[540,70]].forEach(q=>P.v(rh(l,q[0],vb,q[1]),g2,{plat:1}));if((STIJL[aan('veld')]||{}).p){k.save();k.globalAlpha=.4;for(let i=-9;i<9;i+=2)P.v(`M ${i*26} 340 L ${(i+1)*26} 340 L ${(i+1)*88} 710 L ${i*88} 710 Z`,g2,{plat:1,egaal:1});k.restore()}
      if(nacht)for(const e of[-1,1])P.straal([[e*vb*.36-26,90],[e*vb*.36+26,90],[-e*60+130,600],[-e*60-130,600]],.13);
      if(vlag){const n=Math.ceil(vb/200);for(let j=0;j<n;j++){const w=vb/n,x0=l+j*w;P.b(Array.from({length:13},(_,i)=>[x0+w*i/12,284+4*i/12*(1-i/12)*18]),2,K.wit,{plat:1});for(let i=0;i<8;i++){const u=(i+.5)/8,x=x0+w*u,y=284+4*u*(1-u)*18;P.v(`M ${x-9} ${y} L ${x+9} ${y} L ${x} ${y+19} Z`,[K.rood,K.goud,K.blauw,K.wit][(i+j)%4],{diep:.4})}}}
    });
    /* papa en mama: naast het doel als daar plek is, anders kleiner achter het net */
    if(T){const naast=vb/2-gb/2>110;tribune(c,P,ouders,{vb,y:308,x:naast?gb/2+58:gb/2-46,maat:naast?1:.8,t:performance.now()/1000,blij})}
    const erbij=()=>{
    if(heeft('hond')){const x=vb/2-62,y=388;P.grond(x,y,30,6);const w=sin(this.klok*(blij?16:7))*8;P.b([[x+20,y-20],[x+32,y-28],[x+28+w,y-42]],6,'#b9793f');c.save();c.translate(x,y-(blij?abs(sin(this.klok*9))*12:0));c.scale(.7,.7);laag(c,'veldhond',0,-60,-90,130,110,paleis.alle.find(d=>d.id==='hond').teken);c.restore()}
    /* modder van gemiste taken */
    for(let i=0;i<kid.vlekken;i++){let x,y,k=1;if(this.loopt()){const z=((i*2.6+1.5-this.d)%12+12)%12-.45;k=diepte(z);y=grond(z);x=(i%2?1:-1)*this.baan(m)*(1.05+i*.05)*k;if(z>9)continue}else{x=[-.33,.3,-.16,.37,-.4][i]*vb;y=[478,512,430,612,640][i];k=y/560}
      P.e(x,y,34*k,10*k,'#7a4d2b',{plat:1});P.e(x+22*k,y+6*k,18*k,6*k,'#7a4d2b',{plat:1});P.e(x-6*k,y-2*k,18*k,4*k,'#9a6a42',{plat:1,egaal:1})}
    };
    const los=['rondo','tennis','simon'].includes(this.les.soort),doel=this.les.voorzet||this.les.diep||this.les.lang,keep=this.les.soort==='keep';
    if(this.les.soort==='hoog'){erbij();this.tekenHoog(c,P)}
    else if(los){erbij();this[{rondo:'tekenRondo',tennis:'tekenTennis',simon:'tekenSimon'}[this.les.soort]](c,P,m)}
    else if(!this.loopt()){erbij();P.b([[l,g+2],[vb/2,g+2]],4,'#ffffff',{plat:1});P.b([[-gb*.62,g+2],[-gb*.78,440],[gb*.78,440],[gb*.62,g+2]],4,'#ffffff',{plat:1})}
    if(this.loopt())this.tekenDribbel(c,m,erbij);else if(this.les.soort!=='hoog'&&!los){
    let kp=null;
    if(this.les.soort==='schot'||doel||keep){
    /* doel */
    c.fillStyle='#ffffff18';c.fillRect(-gb/2,top,gb,gh);c.strokeStyle='#ffffff8c';c.lineWidth=1.5;c.beginPath();
    const bol=(x,y)=>{if(!S||this.fase!=='na'||S.af!=='in')return 0;return 9*max(0,1-hypot(x-S.x,y-S.y)/70)*max(0,1-this.t*1.6)};
    for(let i=0;i<=20;i++){const x=-gb/2+gb*i/20;for(let j=0;j<=8;j++){const y=top+gh*j/8;c[j?'lineTo':'moveTo'](x+bol(x,y),y-bol(x,y))}}
    for(let j=0;j<=8;j++){const y=top+gh*j/8;for(let i=0;i<=20;i++){const x=-gb/2+gb*i/20;c[i?'lineTo':'moveTo'](x+bol(x,y),y-bol(x,y))}}c.stroke();
    P.b([[-gb/2,g],[-gb/2,top],[gb/2,top],[gb/2,g]],10,heeft('doel-goud')?'#c98a00':'#c9d3ea',{plat:1});P.b([[-gb/2-1.5,g],[-gb/2-1.5,top-1.5],[gb/2-1.5,top-1.5],[gb/2-1.5,g]],6,heeft('doel-goud')?K.goud:'#ffffff',{plat:1});
    if(this.les.lat&&this.fase!=='na'){const q=this.ring(m);P.b([[q.x-q.r,top],[q.x+q.r,top]],13+sin(this.klok*5),K.goud,{plat:1})}
    if(this.les.lat&&this.fase==='na'&&S&&S.af==='lat'){const d=sin(this.t*60)*4*max(0,1-this.t*2.5);P.b([[-gb/2,top],[0,top+d*2],[gb/2,top]],7,'#ffffff',{plat:1})}
    if(this.fase!=='na'&&this.les.ring&&!this.les.lat){const r=this.ring(m),z=1+sin(this.klok*5)*.05;c.lineWidth=7;c.strokeStyle='#ffc93c';c.beginPath();c.arc(r.x,r.y,r.r*z,0,7);c.stroke();c.lineWidth=3;c.strokeStyle='#fff';c.beginPath();c.arc(r.x,r.y,r.r*.55*z,0,7);c.stroke()}
    if(this.les.snel){const uitl=this.les.lob?1:0,ks=gb/440*(uitl?1.5:1.12);let kh={a:[1.3,.5,-1.3,-.5],b:[.3,-.3,-.3,.3]},ky=g+6+uitl*46;
    if(uitl)kh.a=blij?[1,.3,-1,-.3]:[2.3+sin(this.klok*5)*.2,.3,-2.3-sin(this.klok*5)*.2,-.3];else if(this.les.actie==='stift'){const k=this.fase==='aan'?this.kduik||0:S&&S.pak&&this.tik.d<-.1?0:this.fase==='na'?1:max(this.kduik||0,.9);kh=k>.05?{rot:this.hint*1.2*k,a:[2.2,.4,-2.2,-.4],b:[.2,-.2,-.2,0]}:kh}
    else if((this.fase==='vlucht'||this.fase==='na')&&S){const w=this.les.straf?this.hint*gb:S.x-this.k0,k=this.fase==='na'?1:klem((this.t-.14)/.3,0,1);if(abs(w)>gb*.09){kh={rot:Math.sign(w)*1.15*k,a:[2.2,.4,-2.2,-.4],b:[.2,-.2,-.2,0]};ky-=(this.fase==='na'?max(0,1-this.t*3):1)*k*28}else kh.a=[2,.4,-2,-.4]}
    else if(this.les.straf&&(this.fase==='mik'||this.fase==='loop'))kh={rot:this.hint*.32*zacht((this.t+(this.fase==='loop'?9:0)-.35)/.4),a:[1.3,.5,-1.3,-.5],b:[.35,-.3,-.35,.3]};
    P.grond(this.kx,g+6+uitl*46,30*ks,6);kh.oeps=blij;kp=()=>figuur(c,this.kx,ky,ks*1.08,{id:'keeper',look:this.houd||keeper(),houding:kh});kp()}
    }
    if(this.les.diep)this.dek(m).forEach((x,i)=>{const w=sin(this.klok*8+i),kl=T?T.rondes[T.r].kleur:ik.shirt==='#d92f3f'?'#2277dd':'#d92f3f';P.grond(x,450,24,6);figuur(c,x,450,.92,{id:'dek'+i,look:{huid:i%2?K.huid:K.huid2,haar:'#34204a',kapsel:'kort',shirt:kl,kous:kl,broek:'#24407c',schoen:'#34204a',nr:String(3+i)},kijk:cos(this.rt*1.3+this.n)<0?-1:1,houding:{oeps:blij,a:[1.1+w*.1,.3,-1.1-w*.1,-.3],b:[.25+w*.15,-.3,-.25+w*.15,.3]}})});
    if(this.les.soort==='pass'||this.les.een2){
      const q=this.maatje(m),k=.62+(q.y-345)/300,na=this.fase==='na'&&!this.les.een2,x=na&&S.af==='in'?mix(q.x,S.x,min(1,this.t*4)):q.x,z=sin(this.klok*10);
      P.grond(x,q.y,28,7);c.lineWidth=5;c.strokeStyle='#ffc533';c.beginPath();c.ellipse(x,q.y,34,11,0,0,7);c.stroke();
      figuur(c,x,q.y-(blij?abs(z)*12:0),k,{id:'maatje',look:maat2(),kijk:this.les.een2?-this.kant:this.les.voorzet&&cos(this.rt*1.25+this.n*1.9)<0||this.les.lang&&cos(this.rt*.95+this.n*1.7)<0||this.les.diep&&cos(this.rt*.6+this.n*2)<0?-1:1,houding:{blij:1,a:[2+z*.2,.4,-2+z*.2,-.4],b:this.fase==='terug'&&this.t<.3?[.9*sin(PI*this.t/.3),-.2,-.1,0]:!this.les.een2&&(this.n===4||doel)&&!na?[z*.5,-.3,-z*.5,-.3]:undefined}});
    }
    if(this.fase==='prijs'){this.tekenPrijs(c,P);this.scorebord(c,P);snippers(c,1/60);c.restore();return}
    if(keep)this.tekenKeep(c,P,m);
    /* bal en speler */
    let bx=m.bx,by=m.by,r=23,d=0;
    if(S&&this.fase==='vlucht'){const k=min(1,this.t/S.F),e=1-(1-k)*(1-k)*.6-.4*(1-k),pas=this.les.soort==='pass'||S.een;const v=S.van||[m.bx,m.by,23];bx=mix(v[0],S.x,e)+S.bocht*sin(PI*e);by=mix(v[1],S.y,e)-(pas&&!doel?0:S.boog??35)*sin(PI*e);r=mix(v[2],pas?14:11,e);d=this.t*14}
    if(this.fase==='terug'){const q=this.maatje(m),k=min(1,this.t/.5);bx=mix(q.x,m.bx,k);by=mix(q.y-4,m.by,k);r=mix(15,23,k);d=this.t*14}
    if(S&&this.fase==='na'){const t=this.t;r=11;if(doel&&S.af==='in'){const k=min(1,t/.38),hx=m.gb*(S.x>0?-.3:.3);r=mix(14,11,k);bx=mix(S.x,hx,k);by=k<1?mix(S.y,top+gh*.55,k):min(g-8,top+gh*.55+500*(t-.38)**2)}else if(this.les.soort==='pass'){r=14;bx=S.x*(S.af==='in'?1:1+t*.3);by=S.y-(S.af==='in'?0:min(45,t*60))}else if(S.af==='lat'){bx=S.x*(1+t*.12);by=min(470,top+4+60*t+300*t*t);r=min(17,11+t*7)}else if(S.af==='in'){bx=S.x;by=min(g-8,S.y+500*t*t)}else if(S.af==='muur'){bx=S.mx+t*22;by=min(448,400+240*t*t);r=15}else if(S.af==='red'){bx=this.kx+Math.sign(S.x-this.kx||1)*8;by=min(g-14,S.y+120*t)}else{bx=S.x*(1+t*.25);by=S.y-60*t;r=max(3,11-t*7)}}
    const teken=()=>{if(keep||this.fase==='stand'&&!S||this.fase==='aan'||S&&S.gemist)return;if(this.fase!=='vlucht')P.grond(bx,this.fase==='na'?(this.les.soort==='pass'&&!doel?by+12:S&&S.af==='muur'?452:g+3):m.by+20,r,r*.25);this.bal(c,bx,by,r,d)};
    const voor=this.fase==='mik'||this.fase==='loop';const achter=this.les.muur&&S&&(this.fase==='vlucht'&&this.t>S.F*.55||this.fase==='na'&&S.af!=='muur');if(achter)teken();if(this.les.muur)this.tekenMuur(c,m);if(!voor&&!achter)teken();if(this.les.lob&&kp&&S&&S.af!=='red'&&(this.fase==='na'||this.fase==='vlucht'&&this.t>S.F*.72))kp(); // de bal is al over hem heen
    if(this.les.actie){this.tekenActie(c,P,m,teken,blij)}else if(!keep){
    let sx=-68,sy=628,sh={b:[.08,0,-.08,0],a:[.3,.2,-.3,-.2]};
    if(this.fase==='loop'){const k=this.t/.32;sx=mix(-68,-30,k);sy=mix(628,604,k);const z=sin(this.t*30);sh={b:[z*.7,-.4,-z*.7,-.4],a:[-z*.8,.4,z*.8,.4]}}
    else if(this.fase==='vlucht'){sx=-30;sy=604;sh={b:[1.2-klem(this.t*2,0,1),0,-.2,0],a:[-.9,-.2,-1.3,-.3]}}
    else if(this.fase==='na'){sx=-50;sy=612;if(blij){const j=juichen(this.t,this.dans);sy-=j.y;Object.assign(sh,j.h);this.draai=j.draai}}
    sx+=m.bx;sy+=m.by-572;const om=this.fase==='na'&&blij&&this.draai;
    const bodem=m.by-572;P.grond(sx,632+bodem>sy?max(sy,612+bodem):sy,36,8);figuur(c,sx,sy,1.42,{id:'speler',look:this.wie||ik,houding:sh,rug:om?cos(om)>0:1,kijk:om&&sin(om)<0?-1:1});if(voor)teken()}
    if(this.veeg&&this.veeg.p.length>1)lijn(c,this.veeg.p,'#ffffffaa',12);
    else if(this.fase==='mik'&&this.n===0){const k=(this.klok*.7)%1,q=this.les.soort==='pass'||this.een===1?this.maatje(m):this.les.ring?this.ring(m):{x:gb*.25,y:top+gh*.5};c.globalAlpha=sin(PI*k);rond(c,mix(m.bx,q.x,k),mix(m.by,q.y,k),13,'#fff');c.globalAlpha=1}
    if(this.les.knal&&this.fase==='mik'){const x=m.bx+74,h=118,y=596,q=this.kr||0,[van,tot]=knalZone();P.v(rh(x-13,y-h-4,26,h+8,9),K.ink,{plat:1});c.fillStyle='#ffffff30';c.fillRect(x-8,y-h,16,h);c.fillStyle='#2f9e44';c.fillRect(x-8,y-h*tot,16,h*(tot-van));c.fillStyle=q>=van&&q<=tot?'#ffffff':'#ff922b';c.fillRect(x-11,y-h*q-3,22,6)}
    const bol5=T&&(this.n<4||T.serie||T.rondes[T.r].poule)?4:T?5:this.tot();if(this.fase!=='stand')for(let i=0;i<bol5;i++){const p=this.uit[i];rond(c,(i-(bol5-1)/2)*32,672,12,p===undefined?'#ffffff44':p===null?'#7cc4ff':p===3?'#ffc93c':p?'#fff':'#1f6b2d')}
    if(T)this.scorebord(c,P)}
    if(this.oord){c.font='800 46px "Baloo 2",sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=10;c.strokeStyle='#132a4f';c.fillStyle='#ffc93c';const oy=this.les.actie?250:this.les.soort==='schot'||this.les.soort==='keep'?480:240;c.strokeText(this.oord,0,oy);c.fillText(this.oord,0,oy)}
    if(this.kt&&this.ban>0){const k=this.kt,t=`${k.i+1}. ${this.les.naam}`;c.fillStyle='#1c123688';c.fillRect(l,0,vb,700);c.font='800 40px "Baloo 2",sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=10;c.strokeStyle='#132a4f';c.fillStyle='#ffc93c';c.strokeText(t,0,330,vb*.92);c.fillText(t,0,330,vb*.92);k.l.forEach((_,i)=>rond(c,(i-(k.l.length-1)/2)*30,372,9,i<k.i?'#ffc93c':i===k.i?'#fff':'#ffffff55'))}
    snippers(c,1/60);c.restore();
  }
};

/* ================= schermen ================= */
const S={paleis,turn,voetbal},doek=$('doek'),cx=doek.getContext('2d');let nu=null,W=0,H=0,vorig=0;
function zetKnoppen(l){$('onder').replaceChildren(...l.map(([t,f,aan,kl,id])=>{const b=document.createElement('button');b.textContent=t;if(aan)b.classList.add('aan');if(kl)b.classList.add(kl);if(id){b.id=id;b.onpointerdown=e=>{e.preventDefault();nu.down()};b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();e.stopPropagation();nu.down()}}}else b.onclick=f;return b}))}
function maat(){const r=doek.getBoundingClientRect(),d=min(2.5,devicePixelRatio||1);W=r.width;H=r.height;doek.width=W*d;doek.height=H*d;cx.setTransform(d,0,0,d,0,0)}
function ga(n){if(n!=='slaap'&&dicht())return naarBed();$('menu').hidden=true;$('spel').hidden=false;$('uitslag').hidden=$('keuze').hidden=true;maat();zwijg();waak();nu=S[n];nu.begin();if(!vorig){vorig=performance.now();requestAnimationFrame(lus)}}
function menu(){zwijg();eerlijk=false;if(gast){({kid,inr}=gast);gast=null;kleed();wisLagen()}nu=null;vorig=0;$('spel').hidden=true;$('menu').hidden=false;sla(stuurTijd);toonMenu();ververs()}
/* ---- speeltijd: tellen, op tijd waarschuwen en dan gaat het poppetje slapen ---- */
const eigenKind=()=>gast?gast.kid:kid,ruimteNu=()=>speelruimte(eigenKind(),minuut()),dicht=()=>!ruimteNu().open;
let teller=0,drempel=30,gekeken=0,gewaarschuwd=false; // teller = seconden die nog niet zijn doorgegeven
async function stuurTijd(){
  const s=Math.round(teller),k=eigenKind();if(s<1)return;teller-=s;
  try{k.gespeeld=await api.rpc('kg_speel',{p_kind:k.id,p_seconden:min(3600,s)})+teller;drempel=30}catch(e){teller+=s;drempel=teller+30} // straks nog een keer proberen
}
function telTijd(s){
  if(nu.slaap||$('vel').dataset.post)return; // slapen en post maken kosten geen speeltijd
  s=min(1,max(0,s));eigenKind().gespeeld+=s;teller+=s;if(teller>=drempel){drempel=teller+60;stuurTijd()}
  if((gekeken+=s)<.5)return;gekeken=0;const r=ruimteNu();
  if(r.over===null||r.over>120)gewaarschuwd=false;
  else if(r.open&&!gewaarschuwd){gewaarschuwd=true;const n=Math.ceil(r.over/60),t=`Nog ${n===1?'1 minuut':n+' minuten'}, dan gaat je poppetje slapen.`;meld(t);voor(t)}
  /* rondlopen en kiezen stopt meteen; een oefening, show of wedstrijd mag eerst af */
  if(!r.open&&!$('vel').open&&(nu===paleis||!$('keuze').hidden&&!nu.over))naarBed();
}
function naarBed(){if($('vel').open)$('vel').close();if(gast){({kid,inr}=gast);gast=null;eerlijk=false;kleed();wisLagen()}sla(stuurTijd);ga('slaap')}
function toonRust(){
  const r=ruimteNu(),n=r.over===null?0:Math.ceil(r.over/60),tot=String(kid.speel_tot||'').slice(0,5).replace(':','.');$('rust').hidden=r.open&&r.over===null;
  $('rust').textContent=!r.open?`Je poppetje slaapt. ${r.reden==='laat'&&minuut()<360?'Om 6 uur wordt het weer wakker':'Morgen mag je weer spelen'}. Je oefenbeurten blijven bewaard.`:n<=60?`Nog ${n===1?'1 minuut':n+' minuten'} speeltijd vandaag.`:tot?`Spelen kan vandaag tot ${tot} uur.`:`Nog ${n} minuten speeltijd vandaag.`;
  $('kaarten').classList.toggle('slaapt',!r.open);
}
function lus(t){if(!nu){vorig=0;return}telTijd((t-vorig)/1000);const dt=min(.04,max(0,(t-vorig)/1000));vorig=t;if(W&&H){nu.upd(dt,W,H);if(nu)nu.draw(cx,W,H)}requestAnimationFrame(lus)}
function uitslag(id,m,kop,tekst,door){
  const vol=dicht(),kan=nu.over>0||kid.beurten>0&&!vol,o=kid.oefeningen[id]=kid.oefeningen[id]||{gelukt:0,best:0},goed=net===id,show=nu.L.items[nu.nr].show;net=null;
  if(m>o.best){o.best_op=new Date().toISOString();if(show&&nu.fase==='prijs'&&!(nu.show&&nu.show.uit))kiek('beker',bekerTitel(nu.L.items[nu.nr].naam,m))} // een nieuwe beker komt vanzelf in het album
  o.best=max(o.best,m);sla(()=>api.rpc('kg_oefening',{p_kind:kid.id,p_oefening:id,p_gelukt:goed,p_medaille:m}));
  door=kan&&door;$('verder').hidden=!door;if(door){$('verder').textContent=door[0];$('verder').onclick=door[1]}
  $('verder').className=door?'hoofd':'';$('weer').className=door?'':'hoofd';$('weer').hidden=show?!kid.beurten||vol:!kan;$('kies').textContent=nu.ander;$('kies').hidden=!kan;
  $('mk').setAttribute('fill',['','#c77b43','#a9b4c2','#f5b301'][m]);$('ut').textContent=kop;
  $('up').textContent=`${['','Brons','Zilver','Goud'][m]}. ${tekst}${o.best>m?` Je beste is ${['','brons','zilver','goud'][o.best]}.`:''}`;
  $('ub').textContent=!kan?(kid.beurten?`De speeltijd is op. Je hebt nog ${beurtTekst()} voor morgen.`:OP):nu.over?`Nog ${nu.over} keer in deze beurt.`:`Je hebt nog ${beurtTekst()}.`;
  $('uitslag').hidden=false;if(m>1)juich();voor(kop,$('up').textContent);
}

/* ---- foto's voor het album: een uitsnede van wat er op het scherm staat ---- */
function uitsnede(){
  const e=maak('canvas'),h=min(H,W*1.25),w=h*.8,d=doek.width/W,p=paleis.p,z=H/640,[x,y]=nu===paleis?[(p.x-paleis.cam)*z,(p.y-60)*z]:[W/2,H*(nu.fase!=='prijs'?.62:nu===voetbal||nu.samen?.6:.54)];
  e.width=320;e.height=400;e.getContext('2d').drawImage(doek,klem(x-w/2,0,W-w)*d,klem(y-h/2,0,H-h)*d,w*d,h*d,0,0,320,400);return e.toDataURL('image/jpeg',.82);
}
async function kiek(soort,titel,wie=[(gast||{kid}).kid]){
  nu.draw(cx,W,H);const beeld=uitsnede();
  if(soort!=='beker'){const f=$('flits');f.classList.remove('aan');void f.offsetWidth;f.classList.add('aan');toon(1400,.05,0,'square');toon(900,.06,.07,'square')}
  try{for(const k of wie)await api.voegToe('kg_fotos?select=id',{kind_id:k.id,soort,titel:titel.slice(0,80),beeld});if(soort!=='beker')meld(wie.length>1?'De foto staat in jullie albums.':'De foto staat in je album.')}catch(e){fout(e)}
}
let klik=-9999;
function fotoKnop(){
  if(!nu||performance.now()-klik<1500)return;klik=performance.now(); // niet per ongeluk tien keer
  const waar=nu.slaap?'Slaap lekker':nu===paleis?KAMERS[paleis.kamer].naam:nu===turn||nu===duo.duoT||nu===team.duoS?'Turnzaal':'Voetbalveld';kiek('zelf',gast&&!eerlijk?`${waar} van ${kid.naam}`:waar);
}

/* ---- voorbeelden van keuzes: teken de wereld alsof het er al is ---- */
function alsof(x,f){const oud=[kid.gekozen,inr,ik];kid.gekozen=[...kid.gekozen,x.id];inr={...inr,aan:{...inr.aan,[x.slot]:x.id==='gewoon'?'':x.id},uit:(inr.uit||[]).filter(q=>q!==x.id)};kleed();try{f()}finally{[kid.gekozen,inr,ik]=oud;versie++}}
function voorbeeld(e,x){
  const r=e.getBoundingClientRect(),d=2,w=r.width,h=r.height,c=e.getContext('2d');if(!w)return;e.width=w*d;e.height=h*d;c.scale(d,d);
  alsof(x,()=>{
    const P=pen(c),pop=(rug,s,y)=>{c.fillStyle=kid.wereld==='paleis'?'#ffd9e8':'#bfeaba';c.fillRect(0,0,w,h);figuur(c,w/2,y,s,{look:ik,rug,houding:{blij:1,a:[.45,.3,-.45,-.3]}})};
    const q=x.slot==='ding'&&paleis.alle.find(d=>d.id===x.id&&(kid.wereld==='paleis'||d.in));
    if(q){const s=min((w-16)/(q.w+16),(h-14)/(q.h+16));c.fillStyle='#fff0dc';c.fillRect(0,0,w,h);c.translate(w/2,h-(q.plat?h/2-20:9));c.scale(s,s);if(x.id==='kat')P.b([[24,-12],[52,-16],[42,-52]],9,K.kat);q.teken(P,c,ik);beweeg(P,q,{t:1,p:{}})}
    else if(x.slot==='zadel'||x.slot==='manen'){c.fillStyle='#d9efff';c.fillRect(0,0,w,h);c.translate(w/2-6,h-8);const s=(h-14)/152;c.scale(s,s);pony(P,{zadel:aan('zadel'),manen:aan('manen')})}
    else if(x.slot==='trui'){c.fillStyle='#bfeaba';c.fillRect(0,0,w,h);figuur(c,w/2,h*1.27,h/82,{look:keeper(),houding:{a:[1.3,.5,-1.3,-.5]}})}
    else if(x.slot==='juich'){c.fillStyle='#bfeaba';c.fillRect(0,0,w,h);const j=juichen(.4);figuur(c,w/2,h*.94,h/152,{look:ik,houding:{blij:1,...j.h}})}
    else if(x.slot==='behang'||x.slot==='vloer'){const cam=paleis.cam;paleis.cam=370;c.translate(0,x.slot==='vloer'?-h*1.75:-h*.55);paleis.draw(c,w,h*2.9);paleis.cam=cam}
    else if(x.slot==='kamer'){const oud=[paleis.kamer,paleis.cam,paleis.p,paleis.schuif];Object.assign(paleis,{kamer:x.id,schuif:false,p:{x:-300,y:470,kijk:1}});const z=h/430;paleis.cam={bal:190,slaap:20,stal:330,toren:320,verkleed:300,kleedkamer:240,kantine:130,prijzen:180,tuin:380,ballon:230,schatkamer:260,eigenmuseum:260,ereplein:420,troonzaal:420,school5:200,theater:300,pers:260}[x.id]??170;c.translate(0,-h*.18);paleis.draw(c,w,z*640);[paleis.kamer,paleis.cam,paleis.p,paleis.schuif]=oud}
    else if(x.slot==='zaal'){turnbeeld();c.translate(0,-h*.35);turn.draw(c,w,h*1.6)}
    else if(x.slot==='pak'){c.fillStyle='#ffe3bd';c.fillRect(0,0,w,h);turner(c,w/2,h*.62,h/185,{h:HOUDING.strek,gier:.35,salto:0,plat:1,staart:0,pak:STIJL[x.id]||PAK[x.id]})}
    else if(x.slot==='kroon')pop(0,h/74,h*1.9);
    else if(x.slot==='cape')pop(0,h/128,h*.96);
    else if(x.slot==='stok')pop(0,h/150,h*.97);
    else if(x.slot==='sok')pop(1,h/62,h*.94);
    else if(x.slot==='hand')pop(0,h/86,h*1.28);
    else if(x.slot==='veld'){const[a,b]=gras();c.fillStyle=a;c.fillRect(0,0,w,h);for(let i=0;i<4;i++){c.fillStyle=b;c.fillRect(0,h*i/4,w,h/8)}if((STIJL[x.id]||{}).p)motief(c,'ruit',0,0,w,h,b+'99',h/5);voetbal.bal(c,w/2,h*.6,h*.16,0)}
    else if(x.slot==='haar'||x.slot==='band')pop(0,h/70,h*1.96);
    else if(x.slot==='nummer')pop(1,h/82,h*1.27);
    else if(x.slot==='bal'){c.fillStyle='#8fd98c';c.fillRect(0,0,w,h);voetbal.bal(c,w/2,h/2,h*.32,0)}
    else if(x.slot==='training'){c.fillStyle='#8fd98c';c.fillRect(0,0,w,h);const y=h*.6;
      if(x.id.startsWith('keep')){for(const e of[-1,1])P.b([[w/2+e*w*.17,h],[w/2+e*w*.15,h*.58]],h*.17,K.blauw);for(const e of[-1,1]){for(let i=0;i<4;i++)P.b([[w/2+e*(w*.09+i*h*.06),h*.55],[w/2+e*(w*.07+i*h*.07),h*.32]],h*.065,'#ffffff');P.e(w/2+e*w*.145,h*.58,h*.16,h*.13,'#ffffff')}voetbal.bal(c,w/2,h*.3,h*.19,.3)}
      else if(x.id.startsWith('schot')){for(const q of[-1,0,1])P.b([[w*.12,y+q*13],[w*.42-abs(q)*8,y+q*13]],6,'#ffffff',{plat:1});voetbal.bal(c,w*.66,y,h*.23,.5)}
      else if(x.id.startsWith('mik')){c.lineWidth=8;c.strokeStyle='#fff';c.beginPath();c.arc(w/2,h/2,h*.37,0,7);c.stroke();c.strokeStyle=K.rood;c.beginPath();c.arc(w/2,h/2,h*.24,0,7);c.stroke();voetbal.bal(c,w/2,h/2,h*.13,.5)}
      else{for(const q of[.18,.82])P.v(`M ${w*q-13} ${y+16} L ${w*q} ${y-28} L ${w*q+13} ${y+16} Z`,K.shirt);voetbal.bal(c,w/2,y,h*.17,.5)}}
    else if(x.slot==='ding'){Object.assign(voetbal,{T:null,klein:1,les:LESSEN[x.id==='doel-goud'?2:1],schot:null,fase:'stil',n:2,uit:[],oord:'',veeg:null,t:0});const s=x.id==='lichtmasten'?1.7:2.3;c.translate(0,-h*s*(x.id==='lichtmasten'?.05:.3));voetbal.draw(c,w,h*s);voetbal.klein=0}
    else pop(0,h/142,h*.96);
  });
}
const turnbeeld=()=>Object.assign(turn,{show:null,truc:SPRONGEN[2],fase:'groot',t:GT*.42,p1:.25,p2:null,ang:0,oordT:0});
const maak=(tag,kl,tekst)=>{const e=document.createElement(tag);if(kl)e.className=kl;if(tekst)e.textContent=tekst;return e};
/* lange woorden iets kleiner, zodat ze niet afbreken */
const naamkop=t=>{const b=maak('b','',t),l=Math.max(...t.split(' ').map(w=>w.length));if(l>12)b.style.fontSize=l>15?'13px':'14px';return b};
/* een plaatje wordt pas getekend als het in beeld komt */
const zicht=new IntersectionObserver(l=>l.forEach(q=>{if(q.isIntersecting){zicht.unobserve(q.target);if(q.target.width===300)voorbeeld(q.target,q.target.x)}}),{rootMargin:'200px'});
const plaatje=x=>{const e=maak('canvas');e.x=x;e.setAttribute('aria-hidden','true');zicht.observe(e);setTimeout(()=>{if(e.width===300&&e.isConnected&&e.getBoundingClientRect().top<innerHeight)voorbeeld(e,x)},90);return e};

/* ---- kampioenschap: onderdelen zelf kiezen ---- */
function kiesTwee(q,klaar){
  const n=q.kies,kop=n===1?'Kies er één':'Kies er twee',v=$('vel'),g=maak('div','rooster'),l=[],ok=maak('button','hoofd',kop);ok.disabled=true;v.replaceChildren(maak('h2','',n===1?'Kies 1 onderdeel':`Kies ${n} onderdelen`),maak('p','',`Daarna turn je ook nog: ${q.rondes[0].rij.map(id=>SPRONGEN.find(x=>x.id===id).naam.toLowerCase()).join(', ')}.`));
  for(const id of q.keus){const b=maak('button','ding');b.append(maak('b','',SPRONGEN.find(x=>x.id===id).naam));b.setAttribute('aria-pressed',false);
    b.onclick=()=>{const i=l.indexOf(id);if(i>=0)l.splice(i,1);else if(l.length<n)l.push(id);const is=l.includes(id);b.classList.toggle('aan',is);b.setAttribute('aria-pressed',is);ok.disabled=l.length<n;ok.textContent=l.length<n?kop:'Beginnen';toon(520)};g.append(b)}
  ok.onclick=()=>{v.close();klaar(l)};const s=maak('button','','Toch niet');s.onclick=()=>v.close();v.append(g,ok,s);if(!v.open)v.showModal();
}
/* rij knoppen waarvan er één aan staat */
function keuzerij(v,kop,l,nu,kies){v.append(maak('h3','',kop));const g=maak('div','rooster');l.forEach(([w,naam])=>{const b=maak('button','ding'+(w===nu?' aan':''));b.append(maak('b','',naam));b.setAttribute('aria-pressed',w===nu);b.onclick=()=>{toon(560);kies(w)};g.append(b)});v.append(g)}
const slotrij=(v,tekst,door,uit)=>{const ok=maak('button','hoofd',tekst);ok.disabled=!!uit;ok.onclick=()=>{v.close();door()};const s=maak('button','','Toch niet');s.onclick=()=>v.close();v.append(ok,s);if(!v.open)v.showModal()};
/* ---- eigen vloeroefening samenstellen ---- */
function maakVloer(door,k){
  k=k||mijnVloer();const v=$('vel'),boven=v.scrollTop,naam=id=>SPRONGEN.find(x=>x.id===id).naam,kan=VLOERKEUS.filter(id=>(kid.oefeningen[id]||{}).gelukt||['koprol','flikflak','achterover'].includes(id)),opnieuw=n=>maakVloer(door,{...k,...n});
  v.replaceChildren(maak('h2','','Jouw vloeroefening'),maak('p','','Kies drie bewegingen, muziek en een mooi slot.'));
  k.rij.forEach((id,i)=>keuzerij(v,['Eerst','Daarna','Als laatste'][i],kan.map(q=>[q,naam(q)]),id,w=>opnieuw({rij:k.rij.map((q,j)=>j===i?w:q)})));
  keuzerij(v,'Muziek',LIEDJES.map((l,i)=>[i,l[0]]),k.lied,w=>{speelLied(w);opnieuw({lied:w})});keuzerij(v,'Slot',SLOT.map((l,i)=>[i,l[0]]),k.slot,w=>opnieuw({slot:w}));
  slotrij(v,'Turnen maar!',()=>{inr.vloer=k;bewaar();door()});v.scrollTop=boven;
}
/* ---- eigen truc bedenken ---- */
function maakTruc(door,k){
  k=k||{vorm:'hurk',keer:'1',schroef:'0',...(inr.truc||{})};const v=$('vel'),boven=v.scrollTop,opnieuw=n=>maakTruc(door,{...k,...n});
  v.replaceChildren(maak('h2','','Bedenk je eigen truc'),maak('p','',`Deze truc heet straks: de ${kid.naam}.`));
  keuzerij(v,'Hoe vaak over de kop?',EIGEN.keer,k.keer,w=>opnieuw({keer:w}));keuzerij(v,'Hoe houd je je lijf?',EIGEN.vorm,k.vorm,w=>opnieuw({vorm:w}));keuzerij(v,'Hoeveel schroeven?',EIGEN.schroef,k.schroef,w=>opnieuw({schroef:w}));
  slotrij(v,'Springen maar!',()=>{inr.truc=k;bewaar();door()});v.scrollTop=boven;
}
/* ---- naar een andere kamer ---- */
function kiesKamer(){
  const v=$('vel'),g=maak('div','rooster');v.replaceChildren(maak('h2','','Naar welke kamer?'));
  /* alles wat open is, plus de kamer die hierna komt */
  const l=mijnKamers(),straks=l.find(([n])=>!kamerOpen(n));
  for(const[n,q]of l){const open=kamerOpen(n);if(!open&&(gast||n!==straks[0]))continue;const b=maak('button','ding'+(n===paleis.kamer?' aan':''));b.disabled=!open;b.append(plaatje({id:n,slot:'kamer'}),maak('b','',open?q.naam:`${q.naam}, vanaf level ${q.vanaf}`));b.onclick=()=>{v.close();paleis.naar(n)};g.append(b)}
  const s=maak('button','','Blijf hier');s.onclick=()=>v.close();v.append(g,s);if(!v.open)v.showModal();
}
/* ---- iets nieuws kiezen ---- */
function kiesNieuw(){
  const l=opties(kid.wereld,kid.gekozen,kid.stand.level);if(!kid.kiezen||!l.length){$('vel').close();toonMenu();return}
  $('vel').replaceChildren(maak('h2','','Kies iets nieuws'),maak('p','',`Je mag ${kid.kiezen===1?'nog 1 ding':`nog ${kid.kiezen} dingen`} kiezen. Wat je niet kiest, komt later terug.`));
  const g=maak('div','rooster');for(const x of l){const b=maak('button','ding');b.append(plaatje(x),naamkop(x.naam));b.onclick=()=>kies(x);g.append(b)}
  const s=maak('button','','Later');s.onclick=()=>$('vel').close();$('vel').append(g,s);if(!$('vel').open)$('vel').showModal();
  voor('Kies iets nieuws',...l.map(x=>x.naam));
}
async function kies(x){
  if(bezig)return;bezig=true;
  try{await rij;await api.rpc('kg_kies',{p_kind:kid.id,p_nr:kid.gekozen.length+1,p_ding:x.id})}
  catch(e){fout(e);bezig=false;$('vel').close();return ververs()}
  bezig=false;kid.gekozen.push(x.id);kid.kiezen--;
  if(x.slot!=='ding'&&x.slot!=='training'){inr.aan={...inr.aan,[x.slot]:x.id};bewaar()}
  kleed();juich();meld(`Nieuw: ${x.naam.toLowerCase()}!`);toonMenu();kiesNieuw();
}
/* ---- aan- en uitdoen wat al gekozen is ---- */
let soort='';
function spullen(welk){
  if(typeof welk==='string')soort=welk;
  const v=$('vel'),boven=v.scrollTop;v.replaceChildren(maak('h2','','Mijn spullen'));
  const mijn=CATALOGUS[kid.wereld].filter(x=>kid.gekozen.includes(x.id)),soorten=Object.keys(SLOTNAAM).filter(s=>mijn.some(x=>x.slot===s));
  if(!soorten.includes(soort))soort=soorten[0];
  if(soorten.length>1){const r=maak('div','soorten');for(const s of soorten){const b=maak('button',s===soort?'aan':'',SLOTNAAM[s]);b.setAttribute('aria-pressed',s===soort);b.onclick=()=>{toon(520);spullen(s)};r.append(b)}v.append(r)}
  if(!mijn.length)v.append(maak('p','','Nog niets gekozen. Bij genoeg punten mag je iets uitkiezen.'));
  for(const slot of soorten.filter(s=>s===soort)){
    const l=mijn.filter(x=>x.slot===slot);v.append(maak('h3','',SLOTNAAM[slot]));const g=maak('div','rooster');
    const los=slot==='ding',vast=slot==='training';
    for(const x of los||vast?l:[{id:'gewoon',slot,naam:['band','arm','cape','stok','hand'].includes(slot)?'Zonder':'Gewoon'},...l]){
      const is=vast||(los?heeft(x.id):(aan(slot)||'gewoon')===x.id),b=maak(vast?'div':'button','ding'+(is?' aan':''));b.append(plaatje(x),naamkop(x.naam));
      if(!vast){b.setAttribute('aria-pressed',is);b.onclick=()=>{if(los){const u=new Set(inr.uit||[]);if(!u.delete(x.id))u.add(x.id);inr.uit=[...u]}else inr.aan={...inr.aan,[slot]:x.id==='gewoon'?'':x.id};kleed();bewaar();toon(620);spullen()}}
      g.append(b)}
    v.append(g)}
  const s=maak('button','hoofd','Klaar');s.onclick=()=>v.close();v.append(s);if(!v.open)v.showModal();v.scrollTop=boven;
}

/* ---- beginscherm ---- */
function toonMenu(){
  const s=kid.stand;$('naam').textContent=kid.naam;$('level').textContent='Level '+min(80,s.level);$('vol').style.width=s.in/s.nodig*100+'%';$('punten').textContent=s.level>80?'Alle 80 levels gehaald! Je mag altijd blijven spelen.':`Nog ${s.nodig-s.in} punten tot level ${s.level+1}`;
  $('beurten').textContent=kid.beurten?beurtTekst():'Geen oefenbeurten. Met een klusje krijg je er weer een.';
  $('nieuw').hidden=!kid.kiezen;$('nieuw').textContent=kid.kiezen===1?'Kies iets nieuws':`Kies ${kid.kiezen} nieuwe dingen`;
  toonRust();const gm=ouders.filter(o=>o.mee&&o.taken.length);$('groten').hidden=!gm.length;$('groten').textContent=gm.length?`Taken van ${gm.map(o=>o.naam).join(' en ')}`:'';
  $('vlek').hidden=!kid.vlekken;$('vlek').textContent=kid.wereld==='paleis'?'Er ligt stof in het paleis. Met klusjes poets je het weg.':'Er ligt modder op het veld. Met klusjes maak je het schoon.';
  document.querySelectorAll('.kaart').forEach(k=>{k.hidden=(k.dataset.ga==='voetbal')!==(kid.wereld==='voetbal')});
  $('album').textContent=aantalStickers(kid.reeksen)>(inr.stickers||0)?'Mijn album: nieuwe sticker!':'Mijn album';$('album').classList.toggle('geel',$('album').textContent!=='Mijn album');
  const br=kid.briefjes.length;$('brief').hidden=!br;$('brief').textContent=br>1?`Er zijn ${br} briefjes voor je`:'Er is een briefje voor je';
  $('voorlees').hidden=!kanLezen();$('voorlees').textContent=vanzelf()?'Voorlezen aan':'Voorlezen uit';$('voorlees').setAttribute('aria-pressed',vanzelf());
  const l=mijnKamers(),op=l.filter(([,q])=>s.level>=q.vanaf).length,straks=l[op]&&l[op][1],club=kid.wereld==='voetbal',kaart=document.querySelector('[data-ga=paleis]');
  if(club)kaart.hidden=!op;kaart.style.order=club?1:0;kaart.querySelector('b').textContent=club?'Clubhuis':'Paleis';
  kaart.querySelector('span').textContent=(op>1?`${op} van de ${l.length} kamers zijn open.`:club?'Loop rond in de kleedkamer.':'Loop rond en maak je kamer mooi.')+(straks?` ${straks.naam} vanaf level ${straks.vanaf}.`:'');
  const ander=kids.find(k=>k.mee&&k.id!==kid.id&&k.wereld);$('bezoek').hidden=!ander||s.level<21;if(ander){$('bezoek').textContent='Op bezoek bij '+ander.naam;$('bezoek').onclick=()=>opBezoek(ander)}
  const samenkaart=document.querySelector('[data-ga=samen]'),racek=document.querySelector('[data-ga=race]');samenkaart.hidden=!ander;samenkaart.style.order=2;racek.hidden=false;racek.style.order=3;
  /* samen een weekdoel halen */
  const{nu:wd,klaar,feest:fnr}=samen;$('samen').hidden=!wd&&!fnr;$('sk').textContent='Samen deze week';$('sv').parentNode.hidden=!wd;
  if(wd)$('sv').style.width=min(100,wd.aantal/wd.doel*100)+'%';$('st').textContent=!wd?'':klaar?'Gehaald! Jullie hebben het samen gedaan.':`${wd.aantal} van ${wd.doel} klusjes, nog ${max(1,wd.doel-wd.aantal)} tot het feest.`;
  $('feestknop').hidden=!fnr;if(fnr){$('feestknop').textContent='Naar het '+thema(fnr).toLowerCase();$('feestknop').onclick=()=>samenfeest(kids.filter(k=>k.mee),fnr,toon)}
  /* de eerstvolgende show of het eerstvolgende toernooi, en de mooiste beker tot nu toe */
  for(const[ga,l,begin,start]of[['turn',TURNSHOWS,'turnen','streksprong'],['voetbal',TOERNOOIEN,'voetballen','dribbelen']]){const alle=ga==='turn'?[{id:'turnshow',naam:'turnshow',vanaf:10,goud:'Je hebt de gouden beker van de turnshow!'},...Object.entries(l).map(([id,q])=>({id,...q}))]:Object.entries(l).map(([id,q])=>({id,...q})),doel=alle.find(q=>q.vanaf>=s.level)||alle[alle.length-1],best=alle.filter(q=>(kid.oefeningen[q.id]||{}).best===3).pop();
    document.querySelector(`[data-ga=${ga}] span`).textContent=best?best.goud:`Leer ${begin}, van ${start} tot ${doel.naam.toLowerCase().replace('nederlands','Nederlands').replace('europa','Europa').replace('europees','Europees')}`}
  kaartjes();
}
/* ---- bij het andere kind op bezoek: rondlopen mag, veranderen niet ---- */
function opBezoek(k){
  if(dicht())return naarBed();
  if(k.wereld==='voetbal'&&k.stand.level<11){meld('Het clubhuis van '+k.naam+' is nog niet open');return}
  toon(600);const eigen={kid,inr,ik};kid=k;inr=JSON.parse(JSON.stringify(k.inrichting||{}));gast=eigen;kleed();wisLagen();ga('paleis');
}
/* ---- samen spelen op één telefoon ---- */
let spelers=[],gekozenSpel=''; // wie er samen spelen, en welk spel
const duo=samenspel({voetbal,turn,turner,PAK,SPRONGEN,straf:les('straf'),beker,zetKnoppen,tip,toon,juich,feest,rond,voor,
  foto:titel=>kiek('samen',titel,spelers),opnieuw:()=>samenStart(spelers.slice().reverse()),klaar:()=>menu()});
/* samenwerken: één beker, en die komt bij allebei in het album */
const team=samenwerk({voetbal,turner,turnpak:duo.turnpak,SPRONGEN,zaal,trampoline,gras,beker,snippers,zetKnoppen,tip,toon,juich,feest,rond,voor,
  foto:titel=>kiek('samen',titel,spelers),opnieuw:()=>samenStart(spelers),klaar:()=>menu(),
  gewonnen:(id,m)=>{for(const k of spelers)sla(()=>api.rpc('kg_oefening',{p_kind:k.id,p_oefening:id,p_gelukt:true,p_medaille:m}))}});
S.slaap=slapen({kid:()=>kid,look:()=>ik,reden:()=>ruimteNu().reden||'tijd',tip,toon,voor,zetKnoppen,klaar:()=>menu()});
Object.assign(S,{duoV:duo.duoV,duoT:duo.duoT,duoG:team.duoG,duoS:team.duoS});
const SAMENBEKERS=[{id:'samen-gooien',naam:'Samen overgooien'},{id:'samen-spring',naam:'Samen turnshow'}];
const tweetal=()=>[{...kid,inrichting:inr},kids.find(k=>k.mee&&k.id!==kid.id&&k.wereld)];
function kiesSamen(){
  if(dicht())return naarBed();
  const v=$('vel'),g=maak('div','antwoorden'),l=tweetal();v.replaceChildren(maak('h2','','Samen spelen'),maak('p','',kid.beurten?`Speel met ${l[1].naam} op deze telefoon. Het kost één oefenbeurt.`:OP));
  for(const[i,q]of SPELEN.entries()){if(!i||q.samen!==SPELEN[i-1].samen)g.append(maak('h3','',q.samen?'Samen':'Tegen elkaar'));const b=maak('button');b.append(maak('b','',q.naam),maak('span','',q.wat));b.disabled=!kid.beurten;b.onclick=()=>{gekozenSpel=q.id;samenStart(l)};g.append(b)}
  const s=maak('button','','Toch niet');s.onclick=()=>v.close();v.append(g,s);v.showModal();voor('Samen spelen',...SPELEN.map(q=>q.naam+'. '+q.wat));
}
/* het kind van dit spel betaalt de beurt; bij nog een keer begint de ander */
async function samenStart(l){
  if(bezig)return;if(dicht())return naarBed();bezig=true;const eigen=(gast||{kid}).kid,was=nu;
  try{await rij;eigen.beurten=await api.rpc('kg_beurt',{p_kind:eigen.id})}catch(e){if(/beurten/.test(e.message))eigen.beurten=0;fout(e);return}finally{bezig=false}
  if(nu!==was)return;if($('vel').open)$('vel').close();
  /* het veld is van het kind dat voetbalt, de zaal van het kind dat turnt */
  if(!gast)gast={kid,inr,ik};spelers=l;const w=SPELEN.find(q=>q.id===gekozenSpel).wereld,k=l.find(q=>q.wereld===w);
  kid={...(k||{...eigen,gekozen:[]}),wereld:w,vlekken:0};inr=k?JSON.parse(JSON.stringify(k.inrichting||{})):{};eerlijk=true;kleed();wisLagen();duo.spelers(l);team.spelers(l);ga(gekozenSpel);
}
/* ---- briefje van papa of mama: openen, en daarna staat het in het album ---- */
function leesBrief(){
  const b=kid.briefjes.shift(),v=$('vel');if(!b)return;const n=kid.briefjes.length,meer=n>0;
  sla(()=>api.wijzig('kg_briefjes','id=eq.'+b.id,{gelezen_op:new Date().toISOString()}));juich();if(nu)feest(paleis.p.x,paleis.p.y-60,40);
  const l=maak('button','',''),d=maak('button','hoofd',meer?'Volgend briefje':'Klaar'),lees_=()=>zeg(`Briefje van ${b.van}`,b.tekst);l.innerHTML=LUID+'Voorlezen';l.onclick=lees_;
  d.onclick=()=>{if(meer)return leesBrief();v.close();if(nu===paleis)tip('Je briefje staat nu in je album');else{toonMenu();meld('Je briefje staat nu in je album.')}};
  const ant=maak('button','','Stuur iets terug');ant.onclick=()=>stuurPost(kid,b.van);
  v.replaceChildren(maak('h2','','Een briefje voor jou!'),briefje(maak,b),...(kanLezen()?[l]:[]),ant,d);if(!v.open)v.showModal();v.scrollTop=0;if(!stil&&vanzelf())lees_();
}
/* ---- post voor papa en mama: tekenen of plaatjes plakken ---- */
const stuurPost=post({$,maak,api,toon:(...a)=>toon(...a),juich,fout,meld,zeg:voor});
/* ---- de taken van papa en mama: de kinderen vinken ze af ---- */
function grotenVel(){
  const v=$('vel'),boven=v.open?v.scrollTop:0,wat=kid.wereld==='paleis'?'de turnshow':'het toernooi';
  v.replaceChildren(maak('h2','','Papa en mama doen mee'),maak('p','',`Vink af wat ze gedaan hebben. Is alles van vandaag klaar? Dan zitten ze op de tribune bij ${wat}.`));
  for(const o of ouders.filter(o=>o.mee&&o.taken.length)){
    const d=maak('section','groot-mens'),kop=maak('div'),e=maak('canvas'),n=maak('span');e.setAttribute('aria-hidden','true');n.append(maak('b','',o.naam),maak('span','',o.klaar?'Zit vandaag op de tribune!':'De stoel op de tribune is nog leeg.'));kop.append(e,n);d.append(kop);
    for(const t of o.taken){const b=maak('button'),i=maak('i','',t.gedaan?'✓':'');b.innerHTML=taakplaatje(t);i.setAttribute('aria-hidden','true');b.prepend(i);b.append(maak('span','',t.naam+(t.soort==='week'?' (deze week)':'')));b.setAttribute('aria-pressed',t.gedaan);b.onclick=()=>vinkOuder(o,t);d.append(b)}
    v.append(d);requestAnimationFrame(()=>{const c=e.getContext('2d');e.width=168;e.height=200;c.scale(2,2);figuur(c,42,95,.74,{look:ouderLook(o.uiterlijk),houding:{blij:1,a:o.klaar?[2.5,.3,-2.5,-.3]:[.3,.3,-.3,-.3]}})});
  }
  const s=maak('button','hoofd','Klaar');s.onclick=()=>v.close();v.append(s);if(!v.open)v.showModal();v.scrollTop=boven;
}
function vinkOuder(o,t){
  const was=o.klaar;t.gedaan=!t.gedaan;const dag=o.taken.filter(q=>q.soort==='dag');o.klaar=(dag.length?dag:o.taken).every(q=>q.gedaan);
  sla(async()=>{try{await api.rpc('kg_ouder_vink',{p_taak:t.id,p_kind:kid.id,p_gedaan:t.gedaan})}catch(e){t.gedaan=!t.gedaan;o.klaar=was;if($('vel').open)grotenVel();throw e}});
  if(o.klaar&&!was){juich();meld(`${o.naam} zit vandaag op de tribune!`)}else toon(t.gedaan?784:330,.12);grotenVel();
}
/* ---- vijf minuten opruimen op muziek; afvinken doen papa en mama ---- */
const naarRace=()=>{race({naam:kid.naam,wereld:kid.wereld,look:ik,stil:()=>stil,zetStil:s=>{stil=s;onthoud('stil',s?1:null);toonGeluid()},naAfloop:()=>{if(!nu)ververs()}});waak()};
/* ---- het fotoalbum ---- */
const openAlbum=album({$,maak,api,beker,zeg:voor,fout,meld});
/* ---- zelf iets maken: taart, schilderij en interview ---- */
const ateliers=maken({$,maak,keuzerij,inr:()=>inr,toon:(...a)=>toon(...a),juich:()=>juich(),
  klaar(sleutel,waarde,tekst){inr[sleutel]=waarde;kleed();bewaar();juich();const p=paleis.p;feest(p.x,p.y-60,40);tip(tekst)},
  beeld(e,extra,id){requestAnimationFrame(()=>{const r=e.getBoundingClientRect(),c=e.getContext('2d'),d=paleis.alle.find(q=>q.id===id);e.width=r.width*2;e.height=r.height*2;c.scale(2,2);c.fillStyle='#fff0dc';c.fillRect(0,0,r.width,r.height);c.translate(r.width/2,r.height-8);const s=(r.height-14)/(d.h+6);c.scale(s,s);d.teken(pen(c),c,{...ik,...extra})})}});
function kaartjes(){
  document.querySelectorAll('.kaart').forEach(k=>{const e=k.querySelector('canvas'),r=e.getBoundingClientRect();if(!r.width)return;const c=e.getContext('2d'),n=k.dataset.ga,d=2,h=n==='paleis'?300:n==='turn'?430:400;
    e.width=r.width*d;e.height=r.height*d;c.scale(d,d);snip=[];if(n==='samen')return duo.kaart(c,r.width,r.height,tweetal());if(n==='race')return racekaart(c,r.width,r.height,kid.wereld,ik);
    if(n==='paleis'){paleis.kamer=thuis();paleis.plekken();Object.assign(paleis.p,{doet:null,doel:null});paleis.cam=klem((kid.wereld==='paleis'?330:400)-r.width/(h/640)/2,0,1200);c.translate(0,-85)}
    if(n==='turn'){turnbeeld();c.translate(0,-85)}
    if(n==='voetbal'){Object.assign(voetbal,{T:null,les:LESSEN[kid.stand.level>=6?4:2],schot:null,fase:'mik',n:2,uit:[],oord:'',veeg:null});c.translate(0,-88)}
    S[n].draw(c,r.width,h)})
}
async function laad(){
  await rij;return neem(await haalAlles());
}
function neem(D){
  const k=D.kids.find(x=>x.mee&&x.id===lees('speelstand'));if(!k){location.replace('./');return false}
  if(gast)return false;gezien=afdruk(D);const w=kid&&kid.wereld;kids=D.kids;samen=D.samen;ouders=D.ouders;kid=k;inr=k.inrichting;kleed();if(w!==kid.wereld)wisLagen();return true;
}
/* vanzelf bijwerken, alleen op het beginscherm van het spel */
const vrij=()=>kid&&!nu&&!gast&&!bezig&&!document.getElementById('race')&&!$('vel').open&&!$('menu').hidden;
let gezien='';
async function kijk(){
  if(!vrij())return;toonRust();const r=rij;
  try{await r;const D=await haalAlles();if(r!==rij||!vrij())return;const a=afdruk(D);if(a===gezien)return;if(neem(D))toonMenu()}catch(e){if(e.uitgelogd)fout(e)}
}
async function ververs(){try{if(await laad()&&!nu&&!$('vel').open)toonMenu()}catch(e){fout(e)}}

/* ---- terugknop van de telefoon: één stap terug in het spel, in plaats van het spel dicht ---- */
const ietsOpen=()=>!!document.querySelector('#feest,#race')||$('vel').open||!!nu;
function waak(){if(!(history.state&&history.state.spel))history.pushState({spel:1},'')}
function stapTerug(){
  const f=document.querySelector('#feest [data-s],#race [data-s]');if(f)return f.click();
  if($('vel').open)return $('vel').close();
  /* uit een oefening eerst naar de lijst met oefeningen */
  if((nu===turn||nu===voetbal)&&$('keuze').hidden&&($('uitslag').hidden||!$('kies').hidden))return nu.begin();
  menu();
}
addEventListener('popstate',()=>{if(history.state&&history.state.spel)return;if(!ietsOpen())return history.back();stapTerug();if(ietsOpen())waak()});
document.addEventListener('click',()=>setTimeout(()=>{if(ietsOpen())waak()}));
$('vel').addEventListener('close',()=>{if(!nu)zwijg()});

const plek=e=>{const r=doek.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top,W,H]};
doek.addEventListener('pointerdown',e=>{if(!nu||!e.isPrimary&&!nu.samen)return;e.preventDefault();try{doek.setPointerCapture(e.pointerId)}catch(x){}nu.down(...plek(e))});
doek.addEventListener('pointermove',e=>{if(nu&&e.isPrimary)nu.move(...plek(e))});
doek.addEventListener('pointerup',e=>{if(nu&&e.isPrimary)nu.up(...plek(e))});
doek.addEventListener('pointercancel',()=>{paleis.g=null;if(nu)nu.veeg=null});
addEventListener('keydown',e=>{if(nu&&$('uitslag').hidden&&$('keuze').hidden&&!e.repeat&&e.target===document.body)nu.toets(e.key)});
addEventListener('resize',()=>{if(!kid)return;wisLagen();nu?maat():kaartjes()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(kid)stuurTijd();return}if(kid&&!nu)ververs()});volg(kijk);
document.querySelectorAll('.kaart').forEach(k=>k.onclick=()=>{toon(600);({samen:kiesSamen,race:naarRace}[k.dataset.ga]||ga)(k.dataset.ga)});
$('terug').onclick=$('weg').onclick=menu;$('weer').onclick=()=>nu.speel(nu.nr);$('kies').onclick=()=>nu.kies();$('dicht').onclick=menu;
$('nieuw').onclick=kiesNieuw;$('spullen').onclick=spullen;$('taken').onclick=()=>location.replace('./');
const toonGeluid=()=>{$('geluid').textContent=stil?'Geluid uit':'Geluid aan';$('geluid').setAttribute('aria-pressed',!stil)};toonGeluid();
$('geluid').onclick=()=>{stil=!stil;onthoud('stil',stil?1:null);if(stil)zwijg();toonGeluid()};
$('post').onclick=()=>{toon(600);stuurPost(kid,'',ouders.filter(o=>o.mee).map(o=>o.naam))};$('groten').onclick=()=>{toon(600);grotenVel()};
$('foto').onclick=fotoKnop;$('brief').onclick=()=>{toon(600);if(!kamerOpen(thuis())||dicht())return leesBrief();paleis.kamer=thuis();ga('paleis')};
$('album').onclick=()=>{const l=kids.filter(k=>k.mee&&k.wereld).map(k=>k.id===kid.id?{...kid,inrichting:inr}:k);openAlbum(l.find(k=>k.id===kid.id),l,samen.weken||[],[...(kid.wereld==='paleis'?LT:LV).items.filter(q=>q.show),...SAMENBEKERS]);
  const n=aantalStickers(kid.reeksen);if(n!==(inr.stickers||0)){inr.stickers=n;bewaar();toonMenu()}};
$('voorlees').onclick=()=>{zetVanzelf(!vanzelf());toonMenu();if(vanzelf())zeg('Ik lees vanaf nu voor.')};
houdBij(vrij);
$('opnieuw').onclick=begin;
async function begin(){
  $('mis').hidden=true;
  if(!api.ingelogd()||!lees('speelstand')){location.replace('./');return}
  try{if(document.fonts)await Promise.race([document.fonts.load('800 20px "Baloo 2"'),new Promise(r=>setTimeout(r,1500))]).catch(()=>{});if(!await laad())return;wisLagen();$('menu').hidden=false;toonMenu()}
  catch(e){if(e.uitgelogd){location.replace('./');return}$('mt').textContent=e.message;$('mis').hidden=false}
}
begin();

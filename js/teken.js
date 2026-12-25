// Sjablonen voor kamers en spullen vanaf hoofdstuk 3: muren, vloeren, dieren, planten en meubels.
import { K, licht, donker, rh, boog } from './figuur.js';
const { sin, cos, abs, PI } = Math;

export const tekst=(k,t,x,y,maat,kleur=K.ink,breed)=>{k.fillStyle=kleur;k.font=`800 ${maat}px "Baloo 2",sans-serif`;k.textAlign='center';breed?k.fillText(t,x,y,breed):k.fillText(t,x,y)};
export const lied=(l,s=.2,soort)=>l.map((f,i)=>[f,i*s,s,soort]);
export const spetter=(n=5,s=.1)=>Array.from({length:n},(_,i)=>[600+(i*137)%420,i*s,.08,'sine']);
/* een ding: id, kamer, plek, maat, tekst, geluid, tekening en de rest (b = staat er altijd) */
export const ding=(id,kamer,[x,y],[w,h],tip,klank,teken,{b,...rest}={})=>({id,in:kamer,...(b?{basis:1}:{}),x,y,w,h,tip,klank,teken,...rest});

/* ---------------- muren en vloeren ---------------- */
const ruit=(P,B,a,b)=>{P.v(rh(0,372,B,340),a);for(let i=0;i<5;i++){const y=[374,404,446,506,592][i],h=[30,42,60,86,108][i],w=[62,74,90,112,140][i];for(let j=-9;j<10;j++)if((i+j)%2===0)P.v(rh(B/2+j*w,y,w,h),b,{plat:1})}};
const MUUR={
  banen(P,B,a,b){P.v(rh(0,0,B,374),a,{plat:1});for(let x=0;x<B;x+=80)P.v(rh(x,0,40,374),b,{plat:1})},
  planken(P,B,a,b){P.v(rh(0,0,B,374),a,{plat:1});for(let x=0;x<B;x+=62)P.b([[x,0],[x,374]],3,b,{plat:1})},
  steen(P,B,a,b){P.v(rh(0,0,B,374),a,{plat:1});for(let y=0;y<372;y+=42)for(let x=-1;x<B/76+1;x++)P.v(rh(x*76+(y/42|0)%2*38,y+3,70,36,6),(x*5+y)%7<2?b:licht(b,.12),{plat:1})},
  tegel(P,B,a,b){P.v(rh(0,0,B,374),a,{plat:1});for(let y=16;y<372;y+=44)for(let x=0;x<B;x+=60)P.v(rh(x+2,y+2,56,40,5),(x*7+y*3)%11<2?b:licht(b,.3),{plat:1})},
  effen(P,B,a,b){P.v(rh(0,0,B,374),a,{plat:1});P.v(rh(0,300,B,74),b,{plat:1})},
  /* buiten: lucht met zon of maan; a = lucht overdag, b = heuvels */
  lucht(P,B,a,b,l){P.v(rh(0,0,B,380),l?a:'#1d2466',{plat:1});if(l){P.gloed(150,100,140,'#fff0b0',.7);P.e(150,100,34,34,K.goud,{plat:1});for(let i=0;i<B/300;i++){const x=330+i*300,y=70+i%2*50;P.e(x,y,56,17,K.wit,{plat:1});P.e(x+16,y-13,30,21,K.wit,{plat:1})}}else{P.gloed(150,100,120,'#fff3bf',.6);P.e(150,100,30,30,'#fff3bf',{plat:1});for(let i=0;i<28;i++)P.ster((i*197)%B,16+(i*83)%220,3+i%3,'#ffffff',{plat:1})}
    if(b){const n=l?0:.5;for(let i=0;i<B/320+1;i++)P.e(i*320,400,260,110+i%2*40,donker(i%2?licht(b,.15):b,n),{plat:1})}}
};
const VLOER={
  hout(P,B,a,b,vl){P.v(rh(0,372,B,340),a);vl(P,B,b)},
  ruit,
  /* los = gras, zand, sneeuw of wolk: een vlakke kleur met streepjes */
  los(P,B,a,b){P.v(rh(0,372,B,340),a);for(let i=0;i<B/17;i++){const x=(i*211)%B,y=388+(i*97)%300;P.b([[x,y],[x+9,y-3]],3,b,{plat:1})}},
  ijs(P,B,a,b){P.v(rh(0,372,B,340),a);for(let i=0;i<26;i++){const x=(i*173)%B,y=392+(i*89)%290,w=50+i%4*30;P.b([[x,y],[x+w/2,y+8],[x+w,y-4]],2.5,b,{plat:1})}}
};
/* maakt van een korte omschrijving een hele kamer */
export const bouwer=({deur,vloerLijnen,uitzicht})=>(w,terug)=>(naam,de,vanaf,{B=1000,muur,vloer,lamp=[430],kleur,lijst=K.goud,erbij,...rest})=>({...(w==='voetbal'?{w}:{}),naam,de,vanaf,B,deur:[B-110,terug],lamp,kleur:kleur||muur[1],...rest,teken(P,k,l,ik){
  const kl=q=>typeof q==='function'?q(ik):q;MUUR[muur[0]](P,B,kl(muur[1]),kl(muur[2]),l);
  VLOER[vloer[0]](P,B,!l&&rest.buiten?donker(kl(vloer[1]),.4):kl(vloer[1]),!l&&rest.buiten?donker(kl(vloer[2]),.4):kl(vloer[2]),vloerLijnen);
  if(erbij)erbij(P,k,l,ik,uitzicht);if(lijst&&!rest.buiten)P.v(rh(0,0,B,16),lijst);deur(P,k,B-110,terug)}});
export const raam=(P,k,uitzicht,x,y,w,h,l,rand=K.wit)=>{P.v(rh(x-10,y-10,w+20,h+20,9),rand);uitzicht(P,k,rh(x,y,w,h,5),x,y,w,h,l);P.b([[x+w/2,y],[x+w/2,y+h]],6,rand,{plat:1});P.b([[x,y+h/2],[x+w,y+h/2]],6,rand,{plat:1})};
export const boograam=(P,k,uitzicht,x,y,w,h,l,rand=K.goud)=>{P.v(boog(x-9,y-9,w+18,h+18),rand);uitzicht(P,k,boog(x,y,w,h),x,y,w,h,l);P.b([[x+w/2,y+4],[x+w/2,y+h]],5,rand,{plat:1})};
export const vlaggen=(P,B,y,kl)=>{for(let i=0;i<B/25;i++){const x=i*25+6,u=(x%150)/150,yy=y+100*u*(1-u);P.v(`M ${x-9} ${yy} L ${x+9} ${yy} L ${x} ${yy+20} Z`,kl[i%kl.length],{diep:.3})}};
export const bord=(P,k,t,x,y,w,kleur=K.wit,inkt=K.ink)=>{P.v(rh(x-w/2,y,w,46,10),kleur);tekst(k,t,x,y+32,24,inkt,w-16)};

/* ---------------- dieren ---------------- */
export function beest(P,{k,b=licht(k,.5),oor='rond',s=1,streep,vlek,staart,manen,neus=K.ink,hoorn,das,snuit=10}={}){
  const c=P.c,e=[-1,1];c.save();c.scale(s,s);
  if(staart==='dik')P.b([[16,-10],[40,-18],[34,-50]],13,k);if(staart==='dun'){P.b([[16,-10],[36,-14],[34,-40]],5,k);P.e(34,-42,5,6,donker(k,.35))}if(staart==='pluim')P.e(24,-14,9,9,licht(k,.4));
  for(const q of e)P.e(q*13,-4,11,7,k);P.e(0,-22,21,21,k);P.e(0,-18,12,14,b,{plat:1});for(const q of e)P.e(q*19,-24,7,11,k,{rot:q*.35});
  if(manen)for(let i=0;i<14;i++)P.e(cos(i*.449)*25,-57+sin(i*.449)*24,9,9,manen,{plat:1});
  if(oor==='rond')for(const q of e){P.e(q*17,-73,8.5,8.5,vlek||k);P.e(q*17,-73,4.5,4.5,b,{plat:1})}
  if(oor==='punt')for(const q of e){P.v(`M ${q*5} -72 L ${q*20} -92 L ${q*23} -62 Z`,k);P.v(`M ${q*10} -73 L ${q*18} -84 L ${q*20} -66 Z`,b,{plat:1})}
  if(oor==='lang')for(const q of e){P.e(q*9,-86,6.5,18,k,{rot:q*.12});P.e(q*9,-85,3,12,'#ffb9d0',{plat:1,rot:q*.12})}
  if(oor==='hang')for(const q of e)P.e(q*23,-52,7,15,donker(k,.25),{rot:q*-.2});
  if(oor==='wijd')for(const q of e){P.e(q*29,-60,13,8,k,{rot:q*-.25});P.e(q*30,-60,8,4.5,b,{plat:1,rot:q*-.25})}
  if(hoorn==='gewei')for(const q of e){P.b([[q*9,-74],[q*18,-96]],4,'#a8683a');P.b([[q*14,-86],[q*25,-88]],3.5,'#a8683a')}if(hoorn==='een')P.v('M -5 -73 L 0 -102 L 5 -73 Z',K.goud);if(hoorn==='twee')for(const q of e)P.v(`M ${q*8} -73 L ${q*17} -92 L ${q*18} -70 Z`,'#fff3d6');
  P.e(0,-56,24,20,k);if(vlek)for(const q of e)P.e(q*9.5,-58,7,8,vlek,{plat:1,rot:q*.4});
  if(streep){for(const q of e){P.b([[q*23,-58],[q*15,-57]],3,streep,{plat:1});P.b([[q*22,-51],[q*15,-51]],3,streep,{plat:1});P.b([[q*20,-24],[q*12,-26]],3,streep,{plat:1})}P.b([[0,-75],[0,-68]],3,streep,{plat:1})}
  if(snuit)P.e(0,-49,snuit,7.5,b,{plat:1});P.e(0,-52,3.6,2.7,neus,{plat:1,egaal:1});for(const q of e){P.e(q*9,-60,3,4.2,K.ink,{plat:1,egaal:1});P.e(q*9+1,-61.6,1.1,1.4,'#ffffff',{plat:1,egaal:1})}P.b([[-4,-46],[0,-43.5],[4,-46]],1.8,donker(k,.6),{plat:1});
  if(das){P.b([[-16,-39],[0,-34],[16,-39]],7,das);P.b([[8,-36],[12,-20]],7,das)}
  c.restore();
}
export function vogel(P,{k,b='#ffffff',snavel='#ff9a2e',s=1,kuif,poot=8,groot=1,vleugel}={}){
  const c=P.c,y=-poot;c.save();c.scale(s,s);for(const q of[-6,6]){P.b([[q,y-8],[q,-2]],3.5,snavel,{plat:1});P.b([[q-4,-1],[q+4,-1]],4,snavel,{plat:1})}
  P.b([[14,y-16],[30,y-6]],11,vleugel||donker(k,.15));P.e(0,y-24,18,22,k);P.e(-3,y-20,11,15,b,{plat:1});P.e(12,y-24,7,15,vleugel||donker(k,.15),{rot:-.25});P.e(-3,y-50,15,14,k);
  if(kuif)for(const q of[-.5,0,.5])P.e(-2+q*14,y-66,3.5,8,kuif,{rot:q});P.v(`M -14 ${y-53} L ${-14-14*groot} ${y-47+4*(groot-1)} L -13 ${y-43} Z`,snavel);P.e(-8,y-53,2.6,3.6,K.ink,{plat:1,egaal:1});P.e(-7.2,y-54.4,1,1.2,'#ffffff',{plat:1,egaal:1});c.restore();
}
export const vis=(P,x,y,s,k,r=1)=>{P.c.save();P.c.translate(x,y);P.c.scale(s*r,s);P.v('M -13 0 L -27 -11 L -27 11 Z',donker(k,.15),{plat:1});P.e(0,0,16,10,k,{plat:1});P.b([[-2,-8],[-2,8]],3,'#ffffff',{plat:1});P.e(9,-3,2,2.6,K.ink,{plat:1,egaal:1});P.c.restore()};

/* ---------------- planten ---------------- */
export const palm=(P,h=130)=>{P.b([[0,0],[8,-h*.5],[2,-h]],11,'#b07a45');for(let i=0;i<6;i++){const a=PI+.15+i*.56;P.b([[2,-h],[2+cos(a)*38,-h+sin(a)*30-6],[2+cos(a)*62,-h+sin(a)*22+20]],9,i%2?K.groen:K.groen2)}for(const q of[-5,8])P.e(q,-h+7,6,6,'#7a4a28')};
export const boom=(P,h=120,k=K.groen2)=>{P.v(rh(-9,-h*.5,18,h*.5,4),K.hout);P.e(0,-h*.72,44,h*.3,k);P.e(-26,-h*.55,28,h*.2,k);P.e(26,-h*.55,28,h*.2,k)};
export const bloemen=(P,l,steel=K.groen2)=>{for(const[x,y,k,r=8]of l){P.b([[x*.7,0],[x,y]],3,steel,{plat:1});for(let i=0;i<6;i++)P.e(x+cos(i*1.047)*r,y+sin(i*1.047)*r,r*.72,r*.72,k,{plat:1});P.e(x,y,r*.6,r*.6,'#ffe9a6',{plat:1,egaal:1})}};
export const pot=(P,k=K.blauw,w=24,h=34)=>{P.v(`M ${-w} ${-h} L ${w} ${-h} L ${w*.7} 0 L ${-w*.7} 0 Z`,k);P.v(rh(-w-3,-h-7,w*2+6,11,5),licht(k,.25))};

/* ---------------- meubels ---------------- */
export const tafel=(P,w,h,k=K.hout,blad=licht(k,.2))=>{for(const q of[-1,1])P.b([[q*(w/2-9),-h+6],[q*(w/2-7),-3]],9,k);P.v(rh(-w/2,-h,w,13,5),blad)};
export const kast=(P,w,h,k,rijen=0)=>{P.v(rh(-w/2,-h,w,h-2,8),k);if(rijen){P.v(rh(-w/2+7,-h+8,w-14,h-18,4),donker(k,.4),{plat:1});for(let i=1;i<rijen;i++)P.v(rh(-w/2+7,-h+8+(h-18)*i/rijen-4,w-14,7,2),licht(k,.15))}};
export const zetel=(P,k,w=100,h=110)=>{P.v(rh(-w/2,-h,w,h*.75,20),k);P.v(rh(-w/2+12,-h*.48,w-24,24,9),licht(k,.25));for(const q of[-1,1])P.v(rh(q<0?-w/2-8:w/2-10,-h*.55,18,h*.5,8),donker(k,.1));P.v(rh(-w/2,-h*.28,w,h*.2,6),k);for(const q of[-1,1])P.v(rh(q*(w/2-14)-5,-10,10,10,2),K.hout)};
export const kleed=(P,w,k,b,ster)=>{P.e(0,-w*.14,w/2,w*.14,k);P.e(0,-w*.14,w/2-9,w*.14-5,b,{plat:1});if(ster){P.c.save();P.c.translate(0,-w*.14);P.c.scale(1,.26);P.ster(0,0,w*.3,k,{plat:1});P.c.restore()}};
export const kist=(P,k=K.hout,inhoud)=>{P.v(rh(-46,-48,92,46,7),k);if(inhoud)for(let i=0;i<12;i++)P.e(-36+(i*23)%74,-50-(i*11)%14,8,8,inhoud[i%inhoud.length]);P.v('M -50 -48 L -42 -80 L 42 -80 L 50 -48 Z',donker(k,.22));if(inhoud)for(let i=0;i<9;i++)P.e(-34+i*8.5,-51-(i*7)%9,7,7,inhoud[(i+1)%inhoud.length]);P.b([[-46,-28],[46,-28]],5,K.goud,{plat:1});P.v(rh(-9,-36,18,18,4),K.goud)};
export const scherm=(P,w,h,k='#5fc4ff',y=0)=>{P.v(rh(-w/2,y-h,w,h,7),K.ink);P.v(rh(-w/2+6,y-h+6,w-12,h-12,3),k,{plat:1})};
/* standbeeld op een sokkel */
export const sokkel=(P,k='#8e9ab8')=>{P.v(rh(-42,-40,84,38,5),k);P.v(rh(-48,-48,96,12,4),licht(k,.2))};
export const bal=(P,x,y,r,k='#ffffff')=>{P.e(x,y,r,r,k);for(let i=0;i<5;i++)P.e(x+cos(i*1.257-.6)*r*.62,y+sin(i*1.257-.6)*r*.62,r*.2,r*.2,K.ink,{plat:1,egaal:1});P.e(x,y,r*.24,r*.24,K.ink,{plat:1,egaal:1})};
export const vlam=(P,x,y,s,t)=>{for(const[q,k,a]of[[0,'#ff7a2a',1],[-9,'#ff9a2e',.75],[9,'#ff9a2e',.75],[0,'#ffe27a',.55]])P.e(x+q*s,y-14*s*a,8*s*a,17*s*a*(1+.12*sin(t*9+q+a*5)),k,{plat:1,egaal:1});P.gloed(x,y-14*s,70*s,'#ffb347',.6)};

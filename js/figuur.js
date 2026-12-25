// Tekent de kinderen van de game (stijl: vrolijk vlak). Ook de tekenhulpjes voor het spel.
const { max, min, sin, cos, hypot, PI } = Math;
const klem=(v,a,b)=>max(a,min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
const K={goud:'#ffc533',rood:'#e23a78',rood2:'#ff7eae',lucht:'#7fd4fb',groen:'#55c96b',groen2:'#2fa85a',wit:'#ffffff',jurk:'#7a45e6',jurk2:'#b48cff',ink:'#34204a',blauw:'#2f9be8',mat:'#2f8fd6',nacht:'#142a5c',nacht2:'#2c57a0',gras:'#36b254',gras2:'#2b9d49',shirt:'#ff6a1a',kat:'#ffa31a',hout:'#a8683a',huid:'#f8cda9',huid2:'#c98c5f'};
const hex=k=>[1,3,5].map(i=>parseInt(k.slice(i,i+2),16)),kleuren={};
const meng=(a,b,t)=>kleuren[a+b+t]||(kleuren[a+b+t]=(()=>{const p=hex(a),q=hex(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')})());
const licht=(k,t)=>meng(k,'#ffffff',t),donker=(k,t)=>meng(k,'#1c1236',t);
const rh=(x,y,w,h,r=0)=>`M ${x+r} ${y} L ${x+w-r} ${y} Q ${x+w} ${y} ${x+w} ${y+r} L ${x+w} ${y+h-r} Q ${x+w} ${y+h} ${x+w-r} ${y+h} L ${x+r} ${y+h} Q ${x} ${y+h} ${x} ${y+h-r} L ${x} ${y+r} Q ${x} ${y} ${x+r} ${y} Z`;
const boog=(x,y,w,h)=>`M ${x} ${y+h} L ${x} ${y+w/2} C ${x} ${y-w*.17} ${x+w} ${y-w*.17} ${x+w} ${y+w/2} L ${x+w} ${y+h} Z`;
/* paden onthouden scheelt rekenwerk per beeld */
const paden=new Map(),pad=d=>{let q=paden.get(d);if(!q){if(paden.size>900)paden.clear();const y=d.match(/-?[\d.]+/g).map(Number).filter((_,i)=>i%2);q=[new Path2D(d),min(...y),max(...y)];paden.set(d,q)}return q};
/* schaal > 0 = met slagschaduw, alleen voor lagen die één keer getekend worden */
function pen(c,schaal=0){
  const aan=a=>{if(schaal){c.shadowColor='rgba(60,20,80,.24)';c.shadowBlur=11*schaal*a;c.shadowOffsetY=4*schaal*a}},uit=()=>{if(schaal){c.shadowColor='transparent';c.shadowBlur=c.shadowOffsetY=0}};
  const vul=(k,y0,y1,o)=>{if(o.egaal)return k;const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,licht(k,.2));g.addColorStop(.5,k);g.addColorStop(1,donker(k,.14));return g};
  const P={c,
    v(d,k,o={}){const q=pad(d);if(!o.plat)aan(o.diep||1);c.fillStyle=vul(k,q[1],q[2],o);c.fill(q[0]);uit()},
    e(x,y,a,b,k,o={}){if(!o.plat)aan(o.diep||1);c.fillStyle=vul(k,y-b,y+b,o);c.beginPath();c.ellipse(x,y,max(0,a),max(0,b),o.rot||0,0,7);c.fill();uit()},
    b(q,w,k,o={}){const p=new Path2D;p.moveTo(...q[0]);q.length===3?p.quadraticCurveTo(q[1][0]*1.25-(q[0][0]+q[2][0])*.125,q[1][1]*1.25-(q[0][1]+q[2][1])*.125,...q[2]):q.slice(1).forEach(z=>p.lineTo(...z));
      c.lineCap=c.lineJoin='round';if(!o.plat)aan(.6);c.strokeStyle=k;c.lineWidth=w;c.stroke(p);uit();
      if(!o.plat&&w>7){c.save();c.globalAlpha*=.28;c.translate(-w*.16,-w*.16);c.strokeStyle='#fff';c.lineWidth=w*.28;c.stroke(p);c.restore()}},
    gloed(x,y,r,k,a=.6){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,k+'00');c.save();c.globalCompositeOperation='screen';c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()},
    straal(q,a=.2){const g=c.createLinearGradient(q[0][0],q[0][1],q[3][0],q[3][1]);g.addColorStop(0,'#fff6d0');g.addColorStop(1,'#fff6d000');c.save();c.globalCompositeOperation='screen';c.globalAlpha=a;c.fillStyle=g;c.beginPath();q.forEach((z,i)=>i?c.lineTo(...z):c.moveTo(...z));c.fill();c.restore()},
    grond(x,y,a,b){c.save();c.fillStyle='#2a1030';c.globalAlpha=.09;for(let i=0;i<4;i++){c.beginPath();c.ellipse(x,y,max(0,a*(1.15-i*.18)),max(0,b*(1.15-i*.18)),0,0,7);c.fill()}c.restore()},
    ster(x,y,r,k,o){P.v('M '+Array.from({length:10},(_,i)=>{const a=-PI/2+i*PI/5,q=i%2?r*.46:r;return`${(x+cos(a)*q).toFixed(1)} ${(y+sin(a)*q).toFixed(1)}`}).join(' L ')+' Z',k,o)}
  };return P;
}
/* vaste lagen worden één keer getekend en daarna als plaatje hergebruikt */
let lagen={};
function laag(c,naam,sleutel,x,y,w,h,f){
  const t=c.getTransform(),z=min(2.6,max(.3,Math.round(hypot(t.a,t.b)*50)/50)),id=naam+'|'+z;let q=lagen[id];
  if(!q||q.sleutel!==sleutel){const e=document.createElement('canvas');e.width=Math.ceil(w*z);e.height=Math.ceil(h*z);const k=e.getContext('2d');k.setTransform(z,0,0,z,-x*z,-y*z);f(pen(k,z),k);q=lagen[id]={sleutel,e}}
  c.drawImage(q.e,x,y,w,h);
}
/* houdingen vloeien in elkaar over */
const vorige={};
function soepel(o,a,b){
  if(!o.id)return[a,b];const nu=performance.now(),v=vorige[o.id];
  if(!v||nu-v.t>400){vorige[o.id]={t:nu,a:[...a],b:[...b]};return[a,b]}
  const k=1-Math.exp(-(nu-v.t)/55);v.t=nu;v.a=v.a.map((q,i)=>mix(q,a[i],k));v.b=v.b.map((q,i)=>mix(q,b[i],k));return[v.a,v.b];
}
function gezicht(P,L,h){
  const m=L.haar,knip=h.dicht||(performance.now()%3600)<130;
  P.e(-21,-78,5,6.5,L.huid);
  P.v('M -23 -84 C -24 -106 24 -106 24 -84 C 25 -66 14 -54 2 -54 C -12 -54 -23 -66 -23 -84 Z',L.huid);
  P.e(-8,-68,5.5,3.6,'#f58f8f',{egaal:1});P.e(18,-68,4.5,3.6,'#f58f8f',{egaal:1});
  for(const x of[-3,13]){if(knip)P.b([[x-3.5,-77],[x,-75],[x+3.5,-77]],2,K.ink,{plat:1});else{P.e(x,-78,3.1,4.5,K.ink,{egaal:1});P.e(x+1.1,-79.7,1.2,1.5,'#ffffff',{egaal:1})}}
  P.b([[-7,-87],[-3,-89.5],[1,-88]],2,donker(m,.2),{plat:1});P.b([[10,-88],[14,-89.5],[17,-87]],2,donker(m,.2),{plat:1});
  P.b([[5,-74],[8,-72.5],[6,-71]],1.6,donker(L.huid,.25),{plat:1});
  if(h.oeps)P.e(6,-63,4,4.6,'#a3324a',{egaal:1});
  else if(h.blij)P.v('M -2 -67 Q 6 -64 13 -67 Q 11 -58 5 -58 Q -1 -59 -2 -67 Z','#a3324a',{egaal:1});
  else P.b([[-1,-66],[6,-60.5],[13,-66]],2.2,'#a3324a',{plat:1});
}
/* figuur: x,y = voeten; hoek 0 = omlaag, plus = naar voren */
const F=.68;
function figuur(c,x,y,s,o){
  const P=pen(c),h=o.houding||{},L=o.look,[a,b]=soepel(o,h.a||[.3,.25,-.3,-.25],h.b||[.05,0,-.05,0]),jurk=L.jurk&&!h.smal;
  const punt=(x,y,a,b,l)=>{const e=[x+sin(a)*l,y+cos(a)*l];return[[x,y],e,[e[0]+sin(a+b)*l,e[1]+cos(a+b)*l]]},half=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)];
  const been=(q,ra)=>{
    P.b(q,L.lang?14:13,L.lang?L.broek:L.huid);
    if(h.smal&&L.jurk)P.b([q[0],half(q[0],q[1],.95)],24,L.jurk);
    if(L.kous)P.b([half(q[1],q[2],.25),q[2]],13.5,L.kous);
    c.save();c.translate(...q[2]);c.rotate(-ra);L.schoen?P.v('M -8 -3 Q 0 -8 7 -4 Q 19 -1 17 7 L -8 7 Z',L.schoen):P.e(3,3,9,5,L.huid);c.restore();
  };
  const arm=(q,band)=>{P.b(q,9.5,L.lang?L.shirt:L.huid);if(L.shirt&&!L.lang)P.b([q[0],half(q[0],q[1],.7)],12.5,L.shirt);if(band)P.b([half(q[0],q[1],.5),half(q[0],q[1],.9)],13.5,K.goud);if(L.jurk)P.e(q[0][0]+2,q[0][1]+1,9,8,L.jurk2);L.hand?P.e(...q[2],10,10,L.hand):P.e(...q[2],5.6,5.8,L.huid)};
  c.save();c.translate(x,y-75*F*s);c.scale(F*s*(o.kijk||1),F*s);
  if(h.rot){c.translate(0,-20);c.rotate(h.rot);c.translate(0,20)}
  const zw=h.zwaai||0;
  if(!o.rug&&L.kapsel==='lang'){c.save();c.translate(0,-90);c.rotate(zw*.5);c.translate(0,90);P.v('M -20 -96 C -46 -88 -40 -50 -46 -22 C -34 -14 -16 -18 -8 -26 L 10 -26 C 22 -18 32 -20 36 -26 C 30 -48 36 -84 20 -98 Z',L.haar);c.restore()}
  if(!o.rug&&L.kapsel==='staart'){c.save();c.translate(-15,-94);c.rotate(h.staart||0);c.translate(15,94);P.v('M -14 -98 C -34 -122 -62 -112 -70 -84 C -58 -92 -52 -86 -48 -76 C -42 -92 -28 -92 -16 -86 Z',L.haar);c.restore()}
  arm(punt(-13,-38,a[2],a[3],21));
  been(punt(-7,0,b[2],b[3],35),b[2]+b[3]);been(punt(7,0,b[0],b[1],35),b[0]+b[1]);
  if(jurk){
    c.save();c.transform(1,0,zw,1,0,0);
    P.v('M -10 -14 C -30 6 -44 34 -52 60 Q -40 72 -26 64 Q -14 76 0 67 Q 14 76 26 64 Q 40 72 52 60 C 44 34 30 6 10 -14 Z',L.jurk);
    P.v('M -9 -13 C -22 8 -30 28 -34 46 Q -18 40 0 50 Q 18 40 34 46 C 30 28 22 8 9 -13 Z',L.jurk2);
    for(const q of[[-20,31],[0,37],[20,31]])P.e(q[0],q[1],3,3,K.goud,{egaal:1});c.restore();
  }
  P.b([[0,-54],[0,-42]],11,donker(L.huid,.08),{plat:1});
  if(L.jurk){P.v('M -15 -43 Q 0 -34 15 -43 L 11 -11 Q 0 -6 -11 -11 Z',L.jurk);P.v('M -12 -16 Q 0 -10 12 -16 L 11 -9 Q 0 -4 -11 -9 Z',K.goud)}
  if(L.pak){P.v('M -15 -43 Q 0 -35 15 -43 C 12 -28 11 -18 16 -4 Q 8 9 0 9 Q -8 9 -16 -4 C -11 -18 -12 -28 -15 -43 Z',L.pak);P.b([[-12,-30],[0,-20],[12,-31]],3,K.goud,{plat:1});P.b([[-12,-23],[0,-13],[13,-24]],2,'#ffffff',{plat:1})}
  if(L.shirt){if(!L.lang)P.v('M -16 -8 L 16 -8 Q 20 8 19 19 Q 10 23 2 19 L 0 10 L -2 19 Q -10 23 -19 19 Q -20 8 -16 -8 Z',L.broek);
    P.v('M -17 -43 Q 0 -34 17 -43 L 16 -1 Q 0 5 -16 -1 Z',L.shirt);
    if(L.strepen)for(const e of[-1,1])P.v(`M ${e*8} -39 L ${e*13} -41 L ${e*12} 1 L ${e*7} 2 Z`,donker(L.shirt,.3),{plat:1});
    if(L.nr){c.save();c.scale(o.kijk<0?-1:1,1);c.font='800 24px "Baloo 2",sans-serif';c.textAlign='center';c.fillStyle=L.shirt===SHIRT['shirt-wit']||L.shirt===SHIRT['shirt-geel']?K.ink:'#fff';c.fillText(L.nr,0,-11);c.restore()}}
  if(o.rug){
    P.e(-22,-76,5,6.5,L.huid);P.e(22,-76,5,6.5,L.huid);P.v('M -24 -80 C -30 -112 30 -112 24 -80 C 24 -62 14 -53 0 -53 C -14 -53 -24 -62 -24 -80 Z',L.haar);
    if(L.krul)for(const q of[[-23,-74],[-25,-88],[-16,-100],[0,-106],[16,-100],[25,-88],[23,-74],[-10,-86],[10,-86],[0,-70],[-13,-62],[13,-62]])P.e(q[0],q[1],9,9,L.haar);
    if(L.kam)P.v('M -7 -56 L -8 -104 L -4 -124 L 2 -116 L 7 -126 L 9 -104 L 7 -56 Z',donker(L.haar,.35));
    if(L.band)P.b([[-24,-84],[0,-81],[24,-84]],7,L.band,{plat:1});
    if(L.kapsel==='staart'){P.v('M -7 -96 C -20 -76 -14 -48 0 -36 C 14 -48 20 -76 7 -96 Z',licht(L.haar,.1));P.e(0,-96,8,6,K.goud)}
  }else{
    gezicht(P,L,h);
    if(L.kapsel==='kort')P.v('M -25 -76 C -34 -112 10 -118 22 -104 C 32 -100 28 -86 26 -80 C 22 -90 16 -92 8 -90 C -4 -88 -14 -92 -18 -84 Z',L.haar);
    else P.v('M -24 -80 C -30 -112 28 -114 27 -78 C 24 -88 16 -94 8 -95 C 0 -88 -16 -86 -24 -80 Z',L.haar);
    if(L.krul)for(const q of[[-25,-80],[-24,-92],[-15,-102],[-3,-107],[10,-106],[21,-99],[27,-88]])P.e(q[0],q[1],8.5,8.5,L.haar);
    if(L.kam)P.v('M -12 -102 L -10 -124 L -1 -114 L 6 -130 L 11 -114 L 21 -120 L 17 -98 Z',donker(L.haar,.35));
    if(L.band)P.b([[-25,-88],[1,-96],[27,-88]],6,L.band,{plat:1});
    if(L.kapsel==='staart')P.e(-17,-98,6,6,K.goud);
  }
  if(L.hoed==='tover'){P.v('M -21 -98 L 12 -152 L 24 -96 Q 0 -90 -21 -98 Z','#4b3bb0');P.ster(4,-116,7,K.goud,{plat:1});P.ster(12,-136,4.5,K.goud,{plat:1});P.e(1,-97,34,7,'#4b3bb0')}
  else if(L.hoed==='piraat'){P.v('M -36 -94 Q -22 -128 1 -128 Q 24 -128 38 -94 Q 0 -108 -36 -94 Z','#2b2740');P.b([[-32,-97],[1,-106],[34,-97]],3,K.goud,{plat:1});P.e(1,-115,6,5.5,'#ffffff',{egaal:1});P.b([[-6,-108],[8,-108]],2.5,'#ffffff',{plat:1})}
  else if(L.hoed==='kat')for(const e of[-1,1]){P.v(`M ${1+e*8} -103 L ${1+e*24} -122 L ${1+e*25} -92 Z`,K.kat);P.v(`M ${1+e*12} -103 L ${1+e*21} -114 L ${1+e*22} -97 Z`,'#ffd0b0',{plat:1})}
  else if(L.hoed==='cowboy'){P.v('M -19 -98 L -16 -124 Q -8 -132 1 -122 Q 10 -132 18 -124 L 21 -98 Z','#a8683a');P.v('M -40 -104 Q -26 -90 1 -92 Q 28 -90 42 -104 Q 30 -84 1 -85 Q -28 -84 -40 -104 Z','#a8683a');P.b([[-18,-101],[1,-98],[20,-101]],4,K.rood,{plat:1})}
  else if(L.kroon==='ster'){P.b([[-20,-100],[1,-105],[21,-100]],5,K.goud);P.ster(-16,-108,7,K.goud);P.ster(18,-108,7,K.goud);P.ster(1,-117,12,'#ffe27a')}
  else if(L.kroon==='bloem'){for(const[i,q]of[[-19,-97],[-9,-103],[2,-105],[13,-103],[22,-97]].entries()){for(let k=0;k<5;k++)P.e(q[0]+cos(k*1.257)*4.4,q[1]+sin(k*1.257)*4.4,3.6,3.6,['#ff7eae','#ffffff','#b48cff'][i%3],{egaal:1});P.e(q[0],q[1],2.8,2.8,K.goud,{egaal:1})}}
  else if(L.kroon){const dm=L.kroon==='diamant';P.v('M -17 -101 L -21 -124 L -10 -113 L 1 -129 L 11 -113 L 22 -123 L 18 -101 Q 0 -107 -17 -101 Z',dm?'#cfeeff':K.goud);P.e(1,-110,dm?4.6:3.6,dm?4.6:3.6,dm?'#2f9be8':K.rood,{egaal:1});if(L.kroon==='robijn')for(const q of[[-21,-124],[1,-129],[22,-123],[-11,-107],[12,-107]])P.e(q[0],q[1],4,4,'#e0203f',{egaal:1});if(dm)for(const q of[[-21,-124],[1,-129],[22,-123]])P.e(q[0],q[1],3.4,3.4,'#ffffff',{egaal:1})}
  arm(punt(13,-38,a[0],a[1],21),L.arm);
  c.restore();
}

/* wat een kind heeft aangetrokken; '' is waarmee het begint */
const JURK={'':['#7a45e6','#b48cff'],'jurk-roze':['#e8336f','#ff9cc2'],'jurk-groen':['#0f9d8a','#7fe0cf'],'jurk-blauw':['#2277dd','#9fd0ff'],'jurk-goud':['#eda21b','#ffe08a'],'jurk-rood':['#d3273e','#ff9d9d'],'jurk-nacht':['#27337f','#8fa2f0'],'jurk-zilver':['#93a2c2','#e6edfa']};
const SHIRT={'':K.shirt,'shirt-blauw':'#2277dd','shirt-rood':'#d92f3f','shirt-paars':'#7a45e6','shirt-groen':'#14806a','shirt-geel':'#f7c81e','shirt-wit':'#eef2fa','shirt-zwart':'#35304a'};
const SCHOEN={'':'#34204a','schoen-rood':'#e0333f','schoen-blauw':'#2f9be8','schoen-groen':'#7be04a','schoen-goud':K.goud,'schoen-wit':'#ffffff','schoen-roze':'#ff5d9b'};
const LOK={'haar-blond':'#e2b04a','haar-rood':'#c4522a','haar-zwart':'#3a2a45'},BROEK={'broek-zwart':'#2b2740','broek-blauw':'#24508f','broek-rood':'#c22a3c'};
export function uiterlijk(wereld,inr={}){
  const aan=s=>(inr.aan||{})[s]||'';
  if(wereld==='paleis'){const j=JURK[aan('jurk')]||JURK[''];return{huid:K.huid,haar:LOK[aan('haar')]||'#80441f',kapsel:'lang',jurk:j[0],jurk2:j[1],schoen:K.goud,kroon:{'kroon-bloem':'bloem','kroon-diamant':'diamant','kroon-ster':'ster','kroon-robijn':'robijn'}[aan('kroon')]||'goud'}}
  const t=SHIRT[aan('shirt')]||K.shirt,h=aan('haar');
  return{huid:K.huid,haar:h==='haar-blond'?'#e8b448':'#80441f',kapsel:'kort',krul:h==='haar-krul',kam:h==='haar-hanenkam',band:aan('band')?'#ffffff':0,arm:!!aan('arm'),shirt:t,kous:t,broek:BROEK[aan('broek')]||'#ffffff',schoen:SCHOEN[aan('schoen')]||SCHOEN[''],nr:(aan('nummer').match(/\d+/)||['10'])[0]};
}
const wisLagen=()=>{lagen={}},wisHouding=id=>{delete vorige[id]};
export{klem,mix,K,licht,donker,rh,boog,pen,laag,wisLagen,wisHouding,figuur};

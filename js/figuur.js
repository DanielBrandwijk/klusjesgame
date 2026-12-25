// Tekent de kinderen van de game (stijl: vrolijk vlak). Ook de tekenhulpjes voor het spel.
import { STIJL } from './catalogus3.js';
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
let lagen={},stilstaan=0; // in een vast plaatje knippert niemand met de ogen
function laag(c,naam,sleutel,x,y,w,h,f){
  const t=c.getTransform(),z=min(2.6,max(.3,Math.round(hypot(t.a,t.b)*50)/50)),id=naam+'|'+z;let q=lagen[id];
  if(!q||q.sleutel!==sleutel){const e=document.createElement('canvas');e.width=Math.ceil(w*z);e.height=Math.ceil(h*z);const k=e.getContext('2d');k.setTransform(z,0,0,z,-x*z,-y*z);stilstaan++;try{f(pen(k,z),k)}finally{stilstaan--}q=lagen[id]={sleutel,e}}
  c.drawImage(q.e,x,y,w,h);
}
/* herhalend patroon voor jurken, shirts, ballen, behang en muren; m = maat van een vakje. Eerst zelf afknippen. */
const VAAK=['#ff6f91','#ffb04a','#ffe36b','#7fdc8f','#6fbcff','#b48cff'];
function motief(c,p,x,y,w,h,k,m=16,k2='#ffffff'){
  if(!p)return;const P=pen(c),pl={plat:1,egaal:1};
  if(p==='baan'||p==='circus'){for(let i=0;i<h/m;i+=2)P.v(rh(x,y+i*m,w,m),k,pl);return}
  if(p==='streep'){for(let i=0;i<w/m;i+=2)P.v(rh(x+i*m,y,m,h),k,pl);return}
  if(p==='half'){P.v(rh(x+w/2,y,w/2,h),k,pl);return}
  if(p==='sjerp'){P.v(`M ${x} ${y+h*.02} L ${x+w*.34} ${y} L ${x+w} ${y+h*.7} L ${x+w} ${y+h} L ${x+w*.8} ${y+h} Z`,k,pl);return}
  if(p==='vee'){P.b([[x,y+h*.16],[x+w/2,y+h*.52],[x+w/2,y+h*.52],[x+w,y+h*.16]],h*.17,k,{plat:1});return}
  if(p==='schuin'){for(let i=-Math.ceil(h/m);i<w/m;i+=2)P.v(`M ${x+i*m} ${y+h} L ${x+i*m+h} ${y} L ${x+i*m+h+m} ${y} L ${x+i*m+m} ${y+h} Z`,k,pl);return}
  if(p==='regen'){for(let i=0;i<9;i+=2)P.v(`M ${x+w/2} ${y+h} L ${x+w/2-cos(i*PI/9)*(w+h)} ${y+h-sin(i*PI/9)*(w+h)} L ${x+w/2-cos((i+1)*PI/9)*(w+h)} ${y+h-sin((i+1)*PI/9)*(w+h)} Z`,k,pl);return}
  if(p==='regenboog'){VAAK.forEach((q,i)=>P.v(rh(x,y+h*i/6,w,h/6+1),q,pl));return}
  if(p==='bliksem'){P.v(`M ${x+w*.62} ${y+h*.02} L ${x+w*.24} ${y+h*.56} L ${x+w*.48} ${y+h*.56} L ${x+w*.34} ${y+h} L ${x+w*.8} ${y+h*.42} L ${x+w*.55} ${y+h*.42} Z`,k,pl);return}
  if(p==='vlam'){for(let i=0;i<w/m+1;i++)P.v(`M ${x+(i-.5)*m} ${y+h} Q ${x+(i-.6)*m} ${y+h*(.62-i%2*.2)} ${x+i*m} ${y+h*(.36-i%2*.22)} Q ${x+(i+.7)*m} ${y+h*(.66-i%2*.2)} ${x+(i+.5)*m} ${y+h} Z`,i%2?k:licht(k,.3),pl);return}
  if(p==='slinger'){for(let r=0;r<h/(m*2);r++)for(let i=0;i<w/m+1;i++)P.v(`M ${x+i*m-m*.4} ${y+r*m*2} L ${x+i*m+m*.4} ${y+r*m*2} L ${x+i*m} ${y+r*m*2+m*.8} Z`,VAAK[(i+r)%6],pl);return}
  if(p==='golf'||p==='visgraat'){const z=p==='golf';for(let r=0;r<h/m+1;r++){c.beginPath();for(let i=0;i<=w/m*2+2;i++){const X=x+i*m/2,Y=y+r*m+(i%2?m*.32:0);!i?c.moveTo(X,Y):z?c.quadraticCurveTo(X-m/4,Y+(i%2?m*.2:-m*.2),X,Y):c.lineTo(X,Y)}c.lineWidth=m*.24;c.strokeStyle=k;c.lineCap=c.lineJoin='round';c.stroke()}return}
  if(p==='tijger'){for(let r=0;r<h/m+1;r++)for(let i=0;i<w/(m*1.6)+1;i++){const X=x+(i+r%2*.5)*m*1.6,Y=y+r*m;P.v(`M ${X-m*.7} ${Y} Q ${X} ${Y-m*.3} ${X+m*.7} ${Y+m*.12} Q ${X} ${Y+m*.24} ${X-m*.7} ${Y} Z`,k,pl)}return}
  const ruit=p==='ruit'||p==='pixel';
  for(let r=0;r<h/m+1;r++)for(let i=0;i<w/m+1;i++){
    if(p==='ruit'){if((i+r)%2)P.v(rh(x+i*m,y+r*m,m,m),k,pl);continue}
    if(p==='pixel'){if((i*7+r*5+i*r)%4===0)P.v(rh(x+i*m,y+r*m,m,m),(i+r)%3?k:'#ff7ac0',pl);continue}
    if(!ruit&&(i+r)%2&&p!=='schub'&&p!=='schelp')continue;
    const X=x+(i+.5)*m,Y=y+(r+.5)*m,q=m*.44;
    if(p==='ster')P.ster(X,Y,q,k,pl);
    else if(p==='schub'||p==='schelp'){const S=X+(r%2?m/2:0);c.beginPath();c.arc(S,Y-m*.3,m*.5,.1,PI-.1);c.lineWidth=m*.15;c.strokeStyle=k;c.stroke();if(p==='schelp')for(const e of[-.25,0,.25])P.b([[S,Y-m*.3],[S+e*m,Y+m*.1]],m*.07,k,{plat:1})}
    else if(p==='hart')P.v(`M ${X} ${Y+q*.8} C ${X-q*1.5} ${Y-q*.2} ${X-q*.7} ${Y-q*1.2} ${X} ${Y-q*.35} C ${X+q*.7} ${Y-q*1.2} ${X+q*1.5} ${Y-q*.2} ${X} ${Y+q*.8} Z`,k,pl);
    else if(p==='bloem'){for(let a=0;a<5;a++)P.e(X+cos(a*1.257)*q*.55,Y+sin(a*1.257)*q*.55,q*.42,q*.42,k,pl);P.e(X,Y,q*.34,q*.34,k2,pl)}
    else if(p==='sneeuw'){for(let a=0;a<3;a++)P.b([[X-cos(a*1.047)*q,Y-sin(a*1.047)*q],[X+cos(a*1.047)*q,Y+sin(a*1.047)*q]],m*.1,k,{plat:1})}
    else if(p==='blad'){P.e(X,Y,q*.95,q*.42,k,{plat:1,egaal:1,rot:(i+r)%4?.7:-.7})}
    else if(p==='veer'){P.e(X,Y,q*.35,q,k,{plat:1,egaal:1,rot:.4})}
    else if(p==='diamant'){P.v(`M ${X} ${Y-q} L ${X+q*.75} ${Y} L ${X} ${Y+q} L ${X-q*.75} ${Y} Z`,k,pl);P.v(`M ${X} ${Y-q} L ${X+q*.75} ${Y} L ${X} ${Y} Z`,licht(k,.5),pl)}
    else if(p==='vlinder'){for(const e of[-1,1]){P.e(X+e*q*.45,Y-q*.25,q*.45,q*.5,k,{plat:1,egaal:1,rot:e*.5});P.e(X+e*q*.35,Y+q*.4,q*.3,q*.35,k,pl)}}
    else if(p==='maan'){c.fillStyle=k;c.beginPath();c.arc(X,Y,q*.8,.6,5.2);c.quadraticCurveTo(X-q*.1,Y,X+q*.66,Y+q*.45);c.fill()}
    else if(p==='wolk'){P.e(X,Y,q*.95,q*.4,k,pl);P.e(X+q*.1,Y-q*.35,q*.5,q*.42,k,pl)}
    else if(p==='spetter'){const a=(i*31+r*17)%7;P.e(X+(a-3)*m*.08,Y+(a%3-1)*m*.12,m*(.12+a*.035),m*(.12+a*.035),a%3?k:VAAK[a%6],pl)}
    else P.e(X,Y,q*.6,q*.6,k,pl)}
}
const knip=(c,d,f)=>{c.save();c.clip(pad(d)[0]);f();c.restore()};
/* houdingen vloeien in elkaar over */
const vorige={};
function soepel(o,a,b){
  if(!o.id)return[a,b];const nu=performance.now(),v=vorige[o.id];
  if(!v||nu-v.t>400){vorige[o.id]={t:nu,a:[...a],b:[...b]};return[a,b]}
  const k=1-Math.exp(-(nu-v.t)/55);v.t=nu;v.a=v.a.map((q,i)=>mix(q,a[i],k));v.b=v.b.map((q,i)=>mix(q,b[i],k));return[v.a,v.b];
}
function gezicht(P,L,h){
  const m=L.haar,knip=h.dicht||!stilstaan&&(performance.now()%3600)<130;
  P.e(-21,-78,5,6.5,L.huid);
  P.v('M -23 -84 C -24 -106 24 -106 24 -84 C 25 -66 14 -54 2 -54 C -12 -54 -23 -66 -23 -84 Z',L.huid);
  P.e(-8,-68,5.5,3.6,'#f58f8f',{egaal:1});P.e(18,-68,4.5,3.6,'#f58f8f',{egaal:1});
  for(const x of[-3,13]){if(knip)P.b([[x-3.5,-77],[x,-75],[x+3.5,-77]],2,K.ink,{plat:1});else{P.e(x,-78,3.1,4.5,K.ink,{egaal:1});P.e(x+1.1,-79.7,1.2,1.5,'#ffffff',{egaal:1})}}
  P.b([[-7,-87],[-3,-89.5],[1,-88]],2,donker(m,.2),{plat:1});P.b([[10,-88],[14,-89.5],[17,-87]],2,donker(m,.2),{plat:1});
  P.b([[5,-74],[8,-72.5],[6,-71]],1.6,donker(L.huid,.25),{plat:1});
  if(L.bril){for(const x of[-3,13]){P.c.lineWidth=2.4;P.c.strokeStyle=K.ink;P.c.beginPath();P.c.arc(x,-78,7,0,7);P.c.stroke()}P.b([[4,-78],[6,-78]],2.4,K.ink,{plat:1});P.b([[-10,-79],[-20,-81]],2.4,K.ink,{plat:1})}
  if(L.baard)P.v('M -22 -74 C -21 -56 -10 -48 3 -48 C 15 -48 24 -58 24 -74 C 19 -69 13 -71 6 -71 C -2 -71 -13 -66 -22 -74 Z',m);
  if(h.oeps)P.e(6,-63,4,4.6,'#a3324a',{egaal:1});
  else if(h.blij)P.v('M -2 -67 Q 6 -64 13 -67 Q 11 -58 5 -58 Q -1 -59 -2 -67 Z','#a3324a',{egaal:1});
  else P.b([[-1,-66],[6,-60.5],[13,-66]],2.2,'#a3324a',{plat:1});
}
/* figuur: x,y = voeten; hoek 0 = omlaag, plus = naar voren */
const F=.68;
const hell=k=>{const q=hex(k);return q[0]*.3+q[1]*.59+q[2]*.11>172};
/* mantel of vleugels op de rug */
function cape(P,c,q,zw,h){
  const{p,k,k2}=q,sl=sin(performance.now()/420)*.05;
  if(p==='mantel'||p==='hermelijn'){c.save();c.transform(1,0,zw*1.2,1,0,0);const d='M -15 -46 C -40 -8 -50 34 -54 66 Q 0 82 54 66 C 50 34 40 -8 15 -46 Z';P.v(d,k);knip(c,d,()=>{if(p==='hermelijn'){P.b([[-54,68],[0,80],[54,68]],17,k2,{plat:1});for(let i=0;i<8;i++)P.e(-44+i*12.6,68+(i%2)*5,2,3.6,K.ink,{plat:1,egaal:1})}else P.b([[-54,68],[0,80],[54,68]],8,k2,{plat:1})});P.b([[-14,-44],[0,-38],[14,-44]],p==='hermelijn'?11:7,k2);c.restore();return}
  for(const e of[-1,1]){c.save();c.translate(e*7,-32);c.scale(e*(1+sl*2),1);c.rotate(-.12+sl);
    if(p==='vlinder'||p==='fee'){P.v('M 0 0 C 14 -52 64 -62 66 -26 C 66 0 30 8 0 4 Z',k);P.v('M 0 2 C 30 6 54 22 42 46 C 28 60 6 34 0 6 Z',k2);P.e(44,-30,9,9,licht(p==='fee'?'#7fe0cf':k2,.3),{plat:1});P.e(28,30,6,6,licht(k,.4),{plat:1})}
    else if(p==='draak'){P.v('M 0 0 L 30 -46 L 70 -40 Q 62 -22 66 -4 Q 52 -10 46 10 Q 34 0 26 18 Q 14 6 0 14 Z',k);for(const z of[[66,-4],[46,10],[26,18]])P.b([[30,-46],z],3,k2,{plat:1})}
    else for(let i=0;i<5;i++){const v=p==='regenboog'?VAAK[i]:i%2?licht(k,.2):k;P.e(30-i*2,-34+i*15,36-i*5,9.5,v,{rot:-.55+i*.24})}
    c.restore()}
}
/* kronen vanaf hoofdstuk 3: een band met versieringen */
function kroon(P,q){
  const{p,k,k2}=q;
  if(p==='hoorn'){P.b([[-20,-99],[1,-104],[21,-99]],5,k2);P.v('M -7 -103 L 3 -146 L 10 -103 Z',k);for(let i=0;i<4;i++)P.b([[-5+i*1.6,-108-i*8],[8-i*1.3,-111-i*8]],2,k2,{plat:1});return}
  if(p==='keizer'){P.e(0,-113,21,16,k2);P.v('M -19 -101 L -24 -122 L -12 -113 L 0 -120 L 12 -113 L 24 -122 L 19 -101 Q 0 -107 -19 -101 Z',k);P.b([[0,-118],[0,-134]],5,k);P.e(0,-137,6,6,k);for(const x of[-12,0,12])P.e(x,-107,3,3,['#5fc4ff',k2,'#2fa85a'][(x+12)/12],{plat:1});return}
  P.b([[-21,-98],[1,-105],[22,-98]],6,p==='zon'||p==='schelp'?K.goud:k2);
  if(p==='zon'){for(let i=0;i<9;i++){const a=PI+i*PI/8;P.b([[1+cos(a)*13,-104+sin(a)*12],[1+cos(a)*26,-104+sin(a)*27]],4,i%2?k2:k)}P.v('M -14 -103 Q 1 -128 16 -103 Z',k);return}
  if(p==='planeet'){P.e(1,-119,11,11,k);P.b([[-16,-115],[1,-117],[18,-124]],4,k2);P.ster(-17,-106,5,K.goud,{plat:1});P.ster(18,-106,5,K.goud,{plat:1});return}
  for(const[i,z]of[[0,[-17,-103,7]],[1,[-8,-108,9]],[2,[2,-112,12]],[3,[12,-108,9]],[4,[21,-103,7]]]){const[x,y,r]=z;
    if(p==='schelp'){for(let a=-2;a<=2;a++)P.b([[x,y+r*.4],[x+a*r*.32,y-r*.8+abs(a)*r*.14]],r*.36,k,{plat:1});P.e(x,y+r*.4,r*.3,r*.3,k2,{plat:1})}
    else if(p==='blad'||p==='veer')P.e(x,y-r*.5,r*(p==='veer'?.42:.5),r*1.15,i%2?licht(k,.25):k,{rot:(i-2)*.28});
    else if(p==='diamant'){P.v(`M ${x} ${y-r*1.4} L ${x+r*.6} ${y-r*.2} L ${x} ${y+r*.6} L ${x-r*.6} ${y-r*.2} Z`,i%2?licht(k,.4):k)}
    else if(p==='bloem'){for(let a=0;a<5;a++)P.e(x+cos(a*1.257)*r*.5,y+sin(a*1.257)*r*.5,r*.42,r*.42,i%2?k2:'#ffd23f',{plat:1});P.e(x,y,r*.3,r*.3,'#ffffff',{plat:1})}
    else if(p==='vlinder'){for(const e of[-1,1])P.e(x+e*r*.5,y-r*.3,r*.5,r*.75,i%2?k2:k,{rot:e*.5})}
    else if(p==='maan'){if(i===2){P.c.fillStyle=k;P.c.beginPath();P.c.arc(x,y-4,r,.5,5.1);P.c.quadraticCurveTo(x,y-4,x+r*.8,y+2);P.c.fill()}else P.ster(x,y-2,r*.8,'#fff3bf',{plat:1})}
    else for(let a=0;a<3;a++)P.b([[x-cos(a*1.047)*r*.9,y-2-sin(a*1.047)*r*.9],[x+cos(a*1.047)*r*.9,y-2+sin(a*1.047)*r*.9]],r*.22,k,{plat:1})}
}
function abs(v){return v<0?-v:v}
/* iets in de hand */
function stok(P,c,q,[x,y]){
  const{p,k,k2}=q;c.save();c.translate(x,y);
  if(p==='ballon'){P.b([[0,0],[8,-40],[4,-78]],1.6,'#8d7aa0',{plat:1});P.v('M 4 -80 C -26 -96 -20 -136 6 -136 C 32 -136 34 -96 4 -80 Z',k2);P.e(-3,-120,5,8,'#ffffff',{plat:1,rot:.4});P.v('M 0 -76 L 4 -82 L 9 -76 Z',k2)}
  else if(p==='parasol'){c.rotate(.14);P.b([[0,6],[0,-86]],3.5,K.hout);P.v('M -40 -74 Q -34 -112 0 -112 Q 34 -112 40 -74 Q 27 -84 14 -74 Q 0 -84 -14 -74 Q -27 -84 -40 -74 Z',k2);P.v('M -14 -74 Q -12 -112 0 -112 Q 12 -112 14 -74 Q 0 -84 -14 -74 Z',k,{plat:1})}
  else if(p==='lantaarn'){P.b([[0,0],[0,14]],2.5,k);P.v(rh(-9,14,18,24,4),k);P.v(rh(-6,18,12,16,2),k2,{plat:1});P.gloed(0,26,42,'#ffd56b',.7)}
  else{c.rotate(.3);P.b([[0,14],[0,-34]],4.5,p==='ster'?'#ffffff':p==='kwast'?k:K.goud);if(p==='ster'){P.ster(0,-43,13,k)}if(p==='kwast'){P.v(rh(-6,-42,12,10,2),'#c9d3ea');P.v('M -7 -42 Q -9 -58 0 -66 Q 9 -58 7 -42 Z',k2)}if(p==='scepter'){P.e(0,-42,9,9,k2);P.b([[-9,-34],[0,-30],[9,-34]],4,k);P.ster(0,-56,6,k)}}
  c.restore();
}
function figuur(c,x,y,s,o){
  const P=pen(c),h=o.houding||{},L=o.look,[a,b]=soepel(o,h.a||[.3,.25,-.3,-.25],h.b||[.05,0,-.05,0]),jurk=L.jurk&&!h.smal;
  const punt=(x,y,a,b,l)=>{const e=[x+sin(a)*l,y+cos(a)*l];return[[x,y],e,[e[0]+sin(a+b)*l,e[1]+cos(a+b)*l]]},half=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)];
  const been=(q,ra)=>{
    P.b(q,L.lang?14:13,L.lang?L.broek:L.huid);
    if(h.smal&&L.jurk)P.b([q[0],half(q[0],q[1],.95)],24,L.jurk);
    if(L.kous){P.b([half(q[1],q[2],.25),q[2]],13.5,L.kous);if(L.sok)P.b([half(q[1],q[2],.3),half(q[1],q[2],.36)],13.5,licht(L.kous,L.kous==='#ffffff'?0:.55),{plat:1})}
    c.save();c.translate(...q[2]);c.rotate(-ra);if(L.schoen){P.v('M -8 -3 Q 0 -8 7 -4 Q 19 -1 17 7 L -8 7 Z',L.schoen);if(L.schoen2){P.b([[-7,6],[16,6]],3,L.schoen2,{plat:1});P.b([[2,-4],[5,2]],3,L.schoen2,{plat:1})}}else P.e(3,3,9,5,L.huid);c.restore();
  };
  const arm=(q,band)=>{P.b(q,9.5,L.lang?L.shirt:L.huid);if(L.shirt&&!L.lang)P.b([q[0],half(q[0],q[1],.7)],12.5,L.shirt);if(band)P.b([half(q[0],q[1],.5),half(q[0],q[1],.9)],13.5,K.goud);if(L.jurk)P.e(q[0][0]+2,q[0][1]+1,9,8,L.jurk2);L.hand?P.e(...q[2],L.lang?10:7.5,L.lang?10:7.5,L.hand):P.e(...q[2],5.6,5.8,L.huid)};
  c.save();c.translate(x,y-75*F*s);c.scale(F*s*(o.kijk||1),F*s);
  if(h.rot){c.translate(0,-20);c.rotate(h.rot);c.translate(0,20)}
  const zw=h.zwaai||0,stil=h.smal||h.rot;
  if(L.cape&&!o.rug&&!h.rot)cape(P,c,L.cape,zw,h);
  if(!o.rug&&L.kapsel==='lang'){c.save();c.translate(0,-90);c.rotate(zw*.5);c.translate(0,90);const H='M -20 -96 C -46 -88 -40 -50 -46 -22 C -34 -14 -16 -18 -8 -26 L 10 -26 C 22 -18 32 -20 36 -26 C 30 -48 36 -84 20 -98 Z';P.v(H,L.haar);if(L.haar2)knip(c,H,()=>motief(c,'regenboog',-50,-100,90,90,L.haar2));c.restore()}
  if(!o.rug&&L.kapsel==='vlecht'){c.save();c.translate(-18,-88);c.rotate(zw*.8);for(let i=0;i<7;i++)P.e(-8-i*2.5+(i%2?3:-3),4+i*12,10-i*.7,9,L.haar);P.e(-24,84,6,5,K.goud);c.restore()}
  if(L.kapsel==='knot')P.e(1,-114,14,13,L.haar);
  if(!o.rug&&L.kapsel==='staart'){c.save();c.translate(-15,-94);c.rotate(h.staart||0);c.translate(15,94);P.v('M -14 -98 C -34 -122 -62 -112 -70 -84 C -58 -92 -52 -86 -48 -76 C -42 -92 -28 -92 -16 -86 Z',L.haar);c.restore()}
  arm(punt(-13,-38,a[2],a[3],21));
  been(punt(-7,0,b[2],b[3],35),b[2]+b[3]);been(punt(7,0,b[0],b[1],35),b[0]+b[1]);
  if(jurk){
    c.save();c.transform(1,0,zw,1,0,0);
    P.v('M -10 -14 C -30 6 -44 34 -52 60 Q -40 72 -26 64 Q -14 76 0 67 Q 14 76 26 64 Q 40 72 52 60 C 44 34 30 6 10 -14 Z',L.jurk);
    P.v('M -9 -13 C -22 8 -30 28 -34 46 Q -18 40 0 50 Q 18 40 34 46 C 30 28 22 8 9 -13 Z',L.jurk2);
    const J='M -10 -14 C -30 6 -44 34 -52 60 Q -40 72 -26 64 Q -14 76 0 67 Q 14 76 26 64 Q 40 72 52 60 C 44 34 30 6 10 -14 Z';if(L.motief)knip(c,J,()=>{motief(c,L.motief,-54,-12,108,86,L.motief==='regenboog'||L.kleur3?L.kleur3||L.jurk2:licht(L.jurk2,.35),15)});
    for(const q of[[-20,31],[0,37],[20,31]])P.e(q[0],q[1],3,3,K.goud,{egaal:1});c.restore();
  }
  P.b([[0,-54],[0,-42]],11,donker(L.huid,.08),{plat:1});
  if(L.jurk){P.v('M -15 -43 Q 0 -34 15 -43 L 11 -11 Q 0 -6 -11 -11 Z',L.jurk);P.v('M -12 -16 Q 0 -10 12 -16 L 11 -9 Q 0 -4 -11 -9 Z',K.goud)}
  if(L.pak){P.v('M -15 -43 Q 0 -35 15 -43 C 12 -28 11 -18 16 -4 Q 8 9 0 9 Q -8 9 -16 -4 C -11 -18 -12 -28 -15 -43 Z',L.pak);P.b([[-12,-30],[0,-20],[12,-31]],3,K.goud,{plat:1});P.b([[-12,-23],[0,-13],[13,-24]],2,'#ffffff',{plat:1})}
  if(L.shirt){if(!L.lang)P.v('M -16 -8 L 16 -8 Q 20 8 19 19 Q 10 23 2 19 L 0 10 L -2 19 Q -10 23 -19 19 Q -20 8 -16 -8 Z',L.broek);
    P.v('M -17 -43 Q 0 -34 17 -43 L 16 -1 Q 0 5 -16 -1 Z',L.shirt);
    if(L.motief)knip(c,'M -17 -43 Q 0 -34 17 -43 L 16 -1 Q 0 5 -16 -1 Z',()=>motief(c,L.motief,-18,-43,36,46,L.kleur2,['ruit','pixel','baan','streep','schuin'].includes(L.motief)?6:11));
    else if(L.strepen)for(const e of[-1,1])P.v(`M ${e*8} -39 L ${e*13} -41 L ${e*12} 1 L ${e*7} 2 Z`,donker(L.shirt,.3),{plat:1});
    if(L.nr){c.save();c.scale(o.kijk<0?-1:1,1);c.font=`800 ${String(L.nr).length>2?17:24}px "Baloo 2",sans-serif`;c.textAlign='center';const li=hell(L.shirt);if(L.motief){c.lineJoin='round';c.lineWidth=5;c.strokeStyle=li?'#ffffff':K.ink;c.strokeText(L.nr,0,-11)}c.fillStyle=li?K.ink:'#fff';c.fillText(L.nr,0,-11);c.restore()}}
  if(L.cape&&o.rug&&!h.rot)cape(P,c,L.cape,zw,h);
  if(o.rug){
    P.e(-22,-76,5,6.5,L.huid);P.e(22,-76,5,6.5,L.huid);P.v('M -24 -80 C -30 -112 30 -112 24 -80 C 24 -62 14 -53 0 -53 C -14 -53 -24 -62 -24 -80 Z',L.haar);
    if(L.krul)for(const q of[[-23,-74],[-25,-88],[-16,-100],[0,-106],[16,-100],[25,-88],[23,-74],[-10,-86],[10,-86],[0,-70],[-13,-62],[13,-62]])P.e(q[0],q[1],9,9,L.haar);
    if(L.kam)P.v('M -7 -56 L -8 -104 L -4 -124 L 2 -116 L 7 -126 L 9 -104 L 7 -56 Z',donker(L.haar,.35));
    if(L.stekel)for(let i=0;i<5;i++)P.v(`M ${-20+i*9} -96 L ${-19+i*10} ${-120-(i%2)*6} L ${-9+i*9} -98 Z`,L.haar);
    if(L.staartje)P.v('M -20 -76 C -28 -50 -22 -40 -16 -36 Q 0 -28 16 -36 C 22 -40 28 -50 20 -76 Z',L.haar);
    if(L.band)P.b([[-24,-84],[0,-81],[24,-84]],7,L.band,{plat:1});
    if(L.kapsel==='staart'){P.v('M -7 -96 C -20 -76 -14 -48 0 -36 C 14 -48 20 -76 7 -96 Z',licht(L.haar,.1));P.e(0,-96,8,6,K.goud)}
  }else{
    gezicht(P,L,h);
    if(L.kapsel==='kort')P.v('M -25 -76 C -34 -112 10 -118 22 -104 C 32 -100 28 -86 26 -80 C 22 -90 16 -92 8 -90 C -4 -88 -14 -92 -18 -84 Z',L.haar);
    else if(L.kapsel!=='kaal')P.v('M -24 -80 C -30 -112 28 -114 27 -78 C 24 -88 16 -94 8 -95 C 0 -88 -16 -86 -24 -80 Z',L.haar);
    if(L.krul)for(const q of[[-25,-80],[-24,-92],[-15,-102],[-3,-107],[10,-106],[21,-99],[27,-88]])P.e(q[0],q[1],8.5,8.5,L.haar);
    if(L.kam)P.v('M -12 -102 L -10 -124 L -1 -114 L 6 -130 L 11 -114 L 21 -120 L 17 -98 Z',donker(L.haar,.35));
    if(L.haar2){P.b([[-22,-92],[-2,-103],[20,-94]],5,'#ffd23f',{plat:1});P.b([[-23,-86],[-6,-96],[10,-97]],4,'#6fbcff',{plat:1})}
    if(L.stekel)for(let i=0;i<5;i++)P.v(`M ${-22+i*9} -96 L ${-17+i*10} ${-121-(i%2)*7} L ${-10+i*9} -98 Z`,L.haar);
    if(L.band)P.b([[-25,-88],[1,-96],[27,-88]],6,L.band,{plat:1});
    if(L.kapsel==='staart')P.e(-17,-98,6,6,K.goud);
  }
  if(L.hoed==='tover'){P.v('M -21 -98 L 12 -152 L 24 -96 Q 0 -90 -21 -98 Z','#4b3bb0');P.ster(4,-116,7,K.goud,{plat:1});P.ster(12,-136,4.5,K.goud,{plat:1});P.e(1,-97,34,7,'#4b3bb0')}
  else if(L.hoed==='piraat'){P.v('M -36 -94 Q -22 -128 1 -128 Q 24 -128 38 -94 Q 0 -108 -36 -94 Z','#2b2740');P.b([[-32,-97],[1,-106],[34,-97]],3,K.goud,{plat:1});P.e(1,-115,6,5.5,'#ffffff',{egaal:1});P.b([[-6,-108],[8,-108]],2.5,'#ffffff',{plat:1})}
  else if(L.hoed==='kat')for(const e of[-1,1]){P.v(`M ${1+e*8} -103 L ${1+e*24} -122 L ${1+e*25} -92 Z`,K.kat);P.v(`M ${1+e*12} -103 L ${1+e*21} -114 L ${1+e*22} -97 Z`,'#ffd0b0',{plat:1})}
  else if(L.hoed==='cowboy'){P.v('M -19 -98 L -16 -124 Q -8 -132 1 -122 Q 10 -132 18 -124 L 21 -98 Z','#a8683a');P.v('M -40 -104 Q -26 -90 1 -92 Q 28 -90 42 -104 Q 30 -84 1 -85 Q -28 -84 -40 -104 Z','#a8683a');P.b([[-18,-101],[1,-98],[20,-101]],4,K.rood,{plat:1})}
  else if(L.kroon&&L.kroon.p)kroon(P,L.kroon);
  else if(L.kroon==='ster'){P.b([[-20,-100],[1,-105],[21,-100]],5,K.goud);P.ster(-16,-108,7,K.goud);P.ster(18,-108,7,K.goud);P.ster(1,-117,12,'#ffe27a')}
  else if(L.kroon==='bloem'){for(const[i,q]of[[-19,-97],[-9,-103],[2,-105],[13,-103],[22,-97]].entries()){for(let k=0;k<5;k++)P.e(q[0]+cos(k*1.257)*4.4,q[1]+sin(k*1.257)*4.4,3.6,3.6,['#ff7eae','#ffffff','#b48cff'][i%3],{egaal:1});P.e(q[0],q[1],2.8,2.8,K.goud,{egaal:1})}}
  else if(L.kroon){const dm=L.kroon==='diamant';P.v('M -17 -101 L -21 -124 L -10 -113 L 1 -129 L 11 -113 L 22 -123 L 18 -101 Q 0 -107 -17 -101 Z',dm?'#cfeeff':K.goud);P.e(1,-110,dm?4.6:3.6,dm?4.6:3.6,dm?'#2f9be8':K.rood,{egaal:1});if(L.kroon==='robijn')for(const q of[[-21,-124],[1,-129],[22,-123],[-11,-107],[12,-107]])P.e(q[0],q[1],4,4,'#e0203f',{egaal:1});if(dm)for(const q of[[-21,-124],[1,-129],[22,-123]])P.e(q[0],q[1],3.4,3.4,'#ffffff',{egaal:1})}
  const vooraan=punt(13,-38,a[0],a[1],21);if(L.stok&&!stil&&!o.rug)stok(P,c,L.stok,vooraan[2]);arm(vooraan,L.arm);
  c.restore();
}

/* hak en teen van beide voeten [x,y] vanaf de heupen, zonder schaal; b = beenhoeken zoals in houding.b */
export function voeten(b){
  const l=[];for(const[x0,h,k]of[[7,b[0],b[1]],[-7,b[2],b[3]]]){const r=h+k,ex=x0+35*sin(h)+35*sin(r),ey=35*cos(h)+35*cos(r);for(const[px,py]of[[-8,7],[15,7]])l.push([ex+px*cos(r)+py*sin(r),ey-px*sin(r)+py*cos(r)])}
  return l;
}
/* wat een kind heeft aangetrokken; '' is waarmee het begint */
const JURK={'':['#7a45e6','#b48cff'],'jurk-roze':['#e8336f','#ff9cc2'],'jurk-groen':['#0f9d8a','#7fe0cf'],'jurk-blauw':['#2277dd','#9fd0ff'],'jurk-goud':['#eda21b','#ffe08a'],'jurk-rood':['#d3273e','#ff9d9d'],'jurk-nacht':['#27337f','#8fa2f0'],'jurk-zilver':['#93a2c2','#e6edfa']};
const SHIRT={'':K.shirt,'shirt-blauw':'#2277dd','shirt-rood':'#d92f3f','shirt-paars':'#7a45e6','shirt-groen':'#14806a','shirt-geel':'#f7c81e','shirt-wit':'#eef2fa','shirt-zwart':'#35304a'};
const SCHOEN={'':'#34204a','schoen-rood':'#e0333f','schoen-blauw':'#2f9be8','schoen-groen':'#7be04a','schoen-goud':K.goud,'schoen-wit':'#ffffff','schoen-roze':'#ff5d9b'};
const LOK={'haar-blond':'#e2b04a','haar-rood':'#c4522a','haar-zwart':'#3a2a45'},BROEK={'broek-zwart':'#2b2740','broek-blauw':'#24508f','broek-rood':'#c22a3c'};
export function uiterlijk(wereld,inr={}){
  const aan=s=>(inr.aan||{})[s]||'';
  const S=s=>STIJL[aan(s)]||0,deel={cape:S('cape'),stok:S('stok'),taart:inr.taart,doek:inr.doek,krant:inr.krant};
  if(wereld==='paleis'){const js=S('jurk'),j=js?[js.k,js.k2]:JURK[aan('jurk')]||JURK[''],hs=S('haar');return{...deel,motief:js.p,kleur3:js.k3,haar2:hs.p==='regenboog'&&hs.k2,huid:K.huid,haar:hs.k||LOK[aan('haar')]||'#80441f',kapsel:['vlecht','knot'].includes(hs.p)?hs.p:'lang',jurk:j[0],jurk2:j[1],schoen:K.goud,kroon:S('kroon')||{'kroon-bloem':'bloem','kroon-diamant':'diamant','kroon-ster':'ster','kroon-robijn':'robijn'}[aan('kroon')]||'goud'}}
  const ts=S('shirt'),t=ts.k||SHIRT[aan('shirt')]||K.shirt,h=aan('haar'),hs=S('haar'),bs=S('broek'),ss=S('schoen'),so=S('sok');
  return{...deel,motief:ts.p,kleur2:ts.k2,hand:S('hand').k,sok:!!so,schoen2:ss.k2,stekel:hs.p==='stekel',staartje:hs.p==='lang',huid:K.huid,haar:hs.k||(h==='haar-blond'?'#e8b448':'#80441f'),kapsel:'kort',krul:h==='haar-krul'||hs.p==='krul',kam:h==='haar-hanenkam'||hs.p==='kam',band:aan('band')?'#ffffff':0,arm:!!aan('arm'),shirt:t,kous:so.k||t,broek:bs.k||BROEK[aan('broek')]||'#ffffff',schoen:ss.k||SCHOEN[aan('schoen')]||SCHOEN[''],nr:(aan('nummer').match(/\d+/)||['10'])[0]};
}
const wisLagen=()=>{lagen={}},wisHouding=id=>{delete vorige[id]};
export{motief,knip,STIJL,klem,mix,K,licht,donker,rh,boog,pen,laag,wisLagen,wisHouding,figuur};

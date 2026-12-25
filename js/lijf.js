// Rekenwerk voor het turnlijf: houdingen, het skelet en bewegingen waarbij hand en voet echt blijven staan. Zonder scherm.
import { klem, mix } from './figuur.js';
const { sin, cos, abs, min, max, PI } = Math;
/* ---- turnster met ruimtelijk skelet: x = opzij, y = omhoog, z = naar voren ----
   houding: [arm voor, arm opzij, elleboog, been voor, been opzij, knie, romp voorover] in radialen, 0 = recht omlaag */
const HOUDING={
  rust:[.25,.22,.3,0,.02,0,0],
  strek:[3.0,.52,-.05,0,.01,0,0],
  hurk:[.78,.12,.12,2.2,.07,2.3,.22],
  spreid:[1.5,.62,0,1.72,.72,0,.5],
  draai:[3.05,.42,-.03,0,0,0,0],
  land:[1.45,.3,.1,.3,.05,.55,.15],
  buig:[1.25,.3,.2,.8,.08,1.5,.38],
  zit:[-.35,.3,0,1.57,.12,0,-.08]
};
const mengH=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),zacht=k=>{k=klem(k,0,1);return k*k*(3-2*k)};
/* hoogte van de heupen als de voeten op de mat staan */
const heupHoogte=h=>35*cos(h[3])*cos(h[4])+35*cos(h[3]-h[5])*cos(h[4])+5;
/* punten van het skelet op het scherm, vanaf de heupen en zonder schaal: [x, y, dikte] */
function skelet(o){
  const om=(v,a,m=0)=>{const Y=v[1]-m;return[v[0],Y*cos(a)-v[2]*sin(a)+m,Y*sin(a)+v[2]*cos(a)]},ro=o.rol||0,g=o.gier||0;
  const sc=o.schroef||0,beeld=(v0,d)=>{const v=sc?[v0[0]*cos(sc)+v0[2]*sin(sc),v0[1],v0[2]*cos(sc)-v0[0]*sin(sc)]:v0,q=om(v,o.salto||0,20),x=q[0]*cos(g)+q[2]*sin(g),y=-q[1];return[x*cos(ro)-y*sin(ro),x*sin(ro)+y*cos(ro),d]};
  const richt=(voor,zij,k)=>[sin(zij)*k,-cos(zij)*cos(voor),cos(zij)*sin(voor)],plus=(a,b,l)=>a.map((v,i)=>v+b[i]*l),hand=[],voet=[],rest=[];
  for(const k of[-1,1]){const h=k>0&&o.r?o.r:o.h,A=22*(o.arm||1),romp=(v,d)=>beeld(om(v,h[6]),d);
    const e=plus([k*13,39,0],richt(h[0],h[1],k),A);hand.push(romp(plus(e,richt(h[0]+h[2],h[1]*mix(.7,1,klem((h[1]-.7)/.5,0,1)),k),A),5.6));
    const n=plus([k*6.5,0,0],richt(h[3],h[4],k),35);voet.push(beeld(plus(n,richt(h[3]-h[5],h[4],k),35),5));
    rest.push(beeld(n,6.7),beeld([k*6.5,1,0],8),romp([k*7,40,0],8),romp([k*6,20,0],8))}
  rest.push(beeld(om([0,79,1],o.h[6]),23));return{hand,voet,punten:[...hand,...voet,...rest]};
}
/* rolt het lichaam over de mat: het laagste punt blijft liggen, een rond deel rolt door */
function rolTabel(pose,n=240){
  const l=[];let x=0,v=null;
  for(let i=0;i<=n;i++){
    const o=pose(i/n),q=skelet(o).punten,d=(o.salto||0)+(o.rol||0);let b=0;q.forEach((z,j)=>{if(z[1]+z[2]>q[b][1]+q[b][2])b=j});
    if(v)x+=v.q[v.b][0]-q[v.b][0]+q[v.b][2]*(d-v.d);
    v={q,b,d};l.push({...o,x,y:q[b][1]+q[b][2],b});
  }
  return l;
}
const uitTabel=(l,q)=>{const i=klem(q,0,1)*(l.length-1),a=l[Math.floor(i)],b=l[min(l.length-1,Math.floor(i)+1)],k=i%1;
  return{...a,x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),salto:mix(a.salto||0,b.salto||0,k),rol:mix(a.rol||0,b.rol||0,k),gier:mix(a.gier,b.gier,k),arm:mix(a.arm||1,b.arm||1,k),h:mengH(a.h,b.h,k),r:a.r&&mengH(a.r,b.r,k)}};
/* vloeiende lijn door sleutelhoudingen: [moment, salto, houding, houding andere kant] */
const vloeiend=l=>q=>{
  let i=0;while(i<l.length-2&&q>l[i+1][0])i++;const rij=z=>[z[1],...z[2],...(z[3]||z[2])],a=l[i],b=l[i+1],va=rij(a),vb=rij(b),vo=i?rij(l[i-1]):va,vn=l[i+2]?rij(l[i+2]):vb,d=b[0]-a[0],k=(q-a[0])/d;
  const u=va.map((v,j)=>{const m0=i?(vb[j]-vo[j])/(b[0]-l[i-1][0])*d:0,m1=l[i+2]?(vn[j]-v)/(l[i+2][0]-a[0])*d:0,k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*v+(k3-2*k2+k)*m0+(3*k2-2*k3)*vb[j]+(k3-k2)*m1});
  return{salto:u[0],h:u.slice(1,8),r:u.slice(8)};
};
export const ZIJ=1.42;
/* ---- beweging uit sleutelhoudingen ----
   f = [moment, salto, houding, houding andere kant of 0, {gier, rol, schroef, arm}]
   lucht = [van, tot, vooruit, hoogte]: los van de grond, in een boog
   hand = [van, tot, x, y]: de handen zitten vast (brug, paard)
   vloer(t) = hoogte waar het lijf op staat (balk). Buiten lucht en hand blijft het laagste punt echt liggen. */
export function beweging({f,lucht=[],hand=[],vloer=()=>0,gier=ZIJ,arm,start=0}){
  const vol=f.map(([t,salto,h,r,o={}])=>[t,[salto,o.gier??gier,o.rol||0,o.schroef||0,o.arm??arm??mix(1,1.6,(1-cos(salto+(o.rol||0)))/2),...h,...(r||h)]]);
  const pose=t=>{
    let i=0;while(i<vol.length-2&&t>vol[i+1][0])i++;const[ta,va]=vol[i],[tb,vb]=vol[i+1],d=tb-ta,k=klem((t-ta)/d,0,1),vo=vol[i-1],vn=vol[i+2],k2=k*k,k3=k2*k;
    /* helling zonder doorschieten: bij een omkeerpunt staat het deel even stil */
    const hel=(a,b,c,x,y)=>{const p=(b-a)/x,q=(c-b)/y;return p*q<=0?0:klem((c-a)/(x+y),-3*min(abs(p),abs(q)),3*min(abs(p),abs(q)))};
    const u=va.map((v,j)=>{const m0=vo?hel(vo[1][j],v,vb[j],ta-vo[0],d)*d:0,m1=vn?hel(v,vb[j],vn[1][j],d,vn[0]-tb)*d:0;return(2*k3-3*k2+1)*v+(k3-2*k2+k)*m0+(3*k2-2*k3)*vb[j]+(k3-k2)*m1});
    return{salto:u[0],gier:u[1],rol:u[2],schroef:u[3],arm:u[4],h:u.slice(5,12),r:u.slice(12)};
  };
  const D=f.at(-1)[0],N=Math.ceil(D*120),l=[],bij=(rij,t)=>rij.find(q=>t>=q[0]&&t<q[1]);let x=start,v=null,los=null;
  const laag=q=>{let b=0;q.forEach((z,j)=>{if(z[1]+z[2]>q[b][1]+q[b][2])b=j});return b};
  const vast=(o,H)=>{const q=skelet(o).hand;return[H[2]-(q[0][0]+q[1][0])/2,H[3]+(q[0][1]+q[1][1])/2]};
  for(let i=0;i<=N;i++){
    const t=i/N*D,o=pose(t),L=bij(lucht,t),H=bij(hand,t);let y;
    if(L){
      if(!los){const e=pose(L[1]),H2=bij(hand,L[1]+1e-6),q=skelet(e).punten,b=laag(q),a=l.at(-1)||{x:0,y:75};los={x:a.x,y:a.y,naar:H2?vast(e,H2):[a.x+L[2],vloer(L[1]+1e-6)+q[b][1]+q[b][2]]}}
      const k=(t-L[0])/(L[1]-L[0]);x=mix(los.x,los.naar[0],k);y=mix(los.y,los.naar[1],k)+4*L[3]*k*(1-k);v=null;
    }else if(H){los=null;v=null;[x,y]=vast(o,H)}
    else{
      los=null;const q=skelet(o).punten,b=laag(q),d=o.salto*Math.sign(sin(o.gier)||1)+o.rol;
      if(v)x+=v.q[v.b][0]-q[v.b][0]+q[v.b][2]*(d-v.d);v={q,b,d};y=vloer(t)+q[b][1]+q[b][2];
    }
    l.push({...o,x,y,los:!!L||!!H});
  }
  const beeld=t=>{const z=klem(t/D,0,1)*N,a=l[Math.floor(z)],b=l[min(N,Math.floor(z)+1)],k=z%1,o={los:a.los};for(const n of['x','y','salto','gier','rol','schroef','arm'])o[n]=mix(a[n],b[n],k);o.h=mengH(a.h,b.h,k);o.r=mengH(a.r,b.r,k);return o};
  beeld.D=D;beeld.weg=l.at(-1).x;return beeld;
}
/* bewegingen achter elkaar */
export function keten(...rij){
  const D=rij.reduce((a,b)=>a+b.D,0),beeld=t=>{let x=0,i=0;while(i<rij.length-1&&t>rij[i].D){t-=rij[i].D;x+=rij[i].weg;i++}const o=rij[i](t);return{...o,x:o.x+x}};
  beeld.D=D;beeld.weg=rij.reduce((a,b)=>a+b.weg,0);return beeld;
}
export { HOUDING, mengH, zacht, heupHoogte, skelet, rolTabel, uitTabel, vloeiend };

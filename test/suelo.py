"""Compara el suelo que se pisa (ground) con el que se dibuja en todo sitio al que se llega andando: que nadie se hunda en la hierba, la calle o un porche ni ande por el aire."""
import asyncio
from nav import abre, async_playwright, fin

errores = []
# Todos los puntos a los que se llega andando
ANDA = r'''()=>{const G=__cdw,W=G.world,T=G.TR,S=.5,m=W.me,B0=W.BOX,C0=W.CIR,Q=6,idx=new Map(),cub=(x,z)=>{const k=Math.floor(x/Q)*1000+Math.floor(z/Q);let e=idx.get(k);if(!e){const cx=(Math.floor(x/Q)+.5)*Q,cz=(Math.floor(z/Q)+.5)*Q;e=[B0.filter(b=>Math.abs(b.x-cx)<b.R+6&&Math.abs(b.z-cz)<b.R+6),C0.filter(c=>Math.abs(c[0]-cx)<c[2]+5&&Math.abs(c[1]-cz)<c[2]+5)];idx.set(k,e)}W.BOX=e[0];W.CIR=e[1]};
 const C=W.life.C.map(c=>[c.x,c.z]);W.life.C.forEach(c=>c.x=c.z=999);const cb=W.cb.tunel;W.cb.tunel=()=>{};W.tunel=true;m.ride=null;
 const emp=(x,z,y)=>{cub(x,z);m.x=x;m.z=z;m.y=y;m.to=null;W.push();return Math.hypot(m.x-x,m.z-z)};const N=[],V=new Set();const mete=(i,j,y)=>{const k=i+','+j+','+Math.round(y/2);if(V.has(k))return;V.add(k);N.push([i,j,y])};
 for(const id in W.places){const p=W.places[id].pos;mete(Math.round(p.x/S),Math.round(p.z/S)+3,T.ground(p.x,p.z+1.5))}
 for(let h=0;h<N.length&&h<600000;h++){const [i,j,y]=N[h];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=(i+a)*S,z=(j+b)*S;if(W.can(x,z,y)&&emp(x,z,y)<.14)mete(i+a,j+b,T.ground(x,z,y+.7))}}
 W.BOX=B0;W.CIR=C0;W.cb.tunel=cb;W.tunel=false;W.life.C.forEach((c,i)=>[c.x,c.z]=C[i]);return window.__N=N,N.length}'''
# Todas las caras que miran hacia arriba, de todo lo que está quieto, y su altura bajo cada punto
MIDE = r'''()=>{const G=__cdw,W=G.world,T=G.TR,N=window.__N,cel=new Map(),C=1,vivo=new Set();
 // lo que se mueve no cuenta
 const L=W.life;for(const o of [W.hero,...(L.T||[]),...L.C.map(c=>c.g),...(L.cows||[]).map(c=>c.g||c.n),...Object.values(W.places).map(p=>p.n),W.dest,...(W.swans||[])])o&&vivo.add(o);
 const nom=o=>{if(o.geometry.boundingSphere===null)o.geometry.computeBoundingSphere();let s=[],p=o;while(p&&p!==W.scene){s.push(p.name||p.type[0]);p=p.parent}const c=(Array.isArray(o.material)?o.material[0]:o.material);return s.join('<')+' #'+(c.color?.getHexString?.()||'')+(c.map?' mapa':'')+' '+o.geometry.type.replace('Geometry','')};
 let nt=0;const M=[];const mete=(P,I,n,mat,id,V)=>{const v=(k)=>{const q=(I?I.getX(k):k);return [P.getX(q),P.getY(q),P.getZ(q)]};const e=mat.elements,tr=([x,y,z])=>[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];
  for(let k=0;k+2<n;k+=3){const a=tr(v(k)),b=tr(v(k+1)),c=tr(v(k+2));const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],ny=uz*vx-ux*vz,nl=Math.hypot(uy*vz-uz*vy,ny,ux*vy-uy*vx);if(nl<1e-7||Math.abs(ny)/nl<(M[id][0]=='TERRENO'?.02:.35))continue;
   const Cc=V?.getX?[V.getX(I?I.getX(k):k),V.getY(I?I.getX(k):k),V.getZ(I?I.getX(k):k)].map(v=>v.toFixed(2)).join(','):'';const t=[a,b,c,id,Math.abs(ny)/nl,Cc];nt++;for(let i=Math.floor(Math.min(a[0],b[0],c[0])/C);i<=Math.floor(Math.max(a[0],b[0],c[0])/C);i++)for(let j=Math.floor(Math.min(a[2],b[2],c[2])/C);j<=Math.floor(Math.max(a[2],b[2],c[2])/C);j++){const q=i*10000+j;let l=cel.get(q);l?l.push(t):cel.set(q,[t])}}};
 W.scene.updateMatrixWorld(true);const Mt=W.scene.matrixWorld.constructor;
 (function rec(o){if(vivo.has(o)||(!o.visible&&!o.userData.lejos))return;if(o.isMesh){const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m.transparent&&m.type!='ShaderMaterial'&&o.geometry.attributes.position){const g=o.geometry,n=(g.index||g.attributes.position).count,id=M.push([W.suelos.includes(o)?'TERRENO':nom(o),o])-1;if(o.isInstancedMesh){if(o.count*n<9e6&&!m.alphaTest){const a=new Mt();for(let i=0;i<o.count;i++){o.getMatrixAt(i,a);a.premultiply(o.matrixWorld);if(n/3*o.count<400000)mete(g.attributes.position,g.index,n,a,id)}}}else mete(g.attributes.position,g.index,n,o.matrixWorld,id,g.attributes.color)}}for(const c of o.children)rec(c)})(W.scene);
 const alt=(x,z,y0,y1)=>{let m=-99,id=null,no=0,cc=null;for(const [a,b,c,i,nn,kk] of cel.get(Math.floor(x/C)*10000+Math.floor(z/C))||[]){const d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(!d)continue;const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d;if(u<-1e-4||v<-1e-4||u+v>1.0001)continue;const y=u*a[1]+v*b[1]+(1-u-v)*c[1];if(y>y0&&y<y1&&y>m){m=y;id=i;no=nn;cc=kk}}return [m,id,no,cc]};
 // cada punto se mira en cruz: las rendijas entre tablones no son agujeros
 const cruz=(x,z,g)=>{let b=[-99];for(const [a,c] of [[0,0],[.13,.06],[-.13,-.06],[.06,-.13],[-.06,.13],[.3,0],[-.3,0],[0,.3],[0,-.3]]){const r=alt(x+a,z+c,g-3,g+.75);if(r[0]>b[0])b=r}return b[0]-g};
 let n=0,obj=0;const tierra=[],aire=[]; // en los saltos de El Barrizal, el labio es más fino que la malla: se le dejan 17 cm
 for(const [i,j,y] of N)for(const [dx,dz] of [[0,0],[.25,.25]]){const x=i*.5+dx+.003,z=j*.5+dz+.003,g=T.ground(x,z,y+.7);if(Math.abs(g-y)>.7)continue;n++;const [t,id]=alt(x,z,g-3,g+.75),d=t-g,p=x.toFixed(1)+','+z.toFixed(1)+' '+d.toFixed(2);
  if(d>.09){if(M[id][0]!='TERRENO')obj++;else if(d>.17||!T.RAMPS.some(q=>{const r=T.ROADS.find(r=>r.id=='barrizal').S;return r.some(p=>Math.hypot(p.x-x,p.z-z)<4)}))tierra.push(p)}else if(d<-.2&&cruz(x,z,g)<-.2)aire.push(p)}
 return {n,obj,tierra,aire}}'''

async def main():
    async with async_playwright() as p:
        b, pg = await abre(p, 640, 360, errores)
        pg.set_default_timeout(560000)
        await pg.evaluate("() => { const G = __cdw; for (const l of G.LEVELS) G.save.done[l.id] = G.save.seals[l.id] = 1; G.fast(true); G.hub('amparo'); H.T(1); }")
        await pg.evaluate(ANDA); r = await pg.evaluate(MIDE); await b.close()
        print(r['n'], 'puntos;', r['obj'], 'rozan algún objeto;', len(r['aire']), 'en el aire')
        if r['tierra']: errores.append(f"el terreno tapa los pies en {len(r['tierra'])} puntos: " + ' · '.join(r['tierra'][:12]))
        if len(r['aire']) > 25: errores.append(f"se anda por el aire en {len(r['aire'])} puntos: " + ' · '.join(r['aire'][:40]))
        if r['obj'] > r['n'] * 0.0075: errores.append(f"demasiadas losas u objetos por encima de los pies: {r['obj']}")

asyncio.run(main())
fin(errores, 'Se pisa lo que se ve')

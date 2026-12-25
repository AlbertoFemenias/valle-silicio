# Pulsa todo lo que se puede pulsar en la mesa, en cada paso de cada misión, con cada herramienta y con y sin corriente.
# Nada puede romperse ni quedarse en un pitido: o la acción sale, o se explica por qué no.
# Después resuelve cada misión y mira, tras cada acción, que lo dibujado es lo que hay y que el aro de la pista cae donde se pulsa.
import asyncio
from nav import *

PRUEBA = """async()=>{
  const G=__cdw,AVERIAS=Array.from({length:12},(_,i)=>G.averia(G.rng(i*101+7),[1,2],i%2>0)),mal={};let n=0;
  G.fast(true);document.querySelector('#title')?.remove();
  const apunta=(k,l)=>((mal[k]||=new Set()).add(l.level.id+'·'+l.stage));
  const prueba=(l,a)=>{
    const c=l.copia();c.ready=true;let texto=null;c.on((t,d)=>{if(t==='no'||t==='peligro')texto=d.text});n++;
    try{ if(!c.act(a)&&!texto) apunta('mudo: '+JSON.stringify(a),l) }catch(e){ apunta('rompe: '+JSON.stringify(a)+' '+e.message,l) }
  };
  for(const L of [...G.LEVELS,...AVERIAS]){
    G.startBench(L);const B=G.B,M=G.view;
    for(let s=0;s<L.stages.length;s++){
      B.ready=true;H.T(1);
      if(B.eq&&M.O.placa) for(const mano of [null,'PH2','llave']) for(const luz of [false,true]){
        const m0=B.eq.mano,e0=B.eq.enchufado,o0=B.eq.encendido;
        B.eq.mano=mano;B.eq.enchufado=luz;if(!luz)B.eq.encendido=false;
        const V=[];
        M.root.traverse(o=>{ if(!o.userData.toca) return; for(let p=o;p;p=p.parent) if(!p.visible) return; V.push(o.userData.toca) });
        for(const t of V){
          let a; try{ a=t.hace(); if(!t.dice()) apunta('sin nombre: '+JSON.stringify(a),B) }catch(e){ apunta('rompe hace: '+e.message,B) }
          if(a) prueba(B,a);
        }
        for(const p of B.eq.piezas.values()) if(M.mem[p.id]||(p.clase==='cpu'&&B.eq.detalle)) for(const k in B.eq.placa.ofrece){
          if(!p.en) prueba(B,['pon',p.id,'placa.'+k]); else prueba(B,['quita',p.id]);
        }
        for(const h of L.herr||[]) prueba(B,h==='pulsera'?['pulsera',true]:h==='alcohol'?['limpia']:h==='pasta'?['pasta','justa']:h==='PH2'||h==='llave'?['mano',h]:['rosca',h]);
        Object.assign(B.eq,{mano:m0,enchufado:e0,encendido:o0});
      }
      const S=B.cur; if(S.predict) B.answers['p'+s]=S.predict.good;
      for(const a of S.sol){ if(!B.hecha(a)) B.act(a); H.T(.05) }
      for(let i=0;i<60&&B.stage===s&&!B.done;i++){ B.ready=true; B.step(.1) }
      if(B.stage===s&&!B.done){ apunta('la solución no pasa',B); break }
      if(B.done) break;
    }
    document.querySelectorAll('.modal,#dlg,#pred').forEach(x=>x.remove());
  }
  return [n,Object.entries(mal).map(([k,v])=>k+'  en '+[...v].join(', '))]
}"""

FIEL = """async()=>{
 const G=__cdw,AVERIAS=Array.from({length:12},(_,i)=>G.averia(G.rng(i*101+7),[1,2],i%2>0)),mal=[];G.fast(true);document.querySelector('#title')?.remove();let n=0;
 const V=G.view.home?.constructor;
 const fiel=(B,M,a)=>{const e=B.eq,O=M.O;if(!e||!O.placa)return;const PT=O.placa.partes,W=o=>o.getWorldPosition(new M.pan.constructor());
  const at=B.level.id+'·'+B.stage+' tras '+JSON.stringify(a)+': ',mm=(c,t)=>{n++;if(!c)mal.push(at+t)};
  for(const p of e.memorias()){const g=M.mem[p.id]?.g;if(!g)continue;const q=O.placa.localToWorld(PT.ranuras[p.en.split('.')[1]].pos.clone());mm(Math.hypot(g.position.x-q.x,g.position.z-q.z)<.05,'memoria '+p.id+' fuera de su ranura');mm((g.position.y-q.y>.06)===(p.asiento<1),'altura de '+p.id)}
  if(O.cpu&&e.cpu.en){const q=O.placa.localToWorld(PT.zocalo.clone());mm(O.cpu.position.distanceTo(q)<.1,'cpu lejos del zócalo');mm(Math.abs(O.cpu.scale.x-1)<.05,'cpu a otra escala '+O.cpu.scale.x);mm(Math.abs(Math.sin(O.cpu.rotation.y/2))<.05,'cpu girada '+O.cpu.rotation.y)}
  if(O.sep)for(const k in O.sep)mm(O.sep[k].s.visible===e.separadores.has(k),'separador '+k);
  if(O.torn)for(const k in O.torn){mm(O.torn[k].t.visible===e.tornillos.has(k),'tornillo '+k)}
  if(O.disi){for(const c in O.cable)mm(O.cable[c].visible===(e.ventilador===c&&!!e.disipador.en),'cable '+c);mm(O.disi.lamina.visible===e.plastico,'lámina');mm(O.pasta.visible===(e.pasta!=='nada'),'pasta');
   O.disi.tornillos.forEach((t,i)=>mm(!e.disipador.en||(t.position.y<.4)===e.apretados.includes(i),'tornillo disi '+i))}
  mm(Math.abs(PT.palanca.rotation.z)>1===(e.detalle&&e.palanca),'palanca');
  if(O.clavija)mm((Math.abs(O.clavija.position.z-O.toma[1])<.2)===e.enchufado,'clavija');
  const L=e.lecturas();for(const k in PT.luces)mm((PT.luces[k].emissiveIntensity>1)===(L.luz===k),'luz '+k);
 };
 for(const L of [...G.LEVELS,...AVERIAS]){G.startBench(L);const B=G.B,M=G.view;
  for(let s=0;s<L.stages.length;s++){B.ready=true;H.T(2);fiel(B,M,'empezar');const S=B.cur;if(S.predict)B.answers['p'+s]=S.predict.good;
   for(const a of S.sol){ if(B.hecha(a))continue;
     if(!['a','p','linea','transmite','rosca','mano','pulsera','prueba','pide','pregunta','compra','choca','presenta','seguro','encarga','limpia','pasta'].includes(a[0])&&M.O.placa){
       const r=B.accion(a[0]);let k=a;
       B.d.asomo=0;const P0=M.donde(a);if(!P0)mal.push(L.id+'·'+s+' sin aro '+JSON.stringify(a));
       else if(a[0]!=='pon'){const p=M.screen(P0),v=M.pick(p.x,p.y);const h=v&&(v.pin!==undefined?['endereza',v.pin]:v.zona?['marca',v.zona]:v.toca?.hace());n++;
         if(a[0]!=='quita'&&JSON.stringify(h)!==JSON.stringify(a)&&!(h&&h[0]===a[0]&&(a.length<2||h[1]===a[1])))mal.push(L.id+'·'+s+' aro de '+JSON.stringify(a)+' cae en '+JSON.stringify(h))}
     }
     B.act(a);H.T(2);if(!B.done&&B.stage===s)fiel(B,M,a);B.ready=true;if(B.stage!==s)break }
   for(let i=0;i<60&&B.stage===s&&!B.done;i++){B.ready=true;B.step(.1)}
   if(B.done||B.stage===s)break}
  document.querySelectorAll('.modal,#dlg,#pred').forEach(x=>x.remove())}
 return [n,mal]}"""

async def main():
    err = []
    async with async_playwright() as p:
        b, pg = await abre(p, errores=err)
        n, mal = await pg.evaluate(PRUEBA)
        err += mal
        if n < 500: err.append(f'solo se han probado {n} toques')
        n2, mal = await pg.evaluate(FIEL)
        err += mal
        if n2 < 1000: err.append(f'solo se han mirado {n2} cosas')
        await b.close()
    fin(err, f'{n} toques en la mesa: todos responden. {n2} cosas miradas: se ve lo que hay')
asyncio.run(main())

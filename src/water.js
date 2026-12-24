// Agua: el lago refleja de verdad lo que tiene encima; el río y la cascada comparten la misma óptica.
import { cerrado } from './hueco.js';
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { LAKE, RIVER, RES, DAM, ARROYO, land, resD } from './terrain.js';
import { clamp } from './util.js';
const NOISE = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 nd(vec2 x){vec2 i=floor(x),f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);float a=h(i),b=h(i+vec2(1,0)),c=h(i+vec2(0,1)),d=h(i+vec2(1,1));return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}`;
const HEAD = `varying vec3 w;varying vec2 u;uniform float t,n,fn,ff;uniform vec3 fc,sd;${NOISE}
vec3 sky(vec3 r){float y=clamp(r.y*1.4,0.,1.);float s=smoothstep(-.2,1.,-r.x)*.5+.5;vec3 d=mix(mix(vec3(1.,.6,.33),vec3(.95,.7,.5),1.-s),vec3(.2,.36,.6),pow(y,.6));return mix(d,mix(vec3(.1,.11,.22),vec3(.02,.03,.08),y),n);}`;
const V =
  'varying vec3 w;varying vec2 u;varying vec4 rp;uniform mat4 textureMatrix;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;u=uv;rp=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*p;}';
const LAKEF = `${HEAD}
varying vec4 rp;uniform sampler2D dm,tDiffuse;uniform float rk;uniform vec2 ds;
void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;float d=texture2D(dm,u).r*6.;if(d<.004)discard;vec2 p=w.xz;float q=1./(1.+D*.022);
vec3 a=nd(p*.42+vec2(t*.22,t*.13)),b=nd(p*1.15+vec2(-t*.35,t*.28)),c=nd(p*2.9+vec2(t*.6,-t*.5));vec2 g=(a.yz*.42*.32+b.yz*1.15*.1*q+c.yz*2.9*.028*q*q);vec3 N=normalize(vec3(-g.x*.62,1.,-g.y*.62));
float L=mix(1.,.13,n);vec3 sh=vec3(.24,.62,.58),dp=vec3(.018,.13,.21);vec3 col=mix(sh,dp,1.-exp(-d*.62))*L;
float ca=pow(1.-abs(nd(p*1.3+g*2.+t*.12).x-nd(p*1.3-t*.14+7.).x),14.);col+=ca*vec3(.5,.55,.42)*L*smoothstep(1.7,.15,d)*.55;
vec3 R=reflect(-v,N);R.y=abs(R.y);vec3 rf=sky(R);if(rk>.5){vec2 uvr=rp.xy/rp.w+N.xz*vec2(.055,.11)*(.5+.5*q);rf=texture2D(tDiffuse,clamp(uvr,.002,.998)).rgb;}
float F=.03+.97*pow(1.-max(dot(N,v),0.),4.2);F=clamp(F*.92,0.,.88);col=mix(col,rf,F*smoothstep(0.,.5,d+.12));
vec3 Hh=normalize(sd+v);col+=pow(max(dot(N,Hh),0.),380.)*mix(vec3(3.2,2.1,1.1),vec3(.7,.8,1.1),n);
vec2 du=ds;vec2 gd=vec2(texture2D(dm,u+vec2(du.x,0.)).r-texture2D(dm,u-vec2(du.x,0.)).r,texture2D(dm,u+vec2(0.,du.y)).r-texture2D(dm,u-vec2(0.,du.y)).r)*3.;float o=d/max(length(gd),.1);float e=nd(p*.9+t*.05).x,e2=nd(p*4.+t*.12).x;float ed=smoothstep(.55+e*.35,.1,o);float ph=fract(t*.09+e*.35);float wv=smoothstep(.055,.0,abs(o-(1.-ph)*2.6-.3)*.24)*smoothstep(0.,.25,ph)*smoothstep(1.,.7,ph)*smoothstep(.25,.6,e2);
float fo=clamp(ed*smoothstep(.2,.5,e2+ed*.4)+wv*.75,0.,1.);col=mix(col,mix(vec3(.95,.95,.92),vec3(.16,.2,.3),n),fo*.9);
float A=mix(.42,.985,1.-exp(-d*1.9));A=max(A,max(fo*.9,F));col=mix(col,fc,smoothstep(fn,ff,D));gl_FragColor=vec4(col,A);}`;
const RIVF = `${HEAD}
uniform float en;
void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;float s=u.y,k=(u.x-.5)*2.,E=abs(k);vec2 p=vec2(k*5.+nd(vec2(k*2.,s*.12)).x,s-t*1.9);
vec3 a=nd(p*vec2(.6,.34)),b=nd(p*vec2(1.7,.8)+3.),c=nd(p*vec2(4.,2.1));vec2 g=a.yz*.16+b.yz*.1+c.yz*.05/(1.+D*.05);vec3 N=normalize(vec3(-g.x*.7,1.,-g.y*.7));float L=mix(1.,.13,n);
float d=1.-E*E;vec3 col=mix(vec3(.26,.6,.56),vec3(.05,.27,.34),smoothstep(.1,.95,d))*L;col+=(b.x-.5)*.05*L;float F=.03+.8*pow(1.-max(dot(N,v),0.),4.);vec3 R=reflect(-v,N);R.y=abs(R.y);col=mix(col,sky(R),F);
vec3 Hh=normalize(sd+v);col+=min(.4,pow(max(dot(N,Hh),0.),220.)*2.)*mix(vec3(1.,.75,.5),vec3(.4,.5,.8),n);
float st=nd(vec2(k*7.,s*.55-t*1.05)).x,s2=nd(vec2(k*17.,s*1.3-t*2.5)).x;float sl=1.-abs(normalize(cross(dFdx(w),dFdy(w))).y);float fo=smoothstep(.74,.86,st*.72+s2*.38+E*.05)*.6;fo+=smoothstep(.02,.3,sl)*(.25+.75*smoothstep(.3,.65,s2*.6+st*.5));fo+=smoothstep(.72,.9,E+st*.14-.02)*smoothstep(.45,.8,s2)*.38;
col=mix(col,mix(vec3(.94,.95,.93),vec3(.15,.19,.28),n),clamp(fo,0.,.75+.2*smoothstep(.02,.3,sl))*(1.-.6*smoothstep(.75,1.,F)));col=mix(col,fc,smoothstep(fn,ff,D));gl_FragColor=vec4(col,(smoothstep(1.,.86,E)*.25+.75)*smoothstep(en,en-14.,s));}`;
const FALLF = `${HEAD}
void main(){vec3 v=cameraPosition-w;float D=length(v);float y=u.y,x=u.x;float a=nd(vec2(x*16.,y*.9+t*2.6)).x,b=nd(vec2(x*42.,y*2.2+t*4.6)).x,c=nd(vec2(x*7.,y*.35+t*1.7)).x;float k=a*.5+b*.28+c*.35;vec3 col=mix(vec3(.3,.6,.66),vec3(.96,.98,.98),smoothstep(.36,.72,k));col=mix(col,vec3(1.),smoothstep(.8,0.,y)*.7);col*=mix(1.,.17,n);col=mix(col,fc,smoothstep(fn,ff,D));float e=smoothstep(0.,.07,x+a*.05)*smoothstep(1.,.93,x-a*.05);gl_FragColor=vec4(col,e*(.72+.28*smoothstep(.3,.6,k)));}`;
/** Crea lago y río. strip dibuja cintas sobre una curva. */
export function waters(W, strip) {
  const w = 180,
    d = 110,
    x0 = LAKE.x - w / 2,
    z0 = LAKE.z - d / 2 - 2,
    k = 2,
    up = RIVER.S.filter(p => p.y > 0.2 && p.z > 50),
    rio = (x, z) => x < -10 && up.some(p => Math.hypot(p.x - x, p.z - z) < 5);
  const hondo = (x0, z0, w, d, y, no) => {
      const D = new Uint8Array(w * d * k * k);
      for (let j = 0; j < d * k; j++)
        for (let i = 0; i < w * k; i++) {
          const x = x0 + (i + 0.5) / k,
            z = z0 + (j + 0.5) / k;
          D[(d * k - 1 - j) * w * k + i] = no?.(x, z) ? 0 : clamp((y - land(x, z)) / 6) * 255;
        }
      const t = new THREE.DataTexture(D, w * k, d * k, THREE.RedFormat);
      t.magFilter = t.minFilter = THREE.LinearFilter;
      t.unpackAlignment = 1;
      t.needsUpdate = true;
      return t;
    },
    dm = hondo(x0, z0, w, d, 0, rio);
  const u = (W.wu = {
    t: { value: 0 },
    n: { value: 1 },
    fn: { value: 40 },
    ff: { value: 200 },
    fc: { value: W.scene.fog.color },
    sd: { value: new THREE.Vector3(-0.55, 0.42, 0.45).normalize() },
  });
  const L = (W.lake = new Reflector(new THREE.PlaneGeometry(w, d), {
    textureWidth: 1024,
    textureHeight: 576,
    clipBias: 0.02,
    multisample: 0,
    shader: {
      name: 'Lago',
      uniforms: {
        color: { value: null },
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        dm: { value: null },
        rk: { value: 1 },
        ds: { value: new THREE.Vector2(1 / w, 1 / d) },
        ...Object.fromEntries(Object.keys(u).map(k => [k, { value: null }])),
      },
      vertexShader: V,
      fragmentShader: LAKEF,
    },
  }));
  const mu = L.material.uniforms;
  for (const k in u) mu[k] = u[k];
  mu.dm.value = dm;
  L.material.transparent = true;
  L.material.depthWrite = false;
  L.rotation.x = -Math.PI / 2;
  L.position.set(x0 + w / 2, 0, z0 + d / 2);
  L.userData.live = true;
  L.renderOrder = 1;
  W.scene.add(L);
  // el reflejo se rehace cada dos fotogramas y sin hierba ni adornos menudos
  const refl = L.onBeforeRender;
  let f = 0;
  L.reflect = true;
  L.onBeforeRender = (r, s, c) => {
    mu.rk.value = L.reflect ? 1 : 0;
    if (L.reflect && (f++ % 2 === 0 || window.__hold)) cerrado(() => refl.call(L, r, s, c));
  };
  // embalse: la misma agua, sin el reflejo del pueblo
  {
    const rw = 52,
      rd = 44,
      rx = RES.x - rw / 2,
      rz = RES.z - rd / 2,
      m = new THREE.ShaderMaterial({
        uniforms: {
          ...u,
          dm: { value: hondo(rx, rz, rw, rd, RES.y, (x, z) => resD(x, z) > 1.04 || z > DAM.z + 1.2) },
          tDiffuse: { value: null },
          rk: { value: 0 },
          ds: { value: new THREE.Vector2(1 / rw, 1 / rd) },
        },
        vertexShader: V.replace('rp=textureMatrix*vec4(position,1.);', 'rp=vec4(0.);').replace('uniform mat4 textureMatrix;', ''),
        fragmentShader: LAKEF,
        transparent: true,
        depthWrite: false,
      }),
      o = new THREE.Mesh(new THREE.PlaneGeometry(rw, rd), m);
    o.rotation.x = -Math.PI / 2;
    o.position.set(RES.x, RES.y, RES.z);
    o.renderOrder = 1;
    W.scene.add(o);
  }
  const rm = new THREE.ShaderMaterial({
    uniforms: { ...u, en: { value: RIVER.S.findIndex(p => p.y < 0.2) + 4 } },
    vertexShader: V.replace('rp=textureMatrix*vec4(position,1.);', 'rp=vec4(0.);').replace('uniform mat4 textureMatrix;', ''),
    fragmentShader: RIVF,
    transparent: true,
    depthWrite: false,
  });
  strip(W, RIVER.S.slice(RIVER.k - 1, -8), -5.2, 5.2, 0.03, rm, { live: true });
  // el torrente del deshielo: la misma agua, más estrecha y sin fundido al final
  const tm = rm.clone();
  Object.assign(tm.uniforms, u, { en: { value: 1e6 } });
  for (const S of ARROYO.T) strip(W, S, -2.1, 2.1, 0.02, tm, { live: true });
}
export function fall(W, x, z, w, top, bot, sale = 1.7, giro = 0) {
  const H = top - bot + 0.6,
    g = new THREE.PlaneGeometry(w, H, 1, 12),
    P = g.attributes.position,
    U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) {
    P.setZ(i, Math.sqrt(Math.max(0, 0.5 - P.getY(i) / H)) * sale);
    U.setY(i, (P.getY(i) + H / 2) * 1);
  }
  const o = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      uniforms: W.wu,
      vertexShader: V.replace('rp=textureMatrix*vec4(position,1.);', 'rp=vec4(0.);').replace('uniform mat4 textureMatrix;', ''),
      fragmentShader: FALLF,
    }),
  );
  o.position.set(x, (top + bot) / 2, z);
  o.rotation.y = giro;
  W.scene.add(o);
  return o;
}

import * as T from './three.module.min.js';
import {DARK,PAL,HALLS,WORKS} from './data.js';
import {link,body,esc,openFilm} from './app.js';
const $=(s,r=document)=>r.querySelector(s),walk=$('#walk'),nav=$('.bar nav'),film=$('#film');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- النص ---------- */
const stops=[];
const add=(cls,html,o)=>{const s=document.createElement('section');s.className='stop '+cls;s.innerHTML=`<div class="in">${html}</div>`;walk.append(s);stops.push({el:s,...o})};
add('hero','<h1>قيّمة</h1><p>«قيّمة المعرض» هي من تختار أعماله وترتّبها. أنا قيّمة خادم الجامع، وهذا المعرض من أعمالي.</p><button class="go" data-next>ادخل المعرض</button>',{type:'gate',gate:1,h:0});
HALLS.forEach((H,h)=>{if(!h)return;
 if(h>1)add('hall',`<h2>${H.name}</h2><p>${H.lead}</p>`,{type:'gate',gate:h,h});
 WORKS.filter(w=>w.h===h).forEach(w=>add('work',`<h2>${esc(w.title)}</h2>${w.date?`<span class="d">${esc(w.date)}</span>`:''}${body(w)}${link(w)}${w.video?`<button class="go" data-film="${esc(w.id)}">شاهد الفيديو كاملًا</button>`:''}`,{type:'work',w,h}));
 });
add('end','<h2>ومشروعك القادم؟</h2><a class="mail" dir="ltr" href="mailto:qayemakh@gmail.com">qayemakh@gmail.com</a>',{type:'end',h:3});

/* ---------- المشهد ---------- */
let ren;try{ren=new T.WebGLRenderer({canvas:$('#stage'),antialias:true,powerPreference:'high-performance'})}catch(e){}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,900),TL=new T.TextureLoader();
const col=c=>new T.Color(c),basic=(c,o)=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide,...o});
scene.add(new T.HemisphereLight(0xffffff,0xffffff,2.7));const sun=new T.DirectionalLight(0xffffff,1);sun.position.set(-1,5,12);scene.add(sun);
const lam=c=>new T.MeshLambertMaterial({color:c,side:T.DoubleSide}),darkM=lam(DARK),lightM=HALLS.map(h=>lam(PAL.light));
// قوس أبلق: حجارة متناوبة داكنة وفاتحة
function ablaq(r,spring,t,depth,n,course,light){const A=[[],[]],poly=p=>new T.Shape(p.map(a=>new T.Vector2(...a)));
 const rows=Math.max(1,Math.round(spring/course)),ch=spring/rows;
 for(let i=0;i<rows;i++)for(const s of[-1,1])A[(rows-i)%2].push(poly([[s*r,i*ch],[s*(r+t),i*ch],[s*(r+t),(i+1)*ch],[s*r,(i+1)*ch]]));
 for(let i=0;i<n;i++){const a=Math.PI*i/n,b=Math.PI*(i+1)/n,p=[],k=6;
  for(let j=0;j<=k;j++){const x=a+(b-a)*j/k;p.push([r*Math.cos(x),spring+r*Math.sin(x)])}
  for(let j=k;j>=0;j--){const x=a+(b-a)*j/k;p.push([(r+t)*Math.cos(x),spring+(r+t)*Math.sin(x)])}
  A[i%2].push(poly(p))}
 const g=new T.Group();[light,darkM].forEach((m,i)=>{const e=new T.ExtrudeGeometry(A[i],{depth,bevelEnabled:false,curveSegments:1});e.translate(0,0,-depth/2);g.add(new T.Mesh(e,m))});return g}
function lunette(text,r,color){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle=DARK;x.fillRect(0,0,1024,512);
 x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';x.direction='rtl';let f=230;do{f-=6;x.font=f+'px Rakkas'}while(x.measureText(text).width>740);x.fillText(text,512,330);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 const s=new T.Shape();s.absarc(0,0,r,0,Math.PI);const g=new T.ShapeGeometry(s,40),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+r)/(2*r),p.getY(i)/r);
 return new T.Mesh(g,basic('#fff',{map:t}))}
function board(lines,color){const c=document.createElement('canvas');c.width=1126;c.height=706;const x=c.getContext('2d');lines.forEach((l,i)=>{x.fillStyle=i%2?DARK:'#fff';x.fillRect(0,i*706/4,1126,177);x.fillStyle=i%2?color:DARK;x.font='104px Rakkas';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText(l,563,(i+.52)*706/4)});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const blob=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(13,56,67,.5)');g.addColorStop(1,'rgba(13,56,67,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
const mirror=o=>{const m=o.clone();m.scale.y*=-1;return m};
const gates=[],floors=[],groups=[];let portrait=false;
function build(){
 HALLS.forEach((H,h)=>{
  const f=new T.Mesh(new T.PlaneGeometry(1,1),basic(H.floor,{transparent:true,opacity:.84}));f.rotation.x=-Math.PI/2;f.renderOrder=1;scene.add(f);floors.push(f);
  {const g=new T.Group(),last=h===3,R=3.1,S=4.2;
   const s=new T.Shape([[-200,0],[200,0],[200,120],[-200,120]].map(a=>new T.Vector2(...a)));
   if(!last){const o=new T.Path();o.moveTo(R,0);o.lineTo(R,S);o.absarc(0,S,R,0,Math.PI);o.lineTo(-R,0);o.closePath();s.holes.push(o)}
   const wall=new T.Mesh(new T.ShapeGeometry(s,40),basic(H.wall));
   g.add(wall);const a=ablaq(R,S,1.5,1.3,13,.95,lightM[h]);a.position.z=.3;g.add(a);
   if(last){const sh=new T.Shape();sh.moveTo(R,0);sh.lineTo(R,S);sh.absarc(0,S,R,0,Math.PI);sh.lineTo(-R,0);const d=new T.Mesh(new T.ShapeGeometry(sh,40),basic(DARK));d.position.z=.05;g.add(d);const l=lunette('مكان مشروعك',R,PAL.gold);l.position.set(0,S-1.6,.1);g.add(l)}
   const m=mirror(a);g.add(m);scene.add(g);gates.push(g)}});
 stops.forEach(s=>{if(s.type!=='work')return;const w=s.w,H=HALLS[s.h],tall=w.video&&!w.wide,W=tall?2.7:4.6,I=tall?W*16/9:w.wide?W*9/16:W*706/1126,r=W/2+.12,base=tall?.15:.75,S=base+I+.12;
  const g=new T.Group();g.add(ablaq(r,S,tall?.55:.7,.7,tall?11:13,tall?.5:.56,lightM[s.h]));
  const back=new T.Mesh(new T.PlaneGeometry(2*r,S),basic(DARK));back.position.set(0,S/2,-.12);g.add(back);
  const l=lunette(w.title,r,PAL.gold);l.position.set(0,S,-.12);g.add(l);
  const mat=basic(w.items?'#fff':H.floor);s.mat=mat;if(w.items)mat.map=board(w.items.slice(0,4).map(x=>x.t),PAL.gold)
  const im=new T.Mesh(new T.PlaneGeometry(W,I),mat);im.position.set(0,base+I/2,.0);g.add(im);s.pic=im;
  const m=mirror(g),all=new T.Group();all.add(g,m);
  const sh=new T.Mesh(new T.PlaneGeometry(W*1.9,3.4),new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.01;sh.renderOrder=2;all.add(sh);
  scene.add(all);s.g=all;s.W=W+1.7;s.H=S+r+.8});
}
function load(s){if(!s||!s.w||s.loaded||s.w.items)return;s.loaded=1;const set=t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;s.mat.map=t;s.mat.color.set('#fff');s.mat.needsUpdate=true;dirty=true};TL.load(s.w.poster||s.w.img,set)}
const tan=Math.tan(Math.PI/8);
function layout(){const vw=innerWidth,vh=innerHeight,asp=vw/vh;portrait=asp<=1;
 ren.setPixelRatio(Math.min(devicePixelRatio,portrait?2:1.75));ren.setSize(vw,vh,false);cam.aspect=asp;
 // إزاحة المشهد ليبقى مكان للنص
 if(portrait)cam.setViewOffset(vw,vh,0,0,vw,vh);else cam.setViewOffset(vw,vh,0,0,vw,vh);
 const ang=portrait?.27:.5,X=portrait?4.3:4.4,gap=portrait?19:11;let z=0,side=1,h=0;
 const ends=[];
 stops.forEach((s,i)=>{
  if(s.type==='gate'){z-=i?(portrait?36:16):0;ends[s.gate-1]=z;s.pos=new T.Vector3(0,3,z+(portrait?27:13.5));s.look=new T.Vector3(0,3,z);s.off=portrait?[0,-.235]:[.23,0];s.gz=z;z-=portrait?6:2}
  else if(s.type==='work'){z-=gap;side*=-1;const g=s.g;g.position.set(side*X,0,z);g.rotation.y=-side*ang;
   const d=portrait?Math.max(s.W/(2*tan*asp*.97),s.H/(2*tan*.5)):Math.max(s.W/(2*tan*asp*.56),s.H/(2*tan*.86));
   const n=new T.Vector3(-side*Math.sin(ang),0,Math.cos(ang)),c=new T.Vector3(side*X,s.H/2-.15,z);
   s.pos=c.clone().addScaledVector(n,d);s.look=c;s.off=portrait?[0,.2]:[.18,0]}
  else{z-=portrait?36:18;ends[3]=z;s.pos=new T.Vector3(0,3,z+(portrait?27:13));s.look=new T.Vector3(0,3,z);s.off=portrait?[0,-.235]:[.25,0]}
  const m=new T.Matrix4().lookAt(s.pos,s.look,new T.Vector3(0,1,0));s.q=new T.Quaternion().setFromRotationMatrix(m)});
 gates.forEach((g,i)=>g.position.z=ends[i]);
 let from=80;floors.forEach((f,i)=>{const to=ends[i];f.scale.set(400,from-to,1);f.position.set(0,0,(from+to)/2);from=to});
 layout.ends=ends;dirty=true}
let dirty=true,cur=null,active=-1,mx=0,my=0,sx=0,sy=0,playing=null;
const ease=t=>{t=Math.min(1,Math.max(0,(t-.16)/.68));return t*t*(3-2*t)};
const seg=()=>stops[1].el.offsetTop-stops[0].el.offsetTop;
function setActive(i){if(i===active)return;active=i;stops.forEach((s,j)=>s.el.classList.toggle('on',j===i));
 for(let j=i-1;j<=i+3;j++)load(stops[j]);
 if(playing){playing.v.pause();playing=null}
 const s=stops[i];if(s&&s.w&&s.w.video&&!calm&&!navigator.connection?.saveData){if(!s.v){const v=document.createElement('video');Object.assign(v,{src:s.w.video,muted:true,loop:true,playsInline:true,preload:'auto'});s.v=v}
  s.v.play().then(()=>{if(!s.vt){s.vt=new T.VideoTexture(s.v);s.vt.colorSpace=T.SRGBColorSpace}s.mat.map=s.vt;s.mat.color.set('#fff');s.mat.needsUpdate=true}).catch(()=>{});playing=s}}
const P=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(),Q2=new T.Quaternion();let lastH=-1,lastT=0;
function frame(now){requestAnimationFrame(frame);if(document.body.classList.contains('flat')||document.hidden||!stops[0].pos)return;
 const dt=Math.min(.2,(now-lastT)/1000);lastT=now;const target=Math.min(stops.length-1,Math.max(0,scrollY/seg()));
 if(cur===null||calm)cur=calm?Math.round(target):target;const before=cur;cur+=(target-cur)*(1-Math.exp(-dt*7));if(calm)cur=Math.round(target);if(Math.abs(target-cur)<.0004)cur=target;
 sx+=(mx-sx)*.06;sy+=(my-sy)*.06;const still=before===cur&&Math.abs(mx-sx)+Math.abs(my-sy)<.002&&!playing&&!dirty;
 const near=Math.round(cur);if(near!==frame.n){frame.n=near;nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',+b.dataset.h===stops[near].h))}setActive(Math.abs(cur-near)<.27?near:-1);if(still)return;dirty=false;
 const i=Math.min(stops.length-2,Math.floor(cur)),t=ease(cur-i),a=stops[i],b=stops[i+1];
 P.lerpVectors(a.pos,b.pos,t);Q.slerpQuaternions(a.q,b.q,t);const ox=a.off[0]+(b.off[0]-a.off[0])*t,oy=a.off[1]+(b.off[1]-a.off[1])*t;
 E.set(-sy*.02,-sx*.045,0);Q2.setFromEuler(E);cam.position.copy(P);cam.position.x+=sx*.35;cam.quaternion.copy(Q).multiply(Q2);
 const vw=innerWidth,vh=innerHeight;cam.setViewOffset(vw,vh,ox*vw,oy*vh,vw,vh);
 const en=layout.ends,h=P.z>en[0]?0:P.z>en[1]?1:P.z>en[2]?2:3;
 if(h!==lastH){lastH=h;scene.background=col(HALLS[h].wall);document.documentElement.style.setProperty('--hall',HALLS[h].wall);gates.forEach((g,k)=>g.visible=k>=h)}
 ren.render(scene,cam)}
/* ---------- التنقل ---------- */
const go=(i,smooth=true)=>scrollTo({top:Math.min(stops.length-1,Math.max(0,i))*seg(),behavior:smooth&&!calm?'smooth':'auto'});
const firstOf=h=>stops.findIndex(s=>h===1?s.w&&s.h===1:s.type==='gate'&&s.gate===h);
walk.onclick=e=>{const b=e.target.closest('[data-film]');if(b){playing?.v.pause();openFilm(b.dataset.film)};if(e.target.closest('[data-next]'))go(1)};
film.addEventListener('close',()=>{if(playing)playing.v.play()});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!calm){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}});
addEventListener('keydown',e=>{if(document.body.classList.contains('flat')||film.open)return;const d={ArrowLeft:1,ArrowRight:-1}[e.key];if(d){e.preventDefault();go(Math.round(scrollY/seg())+d)}});
let lw=0;addEventListener('resize',()=>{if(!ren)return;if(portrait&&innerWidth===lw&&innerWidth<innerHeight)return;lw=innerWidth;layout()});
/* ---------- البدء ---------- */
export const ok=!!ren;
let built=false;
export async function enter(h){
 if(!built){await Promise.race([Promise.all([document.fonts.load('80px Rakkas','قيّمة'),document.fonts.load('80px Rakkas','GF')]),new Promise(r=>setTimeout(r,4000))]);build();built=true;requestAnimationFrame(frame)}
 lw=innerWidth;layout();active=-1;cur=null;frame.n=-1;lastH=-1;goHall(h)}
export function goHall(h){const i=h>0?firstOf(h):0;cur=i?i-.9:null;go(i,false)}
export function leave(){if(playing){playing.v.pause();playing=null}active=-1}

import {PAL,HALLS,WORKS} from './data.js';
const $=(s,r=document)=>r.querySelector(s),list=$('#list'),nav=$('.bar nav'),mode=$('#mode'),film=$('#film'),root=document.documentElement;
const q=new URLSearchParams(location.search),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(max-width:820px),(max-height:520px)').matches;
for(const k of['stone','light','ink','gold'])root.style.setProperty('--'+k,PAL[k]);
root.style.setProperty('--hall',PAL.walls[0]);$('meta[name=theme-color]').content=PAL.walls[0];
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const url=u=>/^https?:\/\//i.test(u)?esc(u):'';
export const link=w=>(url(w.link)?`<a class="go" href="${url(w.link)}">${esc(w.linkText||'فتح المشروع')}</a>`:'')+(w.file?`<a class="go" href="${esc(w.file)}">عرض الملف</a>`:'');
export const body=w=>w.items?`<ul>${w.items.map(x=>`<li><b>${esc(x.t)}:</b> ${x.links?x.links.map(l=>`<a href="${url(l[1])}">${esc(l[0])}</a>`).join('، و')+'.':esc(x.p)}</li>`).join('')}</ul>`:w.text?`<p>${esc(w.text)}</p>`:'';
export const openFilm=id=>{const w=WORKS.find(x=>x.id===id),v=$('video',film);film.classList.toggle('wide',!!w.wide);v.src=w.video;v.poster=w.poster;film.showModal();v.play().catch(()=>{})};
$('.x',film).onclick=()=>film.close();film.onclick=e=>{if(e.target===film)film.close()};film.addEventListener('close',()=>$('video',film).pause());
// رأس القوس الأبلق مع اسم العمل
const top=(t,n)=>{let p='';const c=(r,a)=>`${(100+r*Math.cos(a)).toFixed(2)} ${(100-r*Math.sin(a)).toFixed(2)}`;
 for(let i=0;i<n;i++){const a=Math.PI*i/n,b=Math.PI*(i+1)/n;p+=`<path fill="var(--${i%2?'stone':'light'})" d="M${c(100,a)}A100 100 0 0 0 ${c(100,b)}L${c(78,b)}A78 78 0 0 1 ${c(78,a)}Z"/>`}
 const f=Math.min(27,200/Math.max(5,t.length)*1.5);
 return `<svg viewBox="0 0 200 100.3" aria-hidden="true"><path fill="var(--stone)" d="M22 100.3A78 78 0 0 1 178 100.3Z"/>${p}<text x="100" y="74" text-anchor="middle" direction="rtl" font-size="${f}" fill="var(--gold)">${esc(t)}</text></svg>`};
const arch=(t,inner,n=13)=>`<div class="arch">${top(t,n)}<div class="jamb">${inner}</div></div>`;
const art=w=>arch(w.title,w.video?`<button type="button" class="play" data-film="${esc(w.id)}" aria-label="تشغيل فيديو ${esc(w.title)}"><img src="${esc(w.poster)}" ${w.wide?'width="960" height="540"':'width="540" height="960"'} loading="lazy" alt=""></button>`:w.img?`<img src="${esc(w.img)}" width="1126" height="706" loading="lazy" alt="${esc(w.title)}">`:`<div class="names">${(w.items||[]).slice(0,4).map(x=>`<span>${esc(x.t)}</span>`).join('')}</div>`,w.video&&!w.wide?11:13);
const mail='<a class="mail" dir="ltr" href="mailto:qayemakh@gmail.com">qayemakh@gmail.com</a>';
list.innerHTML=`<header style="background:${PAL.walls[0]}"><div><h1>قيّمة</h1><p>«قيّمة المعرض» هي من تختار أعماله وترتّبها. أنا قيّمة خادم الجامع، وهذا المعرض من أعمالي.</p>${mail}</div></header>`+
HALLS.map((H,h)=>h?`<section id="l${h}" class="${h===2?'films':''}" style="background:${H.wall}"><h2>${H.name}</h2><p class="lead">${H.lead}</p><div class="grid">${WORKS.filter(w=>w.h===h).map(w=>`<article class="item${w.video&&!w.wide?' tall':''}">${art(w)}<h3>${esc(w.title)}</h3>${w.date?`<span class="d">${esc(w.date)}</span>`:''}${body(w)}${link(w)}</article>`).join('')}</div></section>`:'').join('')+
`<footer><h2>ومشروعك القادم؟</h2>${mail}</footer>`;
list.addEventListener('click',e=>{const b=e.target.closest('[data-film]');if(b)openFilm(b.dataset.film)});
HALLS.forEach((H,h)=>{if(!h)return;const b=document.createElement('button');b.type='button';b.textContent=H.name;b.dataset.h=h;nav.append(b)});
let tour=null,flat=true;
const jump=h=>h>0?$('#l'+h).scrollIntoView({behavior:calm?'auto':'smooth'}):scrollTo(0,0);
function showFlat(h){flat=true;document.body.classList.add('flat');list.hidden=false;mode.textContent='جولة ثلاثية الأبعاد';tour?.leave();nav.querySelectorAll('button').forEach(b=>b.removeAttribute('aria-current'));scrollTo(0,0);if(h>0){const g=()=>$('#l'+h).scrollIntoView();g();document.fonts.ready.then(()=>{if(flat)g()})}}
async function showTour(h){mode.disabled=true;try{tour??=await import('./gallery.js');if(!tour.ok)throw 0;
 flat=false;document.body.classList.remove('flat');list.hidden=true;mode.textContent=phone?'صفحة عادية':'كل الأعمال في صفحة';await tour.enter(h);mode.disabled=false}catch(e){showFlat(h);mode.hidden=true}}
mode.onclick=()=>flat?showTour(0):showFlat(0);
nav.onclick=e=>{const h=+e.target.dataset?.h;if(h)flat?jump(h):tour.goHall(h)};
history.scrollRestoration='manual';
const h0=Math.max(0,HALLS.findIndex(h=>h.key===q.get('show'))),view=q.get('view');
if(view==='list'||(phone||calm)&&view!=='tour')showFlat(h0);else{showFlat(0);showTour(h0)}

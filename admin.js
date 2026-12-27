import {PALETTES} from './palettes.js';
const $=s=>document.querySelector(s),el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const gh=location.hostname.endsWith('.github.io'),OWNER=gh?location.hostname.split('.')[0]:'valuekh96-collab',REPO=gh?location.pathname.split('/')[1]:'qayema-portfolio';
const KEY='qayema-admin-token',API=`https://api.github.com/repos/${OWNER}/${REPO}`,SEC={systems:'أنظمة وأتمتة',video:'فيديو وإعلانات',design:'تصميم'};
let token=localStorage.getItem(KEY),site=null,editing=null,media=null,busy=false;const fresh={};
$('#rn').textContent=REPO;
let mt;const say=(t,bad)=>{const m=$('#msg');clearTimeout(mt);m.textContent=t;m.className=bad?'bad':'';m.hidden=!t;if(t&&!bad&&!busy)mt=setTimeout(()=>m.hidden=true,9000)};
async function api(path,o={}){let r;try{r=await fetch(API+path,{cache:'no-store',...o,headers:{Accept:o.raw?'application/vnd.github.raw+json':'application/vnd.github+json',Authorization:'Bearer '+token,...(o.body?{'Content-Type':'application/json'}:{})}})}catch{throw Error('تعذّر الاتصال بالإنترنت. لم يُحفظ شيء، جرّبي مرة أخرى.')}
 if(!r.ok){const e=Error(r.status===401?'رمز الوصول غير صحيح أو انتهت صلاحيته. ألغي ربط الجهاز ثم اربطيه برمز جديد.':r.status===403||r.status===404?'الرمز لا يملك إذن تعديل المعرض. تأكدي من اختيار المستودع وإذن Contents.':'لم يُحفظ التغيير (خطأ '+r.status+'). جرّبي مرة أخرى.');e.status=r.status;throw e}return r.json()}
const read=sha=>api('/contents/site.json?ref='+sha,{raw:1});
const head=async()=>(await api('/git/ref/heads/main')).object.sha;
const b64=b=>new Promise((y,n)=>{const r=new FileReader();r.onload=()=>y(r.result.split(',')[1]);r.onerror=n;r.readAsDataURL(b)});
// كل حفظ يقرأ آخر نسخة أولًا، ثم يكتب الملفات والبيانات معًا في خطوة واحدة
async function save(msg,change,files=[]){if(busy)return false;busy=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);say('جارٍ الحفظ، لا تغلقي الصفحة…');
 try{const tree=[];for(const f of files)tree.push({path:f.path,mode:'100644',type:'blob',sha:(await api('/git/blobs',{method:'POST',body:JSON.stringify({content:await b64(f.blob),encoding:'base64'})})).sha});
  for(let n=0;;n++){const h=await head(),old=await read(h),next=structuredClone(old);change(next);
   const paths=s=>s.works.flatMap(w=>[w.img,w.video,w.poster,w.file]).filter(Boolean),keep=new Set(paths(next));
   const gone=[...new Set(paths(old))].filter(p=>!keep.has(p)).map(path=>({path,mode:'100644',type:'blob',sha:null}));
   const base=(await api('/git/commits/'+h)).tree.sha;
   const t=await api('/git/trees',{method:'POST',body:JSON.stringify({base_tree:base,tree:[...tree,...gone,{path:'site.json',mode:'100644',type:'blob',content:JSON.stringify(next,null,1)}]})});
   const c=await api('/git/commits',{method:'POST',body:JSON.stringify({message:msg,tree:t.sha,parents:[h]})});
   try{await api('/git/refs/heads/main',{method:'PATCH',body:JSON.stringify({sha:c.sha})})}catch(e){if(e.status===422&&n<2)continue;throw e}
   site=next;break}
  busy=false;say('حُفظ. يظهر التغيير للزوار خلال دقيقتين تقريبًا.');return true}
 catch(e){busy=false;say(e.message,true);return false}
 finally{document.querySelectorAll('button').forEach(b=>b.disabled=false);if(site)draw()}}
/* ---------- العرض ---------- */
function draw(){$('#pals').replaceChildren(...Object.entries(PALETTES).map(([k,p])=>{const b=el('button',{type:'button'},el('i'),p.name);b.firstChild.style.background=`linear-gradient(90deg,${p.walls[0]} 46%,${p.stone} 46% 66%,${p.light} 66% 82%,${p.gold} 82%)`;b.setAttribute('aria-pressed',site.palette==k);b.onclick=()=>site.palette!=k&&save('Palette '+k,s=>{s.palette=+k});return b}));
 $('#items').replaceChildren(...Object.entries(SEC).flatMap(([k,n])=>{const ws=site.works.filter(w=>w.section===k);return[el('h3',{textContent:n}),ws.length?el('ul',{},...ws.map((w,i)=>{const src=w.poster||w.img,act=(t,f,c='q',off)=>el('button',{type:'button',textContent:t,className:c,onclick:f,disabled:!!off});
  const swap=d=>save('Reorder',s=>{const a=s.works,x=a.findIndex(v=>v.id===w.id),y=a.findIndex(v=>v.id===ws[i+d].id);if(x>=0&&y>=0)[a[x],a[y]]=[a[y],a[x]]});
  return el('li',{},src?el('img',{className:'th',src:fresh[src]||src,alt:''}):el('span',{className:'th'}),el('div',{},el('b',{textContent:w.title}),el('span',{textContent:w.date||''})),
   el('div',{className:'b'},act('أعلى',()=>swap(-1),'q',!i),act('أسفل',()=>swap(1),'q',i===ws.length-1),...(w.items?[]:[act('تعديل',()=>edit(w))]),act('حذف',()=>confirm(`حذف «${w.title}» من المعرض؟`)&&save('Remove '+w.id,s=>{s.works=s.works.filter(v=>v.id!==w.id)}),'no')))})):el('p',{textContent:'لا توجد مشاريع في هذا القسم.'})]}))}
/* ---------- الوسائط ---------- */
const toBlob=(c,q=.86)=>new Promise(y=>c.toBlob(y,'image/jpeg',q));
const cover=(x,s,sw,sh,W,H,top)=>{const k=Math.max(W/sw,H/sh);x.drawImage(s,(W-sw*k)/2,top?0:(H-sh*k)/2,sw*k,sh*k)};
async function image(file){const b=await createImageBitmap(file).catch(()=>{throw Error('تعذّر فتح هذه الصورة. جرّبي JPG أو PNG.')}),W=1400,H=878,c=el('canvas',{width:W,height:H}),x=c.getContext('2d'),a=b.width/b.height;x.fillStyle='#fff';x.fillRect(0,0,W,H);
 if(a>1.25&&a<2.1)cover(x,b,b.width,b.height,W,H,a<W/H);else{x.filter='blur(40px)';cover(x,b,b.width,b.height,W,H);x.filter='none';const k=Math.min(W*.94/b.width,H*.94/b.height);x.drawImage(b,(W-b.width*k)/2,(H-b.height*k)/2,b.width*k,b.height*k)}
 return{kind:'image',img:await toBlob(c)}}
async function video(file){if(file.size>40*1048576)throw Error('حجم الفيديو أكبر من 40 ميغابايت. صدّريه بجودة أقل ثم ارفعيه.');
 const v=el('video',{muted:true,playsInline:true,preload:'auto',src:URL.createObjectURL(file)});
 await new Promise((y,n)=>{v.onloadeddata=y;v.onerror=()=>n(Error('تعذّر تشغيل هذا الفيديو. صدّريه بصيغة MP4 (H.264).'))});if(!v.videoWidth)throw Error('تعذّر تشغيل هذا الفيديو. صدّريه بصيغة MP4 (H.264).');
 const m={kind:'video',file,v,wide:v.videoWidth>v.videoHeight};await shot(m,.05);return m}
async function shot(m,p){await new Promise(y=>{m.v.onseeked=y;m.v.currentTime=Math.max(.05,m.v.duration*p*.98)});const[W,H]=m.wide?[960,540]:[540,960],c=el('canvas',{width:W,height:H});cover(c.getContext('2d'),m.v,m.v.videoWidth,m.v.videoHeight,W,H);m.img=await toBlob(c)}
const preview=b=>$('#prev').replaceChildren(...(b?[el('img',{src:typeof b==='string'?b:URL.createObjectURL(b),alt:'معاينة'})]:[]));
$('#media').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('#save').disabled=true;say('جارٍ تجهيز الملف…');try{media=f.type.startsWith('video/')?await video(f):await image(f);preview(media.img);$('#cov').hidden=media.kind!=='video';$('#at').value=5;say('')}catch(x){media=null;e.target.value='';$('#cov').hidden=true;preview(editing&&(editing.poster||editing.img));say(x.message,true)}$('#save').disabled=false};
$('#at').onchange=async e=>{if(media?.v){await shot(media,e.target.value/100);preview(media.img)}};
$('#pdf').onchange=e=>$('#pn').textContent=e.target.files[0]?.name||'';
/* ---------- النموذج ---------- */
const F=$('#f');
function reset(){editing=null;media=null;F.reset();preview();$('#cov').hidden=true;$('#pn').textContent='';$('#ft').textContent='إضافة مشروع';$('#save').textContent='إضافة إلى المعرض';$('#cancel').hidden=true}
function edit(w){reset();editing=w;for(const k of['title','section','text','date','link'])F.elements[k].value=w[k]||'';const s=w.poster||w.img;preview(fresh[s]||s);$('#pn').textContent=w.file?'يوجد ملف مرفوع':'';$('#ft').textContent='تعديل مشروع';$('#save').textContent='حفظ التعديل';$('#cancel').hidden=false;$('#edit').scrollIntoView({behavior:'smooth'})}
$('#cancel').onclick=reset;
F.onsubmit=async e=>{e.preventDefault();if(!editing&&!media)return say('ارفعي صورة أو فيديو للمشروع أولًا.',true);
 const link=F.elements.link.value.trim();if(link&&!/^https?:\/\//i.test(link))return say('يجب أن يبدأ الرابط بـ https://',true);
 const stamp='p'+Date.now().toString(36),was=editing,id=was?.id||stamp,pdf=$('#pdf').files[0],files=[],set={section:F.elements.section.value};if(pdf&&pdf.size>20*1048576)return say('حجم ملف PDF أكبر من 20 ميغابايت.',true);
 for(const k of['title','text','date'])set[k]=F.elements[k].value.trim();set.link=link;if(link!==(was?.link||''))set.linkText='';
 if(media){const p=media.kind==='video';Object.assign(set,{img:'',video:'',poster:'',wide:false});if(p){set.video=`vid/${stamp}.mp4`;set.poster=`vid/${stamp}.jpg`;set.wide=media.wide;files.push({path:set.video,blob:media.file})}else set.img=`img/${stamp}.jpg`;const q=set.poster||set.img;files.push({path:q,blob:media.img});fresh[q]=URL.createObjectURL(media.img)}
 if(pdf){set.file=`files/${stamp}.pdf`;files.push({path:set.file,blob:pdf})}
 const ok=await save(was?'Edit '+id:'Add '+id,s=>{let w=s.works.find(v=>v.id===id);if(was&&!w)throw Error('هذا المشروع حُذف من جهاز آخر.');const moved=w&&w.section!==set.section;if(!w)w={id};Object.assign(w,set);for(const k in w)if(w[k]===''||w[k]===false)delete w[k];if(!was||moved)s.works=[w,...s.works.filter(v=>v.id!==id)]},files);if(ok)reset()};
/* ---------- الربط ---------- */
async function open(){try{site=await read(await head());$('#login').hidden=true;$('#app').hidden=false;draw();say('');return true}catch(e){$('#login').hidden=false;$('#app').hidden=true;say(e.message,true);return false}}
$('#lf').onsubmit=async e=>{e.preventDefault();token=$('#tok').value.trim();if(await open()){localStorage.setItem(KEY,token);$('#tok').value=''}else token=null};
$('#out').onclick=()=>{localStorage.removeItem(KEY);location.reload()};
if(token)open();else $('#login').hidden=false;

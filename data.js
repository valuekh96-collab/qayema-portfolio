// اللوحات: stone حجر داكن ولوحات، light حجر فاتح، ink نص على الجدار، gold نص داخل القوس
// تُدار المشاريع واللوحة المختارة من admin.html وتُحفظ في site.json
import {PALETTES} from './palettes.js';
const site=await fetch('site.json',{cache:'no-cache'}).then(r=>r.json());
const id=new URLSearchParams(location.search).get('p')||site.palette;
export const PID=PALETTES[id]?+id:1,PAL=PALETTES[PID],DARK=PAL.stone;
const shade=(h,k=.93)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
export const HALLS=[{key:'entry'},{key:'systems',name:'أنظمة وأتمتة',lead:'تطبيقات ولوحات بيانات تختصر العمل اليدوي.'},{key:'video',name:'فيديو وإعلانات',lead:'أعمال كاملة، من السيناريو إلى المونتاج.'},{key:'design',name:'تصميم',lead:'هويات ومشاهد وواجهات.'}].map((h,i)=>({...h,wall:PAL.walls[i],floor:shade(PAL.walls[i])}));
export const WORKS=site.works.map(w=>({...w,h:HALLS.findIndex(h=>h.key===w.section)})).filter(w=>w.h>0);

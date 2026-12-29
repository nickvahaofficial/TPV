'use strict';
const Core=(()=>{
const urgency=['🔴','🟡','🟢'], states=['☐','🚧','☑','→','✕'], today=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function make(title,t={}){return {id:crypto.randomUUID(),title,group:'Входящие',next:'',note:'',urg:1,key:false,status:0,plan:'',due:'',wait:'',review:'',dep:'',done:'',moves:0,steps:[],log:[],reward:'',minutes:25,...t}}
function valid(d){
 if(!d||d.format!==1||!Array.isArray(d.tasks)||d.tasks.length>5000)throw Error('Нужен экспорт TPV версии 1');
 const ids=new Map(), dates=new Set();let active=0;
 for(const t of d.tasks){
 if(!t||!['id','title','next','note','group','plan','due','wait','review','dep','done','reward'].every(k=>typeof t[k]==='string')||!t.title.trim()||!t.group.trim()||!/^[a-zA-Z0-9-]{1,80}$/.test(t.id)||ids.has(t.id)||!Number.isInteger(t.status)||!states[t.status]||!Number.isInteger(t.urg)||!urgency[t.urg]||typeof t.key!=='boolean'||!Number.isInteger(t.moves)||t.moves<0||!Number.isInteger(t.minutes)||t.minutes<1||t.minutes>480||!Array.isArray(t.steps)||!t.steps.every(x=>x&&typeof x.name==='string'&&typeof x.ok==='boolean')||!Array.isArray(t.log)||!t.log.every(x=>typeof x==='string'))throw Error('Проверь поля и уникальность задач');
 for(const s of [t.plan,t.due,t.review,t.done])if(s&&(!/^\d{4}-\d\d-\d\d$/.test(s)||today(new Date(s+'T12:00:00'))!==s))throw Error('Некорректная дата');
 ids.set(t.id,t);if(t.status===1&&++active>1)throw Error('Сначала поставь текущую задачу на паузу');
 if(t.plan&&t.status!==4){if(dates.has(t.plan))throw Error('На эту дату уже выбрана главная задача');dates.add(t.plan)}
 }
 // Every task has at most one predecessor. Reuse verified paths without recursion.
 const verified=new Set();
 for(const t of d.tasks){
  if(!verified.has(t.id)){
   const path=new Set();
   let k=t.id;
   while(k&&!verified.has(k)){
    if(!ids.has(k)||path.has(k))throw Error('Проверь связи — цикл или отсутствующая задача');
    path.add(k);
    k=ids.get(k).dep;
   }
   for(const id of path)verified.add(id);
  }
  if(t.status===1&&blocked(t,d.tasks))throw Error('Сначала разреши зависимость или убери ожидание')
 }
 if(new TextEncoder().encode(JSON.stringify(d)).length>1800000)throw Error('Слишком большой объём данных');
 return d
}
function blocked(t,list){return Boolean(t.wait||t.dep&&list.find(x=>x.id===t.dep)?.status!==2)}
const open=t=>![2,4].includes(t.status);
function queue(list,day=today()){return list.filter(t=>open(t)&&!blocked(t,list)).sort((a,b)=>{
 const rank=t=>t.status===1?0:t.due&&t.due<=day?1:t.plan===day?2:t.plan&&t.plan>day?9:3+t.urg*2+Number(!t.key);
 return rank(a)-rank(b)||(a.due||'9999').localeCompare(b.due||'9999')
}).filter(t=>t.status===1||!t.plan||t.plan<=day||t.due&&t.due<=day)}
function change(t,status,date=today()){let u={...t,status,done:status===2?date:'',log:[...t.log,date+' · '+states[status]].slice(-80)};if(status===3){u.plan='';u.moves++}return u}
return {make,valid,blocked,open,queue,change,today,states,urgency}
})();
if(typeof module!=='undefined')module.exports=Core;

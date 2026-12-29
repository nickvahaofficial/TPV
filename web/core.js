'use strict';
const Core=(()=>{
const urgency=['🔴','🟡','🟢'], states=['☐','🚧','☑','→','✕','Ⅱ'], today=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function make(title,t={}){return {id:crypto.randomUUID(),title,group:'Входящие',next:'',note:'',urg:1,key:false,status:0,plan:'',due:'',wait:'',review:'',dep:'',done:'',moves:0,steps:[],log:[],reward:'',minutes:25,...t}}
function valid(d){
 if(!d||d.format!==1||!Array.isArray(d.tasks)||d.tasks.length>5000)throw Error('Нужен экспорт TPV версии 1');
 const ids=new Map();
 for(const t of d.tasks){
 if(!t||!['id','title','next','note','group','plan','due','wait','review','dep','done','reward'].every(k=>typeof t[k]==='string')||!t.title.trim()||!t.group.trim()||!/^[a-zA-Z0-9-]{1,80}$/.test(t.id)||ids.has(t.id)||!Number.isInteger(t.status)||!states[t.status]||!Number.isInteger(t.urg)||!urgency[t.urg]||typeof t.key!=='boolean'||!Number.isInteger(t.moves)||t.moves<0||!Number.isInteger(t.minutes)||t.minutes<1||t.minutes>480||!Array.isArray(t.steps)||!t.steps.every(x=>x&&typeof x.name==='string'&&typeof x.ok==='boolean')||!Array.isArray(t.log)||!t.log.every(x=>typeof x==='string'))throw Error('Проверь поля и уникальность задач');
 for(const s of [t.plan,t.due,t.review,t.done])if(s&&(!/^\d{4}-\d\d-\d\d$/.test(s)||today(new Date(s+'T12:00:00'))!==s))throw Error('Некорректная дата');
 if(t.time!=null&&t.time!==''&&(!t.plan||typeof t.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(t.time)))throw Error('Для времени выбери дату выполнения');
 if(['started','spent','rank'].some(k=>t[k]!=null&&(!Number.isSafeInteger(t[k])||t[k]<0)))throw Error('Некорректный таймер');
 if(t.study!=null&&typeof t.study!=='boolean')throw Error('Проверь метку изучения');
 ids.set(t.id,t);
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
  if(t.status===1&&(t.wait||t.dep&&ids.get(t.dep).status!==2))throw Error('Сначала разреши зависимость или убери ожидание')
 }
 if(new TextEncoder().encode(JSON.stringify(d)).length>1800000)throw Error('Слишком большой объём данных');
 return d
}
function blocked(t,list){return Boolean(t.wait||t.dep&&list.find(x=>x.id===t.dep)?.status!==2)}
const open=t=>![2,4].includes(t.status);
const elapsed=(t,now=Date.now())=>(t.spent||0)+(t.status===1&&t.started?Math.max(0,now-t.started):0);
function compare(a,b){
 return Number(b.status===1)-Number(a.status===1)||a.urg-b.urg||(b.rank||0)-(a.rank||0)||Number(b.key)-Number(a.key)||(a.due||'9999').localeCompare(b.due||'9999')||(a.plan||'9999').localeCompare(b.plan||'9999')
}
function queue(list,day=today()){
 return list.filter(t=>open(t)&&!blocked(t,list)&&(t.status===1||!t.plan||t.plan<=day||t.due&&t.due<=day)).sort(compare)
}
function change(t,status,date=today()){
 const now=Date.now(), labels=['В очереди','В работе','Выполнено','Перенос','Отменено','На паузе'];
 const u={...t,status,spent:elapsed(t,now),started:status===1?now:0,done:status===2?date:'',log:[...t.log,date+' · '+labels[status]].slice(-80)};
 if(status===3){u.plan='';u.time='';u.moves++}
 return u
}
return {elapsed,compare,make,valid,blocked,open,queue,change,today,states,urgency}
})();
if(typeof module!=='undefined')module.exports=Core;

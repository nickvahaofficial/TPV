'use strict';
const Cloud=(()=>{
const url='https://qcqdolbpihhpcpuuzxwf.supabase.co',key='sb_publishable_hgcYzwFX89lQZXipbyOPpQ_qVn5IWzH';
let token='',owner='',revision=0;
function reset(){token='';owner='';revision=0}
async function request(path,method='GET',data,auth=false){
 const headers={apikey:key,'Content-Type':'application/json'};
 if(auth){if(!token)throw Error('Войди снова');headers.Authorization='Bearer '+token}
 if(method==='POST'||method==='PATCH')headers.Prefer='return=representation';
 const res=await fetch(url+path,{method,headers,body:data?JSON.stringify(data):undefined,cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(18000)});
 if(!res.ok)throw Error(res.status===409?'Версия уже изменилась. Загрузи свежие данные.':res.status===401?'Сессия истекла. Войди снова.':'Запрос не выполнен ('+res.status+'). Проверь подключение, код и настройки доступа.');
 return res.status===204?null:res.json()
}
const path='/rest/v1/tpv_workspace?select=owner_id,revision,payload';
function scoped(){
 if(!owner||!token)throw Error('Войди снова');
 return path+'&owner_id=eq.'+encodeURIComponent(owner)
}
function accept(rows,expected){
 if(!Array.isArray(rows)||rows.length!==1||rows[0]?.owner_id!==owner)
  throw Error('Не удалось подтвердить владельца записи');
 const row=rows[0];
 if(!Number.isSafeInteger(row.revision)||row.revision<1||(expected!==undefined&&row.revision!==expected))
  throw Error('Некорректная версия записи');
 const d=Core.valid(row.payload);
 revision=row.revision;
 return d
}
async function read(){
 const rows=await request(scoped(),'GET',null,true);
 if(Array.isArray(rows)&&!rows.length){revision=0;return Core.valid({format:1,tasks:[]})}
 return accept(rows)
}
async function save(d){
 const prev=revision;
 const rows=await request(prev?scoped()+'&revision=eq.'+prev:path,prev?'PATCH':'POST',{payload:d},true);
 if(!rows?.length)throw Error('Запись изменилась на другом устройстве. Обнови данные.');
 return accept(rows,prev+1)
}
return {read,save,send:email=>request('/auth/v1/otp','POST',{email,create_user:false}),
 async login(email,code){
  reset();
  try{
   const s=await request('/auth/v1/verify','POST',{email,token:code,type:'email'});
   if(!s?.access_token||!s.user?.id)throw Error('Вход не подтверждён');
   token=s.access_token;owner=s.user.id;
   return await read()
  }catch(e){reset();throw e}
 },
 async logout(){try{if(token)await request('/auth/v1/logout?scope=local','POST',null,true)}finally{reset()}}
}
})();

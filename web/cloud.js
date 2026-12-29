'use strict';
const Cloud=(()=>{
const url='https://qcqdolbpihhpcpuuzxwf.supabase.co',key='sb_publishable_hgcYzwFX89lQZXipbyOPpQ_qVn5IWzH';
let token='',revision=0;
async function request(path,method='GET',data,auth=false){
 const headers={apikey:key,'Content-Type':'application/json'};
 if(auth){if(!token)throw Error('Войди снова');headers.Authorization='Bearer '+token}
 if(method==='POST'||method==='PATCH')headers.Prefer='return=representation';
 const res=await fetch(url+path,{method,headers,body:data?JSON.stringify(data):undefined,cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(18000)});
 if(!res.ok)throw Error(res.status===409?'Версия уже изменилась. Загрузи свежие данные.':res.status===401?'Сессия истекла. Войди снова.':'Запрос не выполнен ('+res.status+'). Проверь подключение, код и настройки доступа.');
 return res.status===204?null:res.json()
}
const path='/rest/v1/tpv_workspace?select=revision,payload';
async function read(){let a=await request(path,'GET',null,true);let d=Core.valid(a[0]?.payload??{format:1,tasks:[]});revision=a[0]?.revision??0;return d}
async function save(d){let a=await request(revision?path+'&revision=eq.'+revision:path,revision?'PATCH':'POST',{payload:d},true);if(!a?.length)throw Error('Запись изменилась на другом устройстве. Обнови данные.');revision=a[0].revision;return Core.valid(a[0].payload)}
return {read,save,send:email=>request('/auth/v1/otp','POST',{email,create_user:false}),async login(email,code){let s=await request('/auth/v1/verify','POST',{email,token:code,type:'email'});token=s.access_token;return read()},async logout(){try{if(token)await request('/auth/v1/logout?scope=local','POST',null,true)}finally{token='';revision=0}}}
})();

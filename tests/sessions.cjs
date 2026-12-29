const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),Core=require('../web/core.js')
const src=fs.readFileSync('web/cloud.js','utf8')
const rows=new Map()
async function fetch(url,{method,headers,body}){
 const query=new URL(url).searchParams
 const user=headers.Authorization?.split(' ')[1]
 let result=[]
 if(url.includes('verify')){
  const id=JSON.parse(body).email
  result={access_token:id,user:{id}}
 }else{
  if(method!=='POST')assert.equal(query.get('owner_id'),'eq.'+user)
  const current=rows.get(user)
  if(method==='GET')result=current?[current]:[]
  else if((method==='POST'&&!current)||(method==='PATCH'&&'eq.'+current.revision===query.get('revision'))){
    const row={owner_id:user,revision:(current?.revision||0)+1,payload:JSON.parse(body).payload}
    rows.set(user,row);result=[row]
  }
 }
 return {ok:true,status:200,json:async()=>structuredClone(result)}
}
function client(){return vm.runInNewContext(src+';Cloud',{fetch,Core,AbortSignal})}
async function test(){
 const a=client(),b=client(),c=client()
 await a.login('first','000000')
 await a.save({format:1,tasks:[Core.make('Draft')]})
 const copy=await b.login('first','000000')
 assert.equal(copy.tasks[0].title,'Draft')
 assert.equal((await c.login('second','000000')).tasks.length,0)
 await a.save({format:1,tasks:[Core.make('New')]})
 await assert.rejects(b.save(copy),/другом устройстве/)
 assert.equal((await b.read()).tasks[0].title,'New')
 assert.equal((await c.read()).tasks.length,0)
 console.log('Two owners, three simulated clients, stale edit and reload OK')
}
test().catch(e=>{console.error(e);process.exitCode=1})

const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let storage=new Map(),els=new Map();
function element(){return {innerHTML:'',value:'',style:{setProperty(){}},textContent:'',open:false,close(){this.open=false},showModal(){this.open=true},replaceChildren(){},getContext(){return null}}}
const html=fs.readFileSync('web/index.html','utf8');
for(const [,id] of html.matchAll(/id="(.*?)"/g))els.set(id,element());
const ctx=vm.createContext({crypto,TextEncoder,document:{body:element(),getElementById:id=>els.get(id),addEventListener(){},querySelector(){return null}},navigator:{},location:{protocol:'file:'},window:{addEventListener(){},scrollTo(){}},setInterval(){},clearInterval(){},clearTimeout(){},setTimeout(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},confirm:()=>true,assert,console,AbortSignal});
const run=s=>vm.runInContext(s,ctx);
for(const f of ['core','cloud','app'])run(fs.readFileSync('web/'+f+'.js','utf8'));
(async()=>{
await run(`(async()=>{
assert.equal(tasks().length,4);assert.ok($('hero').innerHTML.includes('портфолио'));
let first=tasks()[0].id;await action('start',first);assert.equal(find(first).status,1);
await action('toggle',first);assert.equal(find(first).status,2);
for(let i=0;i<6;i++){go(i);assert.ok($('list').innerHTML.length>0)}
await put(C.make('<img onerror="bad">'));go(1);assert(!$('list').innerHTML.includes('<img'));
edit(find(first));assert($('fields').innerHTML.includes('История'));$('modal').close();
await action('move',first);await action('move',first);assert.equal(find(first).moves,2);assert($('modal').open);$('modal').close();
quick();settings();space();guide();login();assert.equal(JSON.parse(localStorage.getItem(localKey)).tasks.length,5)
})()`);
if(process.argv[2]){ctx.payload=JSON.parse(fs.readFileSync(process.argv[2]));run("data=C.valid(payload);for(let i=0;i<6;i++)go(i);assert.equal(tasks().length,65)")}
await run(`(async()=>{
 space();
 let release;
 const pending=exclusiveRequest(()=>new Promise(resolve=>{release=resolve}));
 $('close').onclick();
 assert.equal($('modal').open,true);
 let blocked=false;
 $('modal').oncancel({preventDefault(){blocked=true}});
 assert.ok(blocked);
 await assert.rejects(exclusiveRequest(()=>true));
 release('ok');
 assert.equal(await pending,'ok');
 await assert.rejects(exclusiveRequest(async()=>{throw Error('offline')}));
 assert.equal(busy,false);
 $('close').onclick();
 assert.equal($('modal').open,false)
})()`);
ctx.fetch=async(url,o)=>{ctx.last=[url,o];return {ok:true,json:async()=>url.includes('verify')?{access_token:'example',user:{id:'alice'}}:o.method==='GET'?[{owner_id:"alice",revision:7,payload:{format:1,tasks:[]}}]:[]}};
await run("Cloud.login('user@example.invalid','000000')");
await assert.rejects(run('Cloud.save(data)'),/другом устройстве/);assert(ctx.last[0].includes('revision=eq.7'));
assert(ctx.last[0].includes('owner_id=eq.alice'));
const row={owner_id:'alice',revision:8,payload:{format:1,tasks:[]}};
let response=[{...row,owner_id:'bob'}];
ctx.fetch=async(url,o)=>{ctx.last=[url,o];return {ok:true,json:async()=>response}};
await assert.rejects(run('Cloud.read()'),/владельца/);
response=[row,row];
await assert.rejects(run('Cloud.read()'),/владельца/);
response=[{...row,revision:11}];
await assert.rejects(run('Cloud.save(data)'),/версия/);
response=[row];
await run('Cloud.save(data)');
assert(ctx.last[0].includes('revision=eq.7'));
ctx.fetch=async()=>({ok:false,status:401});
await assert.rejects(run('Cloud.read()'),/истекла/);
await assert.rejects(run('Cloud.logout()'),/истекла/);
await assert.rejects(run('Cloud.read()'),/Войди снова/);
ctx.fetch=async()=>({ok:true,json:async()=>({access_token:'example'})});
await assert.rejects(run("Cloud.login('user@example.invalid','000000')"),/не подтверждён/);
await assert.rejects(run('Cloud.save(data)'),/Войди снова/);
console.log('UI logic with simulated DOM, storage and conflict response OK')
})().catch(e=>{console.error(e);process.exitCode=1});

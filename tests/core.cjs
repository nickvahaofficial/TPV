const c=require('../web/core.js'),a=require('node:assert/strict'),v=tasks=>c.valid({format:1,tasks});
let x=c.make('A',{urg:0}),y=c.make('B',{dep:x.id}),z=c.make('C',{wait:'ответ'}),d='2026-12-29';
a.deepEqual(c.queue([y,z,x]),[x]);a.deepEqual(c.queue([c.change(x,2),y,z]),[y]);
a.throws(()=>v([x,x]));a.throws(()=>v([{...x,dep:y.id},y]));a.equal(v([{...x,plan:d},{...y,plan:d}]).tasks.length,2);a.throws(()=>v([{...x,plan:'2026-02-30'}]));
a.equal(v([c.change(x,1),c.change(c.make('D'),1)]).tasks.length,2);a.throws(()=>v([c.change(z,1)]));a.throws(()=>v([y]));a.throws(()=>v([{...x,urg:3}]));
a.equal(c.change({...x,due:d,plan:d},3).due,d);a.equal(c.change({...x,plan:d},3).plan,'');a.equal(c.change(c.change(x,3),3).moves,2);
a.deepEqual(c.queue([{...x,plan:'2027-01-01'}],d),[]);
let many=Array.from({length:1000},(_,i)=>c.make('Запись '+i));a.deepEqual(c.valid(JSON.parse(JSON.stringify(v(many)))).tasks,many);
console.log('15 assertions OK');
const chain=Array.from({length:5000},(_,i)=>c.make('Запись',{id:'t'+i,dep:i?'t'+(i-1):''}));
a.equal(v(chain).tasks.length,5000);
a.equal(v([...chain].reverse()).tasks.length,5000);
a.throws(()=>v([...chain.slice(0,-1),{...x,id:'dangling',dep:'absent'}]),/цикл/);
a.throws(()=>v([{...chain[0],dep:'t4999'},...chain.slice(1)]),/цикл/);
console.log('Deep dependency paths OK');

a.throws(()=>v([{...x,time:'09:00'}]))
a.throws(()=>v([{...x,plan:d,time:'25:00'}]))
a.ok(c.change({...x,status:1,started:Date.now()-2000},5).spent>=2000)
a.equal(c.change({...x,plan:d,time:'09:00'},3).time,'')

const c=require('../web/core.js'),a=require('node:assert/strict'),v=tasks=>c.valid({format:1,tasks});
let x=c.make('A',{urg:0}),y=c.make('B',{dep:x.id}),z=c.make('C',{wait:'ответ'}),d='2026-12-29';
a.deepEqual(c.queue([y,z,x]),[x]);a.deepEqual(c.queue([c.change(x,2),y,z]),[y]);
a.throws(()=>v([x,x]));a.throws(()=>v([{...x,dep:y.id},y]));a.throws(()=>v([{...x,plan:d},{...y,plan:d}]));a.throws(()=>v([{...x,plan:'2026-02-30'}]));
a.throws(()=>v([c.change(x,1),c.change(c.make('D'),1)]));a.throws(()=>v([c.change(z,1)]));a.throws(()=>v([y]));a.throws(()=>v([{...x,urg:3}]));
a.equal(c.change({...x,due:d,plan:d},3).due,d);a.equal(c.change({...x,plan:d},3).plan,'');a.equal(c.change(c.change(x,3),3).moves,2);
a.deepEqual(c.queue([{...x,plan:'2027-01-01'}],d),[]);
let many=Array.from({length:1000},(_,i)=>c.make('Запись '+i));a.deepEqual(c.valid(JSON.parse(JSON.stringify(v(many)))).tasks,many);
console.log('15 assertions OK');

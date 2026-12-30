'use strict';
const assert=require('node:assert/strict');
const {Sky:S}=require('../render/env.cjs'),A=S.activities,R=S.regatta;
let passed=0,races=0,both=0;
for(let seed=0;seed<518;seed++){
 for(const p of [A.rose(seed),A.grid(seed,4),A.grid(seed,5)]){
   const f=p.id===0?A.ring:A.tile;
   assert.ok(!p.solved);
   let i=0;
   while(!p.solved&&i++<100){
      const tip=A.hint(p);assert.ok(tip);
      if(i===2){
         assert.ok(f(p,tip.index,-tip.dir));
         if(!p.solved)assert.ok(A.undo(p,0))
      }
      if(!p.solved)assert.ok(f(p,tip.index,tip.dir))
   }
   assert.ok(p.solved);assert.equal(p.moves,p.par);
   A.reset(p);assert.equal(p.solved,false);assert.equal(p.moves,0);passed++
 }
 for(let fast of [true,false]){
   const p=R.fresh(seed,fast),q=R.fresh(seed,fast);
   p.running=q.running=true;
   for(let i=0;i<2900&&!p.finished;i++){
      const a=p.gates[p.index];if(a&&a.x-p.x<3.27)R.steer(p,a.dir);
      R.tick(p,.011+(i%3)*.0027);R.tick(q,.011+(i%3)*.0027);
      if(Math.abs(p.x+15)<.88)assert.ok(Math.abs(p.z-10)<.63);
      if(Math.abs(p.x-5)<.98)assert.ok(Math.abs(p.z-10)<1.37)
   }
   assert.ok(p.finished);
   assert.ok(!q.solved);
   assert.equal(p.success,9);
   if(p.success===9)both++;races++
 }
}
console.log({puzzles:passed,races,perfect:both})

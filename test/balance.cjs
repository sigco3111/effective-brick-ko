'use strict';
const assert=require('node:assert/strict');
if(!globalThis.Sky)require('../src/rules');
const R=Sky.rules;
function path(s){
 const q=R.fresh(s.seed,s.mode);
 return s.history.map(([op,k])=>{
    const offer=R.quote(q,q.deck[0],k);
    const item=[q.stage+1,q.budget+'M',q.days+'d',q.progress,op,op==='pick'?R.perks[k].title:offer.c.name,op==='build'?R.spots[k].name:''];
    assert.ok(R.act(q,op,k));return item
 })
}
function play(seed,mode,policy,validate=false){
 const s=R.fresh(seed,mode);
 let n=0,r=1;
 function rand(){r=(Math.imul(r+seed+47,1664525)+1013904223)>>>0;return r/4294967296}
 while(!s.win&&s.phase!=='lost'){
   let op='pass',arg;
   assert.ok(n++<66);
   if(s.phase==='choose'){
      op='pick';arg=s.choices[0];
      if(policy===2){
         const v=[5.5,2.66,3.01,4.4,2.46,3.81,2.79,3.65,3.97];arg=s.choices.reduce((a,b)=>v[a]>v[b]?a:b)
      }
   }else{
      const a=R.quote(s),b=R.quote(s,s.deck[1]);
      if(policy===0){
         if(!a.blocked&&rand()<.57){op='build';const spots=R.sites(s);arg=spots[Math.floor(rand()*spots.length)].n}
      }else if(policy===1){
         op=a.blocked?'pass':'build'
      }else{
         const rank=o=>o.blocked?-5:o.total>=R.goal(s)?50+o.points:(o.points+([3.71,3.29,.218*o.gift,0,5.19,0,4.11,2.637,0,0][o.id])*(s.stage<2?1:.42))/(o.days-.636*o.refund);
         if(!s.swapped&&rank(b)>rank(a)&& (a.blocked||rank(b)>50||s.days<4||rank(b)-rank(a)>2.11))op='swap';
         else if(!a.blocked)op='build'
      }
   }
   assert.ok(R.act(s,op,arg));
   assert.ok(s.budget>=0&&s.days>=0&&s.progress>=0&&s.deck.length>=2);
   if(validate)assert.deepEqual(R.load(R.save(s)),s)
 }
 return s
}
function headlines(n){
 for(let mode of [0,1])for(let policy of [0,1,2]){
    const tally=[0,0,0,0];let p=0;
    for(let i=0;i<n;i++){
      const s=play(i,mode,policy,i%149===0);
      tally[s.stage]++;p+=s.progress
    }
    console.log(R.modes[mode].title,['Mixed','Build when possible','Strategic'][policy],tally,'win',(100*tally[3]/n).toFixed(1)+'%','average progress',(p/n).toFixed(2))
 }
}
if(require.main===module)headlines(+process.argv[2]||500);
module.exports={path,play,headlines};

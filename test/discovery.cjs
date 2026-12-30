'use strict';
const assert=require('node:assert/strict');
require('../src/rules.js');
const R=Sky.rules;
let counts={},costs={},n=0,b=0,passes=0,max=0;
for(let i=-1;i<3000;i++){
 const s=R.fresh(i===-1?R.SEED:i,2);let builds=0,turns=0;
 while(!s.win){
    const q=R.quote(s);
    if(i<0){
       assert.ok(!q.blocked);
       console.log('Build',turns+1,q.c.name,R.spots[q.n].name,'to',q.total,'for $'+q.cost+'M')
    }
    if(q.blocked)assert.ok(R.act(s,'pass'));
    else{assert.ok(R.act(s,'build',q.n));assert.equal(s.progress,q.total);builds++}
    assert.equal(s.phase,'play');
    assert.ok(s.budget>=0);assert.ok(++turns<=12)
 }
 assert.ok(s.progress>=100&&builds>=3&&builds<=7);
 if(i<0||i%37===0)assert.deepEqual(R.load(R.save(s)),s);
 counts[builds]=(counts[builds]||0)+1;costs[turns]=(costs[turns]||0)+1;
 n++;b+=builds;passes+=s.skips;max=Math.max(max,turns)
}
console.log('All discovery runs cleared',n,'builds',counts,'swipes',costs,'average builds',b/n,'average passes',passes/n,'max',max);
const s=R.fresh(R.SEED,2);
for(let i=0;i<333;i++)R.act(s,'pass');
assert.equal(s.phase,'play');assert.deepEqual(R.load(R.save(s)),s);


'use strict';
// Independent of the optional canvas package and of browser APIs.
const assert=require('node:assert/strict');
for(const id of ['rules','mesh','raster','models','abbey','belfry','atelier','districts','world','suburbs','utopia','hedge','parklife','traffic','rail','harbor','network','emblems','marvels','gondola','airways','scene','brand','pixel','sprites','enamel','badge','ink','print','layout','planner','title','keepsake','panels','game'])require('../src/'+id+'.js');
const {rules:R,game:G}=Sky;
const clone=o=>JSON.parse(JSON.stringify(o));
let steps=0;
function replay(s){
 const saved=clone(R.save(s));assert.deepEqual(R.load(saved),s);steps++
}
function cannot(s,...op){
 const before=clone(s);
 assert.equal(R.act(s,...op),false);
 assert.deepEqual(s,before)
}
function valid(s,...op){
 assert.ok(R.act(s,...op),JSON.stringify(op));
 assert.ok(s.days>=0&&s.budget>=0&&s.deck.length>=2);
 replay(s)
}
const start=R.fresh();
assert.equal(R.spots.length,30);assert.equal(R.cards.length,10);assert.equal(R.perks.length,9);
assert.equal(start.slots.filter(id=>id>=0).length,4);
for(const lot of R.spots)for(const peer of lot.neighbors)assert.ok(R.spots[peer].neighbors.includes(lot.n));
assert.deepEqual([R.income(start),R.passGain(start),R.goal(start)],[1,4,15]);
const first=R.quote(start);
assert.deepEqual([first.c.name,first.cost,first.rebate,first.points,first.n,first.balance,first.left],['Finance Row',7,2,6,18,7,6]);
cannot(start,'build',17);cannot(start,'build',-1);cannot(start,'build',0);
cannot(start,'plan',4);cannot(start,'pick',0);cannot(start,'unknown');
const swap=R.clone(start);valid(swap,'swap');cannot(swap,'swap');
assert.deepEqual(swap.deck.slice(0,2),[5,6]);assert.deepEqual([swap.days,swap.budget],[8,10]);
const s=R.clone(start);
valid(s,'build',18);assert.deepEqual([s.days,s.budget,s.progress,R.income(s),R.passGain(s)],[6,7,6,2,7]);
cannot(s,'build',18);
valid(s,'build',13);assert.equal(s.budget,3);cannot(s,'build',14);
valid(s,'pass');assert.deepEqual([s.budget,s.days,s.skips],[10,4,1]);
assert.equal(R.quote(s,0,14).bonus,2);assert.equal(R.quote(s,0,19).bonus,0);
valid(s,'build',14);assert.match(R.quote(s).blocked,/3 days/);cannot(s,'build',8);
valid(s,'swap');assert.equal(R.quote(s).refund,3);valid(s,'build',8);
assert.deepEqual([s.phase,s.days,s.progress,s.budget],['choose',3,20,6]);
cannot(s,'pass');cannot(s,'pick',-1);valid(s,'pick',8);
assert.deepEqual([s.phase,s.stage,s.days,s.budget,s.swapped],['play',1,7,9,false]);
valid(s,'swap');assert.equal(R.quote(s).points,12);valid(s,'build',9);
assert.equal(R.quote(s).days,2);valid(s,'pass');valid(s,'build',7);assert.equal(R.quote(s).cost,11);
valid(s,'build',6);assert.equal(s.days,0);assert.equal(s.phase,'choose');
valid(s,'pick',0);assert.equal(s.days,9);assert.equal(R.goal(s),100);
valid(s,'swap');assert.equal(R.quote(s).gift,9);
for(let lot of [11,10,2,3])valid(s,'build',lot);
assert.deepEqual(s.win,{budget:25,days:3,progress:106,districts:11});
const closed=clone([s.progress,s.days,s.budget,s.win,s.time,s.history]);
cannot(s,'build',17);
for(let i=0;i<200;i++){
 const lot=R.sites(s)[(i*3)%26],id=(3+i*7)%10;
 valid(s,'plan',id);const q=R.quote(s,id,lot.n);
 assert.deepEqual([q.cost,q.days,q.balance,q.left,q.total],[0,0,s.budget,s.days,s.progress]);
 valid(s,'build',lot.n);
 if(i%4===0)valid(s,'pass');
 if(i%9===0)valid(s,'swap');
 assert.equal(s.slots[lot.n],id);
 for(const card of R.cards)assert.equal(s.levels[card.id],s.slots.filter(v=>v===card.id).length)
}
assert.equal(R.uses(s),26);assert.deepEqual([s.progress,s.days,s.budget,s.win,s.time,s.history],closed);
for(let change of [x=>x.free.slots[17]=3,x=>x.free.deck.push(-1),x=>x.free.rand=-1,x=>x.free.lastSite=17,x=>x.history.push(['build',0])]){
 const bad=R.save(s);change(bad);assert.equal(R.load(bad),null)
}
for(const wrong of [null,1,'',{},[],{mode:5,seed:5,history:[]},{mode:0,seed:1,history:[['swap'],['swap']]},{mode:0,seed:1,history:[['pick',3]]}])assert.equal(R.load(wrong),null);
for(let mode of [0,1]){
 const loss=R.fresh(732,mode);while(loss.days)valid(loss,'pass');
 assert.equal(loss.phase,'lost');cannot(loss,'pass');cannot(loss,'build',18);
 for(let seed of [25,R.SEED])assert.ok(R.witness(seed,mode)?.win);
 let prev=R.SEED;
 for(let i=0;i<80;i++){
   const seed=R.shuffleSeed(prev,mode,i);
   assert.notEqual(seed,prev);
   const solution=R.witness(seed,mode);assert.ok(solution?.win);replay(solution);prev=seed
 }
}
// Guard against double spending from stacked pointer events and stale overlays.
const g=G.make({run:R.save(start)},{staticCamera:true});
G.frame(g,1440,900,1);assert.ok(G.perform(g,'build'));assert.equal(G.perform(g,'pass'),false);
assert.equal(g.s.history.length,1);
G.frame(g,1440,900,3);G.perform(g,'menu');assert.equal(G.action(g,'build'),false);G.perform(g,'back');
G.perform(g,'replay');assert.equal(g.page,'confirm');G.perform(g,'back');
assert.equal(g.s.progress,6);
G.perform(g,'replay');G.perform(g,'confirm');assert.deepEqual(g.s,start);
console.log('Passed. Checked '+steps+' save round trips including a complete run, free construction and both difficulty levels.');


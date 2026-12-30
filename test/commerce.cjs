'use strict';
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),S=E.Sky,{game:G,charter:C,chamber:B,harbor:H,rules:R,roam:A,layout:L}=S;
const {valid,play}=require('./charter.cjs');
let frames=0,clicks=0,clear=0,shots=0;
for(let seed=0;seed<129;seed++){
 const c=C.fresh(seed,seed%2===0);
 for(const i of [0,1]){
    const order=C.shipping(c,i);
    assert(!order.live);assert(order.types.length===2);
    assert(!C.act(c,'export',i,order.slot));
    if(!c.seen[order.slot])assert(C.act(c,'scan',order.slot));
    assert(C.act(c,'build',order.slot,order.id));
    const q=C.audit(c),cash=c.cash,turn=c.turn,score=c.rivals[i].power;
    assert(C.act(c,'export',i,order.slot));
    assert(!C.act(c,'export',i,order.slot));
    assert.equal(c.rivals[i].power,score+4);
    assert.equal(c.rivals[i].deals,1);
    assert.equal(c.cash,cash);assert.equal(c.turn,turn);
    assert.equal(C.audit(c).cash,q.cash+2);
    assert.equal(C.city(c).charter.piers[i],order.slot);
    assert.equal(C.audit(c).exports,2+i*2);
    valid(c)
 }
 const p=c.rivals[0].pier;
 assert(C.act(c,'block',0));assert.equal(c.rivals[0].pier,-1);
 assert(!C.act(c,'export',0,p));assert.equal(C.audit(c).exports,2);valid(c);
 const d=C.fresh(seed,true);assert(C.act(d,'deal',0));
 d.rivals[0].deals=3;d.rivals[0].next=0;
 assert(!C.act(d,'pact',0));
 const claims=C.fresh(seed);
 const n=claims.rivals[1].target,eta=claims.rivals[1].due;
 assert(eta>=1&&eta<=3);
 let predicted=0;
 for(let j=1;j<=eta;j++){
    const r=claims.rivals[1];assert.equal(r.target,n);
    predicted+=C.rivalsScore(claims,r)+(j===eta?C.bounty(claims,r):0);
    assert(C.act(claims,'grant'))
 }
 assert.equal(claims.owner[n],2);assert.equal(claims.rivals[1].power,predicted);valid(claims)
}
const expert=play(13991,0,true).c;
assert(C.free(expert)&&expert.rivals.every(r=>r.pier>=0&&r.deals>=3));
for(let t=0;t<181;t+=.037){
 const occupied=[];
 for(let j=0;j<10;j++){
    const p=H.position(j,t),isNear=p.gap<1.34;
    if(isNear){
       assert.equal(p.open,0);assert(Math.abs(p.z-10)+.22<.83);
       assert(p.y+.367<.049);clear++
    }
    for(const other of occupied)if(Math.abs(other.z-p.z)<.442)assert(Math.abs(other.x-p.x)>1.88);
    occupied.push(p);frames++;
 }
 const l=H.lift(t,0);
 assert(l.y>=-.09&&l.y<.72);
 if(l.z>.41&&l.z<1.5)assert(l.y>.541)
}
const record=process.argv.includes('--render');
const sizes=[[1280,772],[390,844],[320,497],[880,451],[1110,620],[748,730],[1980,720]];
for(const [w,h] of sizes){
 const output=record&&(w===1280||w===390);
 const {img,c}=E.init(w,h);
 const gpu=output?require('./lights-native.cjs')(w,h):null;
 let time=1,g=G.make({charter:C.save(C.fresh(R.SEED)),charterOn:true});
 const draw=(id)=>{
    time+=.9;
    G.draw(c,g,w,h,time,output&&id?(b,cam,m)=>{c.drawImage(gpu.draw(b.s,cam,time,m),0,0,w,h);gpu.check()}:()=>{});
    if(output&&id)E.png(img,'trade-'+w+'-'+id);
    for(const a of g.hits)if(!['sheet','dismiss'].includes(a.id))assert(a.x>=-.011&&a.y>=-.011&&a.x+a.w<g.l.W+.02&&a.y+a.h<g.l.H+.02,[w,h,a.id])
 };
 const tap=id=>{
    draw();const a=g.hits.find(a=>a.id===id&&!a.disabled);
    assert(a,[w,h,g.page,g.council?.page,id,g.hits.map(a=>a.id).join(' ')]);
    const x=a.x+a.w*.5,y=a.y+a.h*.5;
    assert.equal(L.find(g,x,y)?.id,id);
    G.down(g,x,y);G.up(g,x,y);clicks++
 };
 try{
    tap('cc.goals');tap('cc.tab.1');draw('goal');tap('cc.pin');assert.equal(g.projectPin,1);
    draw('pin');tap('cc.tech');assert.equal(g.council.tab,1);tap('back');
    g=G.make(G.encode(g));assert.equal(g.projectPin,1);
    tap('cc.neighbors');draw('cities');tap('cc.shipping');draw('orders');
    for(let i=0;i<2;i++){
       const quote=C.shipping(g.charter,i);
       tap('cc.supplier.'+i);
       assert.equal(g.council.n,quote.slot);assert.equal(g.council.plan,quote.id);
       if(!g.charter.seen[quote.slot])tap('cc.scan');
       assert.equal(g.council.plan,quote.id);tap('cc.build');
       tap('cc.neighbors');tap('cc.deal.'+i);draw('deal');tap('cc.shipping');
       draw('supply'+i);tap('cc.ship.'+i);draw('active'+i);
       assert(C.shipping(g.charter,i).live);tap('cc.quay.'+i);
       draw('port'+i);assert(g.trip?.fly);assert(!S.flight.blocked(g.s,g.trip.x,g.trip.y,g.trip.z,.14));
       if(output&&w===1280)for(const t of [1,2.4,4.6]){
          const cam=A.camera(g,w,h);
          E.png(gpu.draw(g.s,cam,t),'trade-ship'+i+'-'+t);gpu.check()
       }
       A.leave(g);tap('cc.neighbors');tap('cc.shipping')
    }
    valid(g.charter);
    for(const n of R.spots.filter(p=>p.core<0&&p.water).map(p=>p.n)){
       g.s.charter.piers=[-1,n];A.enter(g,n);H.visit(g,1);
       assert(!S.flight.blocked(g.s,g.trip.x,g.trip.y,g.trip.z,.14));shots++;
       A.leave(g)
    }
 }finally{gpu?.dispose()}
}
console.log('Harbor checked',frames,'ship poses,',clear,'bridge passages, 129 pairs of orders, expansion deadlines, expert victory,',clicks,'UI taps,',shots,'harbor arrivals.');

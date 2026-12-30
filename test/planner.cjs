'use strict';
// Regression tests for the build desk, resident orders and site map.
const assert=require('node:assert/strict'),E=require('../render/env.cjs');
const {game:G,rules:R,layout:L,planner:P,letters:T,postbag:B,scene:S}=E.Sky;
const stats={forecasts:0,offers:0,clicks:0,targets:0,drags:0,sizes:0,errands:0,builds:0};
const q0=R.quote(R.fresh(R.SEED,2));
assert.equal(q0.balance,24);
for(let mode=0;mode<3;mode++)for(let seed=0;seed<250;seed++){
   const s=R.fresh(seed,mode);
   for(let turn=0;turn<18&&!s.win&&s.phase!=='lost';turn++){
      if(s.phase==='choose'){assert(R.act(s,'pick',s.choices[turn%3]));continue}
      const menu=P.bids(s);
      const options=R.options(s);
      for(let j=0;j<menu.length;j++){
         const bid=menu[j],eligible=options.filter(o=>o.water===!j);
         assert.equal(bid.count,eligible.length);
         if(bid.count&&j)assert.equal(R.quote(s,s.deck[0],bid.n).bonus,Math.max(...eligible.map(q=>q.join))*2);
         stats.offers++
      }
      const q=R.quote(s,s.deck[0],options[(turn+seed)%options.length].n);
      for(const pass of [false,true]){
         if(q.blocked&&!pass)continue;
         const p=P.forecast(s,q,pass),r=R.clone(s);
         assert(pass?R.act(r,'pass'):R.act(r,'build',q.n));
         assert.equal(p.budget,r.budget);
         assert.equal(p.progress,r.progress);
         assert.equal(p.left,r.days);
         assert.equal(p.time,r.time);
         assert.equal(p.income,R.income(r));
         assert.equal(p.lost,r.phase==='lost');assert.equal(p.win,!!r.win);
         assert.equal(p.phase,r.phase==='choose'||s.stage!==r.stage);
         stats.forecasts++
      }
      if((turn+seed)%6===2&&!s.swapped)assert(R.act(s,'swap'));
      const pass=R.quote(s,s.deck[0],q.n).blocked||(turn+seed)%7===1;
      assert(pass?R.act(s,'pass'):R.act(s,'build',q.n))
   }
}
for(const mode of [0,1,2]){
   const s=R.fresh(R.SEED,mode);
   for(const val of [2,3,6,9,10,-1,2.5,'4',NaN,{},null,undefined])assert(!R.act(s,'reserve',val));
   if(mode!==2){assert(!R.act(s,'reserve',4));continue}
   assert(R.act(s,'reserve',4));assert(!R.act(s,'reserve',1));assert(!R.act(s,'swap'));
   assert.deepEqual(R.load(R.save(s)),s)
}
const sizes=[[320,480],[320,568],[360,740],[390,844],[430,932],[744,966],[900,900],
             [844,390],[1024,758],[1280,720],[1366,768],[1536,960],[1920,1080],[2048,790]];
function play(w,h,check){
  const {c}=E.init(w,h);let g=G.make(),t=0;
  const draw=(dt=.66)=>{
    G.draw(c,g,w,h,t+=dt);
    for(const p of g.hits){
      if(p.disabled||p.aliasOf||['sheet','dismiss','room.floor'].includes(p.id))continue;
      const desc=w+'x'+h+' '+p.id+' '+g.page+' '+t;
      assert(p.x>-.09&&p.y>-.09&&p.x+p.w<=g.l.W+.09&&p.y+p.h<=g.l.H+.09,desc);
      assert.equal(L.find(g,p.x+p.w/2,p.y+p.h/2)?.id,p.id,desc);
      stats.targets++
    }
  };
  function tap(id){
    draw();
    const a=g.hits.find(v=>v.id===id&&!v.disabled);
    assert(a,w+'x'+h+' '+id+' missing in '+g.page);
    const x=a.x+a.w/2,y=a.y+a.h/2;G.down(g,x,y);G.up(g,x,y);stats.clicks++
  }
  const key=k=>assert(G.key(g,k),'unhandled '+k);
  function refresh(){const save=G.encode(g);g=G.make(save);draw();assert.deepEqual(G.encode(g),save)}
  draw();const clean=G.encode(g);
  G.page(g,'menu');tap('cityTitle');tap('homeTitle');tap('ok');draw();
  assert.equal(G.previewLevel(g),1);
  tap('blueprint');assert.equal(G.previewLevel(g),0);
  key('x');assert.equal(G.previewLevel(g),1);
  tap('cameraTools');tap('turnR');tap('more');tap('focus');key('Escape');
  tap('sites');tap('offer1');assert(!R.spots[g.site].water);
  tap('prevSite');tap('nextSite');tap('back');assert.deepEqual(G.encode(g),clean);
  tap('build');draw(1.62);tap('sites');draw();
  // The two live bids must expose both outcomes simultaneously.
  const checkBids=()=>{
     for(const [i,bid] of P.bids(g.s).entries()){
        const hit=g.hits.find(p=>p.id==='offer'+i),q=R.quote(g.s,g.s.deck[0],bid.n);
        assert.equal(hit.pressed,bid.n===g.site);
        assert(hit.label.includes(R.spots[bid.n].name));
        assert(hit.label.includes(R.money(q.balance)+' left.'));
        assert(hit.label.includes('+'+q.points+' progress.'))
     }
  };
  checkBids();key('2');draw();checkBids();assert.equal(R.quote(g.s,g.s.deck[0],g.site).bonus,2);
  const before=g.s.budget;
  key('1');assert.equal(R.quote(g.s,g.s.deck[0],g.site).rebate,2);
  tap('useSite');draw();assert(g.manual);assert.equal(g.s.budget,before);refresh();
  while(!g.s.win){tap('build');draw(1.95);stats.builds++;assert(g.s.history.length<=7)}
  assert.equal(g.page,'victory');tap('continue');draw();
  tap('sites');tap('offer1');assert(g.s.slots[g.site]>=0);
  tap('offer0');assert(g.s.slots[g.site]<0);tap('useSite');draw();refresh();
  for(const k of check){
     g=G.make();draw();const p=g.post,i=k>>1;
     if(i&1){p.marks[k-2]={at:17,prev:-1,film:1,city:0};p.order.unshift(k-2);T.attach(g)}
     if(k===0){tap('letters');tap('letters.go.0')}
     else assert(T.begin(g,k));
     const from=G.encode(g);tap('followLetter');tap('back');assert.deepEqual(G.encode(g),from);
     key('k');draw();assert.equal(g.page,'delivery');
     tap('acceptPlan');draw(1.41);assert.equal(g.page,null);
     const id=B.choice(k).venue;
     assert.equal(g.s.deck[0],id);assert.equal(g.s.deck[1],6);assert.equal(g.s.budget,25);assert.equal(g.s.time,0);
     assert(g.s.swapped);if(!k)assert(R.spots[g.site].water);
     refresh();tap('build');draw(1.6);refresh();
     assert(T.existing(g,k)>=0);
     tap('followLetter');assert.equal(g.trip.room.id,id);
     G.frame(g,w,h,t+=.63);key('e');G.frame(g,w,h,t+=.1);
     assert(p!==g.post);assert(g.post.marks[k],'no reply for '+k);
     assert.equal(g.post.active,-1);stats.errands++
  }
  stats.sizes++
}
for(const [w,h]of sizes){play(w,h,[390,1366].includes(w)?[0,2,4,6,8,10]:[0]);global.gc?.()}
// Use the same controller flag and motion object as a real Canvas 2D
// fallback. Supplying project by hand would miss a disabled preview.
for(const [w,h] of [[352,200],[320,568]]){
 const g=G.make(null,{staticCamera:true});
 let t=1;
 function capture(on){
    const m=G.frame(g,w,h,t+=.04),n=m.preview>.018?m.site:-99;
    assert.equal(n,on?g.site:-99,'Fallback controller passed the wrong lot');
    return S.render({s:R.clone(g.s),v:g.v,w,h,fast:true,project:n}).canvas.data()
 }
 function compare(){
    const before=JSON.stringify(g.s),a=capture(true);
    assert(G.key(g,'x'));
    const b=capture(false);let diff=0;
    for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])>15)diff++;
    assert(diff>w*h*.005,'No software preview');
    assert(G.key(g,'x'));assert.deepEqual(capture(true),a);
    assert.equal(JSON.stringify(g.s),before)
 }
 compare();assert(G.perform(g,'build'));
 // The next card is visible during the 121 ms input guard.
 assert.equal(G.frame(g,w,h,t+=.03).preview,1);
 t=Math.max(t,g.lock);compare();
 assert(G.key(g,'p'));assert.equal(G.frame(g,w,h,t+=.2).preview,0);
 assert(G.key(g,'Escape'));assert.equal(G.frame(g,w,h,t+=.1).preview,1)
}
// The held ticket must agree with pointer-up, including a quick flick,
// a slow short drag, release after a long pause, and a steep diagonal.
for(const [w,h] of [[320,568],[1366,768]]){
   const {c}=E.init(w,h),paint=c.fillText.bind(c),words=[];
   c.fillText=(t,...a)=>{words.push(t);paint(t,...a)};
   const draw=(g,t)=>{words.length=0;G.draw(c,g,w,h,t)};
   for(const [dx,dy,dt,expect] of [
      [.118,0,.1,'Swipe right'],[.12,0,.1,'Release to build'],
      [-.12,0,.1,'Release to pass'],[-.12,0,.24,'Swipe left'],
      [.235,0,.34,'Swipe right'],[.237,0,.34,'Release to build'],
      [.31,.64,.37,'Swipe right'],[-.31,.64,.1,'Swipe left'],
      [-.28,-.1,.34,'Release to pass']
   ]){
      const g=G.make();draw(g,1);
      assert.equal(words.includes('SWIPE'),g.l.mobile);
      assert(words.includes('+'+q0.points));
      const {cx,cy,cw}=g.l,x=cx+dx*cw,y=cy+dy*cw;
      const then=R.clone(g.s);
      G.down(g,cx,cy);G.move(g,x,y);draw(g,1+dt);
      assert(words.includes(expect),[w,dx,dy,dt,expect].join(' '));
      assert.deepEqual(g.s,then);
      if(expect.startsWith('Release'))assert(R.act(then,dx<0?'pass':'build',g.site));
      G.up(g,x,y);assert.deepEqual(g.s,then);stats.drags++
   }
   const g=G.make();draw(g,1);
   const {cx,cy,cw}=g.l,x=cx+cw*.3;
   G.down(g,cx,cy);G.move(g,x,cy);draw(g,1.34);
   assert(words.includes('Release to build'));
   G.up(g,x,cy,true);assert.equal(g.s.history.length,0);
   assert(G.key(g,'x'));draw(g,2);
   assert(!words.includes('+'+q0.points),'Hidden plan still fills the progress rail');
   g.s.budget=4;draw(g,3);G.down(g,cx,cy);G.move(g,x,cy);draw(g,3.35);
   assert(!words.includes('Release to build'));assert(words.includes('Short $3M'));
   G.up(g,x,cy);assert.equal(g.s.history.length,0);
   // One link is enough to save the phase on the last day. The two
   // offers must flag the risk before changing the pin or taking a turn.
   const a=G.make(),s=a.s=R.fresh(R.SEED,1);
   assert(R.act(s,'build'));s.days=2;s.progress=13;s.deck[0]=2;
   const [coast,land]=P.bids(s),before=R.clone(s);
   a.site=coast.n;draw(a,1);assert(G.key(a,'p'));draw(a,2);
   const offer=i=>a.hits.find(q=>q.id==='offer'+i);
   assert(offer(0).label.includes('Deadline missed'));
   assert(!offer(1).label.includes('Deadline missed'));
   assert.equal(words.filter(t=>t==='Deadline missed').length,2);
   assert(G.key(a,'2'));draw(a,3);assert.equal(a.site,land.n);
   assert.equal(words.filter(t=>t==='Deadline missed').length,1);
   assert.deepEqual(a.s,before);
   c.fillText=paint
}
console.log(JSON.stringify(stats));

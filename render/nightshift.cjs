'use strict';
// One save, from the first swipe to the second trip. No artwork or letters
// are supplied to the save. Play the short-tour route to earn both piers.
const assert=require('node:assert/strict');
const {Sky:S}=require('./env.cjs'),{game:G,postbag:B,letters:T,roam:A}=S;
function nightshift({w,h,c,source,bg,write}){
   const ticket=G.encode(source);
   assert(ticket.letters.marks[0]&&ticket.letters.marks[3]);
   let g;
   const restore=(save=ticket)=>{
      g=G.make(save);G.frame(g,w,h,.25);return g
   };
   const wait=frames=>{
      for(let i=0;i<frames;i++)G.frame(g,w,h,g.now+1/30)
   };
   const key=k=>assert(G.key(g,k),'No action for '+k);
   function snap(title,hud=true){
      if(hud)G.draw(c,g,w,h,g.now+.0001,bg);
      else bg(g,A.camera(g,w,h),{});
      write(title);global.gc?.()
   }
   restore();
   assert(G.perform(g,'tour'));assert(S.carriage.lastTrain(g));wait(32);
   snap('Last-Train',false);
   wait(12);snap('Carriage');
   key('z');wait(14);
   for(const k of '5316'){key(k);wait(6)}
   wait(14);snap('Duet');
   key('s');wait(59);
   assert.equal(g.tune,'5316');
   key('Escape');wait(8);assert(g.trip.ride);
   const stamp=G.encode(g);
   // The same answer, in a later session.
   restore(stamp);assert(G.perform(g,'tour'));assert(S.carriage.lastTrain(g));wait(61);
   for(const k of '1212'){key(k);wait(6)}
   assert(g.trip.ride.solved);wait(16);snap('Train-Bells');
   key('p');wait(15);snap('Skyrail-Chase',false);

   restore(stamp);assert(T.show(g,0,'reply',0));wait(15);key('h');key('2');wait(19);
   snap('Night-Post');
   key('z');wait(48);assert(T.driving(g)?.ferry?.parcel===0);snap('Gift-Ferry');
   let i=0;while(!T.driving(g)?.near&&++i<800)wait(1);
   assert.equal(T.driving(g).action,'Deliver');key('z');wait(22);
   assert.equal(B.parcel(g.post,1),0);snap('Parcel');
   const next=G.encode(g);
   restore(next);
   G.start(g,S.rules.SEED,2);wait(20);assert(T.visit(g,1));wait(40);
   assert.equal(B.parcel(g.post,1),0);assert.equal(g.tune,'5316');
   snap('Pier-Shelf',false);
   key('1');assert.equal(g.overlay.kind,'musicbox');
   assert.equal(g.overlay.theme,'5316');wait(7);snap('Pier-Orchestra');
   key('Escape');assert.equal(T.near(g),1);

   restore(null);wait(23);
   G.draw(c,g,w,h,g.now+.001,bg);
   const l=g.l;
   G.down(g,l.cx,l.cy);
   assert(g.drag);wait(4);
   G.move(g,l.cx+l.cw*.139,l.cy-.027*l.ch);assert(g.drag);
   snap('Swipe');
   G.up(g,l.cx+l.cw*.139,l.cy-.027*l.ch);
   assert.equal(g.s.history.length,1);
   return next
}
module.exports={nightshift};

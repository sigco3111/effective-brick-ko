'use strict';
const E=require('../render/env.cjs'),S=E.Sky,G=S.game,R=S.rules,A=S.roam,J=S.journal,assert=require('node:assert/strict');
const cli=process.argv.slice(2),w=Number(process.env.WIDTH)||1268,h=Number(process.env.HEIGHT)||774,tag=process.env.TAG||'journal';
const native=process.env.EMPTY?null:require('./lights-native.cjs')(w,h,{samples:0});
let g=G.make(null,{ask:()=>{}}),t=1;G.frame(g,w,h,t);
const {img,c}=E.init(w,h);
const draw=(name,dt=.433)=>{
   const capture=name&&(!cli.length||cli.includes(name));
   G.draw(c,g,w,h,t+=dt,(g,cam,motion)=>{
      if(capture&&native)c.drawImage(native.draw(g.s,cam,t,motion),0,0);
      else {c.fillStyle='#243648';c.fillRect(0,0,w,h)}
   });
   if(capture){
      native?.check();E.png(img,tag+'-'+name)
   }
};
function tap(id,shot=null){
   draw(shot);const b=g.hits.find(b=>b.id===id&&!b.disabled);assert.ok(b,id+' missing '+g.overlay?.detail);
   let x=b.x+b.w/2,y=b.y+b.h/2;if(id.startsWith('jn.select.'))y=b.y+b.h*.11;
   assert.equal(S.layout.find(g,x,y)?.id,id);
   if(g.trip&&!g.overlay){A.input(g,'down',66,x,y);A.input(g,'up',66,x,y)}
   else{G.down(g,x,y);G.up(g,x,y)}
}
try{
 const before=G.encode(g);tap('notes','home');tap('jn.play','page');tap('jn.select.0','rose');tap('jn.turn.1');tap('jn.undo');
 while(!g.overlay.end){
   const p=g.overlay.game,tip=S.activities.hint(p);
   S.journal.click(g,'jn.turn.'+tip.dir);
 }
 tap('jn.book','won');tap('jn.page.1','stamped');tap('jn.play','sketch2');tap('jn.hint','grid');draw('hint');
 while(!g.overlay.end){
    const p=g.overlay.game,tip=S.activities.hint(p);
    S.journal.click(g,'jn.turn.'+tip.dir)
 }
 tap('jn.book');tap('jn.page.2');tap('jn.play','sketch3');tap('jn.start','port');
 let done=false;
 for(let i=0;i<2600&&!g.overlay.end;i++){
    const p=g.overlay.game;
    if(p.gates[p.index])S.regatta.steer(p,p.gates[p.index].dir);
    if([46,227,440].includes(i))draw('pilot'+i,1/60);
    else G.frame(g,w,h,t+=1/60)
 }
 assert.ok(g.overlay.end&&g.overlay.game.solved);
 tap('jn.book','raceend');tap('jn.page.3');tap('jn.watch','tick');tap('jn.back','watch');tap('jn.back','passport');
 tap('jn.visit.16');draw('room');
 assert.equal(g.trip.room.id,11);
 A.toggle(g,'interact');A.toggle(g,'interact');A.toggle(g,'interact');draw();
 assert.ok(g.notebook.secrets&2);tap('venueGame');assert.equal(g.overlay.game.id,0);
 G.key(g,'Escape');G.key(g,'Escape');A.visit(g,30);g.trip.light=2;draw();
 assert.ok(g.notebook.secrets&4);A.leave(g);
 assert.equal(g.notebook.secrets,7);
 assert.deepEqual(g.notebook.wins,[1,1,1]);
 const after=G.encode(g);
 assert.deepEqual(after.run,before.run);
 const b=G.make(JSON.parse(JSON.stringify(after)));assert.deepEqual(b.notebook,g.notebook);
 g=b;G.frame(g,w,h,t+=1);G.perform(g,'charter');G.perform(g,'cc.start.0');
 J.play(g,1);const goal=g.charter.cash;
 while(!g.overlay.end){const tip=S.activities.hint(g.overlay.game);J.click(g,'jn.turn.'+tip.dir)}
 assert.equal(g.charter.cash,goal+6);assert.equal(g.charter.turn,1);
 J.play(g,1);
 while(!g.overlay.end){const tip=S.activities.hint(g.overlay.game);J.click(g,'jn.turn.'+tip.dir)}
 assert.equal(g.charter.cash,goal+6);assert.equal(g.charter.turn,1);
 console.log('Journal passed',w,h,after.notebook)
}finally{native?.dispose()}

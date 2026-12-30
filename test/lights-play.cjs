'use strict';
// Run the live game background callback in a map, a car, buildings and rides.
const {strict:assert}=require('node:assert'),E=require('../render/env.cjs'),S=E.Sky;
const w=1184,h=710,screen=E.init(w,h),native=require('./lights-native.cjs')(w,h);
const g=S.game.make(),ctx=screen.c;
let now=10;
function draw(name){
 ctx.clearRect(0,0,w,h);
 S.game.draw(ctx,g,w,h,now+=1/60,(game,cam,motion)=>{
    game.effects=S.scene.blocks(game.s).fx;
    ctx.drawImage(native.draw(game.s,cam,now,motion),0,0,w,h);
 });
 assert(native.gpu.stats.drawCalls>0);
 if(name)E.png(screen.img,'lights-play-'+name);
}
draw('start');g.hover='build';draw('preview');g.hover=null;
g.s=S.rules.showcase();S.roam.enter(g,18);now+=.78;
draw('finance');
S.drive.enter(g);g.trip.keys.add('w');
for(let i=0;i<85;i++)S.game.frame(g,w,h,now+=1/60);
draw('driving');draw();assert(!native.gpu.stats.dynamicReused);
S.drive.leave(g);now+=.78;draw('parked');
S.roam.visit(g,22);S.places.enter(g,22);assert(g.trip.wheel);now+=6.1;
draw('wheel');draw();assert(!native.gpu.stats.dynamicReused);
S.places.exit(g);S.roam.visit(g,1);S.places.enter(g,1);S.places.activate(g);now+=1;
draw('hall');S.places.exit(g);
S.roam.toggle(g,'ride');now+=.78;draw('rail');draw();
assert(!native.gpu.stats.dynamicReused);
native.dispose();console.log('Gameplay compositing OK');

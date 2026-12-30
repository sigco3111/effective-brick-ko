'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,layout:L,club:C}=S;
const assert=require('node:assert/strict');
const sizes=process.argv.includes('all')?[[320,480],[390,844],[360,640],[844,390],[1440,900],[1024,752],[1280,1024],[900,900],[768,1024],[1920,1200]]:[[1440,900],[390,844]];
for(const [w,h]of sizes){
const g=G.make(),{img,c}=E.init(w,h);
let time=0;function draw(){G.draw(c,g,w,h,time)}
function snap(name){
 draw();E.png(img,'club-'+w+'-'+name);
 const issues=g.hits.filter(q=>q.id!=='sheet'&&q.id!=='dismiss'&&q.id!=='room.floor'&&!q.disabled&&L.find(g,q.x+q.w/2,q.y+q.h/2)?.id!==q.id);
 assert.deepEqual(issues.map(q=>q.id),[],w+'x'+h+' / '+name);
 const outside=g.hits.filter(q=>!q.disabled&&!['sheet','dismiss','room.floor'].includes(q.id)&&(q.x<-.1||q.y<-.1||q.x+q.w>g.l.W+.1||q.y+q.h>g.l.H+.1));
 assert.deepEqual(outside.map(q=>q.id),[],w+'x'+h+' / '+name+' outside viewport');
}
function step(t=1){for(let i=0;i<t*24;i++)G.frame(g,w,h,time+=1/24)}
const key=k=>G.key(g,k);
function tap(id){draw();const q=g.hits.find(q=>q.id===id);assert.ok(q,'missing '+id);const x=q.x+q.w/2,y=q.y+q.h/2;assert.equal(L.find(g,x,y).id,id);G.down(g,x,y);G.up(g,x,y)}
step(.5);G.page(g,'menu');snap('title');tap('club');step(.23);snap('floor');
tap('room.mood.1');step(1.16);snap('dance');
tap('room.clothes');step(2.2);snap('closet');tap('room.wear.4');step(.3);snap('dressed');assert.equal(g.clubLook,4);
tap('room.arcade');step(3.17);snap('arcade');
tap('room.game.0');step(.4);assert.equal(g.overlay.kind,'notes');key('Escape');step(1);snap('west');
tap('room.finch');step(3.4);assert.equal(g.overlay.kind,'radio');key('Escape');step(1.2);snap('east');
tap('room.close');assert.equal(g.page,'menu');assert(!g.overlay);
}

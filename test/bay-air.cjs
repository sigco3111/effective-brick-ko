'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,roam:A,helm:H,rules:R,radio:B,jobs:J,finch:F,frequency:Q}=S;
const live=process.argv.includes('--live');
const {init,png}=E;
let shots=0,errors=[];
function report(g,name){
 const w=g.l.W,h=g.l.H;
 for(const q of g.hits){
   const t=S.layout.find(g,q.x+q.w*.5,q.y+q.h*.5);
   if(q.disabled||q.aliasOf||['sheet','dismiss','stick'].includes(q.id))continue;
   if(t?.id!==q.id)errors.push([name,q.id,t?.id]);
   if(q.x<-.11||q.y<-.11||q.x+q.w>w+.14||q.y+q.h>h+.14||!Number.isFinite(q.x+q.y+q.w+q.h))errors.push([name,q.id,q.x,q.y,q.w,q.h,w,h]);
 }
}
const set=process.argv.includes('--wide')?[[458,713],[390,844],[740,730],[679,620],[1032,900],[1426,785],[940,620],[910,830],[812,375],[310,750],[1244,900],[320,480]]:
 [[1176,720],[390,844],[458,714]];
for(const [w,h] of set){
 let g=G.make(),t=1,b=0;g.s=R.showcase();
 let gpu=live?require('../test/lights-native.cjs')(w,h,{samples:0}):null;
 const {img,c}=init(w,h);
 function shot(name,save=true){
    if(process.argv.includes('--road')&&!/^(?:job|doors|finch-flight|street|lights|pod|watch)/.test(name))return;
    t+=.01;c.fillStyle='#477487';c.fillRect(0,0,w,h);
    G.draw(c,g,w,h,t,(g,camera,m)=>{
      if(gpu){c.drawImage(gpu.draw(g.s,camera,t,m),0,0);gpu.check()}
    });
    const title='air-'+w+'-'+name;
    report(g,title);shots++;
    if(save&&!process.argv.includes('--no'))png(img,title)
 }
 function tick(n){for(let i=0;i<n;i++){t+=1/60;G.frame(g,w,h,t)}}
 try{
    tick(2);shot('play');
    G.key(g,'l');G.key(g,'3');shot('rides');B.tab(g,1);shot('finch');
    B.submit(g,'Can you deliver a parcel?');shot('parcel');
    B.submit(g,'What should I build next?');shot('ask');B.tab(g,2);shot('jobs');
    B.click(g,'air.job.3');shot('team');
    B.click(g,'air.medals');shot('bonus');
    B.tab(g,3);shot('works');
    B.quiz(g);shot('reels');B.click(g,'air.answer.0');shot('clear');
    B.tab(g,0);B.click(g,'air.go');tick(50);shot('plane');
    for(let id=0;id<6;id++){
       J.start(g,id);tick(46);shot('job'+id);
       if(id===3){J.send(g);tick(57);shot('finch-flight')}
       J.assist(g);tick(128);shot('job'+id+'b');
       if(id===0){tick(744);shot('doors')}
       J.stop(g,false)
    }
    H.take(g,'walk',16);F.join(g);tick(81);shot('street');
    B.open(g,1);shot('pod');
    B.submit(g,'Scout B4');shot('scout');
    B.click(g,'air.close');tick(53);shot('watch');
    g.service.perks=7;H.take(g,'boat',18);g.trip.light=2;
    tick(60);shot('lights');B.open(g,3);shot('full');
    g.shift.receipt={id:2,time:121,distance:516,medals:5,pay:6,better:true};
    B.tab(g,2);g.overlay.job=2;g.overlay.receipt=true;shot('win')
 }finally{gpu?.dispose()}
}
console.log({shots,bad:errors.length,first:JSON.stringify(errors.slice(0,28))});if(errors.length)process.exitCode=1;

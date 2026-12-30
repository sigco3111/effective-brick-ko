'use strict';
// A single run, replayed through the actual card gesture recognizer, HUD and movement controller.
const E=require('./env.cjs'),S=E.Sky,G=S.game,A=S.roam,R=S.rules,L=S.layout;
const fps=30,at=t=>Math.round(t*fps),duration=72;
const spans={deal:[0,5.6],locals:[5.6,9.6],exchange:[9.6,14.9],keep:[14.9,18.15],letter:[18.15,25.67],train:[25.67,31.18],station:[31.18,37.1],ascend:[37.1,45.6],bakery:[45.6,50.18],boat:[50.18,58.98],ferry:[58.98,72]};
const captions=[
 [2.1,1,'BUILD','Swipe right to build a whole district. Swipe left to bank cash.'],
 [5.6,2,'MEET','Meet Penn. Every district has a Dot with a job to do.'],
 [9.6,2,'EXPLORE','That skybridge was on the card. Now it’s overhead.'],
 [11.75,2,'EXPLORE','Step inside the Exchange and ring the opening bell.'],
 [14.9,3,'CONNECT','Build Castle Ward beside the towers for a cross-era bonus.'],
 [18.15,4,'LETTERS','Echo misses the last train every night she plays an encore.'],
 [22.08,4,'METRO','Build a waterfront station to keep the trains running late.'],
 [25.67,5,'LAST TRAIN','We can board the last train with Echo.'],
 [28.48,5,'LAST TRAIN','Skip is holding the train until the music ends.'],
 [31.18,6,'AIR MAIL','Echo wrote back. She’s opened a new stop on the pier.'],
 [34.2,6,'MOONLIGHT','Moonlight Station stays here when we start a new city.'],
 [37.1,7,'ASCEND','A lab and a solar district will get us over 100 progress.'],
 [42.43,7,'UTOPIA','Five builds. Welcome to post-singularity utopia.'],
 [45.6,8,'NIGHT SHIFT','Oat has a problem. A train full of people just ordered toast.'],
 [50.18,9,'SET SAIL','We’re taking fresh rolls down the river in the Amity Belle.'],
 [54.4,9,'DELIVER','At Echo’s pier, unload before the bread gets cold.'],
 [58.42,10,'THE BAKERY','Oat opens a stall. Now two neighbors have piers.'],
 [61.75,10,'NIGHT FERRY','They’re running a night ferry. Oat wants to take the first ride.'],
 [66.92,10,'NIGHT FERRY','Next stop, Moonlight Station.']
];
const commands=[
 [4.28,'build',1.01],[5.6,'meetDots'],[7.166,'waveDot'],[8.857,'walkDot'],[10.783,'look',1.208,.556,.992],
 [10.83,'+w'],[11.63,'-w'],[11.75,'venue'],[12.83,'interact'],
 [14.9,'closeWalk'],[16.95,'build',.858],[18.15,'letters'],[22.08,'letters.go.0'],
 [24.4,'build',1.04],[25.67,'letters'],[27.11,'letters.go.0'],[28.48,'interact'],[34.2,'letters.visit'],
 [37.1,'closeWalk'],[39.02,'build',.9],[41.754,'build',1.1],
 [45.6,'continue'],[46.06,'letters'],[46.96,'letters.read.1'],[50.18,'letters.go.3'],[56.99,'storyDrive'],
 [60.6,'letters.visit'],[62.59,'storyFerry'],[69.08,'storyDrive']
].map(([sec,id,len=0,yaw,pitch])=>({f:at(sec),start:at(sec-len),id,len,yaw,pitch}));
function run(w,h,c,opt={}){
 const actions=opt.actions||commands;
 const notes=[],sounds=[],g=G.make({settings:{follow:1}},{cue:(type,g)=>{
    sounds.push({time:g.now,type});
    if(type!=='tower')notes.push(...S.audio.cues(type,g.now))
 },staticCamera:false});
 let i=0,mark,point;
 function seek(t){
   g.now=t;
   G.ready(g);
   if(!g.l)G.frame(g,w,h,t);
 }
 function pointer(d,type,x,y){
    if(g.trip) A.input(g,type,31,x,y);
    else G[type](g,x,y)
 }
 function target(id,t){
   if(opt.fast)return [g.l.cx,g.l.cy];
   c.save();c.beginPath();c.rect(-12,-12,1,1);c.clip();G.draw(c,g,w,h,t);c.restore();
   const q=g.hits.find(v=>v.id===id);
   if(!q||q.disabled)throw Error('No active '+id+' control at '+t+' ('+g.hits.map(q=>q.id).join(',')+')');
   return [q.x+q.w*.5,q.y+q.h*.5]
 }
 function script(f){
   const t=f/fps;
   seek(t);
   const d=actions[i];if(!d)return;
   const {id,start}=d;
   if(f<start)return;
   if(f===d.f&&start<d.f&&!point)throw Error('Overlapping events at '+t);
   const press=id[0]==='+',release=id[0]==='-',swipe=id==='build'||id==='pass';
   if(press||release){
     if(press){
       if(!G.key(g,id.slice(1)))throw Error('Unavailable key '+id+' at '+t);
     }else A.keyUp(g,id.slice(1));
   }else if(id==='zoom'){
     if(f===start)point=[g.trip.zoom];
     const a=L.step((f-start)/(d.f-start));
     A.zoom(g,point[0]*Math.pow(d.yaw,a)/g.trip.zoom);
     if(f!==d.f)return;
   }else if(id.startsWith('tap:')){
     // A click on a model inside a room. Resolve the point with the same
     // triangle hit test as a player, including the miniature Bayfront.
     if(f===start)point=[g.l.W*d.yaw,g.l.H*d.pitch];
     const a=L.step((f-start)/(d.f-start)),x=point[0]-g.l.W*.116*(1-a),y=point[1]+g.l.H*.173*(1-a);
     mark={x,y,f,held:true};
     if(f!==d.f)return;
     if(!opt.fast)target('travel',t);
     const hit=S.places.target(g,x,y);
     if(!hit?.title.endsWith(id.slice(4)))throw Error('Expected '+id+' at '+t+', got '+hit?.title);
     if(opt.fast)hit.run();
     else {pointer(d,'down',x,y);pointer(d,'up',x,y)}
     mark.held=false;
   }else if(id==='look'){
     if(f===start){
        // Rebuild hit regions after a scene cut even when replaying without
        // a framebuffer. The previous portrait's wave target must be gone.
        if(!opt.fast)target('travel',t);
        point=[g.l.W*.5,g.l.H*.48];pointer(d,'down',...point)
     }
     const a=L.step((f-start)/(d.f-start));
     const x=point[0]-d.yaw*a/.00382,y=point[1]-d.pitch*a/.00382;
     pointer(d,'move',x,y);if(f!==d.f)return;
     pointer(d,'up',x,y)
   }else if(swipe){
     if(f===start){
       point=target('card',t);
       point[0]-=g.l.cw*.091;point[1]-=g.l.ch*.094;
       if(!opt.fast){
          pointer(d,'down',...point);
          if(!g.drag)throw Error('Swipe did not grab '+g.s.deck[0]+' at '+t)
       }
     }
     const a=L.step((f-start)/(d.f-start));
     const x=point[0]+g.l.cw*(id==='build'?.434:-.596)*a,y=point[1]-g.l.cw*.099*Math.sin(a*Math.PI*.826);
     if(!opt.fast)pointer(d,'move',x,y);
     mark={x,y,f,held:true};
     if(f!==d.f)return;
     const n=R.uses(g.s),top=g.s.deck[0],before=R.quote(g.s,top,g.site);
     if(opt.fast)G.action(g,id,null,x-point[0],y-point[1]);else pointer(d,'up',x,y);
     if(!g.motion||g.motion.kind!==id||g.motion.at!==t||id==='build'&&R.uses(g.s)!==n+1)throw Error('Failed to '+id+' '+JSON.stringify(before));
     mark.held=false;
   }else{
     const [x,y]=target(id,t);
     if(!G.perform(g,id))throw Error('Cannot perform '+id+' at '+t+' page '+g.page);
     mark={x,y,f}
   }
   if(opt.log&&!press&&!release)console.log(t,id,'progress',g.s.progress,'$',g.s.budget,'days',g.s.days,'lot',R.spots[g.site]?.name,g.trip?A.description(g):'');
   point=null;i++
 }
 function draw(f,bg){
   script(f);
   if(bg)G.draw(c,g,w,h,f/fps,bg);else G.frame(g,w,h,f/fps);
   const next=actions[i],ahead=next?.f-f;
   if(bg&&ahead>0&&ahead<12&&next.start===next.f){
      const hit=g.hits.find(q=>q.id===next.id&&!q.disabled);
      if(hit)return {x:hit.x+hit.w/2,y:hit.y+hit.h/2,f:next.f,anticipate:true}
   }
   return mark
 }
 return {g,draw,notes,sounds,finished:()=>i===actions.length}
}
if(require.main===module){
 const w=1216,h=612,{c}=E.init(w,h);
 const {draw,g}=run(w,h,c,{log:true,fast:process.argv.includes('--fast')});
 for(let i=0;i<at(duration);i++){
    draw(i);
    if(i%fps===0&&g.trip)console.log(i/fps,[g.trip.x,g.trip.y,g.trip.z,g.trip.yaw,g.trip.pitch].map(x=>x.toFixed(2)).join(' '))
 }
 if(!g.s.win||g.s.last!==7||g.s.history.length!==5||g.post.order.join()!=='3,0'||S.letters.near(g)!==0)throw Error('Unexpected finish '+JSON.stringify([g.s.win,g.s.last,g.post.order,S.letters.near(g)]));
 console.log('Run verified',g.s.win)
}
module.exports={fps,at,duration,spans,captions,run};


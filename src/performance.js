'use strict';
// Adapt the world pass independently of the controls. Measure moving frames
// only. Building meshes, taking photos and resizing should never force a drop.
Sky.performance=(()=>{
 const budgets=[750000,1040000,1480000];
 const rates=[30,60,90,120,0];
 // Schedule against a running deadline. At 90 Hz a 60 fps animation needs
 // alternating one- and two-refresh intervals. Resetting on each draw would
 // lock it to 45 fps. Long stalls drop missed frames instead of catching up.
 function cadence(){
    let last=0,next=0,previous=-1;
    return function due(time,hz,urgent=false){
       if(!hz){last=next=time;previous=0;return true}
       const interval=1000/hz,slip=time-next;
       if(previous!==hz||time<last||slip>interval*1.05){
           previous=hz;last=time;next=time+interval;return true
       }
       if(slip<-.54&&!urgent)return false;
       last=time;next=(urgent&&slip<-.54?time:next)+interval;
       if(next<=time+.54)next=time+interval;
       return true
    }
 }
 function pacer(){
    const p={level:2,skip:6,count:0,elapsed:0,headroom:0,prev:0,lastScene:null,stats:false,fps:0,ms:0,draws:0,begin:-1};
    p.constrained=false;
    p.pixels=()=>p.level===0&&p.constrained?491520:budgets[p.level];
    p.reset=()=>{p.prev=0;p.count=p.elapsed=p.headroom=0;p.skip=6;p.begin=-1};
    p.sample=(time,active,scene,hz=60)=>{
       if(scene!==p.lastScene){p.reset();p.lastScene=scene}
       if(p.begin<0){p.begin=time;p.draws=0}
       if(time-p.begin>699){
          p.ms=(time-p.begin)/Math.max(1,p.draws);p.fps=Math.round(1000/p.ms);
          p.begin=time;p.draws=0
       }
       p.draws++;
       const interval=time-p.prev;const live=!!p.prev;
       p.prev=active?time:0;
       if(!live||!active||interval<=0||interval>255)return false;
       if(p.skip>0){p.skip--;return false}
       p.elapsed+=interval;p.count++;
       // A requested 30 fps interval is headroom, not a missed frame.
       // Higher caps can use spare refreshes without forcing a 60 Hz
       // device down to minimum detail in pursuit of an unattainable rate.
       const avg=p.elapsed/p.count*(hz===30?.5:1);
       if(p.count<20&&!(p.count>=9&&avg>36))return false;
       p.headroom=avg<17.6?p.headroom+p.elapsed:0;
       p.count=p.elapsed=0;
       if(p.level>0&&avg>19.7){p.level--;p.reset();return true}
       if(p.level===0&&!p.constrained&&avg>32){p.constrained=true;p.reset();return true}
       if(p.constrained&&p.headroom>625){p.constrained=false;p.prev=0;p.skip=6;return true}
       if(p.level<2&&p.headroom>=2400){p.level++;p.reset();return true}
       return false
    };
    return p
 }
 function meter(ctx,p,gpu,w,h,map){
    const now=performance.now();if(p.nextReadout>now)return;
    p.nextReadout=now+445;
    const s=gpu?.stats,stats=s?'WebGL  '+['Low','Medium','High'][p.level]+'   /   '+s.traceSteps+' ray steps   /   '+Math.round(s.triangles/1000)+'k tris':'Software canvas';
    const a=p.fps?p.fps+' fps   /   '+p.ms.toFixed(1)+' ms':'Sampling frames';
    ctx.textContent=a+'   /   '+map.width+' × '+map.height+'\n'+stats
 }
 // The moving map cursor and speedometer use tightly sized canvases.
 // Keeping them small avoids uploading an entire transparent screen per frame.
 function instruments(speed,pin){
    function surface(v){
       const c=v.getContext('2d',{willReadFrequently:true});
       let key='',visible=false;
       return {
         start(x,y,w,h,k){
           const scale=Math.min(1.66,window.devicePixelRatio||1)*k;
           const p=[x,y,w,h,k,scale].join('/');
           if(p!==key){
              v.width=Math.max(1,Math.round(w*scale));v.height=Math.max(1,Math.round(h*scale));
              v.style.width=w*k+'px';v.style.height=h*k+'px';
              v.style.left=x*k+'px';v.style.top=y*k+'px';key=p;
              c.setTransform(v.width/w,0,0,v.height/h,0,0);
              c.lineCap=c.lineJoin='round'
           }
           if(!visible){v.style.display='block';visible=true}
           c.clearRect(0,0,w,h);c.save();return c
         },
         hide(){if(visible){v.style.display='none';visible=false}}
       }
    }
    const dials=surface(speed),arrow=surface(pin);
    function hide(){dials.hide();arrow.hide()}
    function paint(g,l){
       const r=g.trip,{W,H,k,mobile}=l;
       if(!r||r.duet||r.room||r.map||r.guide||r.hedge){hide();return}
       if(r.car){
          const w=Math.min(W,mobile?487:997),h=mobile?189:212;
          const x=(W-w)/2,y=H-h,c=dials.start(x,y,w,h,k);
          c.translate(-x,-y);Sky.drive.needles(c,g,l);c.restore()
       }else dials.hide();
       const {size,x,y}=Sky.wayfinder.instruments(l,g),sc=size/81;
       const c=arrow.start(x,y,size,size,k);
       c.beginPath();c.roundRect(0,0,size,size,18);c.clip();
       Sky.walkHud.pin(c,size/2+r.x*sc,size/2+r.z*sc,Math.max(6.27,4.226*sc),r.yaw);c.restore()
    }
    return {paint,hide}
 }
 // Keep the static part of the HUD in its own backing store. Repaint
 // controls only on a UI transition. The world keeps its own frame rate.
 function presenter(front,pace){
    let previous='',meters='',last=-1,ready=false;
    function reset(){previous=meters='';last=-1;ready=false;front.hide()}
    function draw(g,c){
       const l=g.l,r=g.trip,a=r?.car,t=g.now,train=r?.ride;
       const menu=r?.guide||r?.map||r?.meet;
       const live=!g.overlay&&!!r&&!r.duet&&!r.commute&&!r.craft&&!train?.pier&&!g.shift?.job&&!g.shift?.pin&&!menu&&!g.toast&&(g.still||t-r.flash>.34)&&!r.stick;
       const stamp=[l.W,l.H,g.page,g.hover,g.held,g.focus,g.touchDevice,g.still,g.mute,g.settings?.follow,g.settings?.bike,Sky.print.cache.size,g.toast?t:0];
       const prevMode=g.wire.splitHud;
       g.wire.splitHud=live;
       if(!live&&prevMode){front.hide();meters=''}
       const o=g.overlay;
       if(o?.kind==='club'){
          stamp.push('club',o.version,o.page,o.selection,g.clubLook,o.running?t:g.still?0:Math.floor(t*24))
       }else if(o?.kind==='settings'){
          const status=g.wire.status?.();
          stamp.push('settings',o.tab,o.line,o.peek,Object.values(g.settings).join(','),status?.gpu,status?.meter,status?.size,status?.level)
       }else if(o?.kind==='garage'){
          stamp.push('shop',o.model,o.paint,o.trim,o.follow,o.yaw,o.pitch,!!g.press?.moved);
       }else if(o?.kind==='vault'){
          stamp.push('vault',o.next?.s.seed,!!o.next,o.swap,o.status,o.undo,o.fail)
       }else if(o?.kind==='notes'&&!o.game){
          stamp.push('notes',o.leaf?t:0,o.leaf?.start,g.notebook.lantern,o.page,o.detail,o.secret,g.notebook.secrets,g.notebook.visits,Sky.pencil.has(o.page))
       }else if(o){stamp.push('over',t)}else if(r?.hedge){stamp.push('maze',t)}else if(live){
          if(r.invitation)stamp.push('lantern',g.notebook.lantern,r.invitation.index,t-r.invitation.at<.284,r.room?.id===10?[r.x,r.z,r.yaw,r.pitch,r.zoom].join('/'):0);
          if(train?.mode!=null)stamp.push('rail',train.mode,train.guest,!!g.delivery,train.code,train.solved,t-train.notes[0]<.23,t-train.notes[1]<.23);
          if(train?.tower)stamp.push('bells',train.window,train.last,train.last>=0&&t-train.notes[train.last]<.339,t-r.first<6.52,r.moved);
          if(r.room?.id===11)stamp.push('spire',g.notebook.secrets,r.room.count);
          if(g.s.quay)stamp.push('quay',g.s.quay,Sky.letters?.near(g));
          if(r.receipt&&t-r.receipt.at<Sky.letters.receiptTime){
             const age=t-r.receipt.at,cam=g.cam;
             // Keep the bubble attached to the dock host while the view moves.
             stamp.push('post',r.receipt.i,cam.eye,cam.yaw,cam.pitch,cam.k,
                !g.still&&(age<.2||age>Sky.letters.receiptTime-.4)?t:0)
          }
          if(r.errand===1&&a?.bus)stamp.push('night-bus',Math.floor(t*30),a.stop,!!a.dwell);
          const elapsed=t-r.first,near=!a&&!r.fly&&!train&&!r.room&&!r.wheel?Sky.drive.nearby(g):null;
          const deadline=r.moved?6.95:12.916;
          const blink=elapsed>=deadline-.5&&elapsed<deadline;
          stamp.push('roam',r.at,Sky.roam.locate(r),r.home?'tour':'walk',r.fly,r.light,!!r.wheel,r.room?.key,r.room?.active,
             train?.paused,train?.done,train?.loop,train?.air?Sky.airways.stage(train.d):'',train?.line,train?.waiting,train?.to,near?.name,r.hint&&elapsed<deadline,blink?t:0);
          const age=r.stampAt==null?Infinity:t-r.stampAt;
          if(age<2.77)stamp.push('stamp',r.stampId,age<2.45?0:t);
          if(a){
             stamp.push(a.color,a.name,a.signal,a.speed<-.01,elapsed<6.5,Array.from(r.keys).join('.'),r.touch.size);
             if(a.guide)stamp.push(a.guide.n,a.guide.at);
             else if(a.signal)stamp.push(Sky.drive.approaching(a));
             for(let i of Object.keys(a.pulse))if(a.pulse[i]>r.then)stamp.push(i)
          }
          const state=r.room?'indoor':[l.W,l.H,r.x.toFixed(2),r.z.toFixed(2),r.yaw.toFixed(2),r.light,r.fly,!!r.wheel,
             g.settings?.follow,a?.color,a?.signal,!!a?.braking,a&&Math.round(a.speed*61.2),a&&Math.round(a.meters),a&&Math.round(a.steer*380),
             (a?.signal||a?.curve?.bend)?Math.sin(t*10.5)>0:false].join('/');
          if(state!==meters||!prevMode){
             front.paint(g,l);meters=state
          }
       }else if(r?.commute&&!g.toast){
          const a=r.commute;stamp.push('job',a.at,a.done,a.paused,a.rate,a.t<2.1,a.waiting,Math.floor(a.pose.d*17))
       }else if(r?.meet&&!g.toast){
          stamp.push('neighbour',r.meet.i,r.meet.n,r.meet.said,r.light,r.meet.sites.length);
       }else if(menu&&!g.toast){
          stamp.push('pause',r.guide,r.map,r.inkMap,g.wire.inking?.(),!!g.saving,r.selected,r.home?'tour':'game',r.light,r.room?.key,!!a,!!train,Sky.roam.locate(r));
       }else if(!r&&g.page==='menu'&&!g.toast){
          stamp.push('title',g.front,g.frontPick,g.still?0:Math.floor(t*24))
       }else if(!r&&g.page==='passes'&&!g.toast){
          stamp.push('passes')
       }else if(!r&&g.page==='charter'&&!g.toast&&!g.press&&!g.pending){
          const x=g.charter,u=g.council;
          stamp.push('charter',x.seed,x.hard,x.phase,x.turn,u.revision,u.page,u.tab,u.zn,u.layer,u.plan,u.n,u.routes?.i,u.routes?.id,g.projectPin);
           if(u.page==='atlas')stamp.push('atlas',u.atlas.revision,u.atlas.test,u.atlas.k,u.atlas.n,u.atlas.id);
          const a=u.watch;
           if(a)stamp.push(a.i,a.play,a.follow,a.pace,a.metric,a.saving,g.glide?t:0);
          if(!u.page&&!g.still){
             if(t-u.focusSince<.5)stamp.push('pulse',t);
             else if(u.layer&&!u.routes)stamp.push('traffic',Math.floor(t*18))
          }
       }else if(!r&&!g.press&&!g.drag&&!g.pending&&!g.motion&&!g.toast&&!g.glide&&!g.spring&&(!g.bump||t-g.bump>.36)&&!g.page){
          const v=g.v,s=g.s;
          stamp.push('board',g.site,g.manual,g.blueprint,g.cameraTools,g.post?.active,g.post?.opened,g.post?.unread,g.post?.invite,s.seed,s.mode,s.history.length,s.deck[0],s.deck[1],s.budget,s.progress,v.x,v.z,v.span,v.yaw,v.pitch);
          // Keep subtle smoke, pin pulses and spray moving while the board is idle.
          if(t-last>.106)previous=''
       }else stamp.push('raw',t);
       const key=stamp.join('|');
       if(ready&&previous===key)return true;
       ready=true;previous=key;last=t;c.clearRect(0,0,g.w,g.h);return false
    }
    draw.reset=reset;
    return draw
 }
 return {pacer,meter,presenter,instruments,cadence,rates}
})();

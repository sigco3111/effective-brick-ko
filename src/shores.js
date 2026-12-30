'use strict';
// The two places past the bridges. Both work with a continuous walk, a
// landing, or a stop on the travel map. Nothing here advances the city.
Sky.shores=(()=>{
 const G=Sky.game,H=Sky.helm,A=Sky.roam,J=Sky.jobs,K=Sky.bay,F=Sky.finch;
 const {sin,cos,tau}=Sky.mesh;
 const {hit,small,button,clamp}=Sky.layout;
 const {text,para,line,disk,icon,rect,poly,raise,flat,grad,colors:P}=Sky.ink;
 const {choice,end}=Sky.picture.timing;
 const name=n=>Sky.cinema.name(n);
 const label=n=>n===31?'Watch film':'Light watch';
 const turn=x=>Math.atan2(sin(x),cos(x));
 const lightNames=['Honey','Patina','Aster'];
 const lights=['#ffd160','#8cfbe6','#ff9484'];
 const angle=(eye,p)=>{
    const x=p.x-eye[0],z=p.z-eye[2],y=p.y-eye[1];
    return [Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z))]
 };
 function message(g){
    const a=g.trip.ride;
    return a.stop===31?'Last Light. '+caption(a)+' '+(a.ask?'Press 1 for the lighthouse or 2 for the moon.':'Space pauses. X leaves the cinema.'):
       'Wick Light. '+(a.done?'Look across the harbour. Space replays the watch.':'Find balloon '+(a.index+1)+' of 3. Drag or use the arrows. Hold it in the circle, or press Space for tracking.')+' X returns to the pier.'
 }
 function enter(g,n){
    const r=g.trip;
    if(!r||n!==31&&n!==32||g.overlay||r.meet||r.ride||r.hedge||r.commute)return false;
    if(r.craft)H.shore(g);
    if(r.car)Sky.drive.leave(g);
    if(r.fly||K.near(r.x,r.z)!==n)A.visit(g,n);
    const a=r.ride={stop:n,pier:true,at:0,reel:0,done:false,ask:false,paused:false,
       zoom:r.zoom,x:r.x,z:r.z,light:r.light,sky:r.liveSky,px:r.pitch,py:r.yaw,reward:0,
       index:0,settle:0,aim:0,auto:false,assist:false,flight:null,record:false};
    g.held=g.toast=g.focus=null;r.map=r.guide=false;r.liveSky=false;r.light=2;
    r.zoom=1;r.then=g.now;r.flash=g.now-.37;r.hint=false;r.scout=null;r.lyre=null;
    if(n===32){
       H.bake(g.s);r.yaw=-1.287;r.pitch=.13;
       a.flight=balloon(g,a);g.service.visits|=2
    }else g.service.visits|=1;
    A.clear(g);G.cue(g,'page');G.save(g);return true
 }
 function leave(g){
    const r=g.trip,a=r.ride;
    if(!a?.pier)return false;
    r.ride=null;r.yaw=a.py;r.pitch=a.px;r.light=a.light;r.liveSky=a.sky;r.zoom=a.zoom;
    r.x=a.x;r.z=a.z;r.flash=r.then=g.now;r.hint=false;r.roll=0;g.toast=null;g.focus=null;
    r.y=Sky.footpaths.ground(g.s,r.x,r.z)+.122;
    A.clear(g);G.cue(g,'door');return true
 }
 function embark(g){
    const r=g.trip,n=r.selected;
    if(n<31||n>32)return false;
    if(r.craft?.kind==='plane'||r.craft?.kind==='boat')return H.route(g,n);
    H.take(g,'boat');return H.route(g,n)
 }
 function aim(g){
    const a=g.trip.ride;
    if(!a?.pier||a.done||a.stop!==32)return false;
    a.auto=!a.auto;a.assist=true;G.cue(g,'tap');return true
 }
 function reset(g){
    const r=g.trip,a=r.ride;
    Object.assign(a,{done:false,at:0,reel:0,ask:false,paused:false,index:0,settle:0,aim:0,reward:0,auto:false,assist:false,record:false});
    if(a.stop===32){a.flight=balloon(g,a);r.yaw=-1.287;r.pitch=.13}
    r.zoom=1;A.clear(g);G.cue(g,'page');return true
 }
 function toggle(g,id){
    const r=g.trip,a=r.ride;
    if(['quay.leave','back','ride'].includes(id))return leave(g);
    if(id==='quay.restart')return reset(g);
    if(id==='quay.aim')return aim(g);
    if(id==='quay.quiz'){Sky.radio.open(g,3);return Sky.radio.quiz(g)}
    if(id==='quay.next'){
       const n=a.stop===31?32:31;
       leave(g);H.take(g,'boat');return H.route(g,n)
    }
    if(id==='quay.pause'){
       if(a.done)return reset(g);
       if(a.ask)return false;
       a.paused=!a.paused;G.cue(g,'tap');return true
    }
    if(a.ask&&(id==='quay.moon'||id==='quay.lamp')){
       a.ask=a.paused=false;a.reel=id==='quay.lamp'?1:2;G.cue(g,'bell');return true
    }
    return false
 }
 function key(g,k){
    const r=g.trip,a=r.ride;
    if(k==='escape'||k==='enter'&&a.done||k==='x')return leave(g);
    if(k==='r'){A.leave(g);return true}
    if(k==='k'){g.wire.portrait?.(g);return true}
    if(k==='v'||k==='f'||k==='b'){leave(g);return A.key(g,k)}
    if(k==='t'&&a.stop===32){r.light=(r.light+1)%3;return true}
    if(a.ask&&(k==='1'||k==='2'))return toggle(g,k==='1'?'quay.lamp':'quay.moon');
    if((k===' '||k==='enter'&&!g.focus)&&!a.ask)return toggle(g,a.stop===32&&!a.done?'quay.aim':'quay.pause');
    if(a.stop===32){
       if(k==='='||k==='+'||k==='-'){A.zoom(g,k==='-'?.868:1.153);return true}
       if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k)){
          r.keys.add(k);a.auto=false;g.focus=null;return true
       }
    }
    return false
 }
 function balloon(g,a){
    // A drifting envelope in the skyline. Each flight stays above the roofs
    // and is framed against a different shore of the actual city.
    const k=a.index,t=a.at;
    const [ox,oz,h,r]=[[21.896,9.888,5.13,.836],[26.761,16.221,8.02,1.14],[18.061,1.33,7.47,1.21]][k];
    const x=ox+Math.cos(.973*t+k*.56)*1.165,z=oz+sin(t*.71+k*1.561)*.964;
    const y=Math.max(H.floor(x,z)+1.53,h+.476*Math.cos(t*.81+2*k));
    return {x,y,z,scale:r,style:k,tilt:sin(t*2.34)*.134,turn:t*.406}
 }
 function pivot(r){
    return [K.east+sin(r.yaw)*.587,3.48,K.house[2]+cos(r.yaw)*.587]
 }
 function tick(g,dt){
    const r=g.trip,a=r.ride,s=g.service;
    if(a.stop===31){
       if(a.paused||a.ask||a.done)return;
       const prev=a.at;
       a.at+=dt;
       if(a.at>=choice&&!a.reel){a.ask=true;a.at=choice;G.cue(g,'tap');return}
       if(prev<13.8&&a.at>=13.8)G.cue(g,a.reel===1?'bell':'page');
       if(a.at>=end){
          a.at=end;a.done=true;
          const b=1<<(a.reel-1);
          if(!(s.shows&b)){s.shows|=b;a.reward=1;J.token(g,1)}
          Sky.letters?.shore(g,a);
          G.save(g);G.cue(g,'stamp')
       }
       return
    }
    const held=k=>r.keys.has(k)||r.tap?.key===k&&r.tap.until>g.now?1:0;
    const turnSpeed=dt*(held('shift')?1.621:.924)/r.zoom;
    r.yaw+=(held('a')+held('arrowleft')-held('d')-held('arrowright'))*turnSpeed;
    r.pitch=clamp(r.pitch+(held('w')+held('arrowup')-held('s')-held('arrowdown'))*turnSpeed,-1.366,1.44);
    if(a.done||a.paused)return;
    a.at+=dt;
    const p=a.flight=balloon(g,a);
    if(a.settle>0){a.settle-=dt;return}
    const [yaw,pitch]=angle(pivot(r),p);
    const dx=turn(yaw-r.yaw),dy=pitch-r.pitch;
    if(a.auto){
       const k=1-Math.exp(-dt*6.511);
       r.yaw+=dx*k;r.pitch+=dy*k
    }
    const d=Math.hypot(dx*Math.cos(r.pitch),dy);
    const hold=d<.095/r.zoom;
    a.aim=clamp(a.aim+(hold?1.238:-2.14)*dt);
    if(a.aim>=1){
       a.index++;a.aim=0;a.settle=.341;
       if(a.index===3){
          a.done=true;
          const q=Math.max(1,Math.round(10*a.at));
          if(!a.assist&&(!s.signal||q<s.signal)){s.signal=q;a.record=true}
          a.reward=s.beacons?1:3;
          s.beacons=Math.min(999999,s.beacons+1);
          J.token(g,a.reward);Sky.letters?.shore(g,a);G.cue(g,'win');G.save(g);
          a.flight=null
       }else{
          a.flight=balloon(g,a);a.auto=false;G.cue(g,'bell')
       }
    }
 }
 function camera(g,w,h){
    const r=g.trip,a=r.ride;
    const view=a.stop===31?Sky.street.camera(w,h,[K.west,1.117,11.882],0,-.011,2,Math.min(.777,1.343*h/w)):
          Sky.street.camera(w,h,pivot(r),r.yaw,r.pitch,r.light,1.236*r.zoom);
    view.pier={shows:g.service.shows,kind:a.stop,reel:a.reel,at:a.at,flight:a.flight};
    if(g.service.perks&4)view.garland=true;
    Sky.concourse.patrons(g,view);
    return view
 }
 function caption(a){
    const t=a.at;
    return a.done?(a.reel===2?'The moon kept the path lit.':'The last ferry made it home.')+(a.reward?'   +1 ticket':''):
       a.ask?'One brick. Where should Finch put it?':
       t<2.82?'The last ferry had lost its way.':t<5.85?'The tower was one brick short of a light.':
       t<choice?'Finch had exactly one brick.':
       t<13.86?(a.reel===2?'It was a long flight to the moon.':'Finch flew low over the water.'):
       t<17.76?(a.reel===2?'The moon sent its light to every window.':'The tower woke just in time.'):
       a.reel===2?'A thousand windows showed the way.':'By morning, everyone was home.'
 }
 function balloonHud(c,g,l,a){
    const {W,H,mobile:m}=l,cam=g.cam;
    const p=a.flight,u=W/2,v=H/2;
    if(!p)return;
    const col=lights[a.index],k=cam.k*.094/g.trip.zoom;
    const [sx,sy,d]=cam.proj([p.x,p.y,p.z]);
    const radius=Math.max(17,cam.k*p.scale*.737/Math.max(d,2));
    if(d>0&&sx>radius+5&&sy>101+radius&&sx<W-radius-5&&sy<H-142-radius){
       for(let i=0;i<4;i++){
          c.save();c.translate(sx,sy);c.rotate(i*tau*.25);
          const path=[[radius*.72,radius],[radius,radius],[radius,radius*.72]];
          line(c,path,'#01132897',4.74);line(c,path,col,2.48);
          c.restore()
       }
       if(!a.auto)hit(g,'quay.aim',sx-radius,sy-radius,radius*2,radius*2,'Track balloon')
    }else{
       const [yaw,pitch]=angle(cam.eye,p);
       const dx=-turn(yaw-g.trip.yaw),dy=g.trip.pitch-pitch;
       const b=Math.min((W*.453-18)/(Math.abs(dx)||1e-5),(H*.5-168)/(Math.abs(dy)||1e-5));
       c.save();c.translate(u+dx*b,v+dy*b);c.rotate(Math.atan2(dy,dx));
       poly(c,[[16,0],[-10,12],[-6,0],[-10,-12]],col,ink(),2);c.restore()
    }
    disk(c,u,v,k,null,'#061326ba',5.89);
    disk(c,u,v,k,null,'#f8fdffd6',1.5);
    disk(c,u,v,2.81,P.paper,'#05142cc9',1.36);
    for(let i=0;i<4;i++){
       c.save();c.translate(u,v);c.rotate(i*tau*.25);
       line(c,[[0,k*.782],[0,k+11]],'#08152ad4',4.1);
       line(c,[[0,k*.782],[0,k+11]],P.paper,1.94);c.restore()
    }
    if(a.aim){
       c.beginPath();c.arc(u,v,k,tau*-.25,tau*(a.aim-.25));
       c.lineWidth=5.1;c.strokeStyle=P.lime;c.stroke()
    }
    const ty=m?105:127,tw=m?316:373;
    rect(c,(W-tw)/2,ty-20,tw,43,17,'#06182de7');
    disk(c,(W-tw)/2+24,ty,8,col);
    text(c,lightNames[a.index]+'    /    '+(a.index+1)+' of 3    /    '+J.clock(a.at),u+10,ty+1,m?17:19.8,chalk(),'number','center',tw-54,.47)
 }
 const ink=()=>'#06182d',chalk=()=>'#fcffef';
 function hud(c,g,l){
    const {W,H,mobile:m}=l,r=g.trip,a=r.ride,stage=a.stop===31;
    const y=m?16:26,x=m?13:25,ph=m?52:60,tw=m?W-139:296;
    c.fillStyle=grad(c,0,0,0,H,[[0,'#041224b3'],[.193,'#04122400'],[.761,'#04122400'],[1,'#041224c7']]);c.fillRect(0,0,W,H);
    rect(c,x,y,tw,ph,15,'#0a1b30ea','#b6edff67',1.45);
    icon(c,stage?'camera':'sun',x+(m?24:29),y+ph*.5,m?23:26,P.lime);
    text(c,stage?'Last Light':'Signal watch',x+(m?47:54),y+ph*.5,m?22:26,chalk(),'italic','left',tw-62,-.64);
    const bw=m?100:149;button(c,g,'quay.leave',W-bw-x,y,bw,ph,m?'Leave':'To pier','navy','left',m?17:19.5,false,'Return to the pier (X)');
    if(!m||H>830)small(c,g,'studio','camera',W-x-(m?23:bw+38),y+(m?89:ph*.5),m?46:53,'Photograph this view (U)',true);
    const cy=H-(m?127:121),fy=H-(m?79:83),fh=m?54:57;
    if(!stage)balloonHud(c,g,l,a);
    if(!stage&&a.done){
       const t=a.reward+' '+(a.reward===1?'ticket':'tickets');
       const label=(a.record?'Record':'Signals found')+'    /    '+(a.at).toFixed(1)+' s    /    +'+t;
       const w=Math.min(483,W-32);
       rect(c,(W-w)/2,104,w,54,14,'#091e31ef',P.lime,1.46);
       text(c,label,W/2,131,20.1,P.lime,'number','center',w-28)
    }
    const msg=stage?caption(a):a.done?'All three balloons are safe. Look around the bay.':a.auto?'Tracking the signal.':'Keep the balloon in the circle. '+(m?'Drag to aim.':'Drag or use the arrows.');
    const w=Math.min(m?W-26:706,msg.length*(m?8.98:11.68)+41);
    rect(c,(W-w)/2,cy-23,w,47,15,'#071b2fed','#edfaff45',1.31);
    text(c,msg,W/2,cy,m?18.73:21.1,P.paper,'bold','center',w-22);
    const commands=stage&&!a.done?
       a.ask?[['lamp','Light the tower','sun'],['moon','Light the moon','moon']]:
          [['pause',a.paused?'Play':'Pause',a.paused?'right':'pause'],['quiz','Film quiz','camera']]:
       a.done?[['restart','Replay','loop'],['next',stage?'Boat to Wick Light':'Boat to Paradise','boat']]:
       [['aim',a.auto?'Manual aim':'Track signal','locate'],['daylight','Change light','sun']];
    const wide=Math.min(W-x*2,m?483:554),left=(W-wide)*.5,half=(wide-11)*(a.done?.394:.5);
    commands.forEach(([k,txt,ic],j)=>{
       const id=k==='daylight'?k:'quay.'+k,tx=j?left+half+11:left;
       button(c,g,id,tx,fy,j?wide-11-half:half,fh,txt,!j&&!a.done||a.done&&j?'lime':'navy',ic,m?17.4:20.4)
    });
    if(stage&&!a.done){
       rect(c,0,H-6,W,6,0,'#081830cc');rect(c,0,H-6,W*a.at/end,6,0,P.mint);
       rect(c,W*choice/end-2.2,H-10,4.4,10,0,'#ffe399')
    }
 }
 return {aim,enter,leave,embark,toggle,key,tick,balloon,camera,hud,message,caption,label}
})();

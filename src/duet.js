'use strict';
// Nocturne. Scout supplies four notes and Echo supplies the left hand.
// The score is a four-character string, stored only when the player keeps it.
// The stage, the sound engine and the return train use the same score.
Sky.duet=(()=>{
 const {sin,cos}=Sky.mesh;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>clamp(x)**2*(3-2*clamp(x));
 const keys=[60,62,64,65,67,69,71,72],roots=[7,8,7,10,9,10,11,7];
 const times=[.085,.449,.91,1.271],end=1.931;
 const valid=a=>typeof a==='string'&&/^[1-8]{4}$/.test(a);
 const name=q=>'CDEFGABC'[q-1]||'';
 const playing=(a,t)=>valid(a?.phrase)&&t>=a.start&&t-a.start<end;
 function score(a,hit){
    if(!valid(a))return;
    for(let j=0;j<4;j++){
       const k=+a[j]-1,t=times[j],h=keys[k];
       hit(t,h,'felt',j===3?.171:.153,2.19,.18,.46);
       if(j!==1){
          const bass=48+[0,2,4,5,7,9,11][roots[k]-7];
          hit(t+.018,bass,'felt',.112,2.24,-.28,.51);
          if(j===3)hit(t+.061,bass-12,'felt',.066,2.69,-.16,.56)
       }
    }
 }
 function pose(a,t){
    const time=t-a.start;
    let live=-1,hi=18,lo=9,press=0,bass=0,high=-1,low=-1;
    if(valid(a.phrase)&&time>-.5&&time<end+.65)for(let j=0;j<4;j++){
       const k=+a.phrase[j]-1,dt=time-times[j];
       const weight=ease((dt+.193)/.159);
       if(weight<=0)break;
       hi+=(14+k-hi)*weight;
       if(j!==1)lo+=(roots[k]-lo)*weight;
       const down=ease((dt+.057)/.074)*(1-ease((dt-.097)/.164));
       if(dt>=-.019&&dt<.173){
          high=14+k;if(j!==1)low=roots[k];live=j
       }
       press+=down;if(j!==1)bass+=down
    }
    return {live,high,low,hi,lo,bass,press,age:time}
 }
 function open(g,fromBox=false){
    const r=g.trip,n=g.s.slots.indexOf(12);
    if(!r||n<0||r.duet||g.pending||g.delivery||r.map||r.guide||r.meet)return false;
    if(r.room?.id!==12&&!(Sky.carriage.inside(r.ride)&&r.ride.guest===12)&&!(fromBox&&Sky.musicbox.available(g)>=0))return false;
    Sky.roam.clear(g);
    r.duet={n,phrase:g.tune||'',input:'',last:0,noteAt:-25,start:-25};
    g.focus=g.toast=null;g.wire.present?.reset?.();g.wire.change?.(g);
    return true
 }
 function close(g){
    const r=g.trip;
    if(!r?.duet)return false;
    const pier=r.duet.pier,leaveToClub=r.duet.fromJukebox;
    if(r.ride)r.ride.wave=g.now;
    r.duet=null;r.then=g.now;g.focus=g.toast=null;
    Sky.roam.clear(g);g.wire.present?.reset?.();g.wire.change?.(g);
    if(leaveToClub)Sky.roam.leave(g);
    else if(pier!=null)Sky.musicbox.open(g,pier);
    return true
 }
 function start(g,a,delay){
    a.start=g.now+delay;
    Sky.game.cue(g,(delay?'pianoAnswer':'pianoDuet')+a.phrase)
 }
 function command(g,id){
    const a=g.trip?.duet;
    if(id==='open')return open(g);
    if(!a)return false;
    if(id==='close')return close(g);
    if(id==='record'){
       if(!valid(g.tune)||g.tune!==a.phrase||a.input)return false;
       if(a.fromJukebox)close(g);
       else{
          if(!Sky.club.open(g,true)||!Sky.club.jukebox(g))return false;
          g.overlay.returnPiano=true
       }
       return Sky.jukebox.sideB(g,true)
    }
    if(id==='keep'){
       if(!valid(a.phrase)||a.input)return false;
       g.tune=a.phrase;Sky.game.save(g);Sky.game.cue(g,'stamp');
       a.saved=g.now;
       return true
    }
    if(a.start>g.now||playing(a,g.now))return false;
    if(id==='clear'){
       a.input=a.phrase='';a.start=a.noteAt=-25;a.saved=null;
       Sky.game.cue(g,'tap');return true
    }
    if(id==='again'){
       if(!valid(a.phrase)&&!g.tune)return false;
       if(!a.phrase)a.phrase=g.tune;
       a.input='';start(g,a,0);return true
    }
    if(!/^[1-8]$/.test(id))return false;
    const k=+id;
    a.input+=k;a.noteAt=g.now;a.last=k;a.saved=null;
    a.phrase='';a.start=-25;
    Sky.game.cue(g,'key'+keys[k-1]);
    if(a.input.length===4){
       a.phrase=a.input;a.input='';
       start(g,a,.327)
    }
    return true
 }
 function key(g,k){
    const op={b:'record',escape:'close',z:'close',backspace:'clear',delete:'clear',s:'keep',r:'again',' ':'again'}[k];
    if(op||/^[1-8]$/.test(k)){
       command(g,op||k);return true
    }
    return false
 }
 function input(g,type,pointer,x,y,cancel){
    const r=g.trip,L=Sky.layout,p=L.find(g,x,y);
    const id=!p||p.disabled?'':p.id;
    if(type==='down'){
       g.focus=null;g.held=id;r.touch.set(pointer,{id});
       if(/^duet\.[1-8]$/.test(id))command(g,id.slice(5))
    }else if(type==='move'){
       g.hover=id;
       const hit=r.touch.get(pointer);
       if(hit&&hit.id!==id&&/^duet\.[1-8]$/.test(hit.id)&&/^duet\.[1-8]$/.test(id)){
          hit.id=g.held=id;command(g,id.slice(5))
       }
    }else{
       const start=r.touch.get(pointer);
       r.touch.delete(pointer);g.held=null;
       if(!cancel&&id&&id===start?.id&&!/^duet\.[1-8]$/.test(id))Sky.game.perform(g,id)
    }
 }
 function label(g){
    const a=g.trip.duet;
    if(a.saved!=null&&g.now-a.saved<3.25)return g.wire.saved?.()===false?'Kept for this visit.':'Kept! Make a record?';
    if(playing(a,g.now)||a.start>g.now)return 'Echo’s turn';
    if(a.input)return 'Your turn';
    if(a.phrase)return g.tune===a.phrase?'I remember this one.':'Keep it for the train?';
    return 'Play four notes for Echo'
 }
 function camera(g,w,h,lens=null){
    const d=g.trip.duet,u=pose(d,g.now),playing=u.age>-.32&&u.age<end,still=g.still;
    const rock=playing&&!still?sin(13.4*u.age):0;
    const sway=still?0:sin(g.now*1.47)*.013;
    const room={id:12,n:d.n,key:'room/'+d.n+'/12/',arrival:0,duet:true,active:playing,
       count:playing?1:0,at:d.start,note:-1,noteAt:-30,high:u.high,low:u.low,score:d.input||d.phrase,beat:u.live};
    const c=cos(-.217),s=sin(-.217),px=-.236,pz=1.313;
    const look=ease((u.age-1.502)*2.73)*(1-ease((u.age-3.09)*1.93));
    const guest={x:px*c+pz*s,z:-.782-px*s+pz*c,y:.292,yaw:Math.PI-.217,scale:.886,id:12,n:d.n,
       level:3,seed:413,sit:true,host:true,walk:0,phase:0,bank:.023*rock,
       look:.597,wave:0,turn:.351+.089*rock+.664*look,tilt:.089-.056*rock-.103*look,
       wrists:[[px-(u.hi-17)*.098,1.298-.103*u.press,.782],
                [px-(u.lo-17)*.098,1.298-.103*u.bass,.782]]};
    const eye=lens?.eye||[-2.876+sway,2.077,-.425],at=lens?.at||[-.5,1.211,-.014];
    const dx=at[0]-eye[0],dy=at[1]-eye[1],dz=at[2]-eye[2];
    const cam=Sky.street.camera(w,h,eye,Math.atan2(dx,dz),Math.atan2(dy,Math.hypot(dx,dz)),lens?.light??2,
       lens?.scale??(w<h?1.154:1.075),null,null,room);
    cam.mates=[guest];return cam
 }
 function hud(c,g,l){
    const {text,rect,line,disk,icon}=Sky.ink,{hit,hover,button}=Sky.layout;
    const a=g.trip.duet,q=pose(a,g.now),{W,H,mobile}=l,m=mobile;
    const play=playing(a,g.now)||a.start>g.now;
    const theme=a.input||a.phrase;
    const w=m?Math.min(624,W-24):699,x=(W-w)/2;
    const h=m?203:238,bottom=m?15:26,y=H-h-bottom;
    const top=m?17:24;
    const P=Sky.pixel,Z=Sky.enamel;
    const f=m?18:22,ivory='#fff4c7',blue='#13375f';
    Z.button(c,x,top,w,68,'navy',3,2);
    icon(c,'music',x+30,top+34,28,'#ffd153');
    text(c,label(g),x+52,top+34,f,'white','bold','left',w-181);
    Sky.layout.small(c,g,'audio',g.mute?'mute':'sound',x+w-91,top+34,45,g.mute?'Unmute (M)':'Mute (M)',true);
    Sky.layout.small(c,g,'duet.close','close',x+w-34,top+34,45,'Leave the duet (Escape)',true);
    // A mahogany tabletop with the four pencilled notes pinned to it.
    Z.window(c,x,y,w,h,'deep');
    const stripW=Math.min(242,w*.52),start=W/2-stripW/2;
    const lineY=y+(m?27:31);
    rect(c,start,lineY-17,stripW,34,5,ivory,'#ad732d',2);
    for(let k of [-1,1])disk(c,W*.5+k*(stripW*.5-10),lineY,3,'#a97947');
    for(let i=0;i<4;i++){
       const xx=W/2+(i-1.5)*(stripW-32)/4,hot=q.live===i;
       if(hot)disk(c,xx,lineY,14,'#f79a45');
       if(theme[i])text(c,name(theme[i]),xx,lineY+1,21,blue,'number','center');
       else line(c,[[xx-7,lineY+2],[xx+7,lineY+2]],'#b49a6d',3)
    }
    const ky=y+(m?53:59),kh=m?79:95,kw=(w-32)/8;
    P.fill(c,x+11,ky-6,w-22,kh+14,'#111731',6);
    for(let j=0;j<8;j++){
       const k=j+1,id='duet.'+k,hot=hover(g,id);
       const xx=x+16+kw*j,trig=g.now-a.noteAt<.167&&a.last===k,answer=q.live>=0&&+theme[q.live]===k;
       const on=trig||answer;
       const ink=on?'#672405':blue;
       rect(c,xx+1,ky+(on?3:0),kw-2,kh,4,on?'#e18430':'#b2bfcc');
       rect(c,xx+1,ky+(on?3:0),kw-2,kh-5,4,answer?'#74efca':trig?'#ffde7e':hot?'#ffe1a7':'#fff7df');
       text(c,name(k),xx+kw/2,ky+kh*.535+(on?2:0),m?17.3:22,ink,'bold','center');
       text(c,''+k,xx+kw/2,ky+kh*.788+(on?2:0),m?15.6:18.5,ink,'number','center');
       hit(g,id,xx,ky,kw,kh+5,'Play '+name(k)+(j===7?' high':'')+' ('+k+')',play)
    }
    for(let j of [1,2,4,5,6]){
       const a=x+16+kw*j;
       rect(c,a-kw*.161,ky-3,kw*.322,kh*.363,3,'#131629');
       rect(c,a-kw*.124,ky-2,kw*.248,kh*.307,2,'#304268')
    }
    const gap=9,bw=(w-32-2*gap)/3,bh=m?43:51,by=y+h-bh-13;
    const replay=!valid(a.phrase)&&!!g.tune;
    button(c,g,'duet.clear',x+16,by,bw,bh,'Clear','navy','',m?17:19,play||!theme,'Clear these notes (Backspace)');
    button(c,g,'duet.again',x+16+bw+gap,by,bw,bh,replay?'Recall':'Replay','blue','',m?17:19,play||!a.phrase&&!g.tune,replay?'Recall the saved tune (R)':'Replay (R)');
    const same=g.tune&&g.tune===a.phrase;
    button(c,g,same?'duet.record':'duet.keep',x+w-16-bw,by,bw,bh,same?'Cut record':g.tune?'Replace':'Keep tune',same?'yellow':'lime',same?'music':'',m?17:19,!a.phrase,same?'Cut a record with Echo (B)':'Keep this tune for Echo on the train (S)')
 }
 return {open,close,valid,score,key,command,camera,hud,label,pose,input}
})();

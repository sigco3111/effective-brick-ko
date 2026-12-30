'use strict';
// The station record is optional. The browser owns the transport, so
// changing scenes, restarting the city and resizing never rewind the song.
Sky.jukebox=(()=>{
 const T=Sky.turntable,L=Sky.layout,Z=Sky.enamel,X=Sky.pixel,I=Sky.ink;
 const {button,small,hover,clamp,hit}=L,{text,icon}=I;
 const gold='#ffda66',mint='#84ffd3',paper='#fff6d3',blue='#afdfff';
 const read=g=>g.wire.record?.('read')||T.idle;
 const time=v=>Math.floor(v/60)+':'+String(Math.floor(v)%60).padStart(2,'0');
 const title=s=>s?'Marginal Notes':'The 12:12';
 const length=s=>s.side?.duration||T.duration;
 // A closed record player cannot steal the music back from a later
 // selection. One in-flight render per game, no copies in the save file.
 function sideB(g,listen=false){
    const a=g.overlay,op=g.wire.record,plan=Sky.pressing.plan(g);
    if(!op||!plan||a?.page!=='jukebox'||a.cutting)return false;
    const s=read(g);
    const open=()=>g.overlay===a&&a.page==='jukebox';
    const install=record=>{
       if(!open()||record.key!==Sky.pressing.plan(g)?.key)return;
       const before=read(g);
       if(before.side?.key!==record.key)op('flip',record);
       else op('stop');
       a.scrub=null;a.version++;
       if(listen&&!g.mute&&g.settings.music&&g.settings.master)op('play');
       g.wire.change?.(g)
    };
    if(s.side?.key===plan.key){install(s.side);return true}
    if(g.cutRecord?.key===plan.key){install(g.cutRecord);return true}
    if(g.cutting&&g.cutting.key!==plan.key)return false;
    if(T.active(s))op('pause');
    const job=g.cutting??={key:plan.key,work:Sky.pressing.cut(plan).then(wave=>({...plan,wave}))};
    a.cutting=plan;a.scrub=null;a.version++;a.notice=null;g.wire.change?.(g);
    job.work.then(record=>{
       if(g.cutting===job){g.cutRecord=record;g.cutting=null}
       if(a.cutting===plan)install(record)
    }).catch(()=>{
       if(g.cutting===job)g.cutting=null;
       if(a.cutting===plan)a.notice='The record jammed. Try Side B again.'
    }).finally(()=>{
       if(a.cutting===plan){a.cutting=null;a.version++;g.wire.change?.(g)}
    });
    return true
 }
 function piano(g,a){
    if(g.trip||g.pending||g.delivery||g.now<g.lock)return false;
    if(T.active(read(g)))g.wire.record('pause');
    const origin=g.page;
    Sky.options.push(g,null);
    if(!Sky.game.perform(g,'tour')){Sky.options.push(g,a);return false}
    Sky.carriage.lastTrain(g);
    g.trip.cameFrom=origin;g.trip.returnRecord=a;
    if(!Sky.duet.open(g)){Sky.roam.leave(g);return false}
    g.trip.duet.fromJukebox=true;return true
 }
 function save(g,a,side,wav){
    if(!side)return false;
    const name='Effective-Brick-Marginal-Notes-'+side.key;
    const done=(msg)=>{a.notice=msg;a.version++;g.wire.change?.(g)};
    const fail=()=>done('Couldn’t save here. Try a browser tab.');
    try{
       if(wav){
          if(!g.wire.file)return false;
          g.wire.file(name+'.wav',side.wave,'audio/wav');done('Stereo WAV ready. 21 seconds.');
       }else{
          if(!g.wire.download&&!g.wire.previewSheet)return false;
          const copy=Sky.sleeve.printB(side),label='Marginal Notes, Side B. '+side.theme.split('').join(' ')+'.';
          const out=g.wire.previewSheet?g.wire.previewSheet(copy,name+'.png',label):g.wire.download(copy,name+'.png');
          Promise.resolve(out).then(()=>done('Your 2400 × 2400 sleeve is ready.')).catch(fail)
       }
    }catch{fail()}
    return true
 }
 function action(g,k){
    const a=g.overlay,rec=g.wire.record,s=read(g);
    if(a?.page!=='jukebox')return false;
    if(a.cutting)return false;
    a.notice=null;
    if(k==='flip'){
       if(s.side&&!rec)return false;
       if(s.side&&(!g.tune||s.side.key===Sky.pressing.plan(g)?.key)){
          const live=T.active(s);rec('flip',null);
          if(live)rec('play');a.scrub=null;a.version++;g.wire.change?.(g);return true
       }
       if(!g.tune)return piano(g,a);
       return sideB(g,T.active(s))
    }
    if(k==='wav'||k==='cover')return save(g,a,s.side,k==='wav');
    if(k==='train'){
       if(g.trip||g.pending||g.delivery||g.now<g.lock)return false;
       const page=g.page;
       Sky.options.push(g,null);
       if(!Sky.game.perform(g,'tour')){Sky.options.push(g,a);return false}
       Sky.carriage.lastTrain(g);
       g.trip.cameFrom=page;g.trip.returnRecord=a;
       return true
    }
    if(!rec)return false;
    const blocked=!g.settings.music||!g.settings.master;
    switch(k){
    case 'toggle':
       if(T.active(s))rec('pause');
       else{
          if(blocked)return false;
          if(g.mute)Sky.club.click(g,'room.sound');
          rec('play')
       }
       break;
    case 'stop':rec('stop');break;
    case 'repeat':rec('repeat');break;
    case 'back':rec('seek',s.pos-(s.side?3:10));break;
    case 'skip':case 'seek':rec('seek',s.pos+(s.side?3:10));break;
    case 'zero':rec('seek',0);break;
    default:return false
    }
    a.running=T.active(read(g));a.version++;g.wire.change?.(g);return true
 }
 function key(g,k){
    const what={enter:'toggle',' ':'toggle',p:'toggle',r:'repeat',s:'stop',arrowleft:'back',arrowright:'skip',home:'zero',x:'train',b:'flip',k:'wav',c:'cover'}[k];
    if(what)return action(g,what);
    if(k==='j')return Sky.club.click(g,'room.close');
    return false
 }
 function scrub(g,x,commit=false,cancel=false){
    const a=g.overlay,t=a.rail;
    if(!t||cancel||a.cutting){a.scrub=null;return}
    const n=clamp((x-t.x)/t.w)*length(read(g));
    if(commit){g.wire.record?.('seek',n);a.scrub=null;a.version++}
    else a.scrub=n
 }
 function recordIcon(c,x,y,rot){
    // Two little reflections turn with the runout groove.
    const mark=X.sprite('single-45',34,34,({oval:o,box:b,line:l})=>{
       o(16,17,16,16,'#172052');o(16,16,16,16,'#a4ebf9');o(16,16,15,15,'#12112a');
       o(16,16,12,12,'#383362');o(16,16,11,11,'#18142b');
       o(16,16,9,9,'#352959');o(16,16,8,8,'#18142b');o(16,16,6,6,'#ff6047');
       b(12,13,9,2,'#ffdc76');o(16,16,2,2,'#fff4c6');b(16,16,1,1,'#172052');
       l(4,12,10,5,'#72acc9',2);l(22,26,27,20,'#c598d2',2)
    });
    c.save();c.translate(x,y);c.rotate(rot);
    X.image(c,mark,-27,-27,54,54);c.restore()
 }
 function display(c,g,s,x,y,w,h,n,mobile){
    Z.inset(c,x,y,w,h,'base',false,3);
    X.fill(c,x+5,y+5,w-10,h-12,'#091437',8);
    const playing=s.state==='playing';
    const off=!g.settings.music||!g.settings.master;
    const label=g.overlay.cutting?'PRESSING':off?'VOLUME 0':g.mute?'MUTED':g.overlay.scrub!=null?'SEEK':({idle:'READY',loading:'LOADING',playing:'ON AIR',paused:'PAUSED',ended:'END',error:'OFF AIR'})[s.state]||'READY';
    const warn=off||g.mute||s.state==='error',lit=warn?'#ff986b':playing?mint:gold;
    const right=x+w-19,sep=y+Math.round(h*.35);
    text(c,label,x+20,sep,mobile?15.8:19,lit,'number','left',w*.32,1.43);
    text(c,time(n)+'   /   '+time(g.overlay.cutting?.duration||length(s)),right,sep,mobile?19.5:24,paper,'number','right',w*.55,1.04);
    const bins=playing&&!g.still?g.wire.record?.('levels'):null;
    const row=mobile?4:5,cols=25,dx=(w-38)/cols;
    let last=1;
    for(let i=0;i<cols;i++){
       const end=Math.max(last+1,Math.round(Math.pow(279,(i+1)/cols)));
       let magnitude=0;
       if(bins)for(let j=last;j<end;j++)magnitude=Math.max(magnitude,bins[j]||0);
       last=end;
       const value=bins?Math.max(.04,(magnitude-47)/208):playing?.45:.08;
       const count=mobile?6:8;
       for(let j=0;j<count;j++){
          c.fillStyle=j<value*count?(warn?'#77597d':j>=count-1?'#ff8065':j>=count-3?gold:mint):'#213160';
          c.fillRect(x+20+Math.floor(i*dx),y+h-18-j*row,Math.floor(dx)-2,row-1.3)
       }
    }
 }
 function draw(c,g,a,l){
    const s=read(g),on=T.active(s),{W,H,mobile}=l;
    const w=mobile?Math.min(514,W-26):948,h=mobile?Math.min(H-30,819):542;
    const x=Math.round((W-w)/2),y=Math.round((H-h)/2),m=mobile?21:35,head=mobile?74:86;
    const side=a.cutting||s.side,writing=!!a.cutting;
    const pos=writing?0:a.scrub??s.pos;
    const full=side?.piers.length===6;
    const obsolete=s.side&&g.tune&&s.side.key!==Sky.pressing.plan(g)?.key;
    const offer=!!(side||g.tune||!g.trip&&!g.pending&&!g.delivery);
    const name=title(side),artist=side?'You + Echo'+(side.piers.length?'  /  '+side.piers.length+' '+(side.piers.length===1?'pier':'piers'):''):'Echo Lamplight';
    const locked=!g.settings.master||!g.settings.music;
    const first=Sky.postbag.latest(g.post,0);
    let copy=first===0?'For Skip, who held the train.':first===1?'For the driver of the night bus.':'Recorded at Prater Pier';
    if(side)copy=full?'All six piers made the record.':side.piers.length?'Send another parcel to change the band.':'Night Post gifts add instruments.';
    if(s.state==='error')copy='Couldn’t play the record. Try Play.';
    else if(locked)copy='Turn up Music and Master in Settings.';
    else if(g.mute)copy='Game sound off. Use the speaker above.';
    else if(on)copy='The music follows you into the city.';
    else if(s.state==='ended')copy='One more for the last train?';
    else if(s.state==='paused')copy='Pick up where you left off.';
    if(!locked&&!g.mute&&side&&s.state==='ended')copy=full?'Take a bow. All six piers played.':'Add a parcel at another pier for a new sound.';
    if(obsolete)copy='The band has changed. Cut a new B-side.';
    if(a.notice)copy=a.notice;
    if(writing)copy='Putting your four notes on the record…';
    const transport=writing?'Cutting…':on?'Pause':g.mute&&!locked?'Unmute & play':s.state==='ended'?'Replay':s.state==='paused'?'Resume':'Play';
    a.label='Club 88 jukebox. '+name+' by '+artist+'. '+s.state+'. '+copy;
    c.fillStyle='#080b28bc';c.fillRect(0,0,W,H);
    g.hits=[];hit(g,'dismiss',0,0,W,H,'Return to the dance floor');
    Z.window(c,x,y,w,h,'deep');hit(g,'sheet',x,y,w,h,'',true);
    recordIcon(c,x+(mobile?46:57),y+head*.53,g.still?0:Math.floor(pos*12)*Math.PI/8);
    Z.letter(c,'Jukebox',x+(mobile?82:102),y+head*.51,mobile?28:37,paper,'italic','left',mobile&&offer?w-314:w-214,3.1);
    if(!mobile)text(c,side?'EB • 02    /    SIDE B':'CLUB 88    /    STEREO',x+w-(offer?346:171),y+head*.55,16.8,'#e2f9ff','number','right',w-574,1.9);
    if(offer){
       const next=writing?'Cutting':obsolete?'Recut B':side?'Side A':g.tune?'Side B':'Make B';
       button(c,g,'room.track.flip',x+w-(mobile?229:319),y+head*.52-22,mobile?94:152,44,next,'yellow',mobile?'':'music',mobile?16.3:19.2,writing,
          writing?'Cutting your record':!g.tune&&!side?'Make Side B at the piano (B)':next+' (B)',mobile?'':'B')
    }
    small(c,g,'room.sound',g.mute?'mute':'sound',x+w-(mobile?99:111),y+head*.52,46,g.mute?'Unmute (M)':'Mute (M)',true);
    small(c,g,'room.close','close',x+w-(mobile?40:48),y+head*.52,48,a.boxGuest?'Return to your music box (Escape)':a.returnPiano?'Return to the piano (Escape)':'Back to Club 88 (Escape)',true);
    Z.rule(c,x+m,y+head,w-2*m);
    const fullSize=mobile?Math.min(364,h-457):384,size=fullSize-(side?mobile?53:65:0);
    const sx=mobile?Math.round(W/2-size/2):x+m+6+(fullSize-size)*.5,sy=mobile?y+head+22:y+head+34;
    X.fill(c,sx-9,sy-9,size+18,size+18,'#0e1636',10);
    X.fill(c,sx-5,sy-5,size+10,size+10,'#ffebb5',5);
    X.image(c,side?Sky.sleeve.jacket(side):Sky.sleeve.sleeve(),sx,sy,size,size);
    if(side){
       const tw=mobile?Math.min(337,w-2*m):354,bw=(tw-10)/2,pt=sx+size/2-tw/2,by=sy+size+(mobile?13:19);
       button(c,g,'room.track.wav',pt,by,bw,mobile?41:48,'Save WAV','blue',mobile?'':'music',mobile?16.5:18,writing,'Save this stereo performance (K)',mobile?'':'K');
       button(c,g,'room.track.cover',pt+bw+10,by,bw,mobile?41:48,'Sleeve','blue',mobile?'':'camera',mobile?16.5:18,writing,'Save your record sleeve (C)',mobile?'':'C')
    }
    const left=mobile?x+m:x+m+6+fullSize+40,width=x+w-m-left;
    const top=mobile?y+h-346:sy-10,cy=top+(mobile?67:89);
    const middle=left+width*.5;
    const tx=mobile?middle:left,anchor=mobile?'center':'left';
    Z.letter(c,name,tx,top+(mobile?14:22),mobile?29:side?36:43,paper,'italic',anchor,mobile?width:width-89,3);
    text(c,artist,tx,top+(mobile?46:62),mobile?20:23,'#adf6fc','bold',anchor,width,1.04);
    if(!mobile)text(c,side?side.theme:'EB-02',left+width-3,top+26,17.5,blue,'number','right',80,1.66);
    const dy=mobile?86:110;
    display(c,g,s,left,cy,width,dy,pos,mobile);
    const sy2=cy+dy+(mobile?23:28);
    const u=left+10,span=width-20,handle=Math.round(span*pos/length(s));
    X.fill(c,u-5,sy2-6,span+10,13,'#060f2b',6);
    c.fillStyle='#5770a1';c.fillRect(u,sy2-2,span,4);
    c.fillStyle='#f99945';c.fillRect(u,sy2-3,handle,6);c.fillStyle=gold;c.fillRect(u,sy2-3,handle,3);
    const held=hover(g,'room.track.seek')||a.scrub!=null;
    Z.button(c,u+handle-9,sy2-12,19,25,held?'paper':'yellow',3,1.9);
    a.rail={x:u,w:span};hit(g,'room.track.seek',left,sy2-20,width,40,'Seek. Use the left or right arrow to move '+(side?'three':'ten')+' seconds. Home goes to the start.',writing);
    const bt=sy2+(mobile?22:29),bh=mobile?53:62,space=mobile?9:13;
    const aux=mobile?Math.min(99,width*.245):111,main=width-2*(aux+space);
    button(c,g,'room.track.toggle',left,bt,main,bh,transport,'lime',on?'pause':'playSong',mobile?20:24,writing||locked&&!on,transport+' '+name+' (Space)');
    button(c,g,'room.track.stop',left+main+space,bt,aux,bh,'Stop','navy','stopSong',mobile?17.6:20,writing||s.state==='idle','Stop and return to city music (S)');
    button(c,g,'room.track.repeat',left+width-aux,bt,aux,bh,s.repeat?'On':'Loop',s.repeat?'light':'navy','loop',mobile?17.6:20,writing,'Repeat this record (R)');
    g.hits[g.hits.length-1].pressed=s.repeat;
    text(c,copy,middle,bt+bh+(mobile?17:19),mobile?16.7:18,s.state==='error'||locked?gold:blue,'regular','center',width-2);
    const board=!g.trip&&!g.pending&&!g.delivery,bottom=y+h-(mobile?62:80);
    const floor=board?Math.floor((width-space)*.462):width;
    button(c,g,'room.track.floor',left,bottom,floor,mobile?44:51,a.boxGuest?'Back to music box':a.returnPiano?'Back to piano':'Dance floor','blue',a.boxGuest||a.returnPiano?'left':'club',mobile?17.5:19.7,false,a.boxGuest?'Return to your music box (Escape)':a.returnPiano?'Return to the piano (Escape)':'Back to the dance floor. Keep the record playing (Escape)');
    if(board)button(c,g,'room.track.train',left+floor+space,bottom,width-floor-space,mobile?44:51,'Ride the 12:12','light','rail',mobile?17.3:19.7,writing,'Ride with Echo and return to the jukebox (X)')
 }
 return {action,key,read,scrub,draw,sideB}
})();

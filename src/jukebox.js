'use strict';
// The station record is optional. The browser owns the transport, so
// changing scenes, restarting the city and resizing never rewind the song.
Sky.jukebox=(()=>{
 const T=Sky.turntable,L=Sky.layout,Z=Sky.enamel,X=Sky.pixel,I=Sky.ink;
 const {button,small,hover,clamp,hit}=L,{text,icon}=I;
 const gold='#ffda66',mint='#84ffd3',paper='#fff6d3',blue='#afdfff';
 const read=g=>g.wire.record?.('read')||T.idle;
 const time=v=>Math.floor(v/60)+':'+String(Math.floor(v)%60).padStart(2,'0');
 const title=s=>s?'여백의 기록':'12시 12분';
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
       if(a.cutting===plan)a.notice='레코드가 걸렸어요. B면을 다시 시도해 보세요.'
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
    const fail=()=>done('여기서는 저장할 수 없어요. 브라우저 탭에서 해 보세요.');
    try{
       if(wav){
          if(!g.wire.file)return false;
          g.wire.file(name+'.wav',side.wave,'audio/wav');done('스테레오 WAV 준비 완료. 21초.');
       }else{
          if(!g.wire.download&&!g.wire.previewSheet)return false;
          const copy=Sky.sleeve.printB(side),label='여백의 기록, B면. '+side.theme.split('').join(' ')+'.';
          const out=g.wire.previewSheet?g.wire.previewSheet(copy,name+'.png',label):g.wire.download(copy,name+'.png');
          Promise.resolve(out).then(()=>done('2400 × 2400 슬리브가 준비됐어요.')).catch(fail)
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
    const label=g.overlay.cutting?'녹음 중':off?'음량 0':g.mute?'음소거됨':g.overlay.scrub!=null?'찾기':({idle:'준비 완료',loading:'불러오는 중',playing:'방송 중',paused:'일시정지',ended:'끝',error:'방송 꺼짐'})[s.state]||'준비 완료';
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
    const name=title(side),artist=side?'너 + 에코'+(side.piers.length?'  /  '+side.piers.length+' '+(side.piers.length===1?'pier':'piers'):''):'에코 램프라이트';
    const locked=!g.settings.master||!g.settings.music;
    const first=Sky.postbag.latest(g.post,0);
    let copy=first===0?'열차를 잡아 준 스킵에게.':first===1?'밤 버스 기사에게.':'프라터 부두에서 녹음';
    if(side)copy=full?'부두 여섯 곳이 모두 이 레코드에 참여했어요.':side.piers.length?'소포를 하나 더 보내면 밴드가 바뀌어요.':'밤의 우편 선물이 악기를 더해요.';
    if(s.state==='error')copy='레코드를 재생할 수 없어요. 재생을 눌러 보세요.';
    else if(locked)copy='설정에서 음악과 전체 음량을 올려 보세요.';
    else if(g.mute)copy='게임 소리가 꺼져 있어요. 위쪽 스피커를 쓰세요.';
    else if(on)copy='음악은 도시로도 따라와요.';
    else if(s.state==='ended')copy='막차를 위해 한 곡 더?';
    else if(s.state==='paused')copy='멈춘 곳부터 이어서 들어요.';
    if(!locked&&!g.mute&&side&&s.state==='ended')copy=full?'인사해요. 부두 여섯 곳이 다 연주했어요.':'다른 부두에 소포를 더하면 새 소리가 붙어요.';
    if(obsolete)copy='밴드가 바뀌었어요. 새 B면을 녹음하세요.';
    if(a.notice)copy=a.notice;
    if(writing)copy='네 음 네 개를 레코드에 담는 중…';
    const transport=writing?'녹음 중…':on?'일시정지':g.mute&&!locked?'음소거 해제 후 재생':s.state==='ended'?'다시 하기':s.state==='paused'?'이어하기':'연주';
    a.label='클럽 88 주크박스. '+name+' by '+artist+'. '+s.state+'. '+copy;
    c.fillStyle='#080b28bc';c.fillRect(0,0,W,H);
    g.hits=[];hit(g,'dismiss',0,0,W,H,'댄스 플로어로 돌아가기');
    Z.window(c,x,y,w,h,'deep');hit(g,'sheet',x,y,w,h,'',true);
    recordIcon(c,x+(mobile?46:57),y+head*.53,g.still?0:Math.floor(pos*12)*Math.PI/8);
    Z.letter(c,'주크박스',x+(mobile?82:102),y+head*.51,mobile?28:37,paper,'italic','left',mobile&&offer?w-314:w-214,3.1);
    if(!mobile)text(c,side?'EB • 02    /    B면':'클럽 88    /    스테레오',x+w-(offer?346:171),y+head*.55,16.8,'#e2f9ff','number','right',w-574,1.9);
    if(offer){
       const next=writing?'녹음 중':obsolete?'B면 다시 녹음':side?'A면':g.tune?'B면':'B면 만들기';
       button(c,g,'room.track.flip',x+w-(mobile?229:319),y+head*.52-22,mobile?94:152,44,next,'yellow',mobile?'':'music',mobile?16.3:19.2,writing,
          writing?'레코드 녹음 중':!g.tune&&!side?'피아노에서 B면 만들기 (B)':next+' (B)',mobile?'':'B')
    }
    small(c,g,'room.sound',g.mute?'mute':'sound',x+w-(mobile?99:111),y+head*.52,46,g.mute?'음소거 해제 (M)':'음소거 (M)',true);
    small(c,g,'room.close','close',x+w-(mobile?40:48),y+head*.52,48,a.boxGuest?'뮤직박스로 돌아가기 (Escape)':a.returnPiano?'피아노로 돌아가기 (Escape)':'클럽 88로 돌아가기 (Escape)',true);
    Z.rule(c,x+m,y+head,w-2*m);
    const fullSize=mobile?Math.min(364,h-457):384,size=fullSize-(side?mobile?53:65:0);
    const sx=mobile?Math.round(W/2-size/2):x+m+6+(fullSize-size)*.5,sy=mobile?y+head+22:y+head+34;
    X.fill(c,sx-9,sy-9,size+18,size+18,'#0e1636',10);
    X.fill(c,sx-5,sy-5,size+10,size+10,'#ffebb5',5);
    X.image(c,side?Sky.sleeve.jacket(side):Sky.sleeve.sleeve(),sx,sy,size,size);
    if(side){
       const tw=mobile?Math.min(337,w-2*m):354,bw=(tw-10)/2,pt=sx+size/2-tw/2,by=sy+size+(mobile?13:19);
       button(c,g,'room.track.wav',pt,by,bw,mobile?41:48,'WAV 저장','blue',mobile?'':'music',mobile?16.5:18,writing,'이 스테레오 연주 저장 (K)',mobile?'':'K');
       button(c,g,'room.track.cover',pt+bw+10,by,bw,mobile?41:48,'슬리브','blue',mobile?'':'camera',mobile?16.5:18,writing,'레코드 슬리브 저장 (C)',mobile?'':'C')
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
    a.rail={x:u,w:span};hit(g,'room.track.seek',left,sy2-20,width,40,'찾기. 좌우 방향키로 움직이세요 '+(side?'three':'ten')+' seconds. Home goes to the start.',writing);
    const bt=sy2+(mobile?22:29),bh=mobile?53:62,space=mobile?9:13;
    const aux=mobile?Math.min(99,width*.245):111,main=width-2*(aux+space);
    button(c,g,'room.track.toggle',left,bt,main,bh,transport,'lime',on?'pause':'playSong',mobile?20:24,writing||locked&&!on,transport+' '+name+' (Space)');
    button(c,g,'room.track.stop',left+main+space,bt,aux,bh,'정지','navy','stopSong',mobile?17.6:20,writing||s.state==='idle','멈추고 도시 음악으로 (S)');
    button(c,g,'room.track.repeat',left+width-aux,bt,aux,bh,s.repeat?'On':'순환',s.repeat?'light':'navy','loop',mobile?17.6:20,writing,'이 레코드 반복 (R)');
    g.hits[g.hits.length-1].pressed=s.repeat;
    text(c,copy,middle,bt+bh+(mobile?17:19),mobile?16.7:18,s.state==='error'||locked?gold:blue,'regular','center',width-2);
    const board=!g.trip&&!g.pending&&!g.delivery,bottom=y+h-(mobile?62:80);
    const floor=board?Math.floor((width-space)*.462):width;
    button(c,g,'room.track.floor',left,bottom,floor,mobile?44:51,a.boxGuest?'뮤직박스로 돌아가기':a.returnPiano?'피아노로 돌아가기':'댄스 플로어','blue',a.boxGuest||a.returnPiano?'left':'club',mobile?17.5:19.7,false,a.boxGuest?'뮤직박스로 돌아가기 (Escape)':a.returnPiano?'피아노로 돌아가기 (Escape)':'댄스 플로어로 돌아가기. 레코드는 계속 재생 (Escape)');
    if(board)button(c,g,'room.track.train',left+floor+space,bottom,width-floor-space,mobile?44:51,'12시 12분 타기','light','rail',mobile?17.3:19.7,writing,'에코와 함께 타고 주크박스로 돌아가기 (X)')
 }
 return {action,key,read,scrub,draw,sideB}
})();

'use strict';
// One notebook follows the player through every city. These are the only
// persistent collectibles. Visiting and playing never advance a city clock.
Sky.journal=(()=>{
 const C=Sky.charter,A=Sky.activities,B=Sky.regatta,R=Sky.rules;
 const plates=[
   {n:16,id:11,place:'Tideglass Abbey',tag:'B4   /   Old Port',title:'Rose Light',icon:'sun',
     line:'Tick keeps the abbey clocks five minutes slow. He insists this gives everybody more time.',
     task:'Turn the three rings until their gold stars line up at the top.',reward:'+4 ideas'},
   {n:17,id:10,place:'The Map Room',tag:'C4   /   Civic Center',title:'Switchboard',icon:'network',
     line:'Atlas drew the first power grid on a napkin. The café still sends a bill for the paper.',
     task:'Rotate the cables to bring electricity to every city block.',reward:'+$6M'},
   {n:22,id:13,place:'Meridian Strait',tag:'C5   /   Bayfront',title:'Harbor Pilot',icon:'water',
     line:'Sundae takes the launch out at first light. He swears it handles better with a full box of pastries.',
     task:'Steer through six of nine buoy gates and bring the launch home.',reward:'+7 trust'},
   {n:16,id:11,place:'Tick’s workshop',tag:'Portrait   /   No. 080',title:'A collection',icon:'book',
     line:'I asked Tick why he carries two watches. “One tells me the time. The other tells me how much of it I can give away.”',
     task:'Find fourteen local stamps and three notes tucked in the margins.',reward:''},
   {n:22,id:-99,place:'Lantern Night',tag:'An invitation   /   The old city',title:'The night route',icon:'moon',
     line:'The city has one evening to spare. Tick has addressed it to everyone. Carry the invitation to four neighbors before the lanterns go up.',task:'',reward:''}
 ];
 const secrets=[
    ['An extra minute','The brass watch runs one minute short in every ten. Tick puts the spare minutes into a jar marked “for strangers.”','Examine Tick’s pocket watch.'],
    ['A small correction','The committee counted the same bell three times. The clerk crossed out two chimes and wrote “additionality” in pencil.','Wind the abbey clock three times in one visit.'],
    ['An ordinary crossing','On the bridge a Dot is counting every pedestrian who would have taken the long way home. The clipboard is nearly full.','Stand on Meridian Bridge at blue hour.']
 ];
 const G=()=>Sky.game;
 const sane=(n,b)=>Number.isInteger(n)?Math.min(b,Math.max(0,n)):0;
 function state(saved){
   const a=saved?.notebook;
   return {mazeWins:sane(a?.mazeWins,9999),mazeBest:sane(a?.mazeBest,99999),visits:sane(a?.visits,16383),photos:sane(a?.photos,63),secrets:sane(a?.secrets,7),wins:[0,1,2].map(i=>sane(a?.wins?.[i],9999)),best:[0,1,2].map(i=>sane(a?.best?.[i],9999)),
     lantern:sane(a?.lantern,4),last:sane(a?.last,4),editions:[0,1,2].map(i=>sane(a?.editions?.[i],9999))}
 }
 function count(n){let j=0;for(;n;n>>>=1)j+=n&1;return j}
 function secret(g,i){
    if(!g.notebook||g.notebook.secrets&1<<i)return false;
    g.notebook.secrets|=1<<i;
    G().save(g);G().cue(g,'pencil');
    if(!g.overlay)G().note(g,'A hidden note  /  '+secrets[i][0],'quill');
    return true
 }
 function visit(g,id){
    if(!g.notebook||!Number.isInteger(id)||id<0||id>13)return;
    const b=g.notebook;
    if(!(b.visits&1<<id)){
       b.visits|=1<<id;G().save(g);
       if(!g.overlay){g.trip.stampAt=g.now;g.trip.stampId=id}
    }
 }
 function look(g){
    if(!g.trip||!g.notebook)return;
    const r=g.trip;
    if(r.room?.id===11&&r.room.count>=3)secret(g,1);
    if(r.light===2&&!r.fly&&!r.room&&!r.car&&!r.ride&&!r.wheel&&!r.meet&&Math.abs(r.x-5.38)<1.13&&r.z>6.75&&r.z<13.25)secret(g,2)
 }
 function location(g){
    const r=g.trip;
    if(!r)return -1;
    if(r.wheel)return 2;
    const id=r.room?.id??g.s.slots[Sky.roam.locate(r)];
    return plates.findIndex(p=>p.id===id)
 }
 // Loose-leaf plates can be turned by the controls, the keyboard or a
 // direct drag. The current page is only committed on release, so a
 // cancelled gesture cannot change the bookmark or trigger the watch.
 const wrap=idx=>(idx+plates.length)%plates.length;
 function browse(g,idx,progress=0,keepSize=false){
    const a=g.overlay,from=a.page,zoomed=keepSize&&a.detail==='zoom';
    idx=wrap(idx);
    const flip=!g.still&&from!==idx&&(a.detail==='book'||zoomed);
    a.leaf=flip?{from,to:idx,dir:wrap(idx-from)<=plates.length/2?1:-1,
      start:progress,end:1,at:g.now,span:.32-.17*progress}:null;
    a.kind='notes';a.detail='book';a.page=idx;a.game=null;a.running=false;a.end=false;a.paused=false;
    if(zoomed)a.detail='zoom';
    a.at=g.now;a.label=plates[idx].place+(idx===4?' · '+Sky.night.tasks[g.notebook.lantern].join('. '):'');g.notebook.last=idx;
    g.focus=g.hover=null;g.wire.sketch?.((idx+1)%plates.length,4);g.wire.sketch?.((idx+plates.length-1)%plates.length,6);g.wire.change?.(g)
 }
 function drag(g,p,dx,dy,release=false,cancel=false){
    const a=g.overlay;
    if(a?.kind!=='notes'||!(a.detail==='book'&&p.id==='jn.zoom'||a.detail==='zoom'&&p.id==='jn.back'||
        ['book','zoom'].includes(a.detail)&&p.id==='jn.watch'))return false;
    if(!p.moved){
       if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(dy)*1.13)return false;
       p.moved=true;
       p.extent=g.hits.find(b=>b.id===(a.detail==='book'?'jn.zoom':'jn.back'))?.w||g.l.W;
    }
    const distance=Math.abs(dx),dir=dx<0?1:-1;
    const progress=Math.min(.96,distance/Math.max(120,p.extent)*1.28);
    const to=wrap(a.page+dir);
    if(release&&!cancel&&distance>Math.abs(dy)*.9&&
       (distance>Math.min(104,p.extent*.19)||g.now-p.at<.245&&distance>Math.min(48,p.extent*.099))){
       browse(g,to,progress,true);G().cue(g,'page')
    }else if(!g.still){
       a.leaf={from:a.page,to,dir,start:progress,end:0,at:g.now,span:.12+progress*.161,held:!release};
    }
    return true
 }
 function open(g,idx,quiet=false){
    const at=location(g);
    const page=idx??(at>=0?at:g.notebook.last);
    Sky.options.push(g,{kind:'notes',page});
    browse(g,page);if(!quiet)G().cue(g,'page');return true
 }
 function play(g,id,repeat=false){
    if(id<0||id>2)return false;
    if(!g.overlay)open(g,id,true);
    const a=g.overlay,b=g.notebook;
    if(!repeat)b.editions[id]=Math.min(9999,b.editions[id]+1);
    const seed=repeat&&a.game?a.game.seed:(g.s.seed+73873*id+b.editions[id]*99371)>>>0;
    const expert=!!(b.wins[id]&&b.editions[id]%2===0);
    a.leaf=null;a.detail='play';a.page=id;a.running=false;a.at=g.now;a.kind=id===2?'pilot':'notes';a.then=g.now;
    a.light=g.trip?.light??(g.settings.boardLight===5?Math.round(Sky.optics.phase(g.still?0:g.now)):g.settings.boardLight?g.settings.boardLight-1:g.s.stage);
    a.game=id===0?A.rose(seed):id===1?A.grid(seed,expert?5:4):B.fresh(seed,expert);
    a.label=plates[id].title;a.end=false;a.prize='';a.hasMail=false;a.paused=false;b.last=id;
    G().cue(g,id===2?'gear':'page');G().save(g);g.focus=g.hover=null;return true
 }
 function result(g){
    const a=g.overlay,p=a.game,b=g.notebook,id=p.id;
    if(a.end)return;
    a.end=true;a.running=false;a.at=g.now;a.newBest=false;
    if(p.solved){
       b.wins[id]=Math.min(9999,b.wins[id]+1);
       const previous=b.best[id],score=id===2?p.points:p.moves;
       if(!previous||(id===2?score>previous:score<previous)){a.newBest=true;b.best[id]=score}
       if(g.homeBoard&&!g.trip?.home&&g.charter.phase==='play'&&C.act(g.charter,'award',id)){
          a.prize=plates[id].reward;Sky.chamber.resync(g)
       }
       if(id===0&&g.trip?.room?.id===11){g.trip.room.active=true;g.trip.room.at=g.now;g.trip.switches[16]=true}
       Sky.letters?.minigame(g,id);
       a.label=plates[id].title+' complete. '+a.prize;
       G().cue(g,'bell')
    }else G().cue(g,'disabled');
    G().save(g);g.wire.change?.(g)
 }
 function pause(g){
    const a=g.overlay;if(!a?.game||a.kind!=='pilot'||a.end)return false;
    a.running=a.game.running=false;a.paused=true;g.held=g.press=null;g.wire.change?.(g);return true
 }
 function tick(g,t){
    const a=g.overlay,p=a.game;
    const dt=t-a.then;a.then=t;
    if(!a.running||a.end)return;
    const n=p.index;
    B.tick(p,dt);
    if(p.index>n)G().cue(g,p.gates[n].state>0?'pick':'disabled');
    if(p.finished)result(g)
 }
 function close(g){
    const a=g.overlay;
    G().cue(g,'page');
    if(a.kind==='pilot'&&a.running)return pause(g);
    if(a.clubOrigin)return Sky.club.resume(g);
    if(a.detail==='secret'){a.detail='passport';g.focus=null;return true}
    if(a.detail!=='book'){browse(g,a.page);return true}
    return Sky.options.close(g)
 }
 function travel(g,n,inside=true){
    if(!R.spots[n]||g.s.slots[n]<0)return false;
    Sky.options.close(g);
    if(!g.trip)Sky.roam.enter(g,n);
    else Sky.roam.visit(g,n);
    if(inside)Sky.places.enter(g,n);
    return true
 }
 function click(g,id){
    if(!id)return false;
    const a=g.overlay,p=a.game;
    if(['dismiss','back','jn.back'].includes(id))return close(g);
    if(!id.startsWith('jn.'))return false;
    const [,op,val]=id.split('.'),i=Number(val);
    if(op==='reply'&&a.hasMail){
       Sky.options.close(g);return Sky.letters.show(g,2,'reply',5)
    }
    if(op==='startNight'||op==='resetNight')return Sky.night.start(g,op==='resetNight');
    if(op==='pauseNight')return Sky.night.pause(g);
    if(op==='close'){if(a.clubOrigin)return Sky.club.resume(g);Sky.options.close(g);G().cue(g,'page');return true}
    if(op==='visit')return travel(g,i);
    if(op==='page'||op==='book'){browse(g,op==='book'?a.page:i,0,op==='page');G().cue(g,'page');return true}
    if(op==='zoom'){a.leaf=null;a.detail='zoom';G().cue(g,'pencil');return true}
    if(op==='play'&&a.page===4)return Sky.night.start(g);
    if(op==='play'||op==='retry')return play(g,a.page,op==='retry');
    if(op==='passport'){a.leaf=null;a.detail='passport';G().cue(g,'stamp');return true}
    if(op==='camera'){
       Sky.options.close(g);
       if(!g.trip)Sky.roam.enter(g,22);
       else g.trip.map=g.trip.guide=false;
       if(!Sky.lens.open(g))return false;
       return Sky.lens.click(g,'lens.album')
    }
    if(op==='watch')secret(g,0);
    if(op==='secret'||op==='watch'){
       a.detail='secret';a.secret=op==='watch'?0:i;G().cue(g,'pencil');return true
    }
    if(!p||a.end)return false;
    if(p.id===2){
       if(op==='start'){
          a.then=g.now;a.running=p.running=true;a.paused=false;G().cue(g,'launch');return true
       }
       if(op==='pause')return pause(g);
       if(op==='lane'){if(!p.running)return false;return B.steer(p,i)}
       return false
    }
    const f=p.id===0?A.ring:A.tile;
    if(op==='select'){p.selected=i;p.tip=null;G().cue(g,'tap');return true}
    if(op==='hint'){A.hint(p);G().cue(g,'pencil');return true}
    if(op==='undo'){if(A.undo(p,g.now))G().cue(g,'gear');return true}
    if(op==='reset'){A.reset(p);G().cue(g,'swap');return true}
    if(op==='turn'||op==='tile'){
       const ok=op==='tile'?A.tile(p,i,1,g.now):f(p,p.selected,i,g.now);
       if(ok){if(p.solved)result(g);else G().cue(g,p.id===1?'tap':'pick')}
       return ok
    }
    return false
 }
 function key(g,key){
    const k=key.toLowerCase(),a=g.overlay,p=a.game;
    const doIt=s=>click(g,'jn.'+s);
    if(k==='escape')return close(g);
    if(k==='n'||k==='f')return doIt('close');
    if(k==='m'){g.mute=!g.mute;g.wire.mute?.(g.mute);G().save(g);return true}
    if(g.focus&&(k==='enter'||k===' '))return false;
    if(!p){
       if(a.detail==='zoom'&&(k==='enter'||k===' '))return close(g);
       if(k==='arrowleft'||k==='arrowright')return doIt('page.'+(a.page+(k==='arrowleft'?-1:1)));
       if(k==='enter'&&a.detail==='book')return doIt(a.page===3?'passport':'play');
       if(/^[1-5]$/.test(k))return doIt('page.'+(+k-1));
       return false
    }
    if(a.end)return k==='enter'?doIt(a.hasMail?'reply':'book'):k==='r'?doIt('play'):false;
    if(p.id===2){
       if(k===' '||k==='enter')return doIt(p.running?'pause':'start');
       const dir={arrowleft:-1,arrowright:1,arrowup:0,arrowdown:0,a:-1,d:1,s:0,w:0,1:-1,2:0,3:1}[k];
       return dir==null?false:doIt('lane.'+dir)
    }
    if(k==='h')return doIt('hint');
    if(k==='z'||k==='backspace')return doIt('undo');
    if(k==='r')return doIt('reset');
    if(k==='q'||k==='e')return doIt('turn.'+(k==='q'?-1:1));
    if(p.id===0){
       if(k==='arrowleft'||k==='arrowright')return doIt('turn.'+(k==='arrowleft'?-1:1));
       if(k==='arrowup'||k==='arrowdown')return doIt('select.'+((p.selected+(k==='arrowdown'?1:2))%3));
       if(/^[1-3]$/.test(k))return doIt('select.'+(+k-1))
    }else{
       if(k==='enter'||k===' ')return doIt('turn.1');
       const d=['arrowup','arrowright','arrowdown','arrowleft'].indexOf(k);
       if(d>=0){const n=A.near(p.size,p.selected,d);if(n>=0)p.selected=n;p.tip=null;return true}
    }
    return false
 }
 function draw(c,g,l){return Sky.reading.draw(c,g,l)}
 return {plates,secrets,state,count,look,visit,location,open,play,browse,drag,pause,tick,result,click,key,draw,travel}
})();

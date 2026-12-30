'use strict';
// One notebook follows the player through every city. These are the only
// persistent collectibles. Visiting and playing never advance a city clock.
Sky.journal=(()=>{
 const C=Sky.charter,A=Sky.activities,B=Sky.regatta,R=Sky.rules;
 const plates=[
   {n:16,id:11,place:'타이드글래스 수도원',tag:'B4   /   올드 포트',title:'장미빛 연주',icon:'sun',
     line:'틱은 수도원 시계를 5분 늦게 맞춰 둔다. 그렇게 해야 모두에게 시간이 더 생긴다고 믿는다.',
     task:'세 고리를 돌려 금빛 별을 모두 위쪽에 맞추세요.',reward:'아이디어 +4'},
   {n:17,id:10,place:'지도실',tag:'C4   /   시빅 센터',title:'교환대',icon:'network',
     line:'아틀라스가 냅킨에 첫 전력망을 그렸다. 카페는 아직도 그 종이 값을 청구한다.',
     task:'케이블을 돌려 모든 도시 블록에 전기를 보내세요.',reward:'+$6M'},
   {n:22,id:13,place:'메리디안 해협',tag:'C5   /   베이프런트',title:'항구 조종사',icon:'water',
     line:'선데이는 새벽에 모터보트를 몰고 나간다. 과자 상자를 가득 채우면 더 잘 나간다고 장담한다.',
     task:'부표 관문 아홉 중 여섯을 통과해 모터보트를 집으로 데려오세요.',reward:'신뢰 +7'},
   {n:16,id:11,place:'틱의 작업실',tag:'초상   /   080번',title:'수집품',icon:'book',
     line:'틱에게 왜 시계를 둘이나 차고 다니냐고 물었다. "하나는 시간을 알려 주고, 다른 하나는 그중 얼마를 나눠 줄 수 있는지 알려 주지."',
     task:'지역 스탬프 열넷과 여백에 끼워 둔 기록 셋을 찾으세요.',reward:''},
   {n:22,id:-99,place:'등불의 밤',tag:'초대장   /   옛 도시',title:'밤 노선',icon:'moon',
     line:'도시에는 저녁 하나가 남아 있다. 틱은 그 초대장을 모두에게 썼다. 등불이 오르기 전에 이웃 넷에게 초대를 전하세요.',task:'',reward:''}
 ];
 const secrets=[
    ['여분의 1분','놋쇠 시계는 10분마다 1분씩 모자라게 간다. 틱은 그 여분의 분을 \'낯선 이들을 위해\'라고 적힌 단지에 모은다.','틱의 회중시계를 살펴보세요.'],
    ['작은 정정','위원회가 같은 종소리를 세 번 셌다. 서기는 종소리 두 개를 지우고 연필로 \'추가성\'이라고 적었다.','한 번 방문에 수도원 시계를 세 번 감으세요.'],
    ['평범한 건널목','다리 위에서 한 점이 먼 길로 집에 갔을 보행자를 하나하나 세고 있다. 클립보드가 거의 다 찼다.','푸른 시간에 메리디안 다리 위에 서 보세요.']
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
    if(!g.overlay)G().note(g,'숨은 기록  /  '+secrets[i][0],'quill');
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

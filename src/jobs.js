'use strict';
// The radio routes use the same city as the player. Only settled stops and
// earned tickets are saved. No key strokes, chat lines or real times leave it.
Sky.jobs=(()=>{
 const R=Sky.rules,{clamp}=Sky.world,C=Sky.cinema;
 const jobs=[
   {name:'The last connection',mode:'bus',origin:17,host:4,time:54,pay:4,icon:'bus',tag:'PASSENGERS',
      line:'Pick up the late shift at two stops. Open the doors at the wheel before the last cabin leaves.'},
   {name:'The lost cut',mode:'boat',origin:19,host:13,time:35,pay:4,icon:'boat',tag:'SALVAGE',
      line:'Five film cans fell off the ferry. Follow the orange smoke west to the floating cinema.'},
   {name:'Air mail',mode:'plane',origin:22,host:8,time:37,pay:4,icon:'fly',tag:'FLIGHT',
      line:'Carry the day’s post through five sky gates. Hold a steady line for a clean flight bonus.'},
   {name:'A tale of two trips',mode:'scooter',origin:17,host:10,time:49,pay:5,icon:'radio',tag:'TEAMWORK',
      line:'Three parcels. Two couriers. Hand one stop to Finch and meet at the last one. Any ride works.'},
   {name:'The long way home',mode:'car',origin:16,host:12,time:61,pay:5,icon:'car',tag:'SHARED TAXI',
      line:'Two neighbours, one taxi. Drop either rider first. A direct journey helps both catch their connections.'},
   {name:'The location scout',mode:'bike',origin:30,host:11,time:80,pay:5,icon:'camera',tag:'FIELD WORK',
      line:'Read the location clues. Visit three places and take a photo at each. Ask Finch if you need a hint.'}
 ];
 const works=[
    {name:'Overdrive',cost:4,icon:'bolt',line:'Fit a tuned motor to the scooter, boat and plane. Gain 12% speed.'},
    {name:'Air express',cost:4,icon:'radio',line:'Fit a second motor to Finch. The courier flies 65% faster.'},
    {name:'Festival lights',cost:5,icon:'moon',line:'String lanterns over both embankments and light the evening route.'},
    {name:'City grant',cost:3,icon:'money',line:'Put $3M toward this card run. No time passes. Once per run.'}
 ];
 const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 const int=(v,m=999999)=>Number.isSafeInteger(v)&&v>=0&&v<=m?v:0;
 const count=a=>a.reduce((n,v)=>n+!!v,0);
 const lengths=[3,6,5,3,2,3];
 function ticket(j){
    return j&&{id:j.id,done:j.done,time:Math.ceil(j.time*10),onboard:j.onboard,used:+j.used,remote:j.remote,hint:+!!j.hint,assists:j.assists,
       clean:+j.clean,seed:j.seed,order:j.order.slice(),distance:Math.round(j.distance)}
 }
 function valid(v){
    if(!v||typeof v!=='object'||!Number.isInteger(v.id)||!jobs[v.id])return null;
    if(!Number.isSafeInteger(v.seed)||v.seed<0||v.seed>4294967295)return null;
    const len=lengths[v.id],all=(1<<len)-1;
    if(v.done!==int(v.done,all)||v.done===all||v.time!==int(v.time,864000))return null;
    if(![3,4].includes(v.id)&&(v.done&(v.done+1)))return null;
    if(!Array.isArray(v.order)||v.order.length>3||v.order.some(n=>!Number.isInteger(n)||!R.spots[n]))return null;
    if(v.order.length!==([2,3].includes(v.id)?0:v.id===1?0:v.id===4?2:3))return null;
    if(new Set(v.order).size!==v.order.length)return null;
    if(v.id===0&&(v.order.includes(17)||v.order[2]!==22)||v.id===4&&v.order.includes(16))return null;
    if(v.onboard!==(v.id===0?[0,3,0,7][v.done]:v.id===4?(v.done===0?2:1):0))return null;
    if(v.time<0||v.distance!==int(v.distance)||v.assists!==int(v.assists,32))return null;
    if((v.clean!==0&&v.clean!==1)||(v.used!==0&&v.used!==1)||(v.hint!==0&&v.hint!==1))return null;
    if(v.id!==3&&v.used||v.id!==5&&v.hint)return null;
    if(v.id===3&&v.used&&v.remote===-1&&!v.done)return null;
    const remote=v.id===3&&v.used===1&&Number.isInteger(v.remote)&&v.remote>=0&&v.remote<len&&!(v.done&1<<v.remote)?v.remote:-1;
    if(remote!==v.remote)return null;
    return {id:v.id,done:v.done,time:v.time,seed:v.seed,onboard:int(v.onboard,8),used:v.id===3?int(v.used,1):0,remote,hint:int(v.hint,1),
       assists:int(v.assists,32),clean:int(v.clean,1),order:v.order.slice(),distance:int(v.distance)}
 }
 function book(saved){
    const q=saved?.service||{};
    const a=k=>jobs.map((_,i)=>int(q[k]?.[i]));
    return {bank:int(q.bank),earned:int(q.earned),perks:int(q.perks,7),wins:a('wins'),best:a('best'),medals:a('medals').map(v=>v&7),
       reels:int(q.reels,63),shows:int(q.shows,3),beacons:int(q.beacons),signal:int(q.signal),friend:int(q.friend),trips:int(q.trips),visits:int(q.visits,3),paused:valid(q.paused)}
 }
 function saved(g){
    const s=g.service;
    return {...s,wins:s.wins.slice(),best:s.best.slice(),medals:s.medals.slice(),paused:valid(s.paused)}
 }
 function token(g,n){
    g.service.earned=Math.min(999999,g.service.earned+n);
    g.service.bank=Math.min(999999,g.service.bank+n)
 }
 function record(g,j){
    g.service.paused=j?ticket(j):null;
    Sky.game.save(g);g.wire.change?.(g)
 }
 function canBuy(g,id){
    const w=works[id];if(!w)return 'Unavailable';
    if(id===3){
       if(g.homeBoard||g.trip?.home||R.openCity(g.s)||g.s.phase!=='play')return 'Use on a card run';
       if(g.s.history.some(t=>t[0]==='fund'))return 'Granted'
    }else if(g.service.perks&(1<<id))return 'Installed';
    return g.service.bank<w.cost?'Need '+(w.cost-g.service.bank)+' more':''
 }
 function buy(g,id){
    if(canBuy(g,id))return false;
    if(id===3){if(!R.act(g.s,'fund',3))return false}
    else g.service.perks|=1<<id;
    g.service.bank-=works[id].cost;Sky.game.save(g);Sky.game.cue(g,'win');g.wire.change?.(g);
    return true
 }
 function orderFor(g,id,seed){
    const r=Sky.mesh.rng(seed),fresh=!g.service.wins[id];
    if(id===0&&fresh)return [16,12,22];
    if(id===5)return fresh?[16,17,22]:[16,18,8,22,10,24,14,2,17,13,19].map(n=>[r(),n]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(a=>a[1]);
    if(id!==4&&id!==0)return [];
    const used=new Set([jobs[id].origin]);if(!id)used.add(22);
    const sites=R.spots.filter(p=>!used.has(p.n)&&g.s.slots[p.n]>=0);
    const a=sites.map(p=>({n:p.n,k:r()+.052*g.s.slots[p.n]})).sort((p,q)=>p.k-q.k).map(p=>p.n);
    return id===4?a.slice(0,2):[...a.slice(0,2),22]
 }
 const havens=[[16.3,10.86],[8.5,8.97],[-1.1,10.68],[-10.6,9.18],[-21.8,10.85],[-30.41,10.28]];
 const gates=[[.71,10.9],[.76,3.61],[-4.9,-2.11],[-12.33,-6.67],[-19.31,-12.83]];
 function destinations(g,j){
    const spec=jobs[j.id],s=g.s;
    if(j.id===1)return havens.map(([x,z],i)=>({x,z,y:-.047,range:i===5?1.78:.936,name:i===5?'Paradise Pier':'Film can '+(i+1),i}));
    if(j.id===2){
       Sky.helm.bake(s);
       return gates.map(([x,z],i)=>{
          let peak=2.68;
          for(let dx=-1.2;dx<=1.2;dx+=.4)for(let dz=-1.2;dz<=1.2;dz+=.4)peak=Math.max(peak,Sky.helm.floor(x+dx,z+dz));
          const [u,v]=i===0?[x,20]:gates[i-1],[b,d]=i===4?[x,z]:gates[i+1];
          return {x,z,y:peak+1.34,yaw:Math.atan2(b-u,d-v),air:true,range:2.06,name:'Sky gate '+(i+1),i}
       })
    }
    const lots=j.id===3?[16,12,22]:j.order;
    return lots.map((n,i)=>{
       const p=R.spots[n],v=Sky.footpaths.spawn(s,n);
       return {n,x:v.x,z:v.z,cx:p.x,cz:p.z,y:.34,i,range:j.id===5?5.2:5.59,name:p.name+'  ·  '+Sky.roam.mapName(s,n),host:s.slots[n],
          clue:C.streets[n][1],street:C.name(n)}
    })
 }
 function job(g){return g.shift?.job}
 function options(g){
    const j=job(g);if(!j)return [];
    return j.goals.filter(p=>!(j.done&(1<<p.i))&&p.i!==j.remote)
 }
 function next(g){const j=job(g),a=options(g);return a.find(p=>p.i===j?.pick)||a[0]}
 function draft(g,id,saved=null){
    const spec=jobs[id],state=saved&&valid(saved),seed=state?state.seed:(g.s.seed+73*id+1777*g.service.wins[id])>>>0;
    const j={id,seed,order:state?state.order.slice():orderFor(g,id,seed),time:state?state.time*.1:0,
       done:state?.done||0,used:!!state?.used,assists:state?.assists||0,clean:state?!!state.clean:true,
       onboard:state?.onboard||(id===4?2:0),distance:state?.distance||0,near:false,hint:!!state?.hint,remote:state?.remote??-1,pick:0,arrival:-1,
       last:g.now,until:g.now+.39,host:spec.host,grounded:false,first:g.now};
    j.goals=destinations(g,j);
    return j
 }
 function start(g,id,resume=false){
    const spec=jobs[id];
    if(!spec||g.trip?.commute||g.trip?.hedge)return false;
    const old=resume?g.service.paused:null;
    if(resume&&old?.id!==id)return false;
    if(g.overlay)Sky.options.close(g);
    if(g.shift?.job)stop(g,false);
    g.shift??={};
    const j=g.shift.job=draft(g,id,old);
    let p=spec.origin;
    if(resume&&j.done){
       const arrived=j.goals.filter(p=>j.done&(1<<p.i));
       p=arrived.at(-1)?.n??p
    }
    Sky.helm.take(g,spec.mode,p);
    const r=g.trip;
    if(spec.mode==='boat'){
       r.x=resume&&j.done?j.goals.filter(p=>j.done&(1<<p.i)).at(-1).x:21.94;
       r.z=10;r.yaw=r.craft.heading=-Math.PI/2
    }
    if(spec.mode==='plane'){
       const q=next(g);
       if(!resume||!j.done){r.x=.826;r.z=17.113;r.y=Math.max(q.y+.378,Sky.helm.floor(r.x,r.z)+.51)}
       else{
          const prev=j.goals[q.i-1];r.x=prev.x;r.z=prev.z;
          r.y=Math.max(prev.y,Sky.helm.floor(r.x,r.z)+.31)
       }
       r.yaw=r.craft.heading=Math.atan2(q.x-r.x,q.z-r.z);
       r.craft.high=q.y;
    }
    if(r.car)r.car.passengers=j.onboard;
    if(id===0||id===4){r.liveSky=false;r.light=id===0?1:2}
    g.shift.pin=null;g.shift.receipt=null;g.shift.arrival=false;r.hint=false;
    if(g.shift.bird)g.shift.bird=null;
    Sky.finch.join(g);
    if(j.remote>=0)Sky.finch.dispatch(g,j.goals[j.remote],'parcel');
    record(g,j);Sky.game.cue(g,'gear');return true
 }
 function pause(g){
    const j=job(g);if(!j)return;
    j.last=g.now;record(g,j);
    g.shift.job=null;if(g.shift.bird?.task==='parcel')g.shift.bird=null
 }
 function stop(g,save=true){
    if(!g.shift)g.shift={};
    if(g.trip?.craft)g.trip.craft.guide=null;
    if(g.trip?.car)g.trip.car.guide=null;
    g.shift.job=null;
    if(g.shift.bird?.task==='parcel')g.shift.bird=null;
    if(save)record(g,null)
 }
 function passenger(g){
    const j=job(g);if(!j)return null;
    if(j.id===4)return j.onboard>0?j.host:null;
    return j.id===1&&j.done?13:null
 }
 function list(g){
    const j=job(g);
    if(!j)return [];
    const a=options(g);
    if(j.id!==3&&j.id!==4)return a.slice(0,1);
    return a
 }
 function pick(g){
    const j=job(g),a=list(g);if(a.length<2)return false;
    const i=a.findIndex(v=>v.i===next(g)?.i);j.pick=a[(i+1)%a.length].i;j.near=inside(g.trip,next(g));j.locked=true;
    if(g.trip.car)g.trip.car.guide=null;
    if(g.trip.craft)g.trip.craft.guide=null;
    Sky.game.cue(g,'tap');return true
 }
 function distance(r,p){
    if(!p||!r)return Infinity;
    if(p.air)return Math.hypot(r.x-p.x,r.z-p.z,r.y-p.y);
    if(p.n!=null&&r.car?.stop===p.n)return 0;
    return Math.hypot(r.x-(p.cx??p.x),r.z-(p.cz??p.z))
 }
 function inside(r,p){
    if(!p||r.room||r.meet||r.map||r.ride||r.hedge||r.wheel||r.fly)return false;
    if(r.craft?.kind==='plane'&&!p.air)return false;
    return distance(r,p)<p.range||p.n!=null&&(!r.car&&Sky.roam.locate(r)===p.n)
 }
 function correct(g){
    const j=job(g);if(!j)return false;
    const kind=Sky.helm.current(g);
    return j.id===3||j.id===5||kind===jobs[j.id].mode
 }
 function action(g){
    const j=job(g);if(!j)return '';
    if(!correct(g))return 'Get '+Sky.helm.byKind[jobs[j.id].mode].name;
    if(j.near){
       if(j.id===0)return j.done===3?'Let them off':'Open doors';
       if(j.id===3)return 'Deliver';
       if(j.id===4)return 'Drop off';
       if(j.id===5)return 'Take photo'
    }
    if(!next(g))return 'Find Finch';
    if(j.id===3&&!j.used)return 'Send Finch';
    if(j.id===5&&!j.hint)return 'Ask Finch';
    if(g.trip.car?.guide||g.trip.craft?.guide)return 'Take over';
    return 'Auto route'
 }
 function finalPay(g,j){
    const spec=jobs[j.id],s=g.service;
    const time=Math.max(1,Math.ceil(j.time*10)),fast=j.time<=spec.time;
    const bonus=j.id===3?j.used:j.id===4?j.clean&&j.distance<1336:j.id===5?!j.hint:j.clean;
    const medals=+fast+2*+!j.assists+4*+bonus;
    const pay=spec.pay+(+fast)+(+!j.assists)+(+bonus);
    const better=!s.best[j.id]||time<s.best[j.id];
    if(better)s.best[j.id]=time;
    s.medals[j.id]|=medals;
    s.wins[j.id]=Math.min(999999,s.wins[j.id]+1);s.trips=Math.min(999999,s.trips+1);
    if(j.used)s.friend=Math.min(999999,s.friend+1);
    token(g,pay);
    g.shift.receipt={id:j.id,time,fast,bonus,medals,pay,better,distance:Math.round(j.distance)};
    stop(g);Sky.game.cue(g,'win');
    if(g.trip){
       g.trip.hint=false;
       if(g.trip.car)g.trip.car.speed=0;
       if(g.trip.craft)g.trip.craft.speed=g.trip.craft.u=g.trip.craft.v=0
    }
    if(g.overlay?.kind==='photo')g.overlay.jobDone=true;
    else if(g.trip?.car?.dwell)g.shift.arrival=true;
    else if(!g.overlay)Sky.radio.open(g,2,true);
    else Sky.game.note(g,'Fare earned   /   '+pay+' tickets','ticket')
 }
 function sign(g,p,remote=false){
    const j=job(g),r=g.trip;
    if(!j||!p||j.done&(1<<p.i))return false;
    j.done|=1<<p.i;j.arrival=p.i;j.pick=-1;j.near=false;j.locked=false;
    j.until=g.now+.364;
    if(!remote&&(j.id===0||j.id===4)&&r.car){
       if(Math.abs(r.car.speed)>.31)j.clean=false;
       r.car.speed=0;r.car.guide=null;r.car.door=1;r.car.braking=true;
       const before=j.onboard;
       j.onboard=j.id===4?Math.max(0,j.onboard-1):p.i===2?0:j.onboard+(p.i===0?3:4);
       r.car.passengers=j.onboard;
       Sky.concourse.board(g,before,j.onboard,j.id)
    }
    if(j.done===(1<<j.goals.length)-1){finalPay(g,j);return true}
    const q=next(g);
    if(r.craft&&(j.id===1||j.id===2)){
       const guided=r.craft.guide?.i===p.i;
       if(q?.air)r.craft.high=q.y;
       // Steering, changing altitude or braking manually drops the whole
       // chain, not just this leg of it. Manual runs keep their own medal.
       r.craft.guide=guided&&q?{...q}:null
    }
    const line=remote?'Finch delivered the parcel':j.id===0?j.onboard+' passengers aboard':
       j.id===1?'Reel '+(p.i+1)+' recovered':j.id===2?'Gate '+(p.i+1)+' cleared':j.id===4?'One passenger left':j.id===5?'Location recorded':'Parcel delivered';
    if(!g.overlay)Sky.game.note(g,line,remote?'radio':'check');
    if(j.id!==0&&j.id!==4)Sky.game.cue(g,remote?'ack':j.id===2?'gate':j.id===1?'reel':'bell');record(g,j);return true
 }
 function assist(g,p=next(g)){
    const j=job(g),r=g.trip;
    if(!r||!p)return false;
    let ok;
    if(p.air||p.n==null&&j?.id===1||p.n>30){
       if(p.n>=31){if(!['boat','plane'].includes(r.craft?.kind))Sky.helm.take(g,'boat')}
       else if(!r.craft||r.craft.kind!==(p.air?'plane':'boat'))Sky.helm.take(g,p.air?'plane':'boat');
       if(p.air)r.craft.high=p.y;
       ok=Sky.helm.aim(g,p)
    }else if(r.craft?.kind==='plane'||r.craft?.kind==='boat'&&!j){
       ok=Sky.helm.route(g,p.n)
    }else{
       if(!r.car)Sky.helm.take(g,j?.id===0?'bus':'car');
       ok=Sky.drive.route(g,p.n)
    }
    if(ok&&j){j.assists=Math.min(32,j.assists+1);record(g,j)}
    return !!ok
 }
 function send(g,requested){
    const j=job(g);if(!j||j.id!==3||j.used)return false;
    const a=options(g);
    // Prefer a stop that cuts the greatest detour from the rider's route.
    const p=Sky.finch.choose(g,a,requested);
    if(!p)return false;
    j.remote=p.i;j.used=true;
    Sky.finch.dispatch(g,p,'parcel');record(g,j);return true
 }
 function remote(g){
    const j=job(g);if(j?.id!==3||j.remote<0)return false;
    const p=j.goals[j.remote];j.remote=-1;return sign(g,p,true)
 }
 function press(g){
    const j=job(g),r=g.trip;if(!j||!r)return false;
    if(!correct(g)){
       Sky.helm.take(g,jobs[j.id].mode);return true
    }
    if(j.id===3&&j.remote>=0&&!next(g))return Sky.radio.open(g,1);
    const p=next(g);if(!p)return false;
    if(inside(r,p)&&g.now>=j.until){
       if(j.id===5){if(!r.car&&!r.ride&&r.craft)Sky.helm.shore(g);return Sky.lens.open(g)}
       if(j.id===0||j.id===4||j.id===3)return sign(g,p)
    }
    if(j.id===3&&!j.used)return send(g);
    if(j.id===5&&!j.hint){
       j.hint=true;j.clean=false;j.assists=Math.min(32,j.assists+1);
       record(g,j);Sky.game.note(g,'Finch   /   '+p.name,'radio');return true
    }
    if(r.car?.guide||r.craft?.guide){
       if(r.car)r.car.guide=null;if(r.craft)r.craft.guide=null;Sky.game.cue(g,'gear');return true
    }
    return assist(g,p)
 }
 function photo(g){
    const j=job(g);
    if(j?.id===5&&inside(g.trip,next(g)))return sign(g,next(g));
    return false
 }
 function tick(g,dt){
    const j=job(g),r=g.trip;if(!j||!r||g.overlay)return;
    const p=next(g);j.last=g.now;
    if(r.guide||r.room||r.ride||r.map||r.meet||r.hedge||r.wheel||r.commute)return;
    if(!j.active&&(!r.moved&&!r.car?.guide&&!r.craft?.guide&&!r.keys.size&&!r.stick&&g.now-j.first<5))return;
    j.active=true;
    j.time=Math.min(86400,j.time+dt);
    if(j.lastX!=null){
       // Map jumps can still be used for exploration. They never count as
       // mileage and don't earn manual driving or clean-route bonuses.
       const delta=Math.hypot(j.lastX-r.x,j.lastZ-r.z);
       if(delta>1.52&&dt<.11){
          j.assists=Math.max(1,j.assists);j.clean=false
       }else j.distance+=17*delta
    }
    j.lastX=r.x;j.lastZ=r.z;
    if(r.car?.guide||r.craft?.guide)j.assists=Math.max(j.assists,1);
    if(!p||!correct(g)){j.near=false;return}
    j.near=g.now>=j.until&&inside(r,p);
    if(j.id===3||j.id===4){
       const at=!j.locked&&!r.car?.guide&&!r.craft?.guide&&list(g).find(v=>inside(r,v));
       if(at&&g.now>=j.until){j.pick=at.i;j.near=true}
    }
    if(j.id===1&&r.craft?.repel>0)j.clean=false;
    if(j.id===2){
       const craft=r.craft;
       if(Math.abs(craft.lift)>.08)j.hold=g.now;
       if((j.hold??-10)+.81<g.now&&Math.hypot(p.x-r.x,p.z-r.z)<6)craft.high=p.y;
       if(j.near){
          // A gate counts through the disc, in either direction. Reward
          // passing through its inner ring and facing down the course.
          const x=r.x-p.x,z=r.z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
          const error=Math.hypot(x*c-z*s,r.y-p.y);
          const along=Math.abs(x*s+z*c);
          j.near=along<.62&&error<1.972;
          if(j.near&&(error>1.04||Math.cos(craft.heading-p.yaw)<.684))j.clean=false
       }
    }
    if((j.id===1||j.id===2)&&j.near)sign(g,p)
 }
 function decorate(g,cam){
    const j=job(g),r=g.trip;if(!r||r.room||r.meet||r.hedge||r.ride?.tower||r.commute)return;
    const target=next(g);
    if(target&&(j.id===1||j.id===2)){
       const path=j.goals.filter(p=>!(j.done&1<<p.i)).slice(0,3);
       cam.gates={path: path.map(q=>({...q})),kind:j.id,elapsed:j.time};
    }else if(target&&j.id!==5&&!r.ride){
       cam.gates={path:[{x:target.x,y:.28,z:target.z,i:target.i}],kind:j.id,elapsed:j.time}
    }
    if(g.service?.shows)cam.pier={shows:g.service.shows};
    if(g.service?.perks&4)cam.garland=true
 }
 return {jobs,works,book,saved,clock,count,canBuy,buy,token,record,job,ticket,start,stop,pause,passenger,options,list,next,pick,
    inside,distance,action,correct,assist,send,remote,press,photo,tick,decorate}
})();

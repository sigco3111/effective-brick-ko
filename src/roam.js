'use strict';
// Roaming has its own controls and camera. It never writes to the run state.
Sky.roam=(()=>{
 const {sin,cos,tau}=Sky.mesh,{clamp}=Sky.world,R=Sky.rules,F=Sky.footpaths;
 const L=Sky.layout,I=Sky.ink,{text,line,disk,icon,rect,poly,grad,colors:P,raise,flat}=I;
 const mapName=(s,n)=>n===31||n===32?Sky.cinema.name(n):n===30?'Meridian Bridge':n<0?'Riverfront':s.slots[n]<0?R.openCity(s)?Sky.utopia.gardens(n)[0]:'Greenbelt':Sky.panels.nameOf(s.slots[n]);
 const lights=['Daylight','Sunset','Blue hour','Utopia'];
 const rows=[-3,-2,-1,0,2,3];
 const cameraY=.122;
 const round=n=>Math.round(n*10)/10;
 function clear(g){
   const r=g.trip;if(!r)return;
   r.touch=new Map();r.keys=new Set();r.tap=null;r.stick=null;r.lens=null;r.vx=r.vz=r.vy=0;
   g.held=g.hover=null
 }
 function visit(g,n){
    const r=g.trip;
    if(r.ride?.pier)Sky.shores.leave(g);
    if(r.ride||r.room||r.car||r.wheel)r.zoom=1;
    r.room=r.car=r.wheel=r.meet=r.hello=null;r.tilt=null;
    // Stand on the walkway between, and clear of, the two cable fans.
    const p=n===31||n===32?Sky.bay.destination(n):n===30?{x:5.456,z:10.35,pitch:R.openCity(g.s)?.411:.234,yaw:Math.PI+.26}:F.spawn(g.s,n);
    r.errand=null;r.craft=null;r.scout=null;r.pullback=null;r.lyre=null;r.stepKey=-1;r.hedge=null;r.vista=null;r.at=n;r.selected=n;r.map=r.guide=false;r.ride=null;
    r.start=g.now;r.then=g.now;r.fly=false;r.stride=0;r.roll=0;r.flash=g.now;
    Object.assign(r,p);r.y=F.ground(g.s,r.x,r.z)+cameraY;
    g.focus=g.toast=null;clear(g)
 }
 function syncLight(g){
    const a=g.settings?.boardLight||0;
    if(!g.trip)return;
    g.trip.liveSky=a===5;
    g.trip.light=a===5?Math.round(Sky.optics.phase(g.still?0:g.now)):a?a-1:g.s.stage
 }
 function enter(g,n){
    const cameFrom=g.page==='detail'?g.from==='explore'?'explore':null:g.page;
    const cam=g.glide?.b||g.v;
    g.trip={cameFrom,aerial:{...cam},light:g.s.stage,touch:new Map(),keys:new Set(),first:g.now,hint:true,zoom:1};
    syncLight(g);g.glide=g.motion=null;g.v={...cam};Sky.game.page(g,'roam');
    visit(g,n??(cameFrom==='victory'?17:g.s.lastSite>=0?g.s.lastSite:30))
 }
 function leave(g){
    if(g.shift){
       Sky.jobs.pause(g);
       g.shift.bird=g.shift.pin=g.shift.walk=null
    }
    const r=g.trip;clear(g);g.trip=null;g.v={...r.aerial};
    if(r.home){g.s=r.home;if(r.resized)Sky.game.focus(g,0)}
    Sky.game.page(g,r.cameFrom);
    if(r.resized&&!r.cameFrom)Sky.game.focusSite(g);
    if(g.homeBoard)Sky.chamber.resync(g);
    if(r.returnRecord){
       const a=r.returnRecord;a.then=g.now;a.version++;
       a.running=Sky.turntable.active(Sky.jukebox.read(g))&&!g.still;
       Sky.options.push(g,a)
    }
    g.lock=g.now+.109
 }
 function locate(r){
    if(r.room)return r.room.n;
    if(r.wheel)return 22;
    const n=F.siteAt(r.x,r.z);
    if(Math.abs(r.x)>28.7&&Sky.bay)return Sky.bay.near(r.x,r.z);
    if(n<0&&Math.abs(r.x-5)<.84&&r.z>=4.98&&r.z<=15.02)return 30;
    return n
 }
 function description(g){
    const r=g.trip,n=locate(r),d=r.fly?'Flying':g.settings?.bike&&Sky.follow.enabled(g)?'Cycling':'On foot';
    if(r.duet){
       const notes=(r.duet.input||r.duet.phrase).split('').join(' ');
       const line=Sky.duet.label(g).replace(/[.]+$/,'');
       return 'Piano Lounge. '+line+'. '+(notes?notes+'. ':'')+'Play with 1 to 8. S keeps the tune. B cuts a record from the saved notes. R replays it. Escape leaves the duet.'
    }
    if(r.commute)return Sky.commute.describe(g);
    if(r.hedge)return r.hedge.done?'Hedge Maze complete.':'Hedge Maze at D6. Collect three lights and return to the north gate.';
    if(r.meet)return Sky.meet.description(g);
    if(r.map)return 'Travel map. '+mapName(g.s,r.selected)+' '+(R.spots[r.selected]?.name||'')+' selected. Enter to fast travel.'+(Sky.stroll.available(g)?' P for a guided walk.':'');
    const v=Sky.stroll.current(g);
    if(v)return (v.auto?'Following Finch to ':'Directions to ')+v.pin.name+'. '+Math.ceil(v.distance*17/25)*25+' metres or less remaining. Z to '+(v.auto?'take over.':'follow Finch.');
    if(g.post){
       const trip=Sky.letters.driving(g),d=Sky.letters.near(g);
       if(trip)return trip.person+'. '+trip.goal+'. '+trip.action+' with Z.';
       if(d>=0)return Sky.postbag.choice(Sky.postbag.latest(g.post,d)).place+'. E reads the letter.'+(Sky.musicbox?.available(g)>=0?' 1 winds the gift.':'')+(Sky.letters.nextPier(g)>=0?' Z boards the night ferry.':'')
    }
    if(r.craft)return Sky.helm.message(g);
    if(r.room)return 'Inside '+Sky.places.name(r.room.id)+'. '+Sky.places.label(r.room)+'.';
    if(r.car)return r.car.guide?'Driving to '+r.car.guide.name+'. Use the pedals or steering to take control.':'Driving in '+mapName(g.s,n)+'. '+lights[r.light]+'.';
    if(r.wheel)return 'Riding the Bayfront wheel. '+lights[r.light]+'.';
    if(r.ride?.pier)return Sky.shores.message(g);
    if(r.ride?.tower)return 'Tideglass bell tower. Press 1 to 5 to ring a bell, Space for the bay window or X to go downstairs.';
    if(Sky.carriage.inside(r.ride)){
       const a=r.ride,who=a.guest===12?'Echo':'Skip';
       return lineName(g.s,a)+'. '+(a.done?'End of the line.':a.paused?'Paused.':'Riding.')+' Sitting with '+who+'. E to wave. '+(a.solved?'Encore!':'Play 12:12 with keys 1 and 2.')+' P to switch views. X to get off.'
    }
    if(r.ride)return lineName(g.s,r.ride)+'. '+(r.ride.done?'End of the line.':r.ride.paused?'Paused.':'Riding.')+' '+lights[r.light]+'.';
    return d+' '+(n>=0&&n!==30?'in ':'at ')+mapName(g.s,n)+(R.spots[n]?' '+R.spots[n].name:'')+'. '+lights[r.light]+'.'
 }
 function nearest(r){const n=locate(r);return n<0?30:n}
 const railOpen=s=>R.openCity(s)||s.levels[4]>0;
 const lineName=(s,ride)=>ride?.tower?'Tideglass bells':ride?.air?'Bayliner':ride?.line!=null?Sky.gondola.label(ride.line):R.openCity(s)?'Skyrail':'Metro';
 function survey(g){
    const r=g.trip,s=g.s,n=locate(r);
    if(r.home||r.fly||r.craft||r.ride||r.car||r.wheel||r.room||s.phase!=='play'||s.slots[n]!==-1)return -1;
    if(g.homeBoard)return Sky.charter.frontier(g.charter,n)||Sky.charter.free(g.charter)?n:-1;
    return R.sites(s).some(p=>p.n===n)?n:-1
 }
 function plan(g){
    const n=survey(g),G=Sky.game;
    if(g.trip.home){G.note(g,'Exit the tour to plan in your city','pin');return}
    if(n<0){
       G.note(g,'Stand on a vacant site beside the city','pin');return
    }
    if(g.homeBoard){leave(g);Sky.chamber.select(g,n);G.save(g);return}
    leave(g);G.page(g,null);G.chooseSite(g,n,false);G.focus(g,.491);G.focusSite(g);
    G.note(g,'Selected '+R.spots[n].name+' for '+R.cards[g.s.deck[0]].name,'pin')
 }
 function carriage(r,dt,reset=false){
    const train=r.ride,ut=train.loop;
    if(train.tower)return Sky.chimes.tick(r,dt);
    if(train.air)return Sky.airways.tick(r,dt,reset);
    if(train.line!=null)return Sky.gondola.ride(r,dt,reset);
    if(!train.paused){
      train.d+=dt*Sky.network.railSpeed(ut);
      if(!ut&&train.d>=61.68){train.d=61.68;train.paused=train.done=true}
      if(ut)train.d%=120
    }
    const p=Sky.network.railAt(ut,train.d);
    r.x=p.x;r.z=p.z;r.y=p.y+.429;
    const direction=ut?Math.atan2(-p.x,-p.z):Math.PI*.5;
    const angle=direction-train.heading;
    if(reset)r.yaw=direction;
    else r.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle));
    train.heading=direction
 }
 function board(g){
    const r=g.trip,s=g.s,ut=R.openCity(s);
    if(!railOpen(s)){Sky.game.note(g,'Build Metro Hub to open the line','rail');return}
    clear(g);
    r.room=r.car=r.wheel=null;r.map=r.guide=r.fly=r.moved=false;
    r.ride={loop:ut,paused:false,done:false,d:ut?62.67:2.43,heading:0};
    Sky.carriage.setup(g,r.ride);
    r.tilt=g.focus=g.toast=null;r.roll=0;r.pitch=r.ride.mode?0:ut?.062:.076;
    r.then=r.flash=r.first=g.now;r.zoom=ut?.929:1;r.hint=true;carriage(r,0,true)
 }
 function disembark(g){
    const r=g.trip;
    if(r.ride?.pier){Sky.shores.leave(g);return}
    if(r.ride?.tower){Sky.chimes.returnBelow(g);return}
    if(r.ride?.air||r.ride?.line!=null){visit(g,r.ride.stop);return}
    r.ride=null;r.map=r.guide=false;r.zoom=1;
    [r.x,r.z]=F.walk(g.s,r.x,r.z);
    r.y=F.ground(g.s,r.x,r.z)+cameraY;
    r.pitch=clamp(r.pitch,.06,.327);r.roll=0;r.moved=false;
    r.flash=r.first=r.then=g.now;g.focus=g.toast=null;
    clear(g)
 }
 function fly(g){
    const r=g.trip;
    if(r.ride?.pier)Sky.shores.leave(g);
    if(r.ride?.tower)visit(g,16);
    if(r.room||r.wheel)Sky.places.exit(g);
    if(r.car)Sky.drive.leave(g);
    r.ride=r.wheel=r.car=null;r.fly=!r.fly;
    r.stride=r.roll=0;
    if(r.fly){
       r.height=Math.max(r.y,2.21,F.ground(g.s,r.x,r.z)+1.543);
       r.tilt=-.139;
       if(g.still){r.pitch=r.tilt;r.tilt=null}
    }else{
       [r.x,r.z]=F.walk(g.s,r.x,r.z,0,0);
       r.pitch=clamp(r.pitch,.03,.315);r.y=F.ground(g.s,r.x,r.z)+cameraY;
       r.flash=g.now;r.tilt=null
    }
    r.hint=true;r.first=g.now;clear(g)
 }
 function toggle(g,key){
    const r=g.trip;
    if(key.startsWith('duet.'))return Sky.duet.command(g,key.slice(5));
    if(r.duet)return key==='back'||key==='closeWalk'?Sky.duet.close(g):false;
    if(r.commute&&key!=='postcard'&&key!=='daylight')return Sky.commute.action(g,key);
    if(r.hedge)return Sky.trail.click(g,key);
    if(key==='visitPier')return Sky.shores.enter(g,locate(r));
    if(key==='sailTo')return Sky.shores.embark(g);
    if(r.ride?.pier&&(key.startsWith('quay.')||key==='back'||key==='ride'))return Sky.shores.toggle(g,key);
    if(key==='storyFerry')return Sky.letters.sail(g);
    if(key==='storyDrive')return Sky.letters.drive(g);
    if(key==='storyBox')return Sky.musicbox.open(g);
    if(key==='storyDock')return Sky.letters.show(g,Sky.letters.near(g));
    if(key==='storyOpen')return Sky.letters.show(g);
    if(key.startsWith('duty.'))return Sky.radio.duty(g,key);
    if(key.startsWith('helm.'))return Sky.helm.click(g,key);
    if(key==='radio'||key==='finch'||key==='tasks')return Sky.radio.open(g,key==='finch'?1:key==='tasks'?2:0);
    if(r.craft&&key==='back'&&!r.map&&!r.guide)return Sky.helm.shore(g);
    if(r.craft&&['airlift','ride','fly','drive','venue','maze','bike'].includes(key))Sky.helm.shore(g);
    if(key.startsWith('night.'))return Sky.night.click(g,key);
    if(r.map&&key==='directions')return Sky.stroll.start(g);
    if(r.map&&key==='inkMap'){
       r.inkMap=!r.inkMap;g.focus=g.hover=null;Sky.game.cue(g,'page');return true
    }
    if(r.map&&key==='printMap'){Sky.surveyor.save(g);return true}
    if(key==='maze')return Sky.trail.enter(g);
    if(key.startsWith('rail.'))return Sky.carriage.turn(g,key);
    if(key==='spire')return Sky.chimes.climb(g);
    if(key.startsWith('chime'))return Sky.chimes.ring(g,+key.slice(5));
    if(key==='settings')return Sky.options.open(g);
    if(key==='studio')return Sky.lens.open(g);
    if(key==='garage')return r.car?.bus?Sky.radio.open(g,0):Sky.garage.open(g);
    if(key==='follow'){if(r.craft){r.guide=false;return Sky.helm.click(g,'helm.view')}return Sky.follow.switchView(g)}
    if(key==='bike')return Sky.follow.toggleBike(g);
    if(key==='notes')return Sky.journal.open(g);
    if(key==='venueGame')return Sky.journal.play(g,Sky.journal.location(g));
    if(r.meet)return Sky.meet.action(g,key);
    if(key==='meetDots')return Sky.meet.open(g);
    if(key==='closeWalk'||key==='back'){
       if(r.map||r.guide){r.map=r.guide=false;g.focus=null;clear(g)}
       else if(key==='closeWalk')leave(g);
       else if(r.room||r.wheel)Sky.places.exit(g);
       else if(r.ride?.tower)Sky.chimes.returnBelow(g);
       else if(r.car)Sky.drive.leave(g);
       else leave(g)
    }else if(key==='travel'||key==='travelHere'||key==='minimap'){
       r.selected=nearest(r);r.map=!r.map;r.guide=false;g.focus=null;clear(g);
       if(r.map)g.wire.plates?.()
    }else if(key==='route'&&r.map&&r.car){
       if(!Sky.drive.route(g,r.selected))return false
    }else if(key==='walkHelp'){
       r.guide=!r.guide;r.map=false;clear(g)
    }else if(key==='drive'&&Sky.drive){
       if(r.car)Sky.drive.leave(g);
       else{
          if(r.ride)disembark(g);
          if(r.room||r.wheel)Sky.places.exit(g);
          if(r.fly)fly(g);
          Sky.drive.enter(g)
       }
    }else if(key==='venue'){
       if(r.room||r.wheel)Sky.places.exit(g);
       else if(!Sky.places.enter(g,locate(r)))Sky.game.note(g,'Visit a built district to go inside','city')
    }else if(key==='interact'&&r.room){Sky.places.activate(g);return true}
    else if(key==='airlift')return Sky.airways.board(g,r.map?r.selected:r.room?.n??locate(r));
    else if(key==='ride'){if(r.ride)disembark(g);else board(g)}
    else if(key==='pauseRide'&&r.ride){
       if(r.ride.tower)return Sky.chimes.turn(g);
       if(r.ride.done){if(r.ride.air)return Sky.airways.board(g,r.ride.stop);board(g)}else r.ride.paused=!r.ride.paused
    }else if(key==='survey')plan(g);
    else if(key==='fly')fly(g);
    else if(key==='daylight'){
       const next=r.light===0?1:r.light===1?2:R.openCity(g.s)&&r.light===2?3:0;
       r.liveSky=false;r.light=next
    }
    else if(key==='recover'){visit(g,r.at);r.zoom=1}
    else if(key==='postcard')g.wire.portrait?.(g);
    else if(key==='jump'){visit(g,r.selected)}
    else if(key.startsWith('goLot')){
       const n=+key.slice(5);
       if(r.selected===n)visit(g,n);
       else{r.selected=n;g.focus=null}
    }else if(key==='prevLandmark'||key==='nextLandmark'){
       const spots=R.spots.filter(p=>R.openCity(g.s)||g.s.slots[p.n]!==-1).map(p=>p.n).concat(Sky.bay?[30,31,32]:[30]);
       const i=spots.indexOf(r.selected);
       r.selected=spots[(Math.max(0,i)+spots.length+(key==='prevLandmark'?-1:1))%spots.length]
    }else if(key==='climb'||key==='descend'){
       r.height=clamp(r.height+(key==='climb'?1:-1),.46,18)
    }else return false;
    Sky.game.cue(g,'tap');return true
 }
 function key(g,key){
   const k=key.toLowerCase(),r=g.trip;
   if(!r)return false;
   if(r.duet)return Sky.duet.key(g,k);
   if(r.commute)return Sky.commute.key(g,k);
   if(!r.map&&!r.guide&&k==='z'&&(r.room?.id===12||Sky.carriage.inside(r.ride)&&r.ride.guest===12))return Sky.duet.open(g);
   if(r.hedge)return Sky.trail.key(g,k);
   if(k==='y'&&r.home){leave(g);return true}
   if(r.meet)return Sky.meet.key(g,k);
   if(r.ride?.pier)return Sky.shores.key(g,k);
   if(r.map&&r.selected>30&&k==='d')return Sky.shores.embark(g);
   if(Sky.letters&&!g.focus&&!r.map&&!r.guide){
      if(k==='1'&&Sky.musicbox?.available(g)>=0)return Sky.musicbox.open(g);
      if(k==='z'&&Sky.letters.nextPier(g)>=0)return Sky.letters.sail(g);
      if(k==='z'&&Sky.letters.driving(g))return Sky.letters.drive(g);
      if(k==='e'&&Sky.letters.near(g)>=0)return Sky.letters.show(g,Sky.letters.near(g))
   }
   if(!r.guide&&!r.map&&!r.fly&&!r.ride&&!r.car&&!r.craft&&!r.room&&!r.wheel&&locate(r)>30&&(k==='enter'||k==='e')&&!g.focus)return toggle(g,'visitPier');
   if(r.craft?.kind==='boat'&&!r.guide&&!r.map&&k==='e'&&Sky.bay.port(r.x,r.z)>30)return Sky.helm.shore(g);
   if(!r.map&&!r.guide&&!r.ride&&!r.room&&!r.wheel){
      if(g.shift?.job){
         if(k==='z'||k==='e'&&!r.fly&&r.craft?.kind!=='plane')return Sky.jobs.press(g);
         if(k==='['||k===']')return Sky.jobs.pick(g)
      }else if(g.shift?.pin&&k==='z')return Sky.radio.duty(g,'duty.auto')
   }
   if(r.craft){const v=Sky.helm.key(g,k);if(v!==null)return v}
   if(r.car?.bus&&k==='b'&&!r.map&&!r.guide)return Sky.radio.open(g,0);
   if(k==='q'&&!r.fly&&!r.ride&&!r.car&&!r.room&&!r.wheel&&!r.craft&&!r.map&&!r.guide)return Sky.radio.open(g,0);
   if(k==='g')return Sky.meet.open(g);
   if(k==='r'&&!r.map&&!r.guide){leave(g);return true}
   if(k==='escape'||k==='r'){toggle(g,'back');return true}
   if(!r.map&&!r.guide&&r.invitation&&Sky.night.key(g,k))return true;
   if(k==='h'||k==='?'){toggle(g,'walkHelp');return true}
   if(!r.craft&&(k==='z'||!r.map&&k==='enter'&&!r.car&&!r.ride&&!r.fly&&!g.focus)&&!r.guide&&Sky.hedge.ready(g.s,r.map?r.selected:locate(r)))return toggle(g,'maze');
   if(!r.guide&&!r.map&&k==='z'&&r.room?.id===11)return toggle(g,'spire');
   if(!r.guide&&!r.map&&Sky.carriage.works(r.ride)){
      if(k==='p')return toggle(g,'rail.view');
      if(Sky.carriage.inside(r.ride)){
         if(k==='1'||k==='2')return toggle(g,'rail.'+k);
         if(k==='e')return toggle(g,'rail.wave')
      }
   }
   if(!r.guide&&!r.map&&r.ride?.tower){
      if(/^[1-5]$/.test(k))return Sky.chimes.ring(g,+k-1);
      if(k==='e')return Sky.chimes.ring(g,2)
   }
   if(!r.craft&&k==='z'&&!r.guide&&g.s.slots[r.map?r.selected:r.room?.n??locate(r)]===8)return toggle(g,'airlift');
   if(k==='p'&&!r.map)return toggle(g,'follow');
   if(k==='p'&&r.map&&Sky.stroll.available(g))return toggle(g,'directions');
   if(k==='9'&&!r.map)return toggle(g,'bike');
   if(k==='b'&&r.car&&!r.map&&!r.guide)return toggle(g,'garage');
   if(k==='v'||k==='p'){toggle(g,'travel');return true}
   if(r.guide)return false;
   if(r.map){
      if(k==='d'&&r.car){toggle(g,'route');return true}
      if(k==='i')return toggle(g,'inkMap');
      if(k==='k')return toggle(g,'printMap');
      if(k==='arrowleft'||k==='arrowright'||k==='arrowup'||k==='arrowdown'){
         toggle(g,k==='arrowleft'||k==='arrowup'?'prevLandmark':'nextLandmark');return true
      }
      if(k==='enter'&&!g.focus){toggle(g,'jump');return true}
      return false
   }
   if(k===' '&&!r.car&&!g.focus&&Sky.follow.enabled(g))return Sky.follow.wave(g);
   if(!r.room&&/^[1-8]$/.test(k)&&Sky.parklife.sound(g,Sky.parklife.place(g),+k-1))return true;
   if(r.room?.id===12&&/^[1-8]$/.test(k))return Sky.places.piano(g,13+Number(k));
   if(!g.focus&&(k==='enter'||k==='e'&&r.room)){
      if(r.car)return toggle(g,'drive');
      if(r.ride)return toggle(g,'ride');
      return toggle(g,r.room?'interact':'venue')
   }
   const id={f:'fly',t:'daylight','0':'recover',k:'postcard',b:'survey',x:'ride',c:'drive',' ':r.ride&&!g.focus?'pauseRide':null}[k];
   if(id)return toggle(g,id);
   if(k==='-'||k==='+'||k==='='){zoom(g,k==='-'?.894:1.118);return true}
   if(k===' '&&r.car&&!g.focus||['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','q','e','shift','i','j','l',',','.','o'].includes(k)){
      if(!r.keys.has(k)){
        r.keys.add(k);r.lastKey=k;r.keyAt=g.now;g.focus=null;
        Sky.game.cue(g,'move')
      }
      return true
   }
   return false
 }
 function keyUp(g,key){
    const r=g.trip,k=key.toLowerCase();
    if(!r||!r.keys.has(k))return;
    if(r.lastKey===k&&g.now-r.keyAt<.086)r.tap={key:k,until:r.keyAt+.098};
    r.keys.delete(k)
 }
 const pressed=(r,id)=>{for(const v of r.touch.values())if(v.id===id)return true;return false};
 function tick(g,t){
   const dt=clamp(t-g.trip.then,.0001,.088);
   step(g,t);
   if(g.trip&&!g.trip.duet&&g.shift){
      Sky.finch.tick(g,dt);
      if(g.trip)Sky.jobs.tick(g,dt);
      if(g.shift.walk)Sky.stroll.update(g);
      if(g.shift.arrival)Sky.concourse.age(g,dt)
   }
 }
 function step(g,t){
   const r=g.trip,s=g.s,dt=Math.max(.0001,Math.min(.088,t-r.then));r.then=t;
   if(r.duet)return;
   if(r.liveSky)r.light=Math.round(Sky.optics.phase(g.still?0:t));
   if(r.commute)return Sky.commute.update(g,dt);
   if(r.ride?.pier)return Sky.shores.tick(g,dt);
   const follow=Sky.follow.enabled(g);
   if(!follow)r.scout=null;
   if(r.map||r.guide||r.meet||r.hedge?.done)return;
   if(r.celebration)Sky.night.tick(g,dt);
   if(r.vista&&Sky.marvels.position(r,g.still,dt))return;
   const held=k=>r.keys.has(k)||r.tap?.key===k&&r.tap.until>t?1:0;
   if(r.craft)return Sky.helm.tick(g,t,dt,held);
   if(r.car){Sky.drive.tick(g,t,dt,held);return}
   const turn=held('arrowleft')-held('arrowright')+held('j')+held(',')-held('l')-held('.')+(r.ride?held('a')-held('d'):0);
   const tilt=held('i')-held('o');
   r.yaw+=turn*dt*1.927;
   if(tilt){r.tilt=null;r.pitch=clamp(r.pitch+tilt*dt*1.122,-1.495,1.469)}
   if(r.ride){carriage(r,dt);return}
   if(r.wheel){Sky.places.wheelTick(g,t,dt);return}
   const a=r.stick;
   let drive=held('w')+held('arrowup')-held('s')-held('arrowdown')-(a?.y||0);
   let side=held('d')-held('a')+(a?.x||0);
   const force=Math.hypot(drive,side);
   const turbo=held('shift')||a?.boost;
   const top=r.room?(turbo?5.75:3.67):r.fly?(turbo?12.62:5.68):R.discovery(s)?(turbo?4.05:1.626):(turbo?3.47:1.256);
   const speed=(follow?Sky.follow.speed(g,force,turbo,dt,top):top)/Math.max(1,force);
   const pitch=clamp(r.pitch,-1.115,1.115);
   const u=drive*speed*(r.fly?cos(pitch):1),v=side*speed;
   let lift=held('e')-held('q')+(pressed(r,'climb')?1:0)-(pressed(r,'descend')?1:0);
   const accel=g.still?1:1-Math.exp(-dt*(force>.042?17:29));
   r.vx+=(sin(r.yaw)*u-cos(r.yaw)*v-r.vx)*accel;
   r.vz+=(cos(r.yaw)*u+sin(r.yaw)*v-r.vz)*accel;
   const dx=dt*r.vx,dz=dt*r.vz;
   if(r.room){
      Sky.places.step(g,dx,dz)
   }else if(r.fly){
      r.height=clamp(r.height+dt*(lift*(turbo?7.04:3.92)+drive*speed*sin(pitch)),.553,20);
      if(!lift&&force>.15){
         const target=Sky.flight.clearance(s,r,r.vx,r.vz);
         if(target>r.height)r.height=Math.min(target,r.height+dt*(turbo?17:10))
      }
      const q=g.still?1:1-Math.exp(-dt*8.6);
      const hit=Sky.flight.move(s,r,dx,(r.height-r.y)*q,dz);
      if(hit&&force>.09){
         r.obstructed??=t;
         if(t-r.obstructed>.439&&t>(r.caution||0)){
           r.caution=t+9;Sky.game.note(g,g.l.mobile?'Fly higher to clear the rooftop':'Hold E to fly above the rooftop','fly')
         }
      }else r.obstructed=null;
      if(r.tilt!=null){r.pitch+=(r.tilt-r.pitch)*q;if(Math.abs(r.tilt-r.pitch)<.004)r.tilt=null}
   }else{
      const oldX=r.x,oldZ=r.z;
      const touring=g.shift?.walk?.auto&&Sky.stroll.coast(g,dt,force>.008||turn||tilt||r.lens);
      if(!touring&&Math.abs(dx)+Math.abs(dz)>.00001)[r.x,r.z]=F.walk(s,r.x,r.z,dx,dz);
      const delta=Math.hypot(oldX-r.x,oldZ-r.z);
      if(follow)Sky.follow.step(g,oldX,oldZ,dt);
      if(r.hedge)Sky.trail.tick(g,dt,delta);
      else if(R.openCity(g.s)&&delta>.000021)Sky.parklife.walk(g);
      const h=F.ground(s,r.x,r.z)+cameraY;
      r.stride+=delta*10.23;
      r.roll=g.still||g.settings?.shake===0?0:Math.min(1,delta/dt)*Math.sin(r.stride)*.0036;
      r.y+=(h-r.y)*(g.still?1:1-Math.exp(-dt*32));
      r.y=Math.max(h-.016,r.y)
   }
   if(force>.1||Math.abs(turn)+Math.abs(lift)>.1)r.moved=true
 }
 function camera(g,w,h){
    const r=g.trip;
    if(r.duet)return Sky.duet.camera(g,w,h);
    if(r.commute)return Sky.commute.camera(g,w,h);
    if(r.ride?.pier)return Sky.shores.camera(g,w,h);
    if(r.meet){const v=Sky.meet.camera(g,w,h);v.clock=r.liveSky&&!g.still;return v}
    const k=r.zoom*([1.132,1,.893,.804][g.settings?.view]||1);
    const cam=Sky.carriage.works(r.ride)&&r.ride.mode?Sky.carriage.camera(g,w,h,k):r.craft?Sky.helm.view(g,w,h,k):Sky.follow.enabled(g)?Sky.follow.frame(g,w,h,k):Sky.street.camera(w,h,[r.x,r.y+r.roll,r.z],r.yaw,r.pitch,r.light,k,r.ride?.air||r.ride?.tower||r.ride?.line!=null?null:r.ride?.d,r.car?.vehicle||(r.car?{driving:true}:r.park),r.room?Sky.places.view(g):null,r.hello);
    // The departure board changes at the same moment Skip punches the ticket.
    cam.midnight=!r.home&&!g.post?.marks[0]&&!g.tune&&!r.lastTrain&&!Sky.carriage.works(r.ride);
    cam.clock=r.liveSky&&!g.still;
    if(r.celebration&&!r.room&&!r.hedge&&r.light===2)cam.festival={time:r.celebration.time,small:g.settings?.detail===0,still:g.still};
    if(r.car)cam.headlamps=[sin(r.car.heading),cos(r.car.heading),r.car.grade||0,1];
    if(r.lyre&&!r.room&&g.now-r.lyre.at<1.21)cam.lyre={n:r.lyre.n,id:r.lyre.id,age:g.now-r.lyre.at};
    if(r.hedge)cam.hedge=r.hedge.found;
    if(r.ride?.line!=null)cam.tram=r.ride.line;
    if(r.ride?.tower)cam.chimes={age:r.ride.notes.map(t=>g.now-t),still:g.still};
    if(r.ride?.air)cam.air={stop:r.ride.stop,pose:r.ride.pose};
    if(g.shift||g.service?.perks&4||g.service?.shows){
       Sky.jobs.decorate(g,cam);
       Sky.finch.paint(g,cam);
       if(g.shift?.walk)Sky.stroll.paint(g,cam)
    }
    Sky.helm.decorate(g,cam);
    if(r.car)Sky.concourse.queue(g,cam);
    if(r.errand===3&&g.post?.active===3&&r.craft?.kind==='boat')cam.gates={kind:1,elapsed:g.now,path:[{x:1.16,y:-.342,z:8.85,i:5}]};
    if(!r.room&&!r.ride)Sky.concourse.patrons(g,cam);
    return cam
 }
 function zoom(g,factor){if(!g.trip.meet&&!g.trip.duet)g.trip.zoom=clamp(g.trip.zoom*factor,.831,1.814)}
 function input(g,type,pointer,x,y,cancel=false){
    const r=g.trip;if(!r)return;
    if(r.duet)return Sky.duet.input(g,type,pointer,x,y,cancel);
    if(r.meet)return Sky.meet.input(g,type,pointer,x,y,cancel);
    const hit=L.find(g,x,y);
    if(type==='down'){
      const id=hit?.id;
      g.focus=null;
      if(id&&id!=='stick'){g.held=id;r.touch.set(pointer,{id,x,y,at:g.now});return}
      if(r.guide||r.map||r.hedge?.done)return;
      const l=g.l;
      if(!r.commute&&!r.car&&!r.wheel&&!r.ride&&!r.stick&&(id==='stick'||y>l.H*.656&&x<l.W*.336)){
         const at=id==='stick'?[hit.x+hit.w/2,hit.y+hit.h/2]:[x,y];
         r.stick={cx:at[0],cy:at[1],p:pointer,x:0,y:0};
         r.touch.set(pointer,{id:'stick',x,y,at:g.now});input(g,'move',pointer,x,y)
      }else if(!r.lens){
         r.lens={x,y,p:pointer};r.tilt=null;
         r.touch.set(pointer,{id:'look',x,y,at:g.now,moved:false})
      }
      Sky.game.cue(g,'move')
    }else if(type==='move'){
      g.hover=hit?.id||null;
      if(r.stick?.p===pointer){
         const a=r.stick,u=x-a.cx,v=y-a.cy,p=Math.hypot(u,v),len=Math.max(1,p);
         const mag=clamp((p-4)/53);
         a.x=u/len*mag;a.y=v/len*mag;a.boost=p>78
      }else if(r.lens?.p===pointer){
         const a=r.lens,k=(g.l.mobile?.0058:.00382)*([.59,.78,1,1.29,1.64][g.settings?.look]||1)/r.zoom;
         if(r.ride?.pier){r.ride.auto=false}
         r.yaw-=(x-a.x)*k;r.pitch=clamp(r.pitch-(y-a.y)*k,-1.501,1.465);
         const start=r.touch.get(pointer);
         if(start&&Math.hypot(x-start.x,y-start.y)>5)start.moved=r.moved=true;
         a.x=x;a.y=y
      }
    }else{
      const p=r.touch.get(pointer);
      if(!p)return;
      r.touch.delete(pointer);g.held=null;
      if(r.stick?.p===pointer)r.stick=null;
      if(r.lens?.p===pointer)r.lens=null;
      if(!cancel&&!r.craft&&!r.commute&&!r.hedge&&p.id==='look'&&!p.moved&&!r.car&&!r.wheel&&(!r.ride||r.ride.tower||Sky.carriage.inside(r.ride))&&Math.hypot(x-p.x,y-p.y)<6&&g.now-p.at<.44&&Sky.places){
          Sky.places.pick(g,x,y);return
      }
      if(!cancel&&r.car&&p.id.startsWith('car')&&g.now-p.at<.12){Sky.drive.tap(g,p.id);return}
      if(cancel||p.id==='look'||p.id==='stick'||p.id!==hit?.id||Math.hypot(x-p.x,y-p.y)>29)return;
      if((p.id==='climb'||p.id==='descend'||p.id.startsWith('helm.')&&['climb','descend','brake','boost'].includes(p.id.slice(5)))&&g.now-p.at>.171)return;
      toggle(g,p.id)
    }
 }
 function moving(g){
    const r=g.trip;
    if(r?.duet)return !!(r.touch.size||g.now-r.duet.noteAt<.421||g.now-r.duet.start<4.62||g.now-r.duet.saved<3.42);
    if(r?.commute)return !!(r.touch.size||!r.commute.done&&!r.commute.paused||r.commute.ended&&g.now-r.commute.ended<2);
    if(r&&!r.map&&!r.guide&&!r.room&&!r.meet&&(g.shift?.job||g.shift?.walk?.auto||g.shift?.bird?.speed>.05))return true;
    if(r?.craft&&!r.map&&!r.guide&&!r.meet&&(r.craft.idle<.632||r.craft.guide||Object.values(r.craft.held).some(t=>t>g.now)))return true;
    if(Sky.carriage.inside(r?.ride)&&!r.map&&!r.guide&&g.now-Math.max(r.ride.wave,...r.ride.notes)<2.2)return true;
    if(r?.ride?.tower&&r.ride.last>=0&&g.now-r.ride.notes[r.ride.last]<3.21&&!r.map&&!r.guide)return true;
    if(r?.scout&&!r.map&&!r.guide&&(r.pullback!=null&&g.now-r.pullback<.39||r.scout.walk>.006||r.scout.board>.004||g.now-r.scout.wave<1.83))return true;
    if(r&&!(r.map||r.guide)&&(r.vista&&!g.still||r.car&&Sky.drive.moving(r)||r.wheel||r.room&&g.now-r.room.at<1.25))return true;
    return !!r&&(r.celebration&&!g.still||r.hedge?.active||r.keys.size>0||r.touch.size>0||r.tap?.until>g.now||Math.abs(r.vx)+Math.abs(r.vz)>.002||r.fly&&Math.abs(r.y-r.height)>.003||r.ride&&!r.ride.paused&&!r.guide&&!r.map||g.now-r.flash<.46)
 }
 function hud(c,g,l){if(g.trip.duet)return Sky.duet.hud(c,g,l);if(g.trip.ride?.pier)Sky.shores.hud(c,g,l);else if(g.trip.commute)Sky.commute.hud(c,g,l);else if(g.trip.meet)Sky.meet.draw(c,g,l);else{Sky.walkHud.draw(c,g,l);if(g.shift)Sky.radio?.street(c,g,l);if(g.post)Sky.mailbox?.street(c,g,l)}}
 return {enter,leave,clear,visit,toggle,syncLight,key,keyUp,tick,camera,zoom,input,moving,hud,description,mapName,locate,lights,railOpen,lineName,survey}
})();

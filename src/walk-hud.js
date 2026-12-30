'use strict';
Sky.walkHud=(()=>{
 const L=Sky.layout,A=Sky.roam,R=Sky.rules,I=Sky.ink;
 const {text,para,icon,disk,rect,line,poly,grad,raise,flat,colors:P}=I;
 const {hit,small,button,hover,clamp}=L;
 const name=A.mapName;
 const pin=Sky.wayfinder.position;
 function mini(c,g,l,x,y,size){
    const r=g.trip,sc=size/81;
    Sky.wayfinder.mini(c,g,x,y,size);
    c.save();c.translate(x+size*.5,y+size*.5);
    c.beginPath();c.roundRect(-size/2,-size/2,size,size,18);c.clip();
    if(r.ride?.air){
       const a=r.ride,p=[];
       for(let k=0;k<=46;k++){
           const q=Sky.airways.path(a.stop,k*Sky.airways.loop/46,a.ut,a.wonder);p.push([q.x*sc,q.z*sc])
       }
       line(c,p,'#0b243b',3.87);line(c,p,P.lime,1.82);
       disk(c,p[0][0],p[0][1],3.66,'#ffe06b','#0a1930',1)
    }
    if(r.car?.guide){
       const points=r.car.guide.path.map(([u,v])=>[u*sc,v*sc]);
       line(c,points,'#102b35',5.12);
       line(c,points,P.lime,2.81);
       const [u,v]=points[points.length-1];
       disk(c,u,v,4.75,P.lime,'#0b2234',2);disk(c,u,v,1.72,'#0b2234')
    }
    if(g.s.quay)for(const p of Sky.quay.piers){
       if(Sky.quay.route(g.s,p.i))disk(c,p.x*sc,(p.z+p.d)*sc,2.32,'#ffdc76','#231a55',.9)
    }
    if(g.shift)Sky.radio?.mini(c,g,sc);
    if(!g.wire.splitHud)pin(c,r.x*sc,r.z*sc,Math.max(6.27,4.226*sc),r.yaw);
    c.restore();hit(g,'minimap',x,y,size,size,'Open travel map')
 }
 function joystick(c,g,l){
    const r=g.trip,a=r.stick;
    if(!l.mobile&&!g.touchDevice&&!a)return;
    const rad=66,x=a?.cx??96,y=a?.cy??(l.H-113);
    c.save();c.globalAlpha=a?.971:.797;
    disk(c,x,y,rad,'#091a307d','#ffffffac',2.4);
    disk(c,x,y,rad-7,null,'#ffffff28',1.47);
    for(let j=0;j<4;j++){
       c.save();c.translate(x,y);c.rotate(j*1.571);
       line(c,[[-6.46,-44.21],[0,-50.412],[6.46,-44.21]],'#ffffffd1',2.75);c.restore();
    }
    const u=x+(a?.x||0)*47,v=y+(a?.y||0)*47;
    disk(c,u,v,25.76,a?.boost?P.lime:'#fffef1','#08163475',2.13);
    if(!a)text(c,'MOVE',x,y,11,P.dark,'number','center',44,.17);
    else if(a.boost)icon(c,'rise',u,v,25,P.dark);
    c.restore();
    hit(g,'stick',x-rad,y-rad,rad*2,rad*2,'Drag to move',false,'round')
 }
 function pilotPanel(c,g,l,top,side){
    const r=g.trip,a=r.craft,{W,H,mobile:m}=l,touch=m||g.touchDevice;
    const plane=a.kind==='plane',boat=a.kind==='boat';
    const small=m?17.8:19,wide=m?164:181,bottom=H-(m?26:24),right=W-wide-side;
    const pace=Math.round(Math.abs(a.speed)*61.2);
    const dist=a.distance<1000?Math.floor(a.distance)+' m':(a.distance*.001).toFixed(1)+' km';
    const h=m?52:62,w=m?159:196,readX=m?side+118:side,y=m?top+133:top+82;
    Sky.enamel.inset(c,readX,y,w,h,'base');
    text(c,(a.speed<-.04?'R ':'')+pace,readX+12,y+h*.51,m?24:30,P.lime,'number','left',m?52:66);
    text(c,'km/h',readX+(m?61:78),y+h*.56,m?13.8:16.4,'#ccdef2','bold');
    const unit=plane?Math.round(17*r.y)+' m':dist;
    text(c,unit,readX+w-9,y+h*.52,m?15:18,P.paper,'number','right',w*.342);
    const px=m?readX:readX+w+9,py=m?y+h+8:y;
    button(c,g,'helm.view',m?W-side-136:px,m?top+80:py,m?136:147,m?46:h,a.inside?'Chase':'Cockpit','navy','camera',m?15.4:16.6,false,'Change driving view (P)');
    button(c,g,'travel',right,bottom-49,wide,49,'Travel map','navy','map',small);
    button(c,g,'helm.stop',right,bottom-109,wide,49,boat?Sky.bay.port(r.x,r.z)>30?Sky.cinema.name(Sky.bay.port(r.x,r.z)):'Go ashore':plane?'Land here':'Dismount','lime','walk',small,false,'Leave '+Sky.helm.byKind[a.kind].name+' (Enter)');
    if(plane){
       const w=(wide-9)/2;
       for(let j=0;j<2;j++){
          const v=right+j*(w+9);
          button(c,g,j?'helm.climb':'helm.descend',v,bottom-168,w,48,j?'Up':'Down','navy','',17.3,false,j?'Climb (E)':'Descend (Q)')
       }
    }
    if(a.guide&&!Sky.letters?.driving(g))button(c,g,'helm.cancel',right,bottom-(plane?227:168),wide,48,'Stop cruise','navy','close',small);
    else if(touch&&!a.guide){
       const y=bottom-(plane?228:168);
       button(c,g,'helm.boost',right,y,(wide-9)/2,48,'Boost','navy','',16.3,false,'Hold to boost');
       button(c,g,'helm.brake',right+(wide+9)/2,y,(wide-9)/2,48,'Brake','navy','',16.3,false,'Hold to brake')
    }
    joystick(c,g,l);
    const age=g.now-r.first;
    const textHint=touch?plane?'Steer with the stick. Up and Down change height.':'Steer with the stick. Drag the view to look around.':
           plane?'WASD   Pilot      E / Q   Height      P   View      V   Set course':
           boat?'W / S   Throttle      A / D   Steer      Shift   Boost      V   Set course':
           'W / S   Throttle      A / D   Steer      Space   Brake      Shift   Boost';
    const hint=a.guide?'Cruising to '+a.guide.name+(m?'':'    /    Steer to take control'):age<(r.moved?6:12)?textHint:'';
    if(hint&&!g.shift?.job&&!Sky.letters?.driving(g)?.auto){
       const w=Math.min(m?384:610,W-(m?34:504)),y=m?bottom-(plane?272:207):bottom-22;
       Sky.enamel.inset(c,(W-w)/2,y-21,w,42,'base',!!a.guide);
       text(c,hint,W/2,y,m?15.6:17,a.guide?P.lime:'#fff','bold','center',w-22)
    }
 }
 function draw(c,g,l){
   const {W,H,mobile}=l,r=g.trip,s=g.s,n=A.locate(r);
   if(r.hedge)return Sky.trail.hud(c,g,l);
   if(r.map){travel(c,g,l);return}
   if(r.guide){guide(c,g,l);return}
   const compact=mobile&&W<743,touch=mobile||g.touchDevice;
   const train=r.ride,car=r.car,room=r.room,wheel=r.wheel;
   const top=mobile?14:23,side=mobile?13:25;
   c.fillStyle=grad(c,0,0,0,H,[[0,'#08182d52'],[.177,'#08182d00'],[.728,'#07132c00'],[1,'#0717317b']]);c.fillRect(0,0,W,H);
   if(car)Sky.drive.hud(c,g,l);
   const w=compact?Math.min(W-222,275):317;
   Sky.enamel.button(c,side,top,w,69,hover(g,'travelHere')?'blue':'navy',3,2);
   const craft=r.craft&&Sky.helm.byKind[r.craft.kind];
   const title=r.craft?.ferry?'Night ferry':craft?craft.name:train?A.lineName(s,train):room?Sky.places.name(room.id):wheel?'Bayfront Wheel':name(s,n);
   icon(c,craft?craft.icon:train?.tower?'bell':train?.air?'fly':train?'rail':car?.bus?'bus':car?'car':room?'door':wheel?'wheel':r.fly?'fly':g.settings.follow&&g.settings.bike?'bike':'walk',side+27,top+34,28,P.lime);
   const spot=R.spots[n],sub=craft?craft.label.toUpperCase()+'    /    '+(spot?.name||'STRAIT'):room?name(s,n).toUpperCase():wheel?'BAYFRONT':car?car.name.toUpperCase():train?.tower?'OLD PORT   /   B4':train?(train.done?'TERMINAL':train.paused?'PAUSED':train.air?Sky.airways.stage(train.d):train.line!=null?(train.waiting?'AT '+R.spots[train.from].name:'TO '+R.spots[train.to].name):train.loop?'CITY LOOP':'EASTBOUND'):r.home?'SKYLINE TOUR':(spot?spot.name+'   /   ':'')+(r.fly?'FLYING':g.settings.follow&&g.settings.bike?'CYCLING':'ON FOOT');
   text(c,sub,side+54,top+19,13.33,P.mint,'number','left',w-86,1.34);
   text(c,title,side+53,top+43,compact?21:24,'#ffffff','italic','left',w-91,-.512);
   icon(c,'angle',side+w-20,top+35,17,'#d0ebf9');
   hit(g,'travelHere',side,top,w,69,title+'. Open the travel map');
   const back=r.returnRecord?'Jukebox':r.home?'Exit tour':r.cameFrom==='explore'?'Map':car||room||wheel?'Exit roam':'Back';
   const map=Sky.wayfinder.instruments(l,g),size=map.size;
   Sky.wayfinder.tools(c,g,l,room,wheel,train,car,craft,side,top,w,back);
   if(!room)mini(c,g,l,map.x,map.y,size);
   if(!wheel&&!train?.tower){
      const rx=mobile?side+size+10:side+w+12,ry=mobile?top+80:top+9;
      const rw=mobile?Math.min(W-rx-(car||craft?184:14),156):194;
      button(c,g,'radio',rx,ry,rw,mobile?46:50,mobile?'Rides':'Rides & radio   L','navy','radio',mobile?17.3:17.8,false,'Rides, Finch, jobs and improvements (L)')
   }
   if(craft){pilotPanel(c,g,l,top,side);flash(c,g,l);return}
   if(car){flash(c,g,l);return}
   const width=mobile?165:184,bottom=H-(mobile?28:24),x=W-width-side;
   const maze=!room&&!wheel&&!train&&!r.fly&&Sky.hedge.ready(s,n);
   const venue=!room&&!wheel&&!train&&!r.fly&&s.slots[n]>=0;
   const free=!room&&!wheel&&!train&&!r.fly;
   if(!free)button(c,g,'travel',x,bottom-49,width,49,'Travel map','navy','map',mobile?17.7:19);
   if(train?.tower)Sky.chimes.controls(c,g,l,bottom,side,width,x);
   else if(train){
      button(c,g,'ride',x,bottom-109,width,49,'Get off','lime','walk',19.7);
      button(c,g,'pauseRide',x,bottom-169,width,49,train.done?'Ride again':train.paused?'Resume':'Pause','navy',train.air?'fly':'rail',19);
      if(Sky.carriage.works(train))carriagePanel(c,g,l,bottom,side,x,width);
      if(train.air&&!train.done)button(c,g,'fly',x,bottom-229,width,49,'Fly freely','navy','fly',18.8)
   }else if(room||wheel){
      if(room?.id===11&&Sky.chimes.unlocked(g))button(c,g,'spire',x,bottom-289,width,49,'Bell tower','light','bell',18.7,false,'Climb the Tideglass bell tower (Z)');
      if(room?.id===12)button(c,g,'duet.open',x,bottom-229,width,49,'Duet with Echo','light','music',17.8,false,'Play four notes with Echo (Z)');
      if(room?.id===8)button(c,g,'airlift',x,bottom-229,width,49,'Bay flight','light','fly',18.4,false,'Take a 44 second flight over the city (Z)');
      if(Sky.journal){
         const activity=Sky.journal.location(g),y=bottom-(wheel?169:229);
         if(activity>=0){
            const a=Sky.journal.plates[activity];
            button(c,g,'venueGame',x,y,width,49,a.title,'light',a.icon,17.8,false,'Play '+a.title)
         }
      }
      button(c,g,'venue',x,bottom-109,width,49,wheel?'Get off':'Go outside',wheel?'lime':'navy','walk',18.8);
      if(room)button(c,g,'interact',x,bottom-169,width,49,Sky.places.label(room),'lime',room.id===4?'rail':room.id===8?'fly':'bolt',18.7)
   }else if(free)Sky.wayfinder.bar(c,g,l,n,side,bottom,maze,venue);
   else button(c,g,'fly',x,bottom-109,width,49,'Walk','lime','walk',19.7);
   if(r.fly){
      for(let j of [0,1]){
         const a=x+(width+9)*.5*j,y=bottom-163;
         const id=j?'climb':'descend',hot=hover(g,id)||g.held===id;
         Sky.enamel.button(c,a,y,(width-9)/2,44,hot?'blue':'navy',2,2);
         c.save();c.translate(a+(width-9)*.25,y+22);c.rotate(j?-1.571:1.571);icon(c,'right',0,0,22,'white');c.restore();
         hit(g,id,a,y,(width-9)/2,44,j?'Fly up':'Fly down')
      }
   }
   if(!train&&!wheel)joystick(c,g,l);
   const age=g.now-r.first;
   const onRoute=!!r.invitation&&Sky.night.active(g);
   const show=!g.shift?.job&&!g.shift?.pin&&!onRoute&&!train?.tower&&!Sky.carriage.works(train)&&r.hint&&age<(r.moved?6.95:12.916);
   if(show){
      const msg=Sky.follow.enabled(g)&&Sky.parklife.place(g)<0?g.settings.bike?(touch?'Push the stick to ride   /   Tap Scout to wave':'WASD to cycle   /   Space to wave   /   9 to dismount'):(touch?'Move with the stick   /   Drag to look':'WASD to move    /    Drag to look    /    Space to wave'):Sky.parklife.place(g)>=0?(touch?'Walk on the colored stones to play':'Play the paving stones    /    Walk or press 1–8'):r.vista?(touch?'Drag to take control of the camera':'Move or drag to leave the flyby'):wheel?'Drag to look around':room?.id===8?(touch?'Bay flight circles the city':'Z for a city flight     /     E to fly freely'):room?.id===12?(touch?'Tap the piano keys to play':'Play with 1–8 or click individual piano keys'):room?.id===10?'Tap a district on the model to visit it':room?(touch?'Tap the exhibit or walk around':'WASD to explore     /     E to interact     /     Esc to leave'):train?(touch?'Drag to look around':'Drag to look    /    Space to '+(train.paused?'resume':'pause')+'    /    X to get off'):touch?(r.fly?'Drag to look   /   Arrows change height':'Drag to look   /   Push the stick to walk')
        :r.fly?'WASD to fly     /     Drag to look     /     Q and E for height':venue?'WASD to walk    /    Drag to look    /    Enter to visit    /    C to drive':'WASD to move     /     Drag to look     /     C to drive';
       const ww=Math.min(W-(mobile?32:free?690:484),mobile?394:555);
      const cx=mobile||!free?W/2:W/2-91;
      const y=mobile&&free?top+215:mobile?room?top+102:bottom-(maze&&A.survey(g)>=0?324:maze||train?.air||venue||A.survey(g)>=0?264:205):bottom-20;
      c.save();c.globalAlpha=clamp(((r.moved?6.95:12.916)-age)*2);
      Sky.enamel.inset(c,cx-ww*.5,y-20,ww,40,'base');
      text(c,msg,cx,y,mobile?15.4:17,'#fff','bold','center',ww-29);
      c.restore()
   }
   if(onRoute)Sky.night.hud(c,g,l);
   if(!onRoute&&r.stampAt!=null&&g.now-r.stampAt<2.77){
      const age=g.now-r.stampAt;
      c.save();c.globalAlpha=clamp((2.77-age)*3.33);
      const tx=side,ty=!room&&touch?top+90+size:mobile?top+141:top+83;
      rect(c,tx,ty,mobile?149:200,41,12,'#f3e9d5f1','#6b706a89',1.22);
      icon(c,'check',tx+19,ty+20,20,'#116061');
      text(c,mobile?'Stamp earned':'New passport stamp',tx+36,ty+20,16.7,'#193846','bold','left',mobile?106:156);
      c.restore()
   }
   flash(c,g,l)
 }
 function carriagePanel(c,g,l,bottom,side,x,width){
    const r=g.trip,b=r.ride,m=l.mobile,seat=Sky.carriage.inside(b);
    // Cut the ticket to the space between the chart and the alighting controls.
    const w=m?Math.min(304,x-side-14):358,y=bottom-62;
    const left=m?side:(l.W-w)/2;
    if(seat){
       const ticketWidth=w-6;
       const top=y-107;
       rect(c,left-2,top-2,ticketWidth+4,98,11,'#0d273eeb','#ffe197',2);
       const ink='#402526';
       const sx=left+4,sw=ticketWidth-8;
       rect(c,sx,top+4,sw,86,7,'#ffebae');
       for(const j of [-1,1])disk(c,sx+sw*(j+1)*.5,top+47,5,'#0d273e');
       text(c,b.solved?'Encore!':'Play the time',sx+11,top+17,15.6,ink,'bold','left',sw-101);
       const tune='1212';let prefix=0;
       for(let j=1;j<4;j++)if(b.code.endsWith(tune.slice(0,j)))prefix=j;
       let u=sx+sw-80;
       for(let j=0;j<4;j++){
          if(j===2){text(c,':',u+2,top+16,18,ink,'number','center');u+=5}
          if(j<prefix||b.solved)disk(c,u+8,top+17,9,'#185456');
          text(c,tune[j],u+8,top+17,16,j<prefix||b.solved?'#fffdd0':ink,'number','center');u+=16
       }
       for(let j=0;j<2;j++){
          const a=left+13+(ticketWidth-18)*.5*j,u=(ticketWidth-34)*.5,id='rail.'+(j+1);
          const active=g.now-b.notes[j]<.23||g.held===id;
          const hot=hover(g,id);
          Sky.enamel.button(c,a,top+32+(active?2:0),u,47,active?'lime':hot?'blue':j?'navy':'red',2,2);
          const color=active?'#1e3349':'#fff7cc';
          icon(c,'bell',a+u*.5-12,top+55+(active?2:0),20,color);
          text(c,''+(j+1),a+u*.5+14,top+55+(active?2:0),19.5,color,'number','center');
          hit(g,id,a,top+29,u,53,'Ring '+(j?'high':'low')+' bell ('+(j+1)+')')
       }
    }
    if(seat&&b.guest===12&&!g.delivery){
       const a=m?left:x;
       button(c,g,'duet.open',a,bottom-229,m?w-6:width,49,'Duet with Echo','light','music',17.9,false,'Play four notes with Echo (Z)')
    }
    const label=['Take a seat','Follow train','Roof view'][b.mode];
    button(c,g,'rail.view',left,bottom-49,seat?w-6:w,49,label+(m?'':'    P'),'navy','rail',m?17.7:19,false,label+' (P)')
 }
 function flash(c,g,{W,H}){
   const r=g.trip;
   if(!g.still&&g.now-r.flash<.34){
      c.fillStyle='rgba(233,248,255,'+(.77*(1-clamp((g.now-r.flash)/.34))**2)+')';c.fillRect(0,0,W,H)
   }
 }
 function guide(c,g,l){
    const a=Math.min(l.W-30,521),b=677,x=(l.W-a)/2,y=(l.H-b)/2;
    c.fillStyle='#04111d9f';c.fillRect(0,0,l.W,l.H);
    Sky.enamel.window(c,x,y,a,b);
    Sky.enamel.letter(c,'Roaming controls',x+25,y+39,31,'#fff9da','italic','left',a-102);
    small(c,g,'back','close',x+a-41,y+39,43,'Return to roam',true);
    const details=[
       ['walk','Explore on foot','WASD or the stick to walk. Drag to look. Tap a Dot to wave or press G to meet the locals.'],
       ['door','Visit a building   /   Enter','Tap a building or go inside from its district. E interacts inside. Esc returns to the street.'],
       ['car','Drive or park   /   C','W and S for pedals. A or D turns. Shift boosts, Space brakes. B opens the garage. V for auto drive.'],
       ['fly','Fly or land   /   F','E rises and Q descends. Choose an Aeroport to ride a Bayliner.'],
       ['map','Travel map   /   V',g.trip.home?'Pick a stop. P follows Finch on foot. Y returns you to your city.':'Pick a stop. P follows Finch on foot. Steer to take over. Z resumes the route.'],
       ['radio','Rides and radio   /   L','Ask Finch about the city, take a job or pick a ride. X boards a train when the line is open.'],
       ['camera','Photo walk   /   U','K saves a quick postcard. T changes the light. R returns to the city. Exploring costs no time.']
    ];
    for(let i=0;i<details.length;i++){
       const [ic,title,sub]=details[i],v=y+84+i*67;
       icon(c,ic,x+38,v+12,26,P.lime);text(c,title,x+69,v,18.9,'white','bold');
       para(c,sub,x+69,v+24,a-91,16.6,'#d7e6f6','regular',20,2)
    }
    const r=g.trip,access=!r.car&&!r.craft&&!r.room&&!r.ride&&!r.wheel&&!r.fly&&!r.vista;
    button(c,g,'follow',x+21,y+b-126,access?(a-55)*.54:a-42,42,r.craft?'Change vehicle camera    /    P':g.settings.follow?'First person   /   P':access?'Follow Scout   /   P':'Follow Scout or your car    /    P','navy','camera',17.9,false,'Switch walking and driving camera (P)');
    if(access)button(c,g,'bike',x+34+(a-55)*.54,y+b-126,(a-55)*.46,42,g.settings.follow&&g.settings.bike?'Dismount   /   9':'Bicycle   /   9','navy','bike',17.7);
    const gap=(a-41)/4;
    small(c,g,'recover','locate',x+21+gap*.3,y+b-49,46,'Recenter',true);
    small(c,g,'settings','settings',x+21+gap*.99,y+b-49,46,'Graphics and sound (F2)',true);
    if(Sky.journal)small(c,g,'notes','book',x+21+gap*1.68,y+b-49,46,'Field notes and activities (N)',true);
    button(c,g,'back',x+a/2+6,y+b-74,(a-54)/2,48,'Resume','lime','',18.7)
 }
 function travel(c,g,l){
    const {W,H,mobile}=l,s=g.s,r=g.trip,Z=Sky.enamel;
    const phone=mobile&&W<610,touch=mobile||g.touchDevice,n=r.selected,buttons=[];
    const pier=n>=31,air=!r.car&&!r.craft&&s.slots[n]===8&&!r.ride?.air;
    if(pier)buttons.push(['sailTo',r.craft?.kind==='plane'?'Fly here':'Boat here',r.craft?.kind==='plane'?'fly':'boat']);
    else if(r.car)buttons.push(['route','Drive here','car']);
    else if(r.craft&&r.craft.kind!=='scooter')buttons.push(['helm.route',r.craft.kind==='boat'?'Nearest pier':'Fly here',r.craft.kind==='boat'?'boat':'fly']);
    else if(!r.craft&&Sky.hedge.ready(s,n))buttons.push(['maze','Maze run','network']);
    else if(air)buttons.push(['airlift','Bay flight','fly']);
    else if(!r.craft&&(r.ride||A.railOpen(s)))buttons.push(['ride',r.ride?'Get off':'Ride '+A.lineName(s),'rail']);
    const foot=Sky.stroll.available(g);
    if(foot)buttons.push(['directions','Guide me','walk','P']);
    buttons.push(['jump','Fast travel','pin','Enter']);
    const stack=phone&&buttons.length===3;
    const w=Math.min(W-22,785,(H-27)*.953),u=w/640;
    const head=phone?133:103,detail=phone?105:88,bh=phone?76:61;
    const tail=detail+bh+(stack?bh+12:0)+(phone?26:24);
    const plateH=Math.min((H-32)/u-head-tail,phone&&!r.inkMap?706:530),h=(head+plateH+tail)*u;
    const x=(W-w)/2,y=(H-h)/2,tx=n=>x+n*u,ty=n=>y+n*u;
    c.fillStyle='#04132bb8';c.fillRect(0,0,W,H);
    Z.window(c,x,y,w,h);
    const cap=phone?55:46,cs=phone?61:51;
    Z.letter(c,'Travel map',tx(25),ty(cap),phone?38*u:40*u,'#fff9da','italic','left',218*u);
    button(c,g,'inkMap',tx(251),ty(cap-cs*.5),146*u,cs*u,r.inkMap?'3D map':'Ink map',r.inkMap?'light':'navy',r.inkMap?'cube':'quill',23*u,false,r.inkMap?'Show 3D map · I':'Show illustrated map · I');
    button(c,g,'printMap',tx(408),ty(cap-cs*.5),135*u,cs*u,'Save','navy','camera',23*u,!!g.saving,'Save an illustrated map as a PNG · K');
    small(c,g,'back','close',tx(585),ty(cap),cs*u,'Close travel map',true);
    const valid=new Set(s.phase==='play'&&!r.home?R.sites(s).map(p=>p.n):[]);
    const help=foot?(touch?'Pick a stop. Move to take over from Finch.':'Choose a stop. Press P to follow Finch or Enter to fast travel.'):r.car?'Steer or use either pedal to take over.':'Choose a stop in Meridian Bay.';
    text(c,help,tx(25),ty(head-(phone?27:19)),(phone?21.3:18.2)*u,'#d9f7ff','bold','left',590*u);
    const top=ty(head),cw=590*u;
    if(r.inkMap)Sky.surveyor.panel(c,g,tx(25),top,cw,plateH*u);
    else Sky.wayfinder.districts(c,g,tx(25),top,cw,plateH*u,valid);
    const cy=ty(head+plateH+detail*.5),controls=(phone?67:56)*u;
    small(c,g,'prevLandmark','left',tx(25)+controls*.5,cy,controls,'Previous destination',true);
    small(c,g,'nextLandmark','right',tx(615)-controls*.5,cy,controls,'Next destination',true);
    const id=s.slots[n],here=A.locate(r)===n;
    if(id>=0)Sky.puppets.head(c,tx(138),cy,(phone?72:63)*u,id,true);
    else if(n<30&&R.openCity(s))Sky.wayfinder.park(c,Sky.utopia.gardens(n)[0],tx(138),cy,49*u);
    else icon(c,pier?n===31?'camera':'sun':n===30?'water':'tree',tx(138),cy,50*u,P.lime);
    const cap1=(here?'YOU ARE HERE    /    ':'')+(n<30?R.spots[n].name+'    '+Sky.cinema.name(n).toUpperCase():n===30?'RIVER CROSSING':n===31?'WEST QUAY':'EAST QUAY');
    text(c,cap1,tx(182),cy-(phone?21:17)*u,(phone?18.1:16)*u,P.mint,'number','left',352*u,1.07);
    Z.letter(c,name(s,n),tx(182),cy+(phone?14:12)*u,(phone?32:28)*u,'#fff9e7','bold','left',352*u,2.5);
    const row=ty(head+plateH+detail);
    for(const [j,[key,label,badge,keycap]] of buttons.entries()){
       const wide=stack&&j===0,count=stack?wide?1:2:buttons.length;
       const width=(590-(count-1)*12)/count;
       const left=tx(25+(stack&&!wide?j-1:j)*(width+12));
       const primary=foot?key==='directions':j===0;
       const shortcut=touch?'':keycap||'';
       button(c,g,key,left,row+(stack&&!wide?(bh+12)*u:0),width*u,bh*u,label,primary?'lime':key==='jump'?'light':'navy',badge,(phone?26:count===3?21:23)*u,false,
          key==='directions'?'Follow Finch along a walking route (P)':key==='jump'?'Visit immediately on foot (Enter)':label,shortcut)
    }
 }
 // The car readouts and map marker move independently of the labels and controls.
 return {draw,pin,joystick}
})();

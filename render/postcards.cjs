'use strict';
// Still frames captured from the actual game, without the explanatory video captions.
const E=require('./env.cjs'),S=E.Sky,G=S.game,R=S.rules,A=S.roam;
const {path,fs}=E;
const {run,at}=require('./sequence.cjs');
function gallery(where,nightOnly=false){
 const w=1920,h=1080;
 fs.mkdirSync(where,{recursive:true});
 const native=process.platform==='win32'&&process.env.EFFECTIVE_BRICK_CPU!=='1'?require('../test/lights-native.cjs')(w,h,{samples:0}):null;
 if(native)native.gpu.configure({...S.optics.initial,...S.optics.presets[2],adaptive:0});
 const {img,c}=E.init(w,h),mem={};
 const write=title=>{
    fs.writeFileSync(path.join(where,'Effective-Brick-'+title+'.png'),img.toBuffer('image/png'));
    console.log('Rendered '+title)
 };
 function bg(g,cam,motion){
    g.effects=S.scene.blocks(g.s).fx;
    if(native)c.drawImage(native.draw(g.s,cam,g.now,motion),0,0,w,h);
    else if(g.trip)c.drawImage(S.street.render(g.s,cam,g.now,mem),0,0,w,h);
    else{
       const project=motion.preview>.018?motion.site:-99;
       const scene=S.scene.render({s:g.s,v:g.v,w,h,project});
       S.scene.draw(c,g.s,scene,w,h,g.now,{},project)
    }
 }
 const timeline=run(w,h,c);
 const frames=new Map([
    [2.685,'Gameplay',true],[11.387,'Finance-Row'],[20.11,'Letters',true],
    [32.72,'Reply',true],[35.97,'Moonlight-Station'],[53.15,'Boat'],
    [61.48,'Bakery'],[65.12,'Night-Ferry']
 ].map(([t,s,hud])=>[at(t),[s,hud]]));
 function frame(cut,i,shot){
    if(shot?.[1])cut.draw(i,bg);
    else{
       cut.draw(i);
       if(shot){
          if(!cut.g.trip)throw Error(shot[0]+' has no street camera');
          if(shot[0]==='Scooter'&&cut.g.trip.craft?.kind!=='scooter')throw Error('Expected the courier scooter');
          bg(cut.g,A.camera(cut.g,w,h),{})
       }
    }
    if(shot){write(shot[0]);global.gc?.()}
 }
 for(let i=0;i<=Math.max(...frames.keys());i++)frame(timeline,i,nightOnly?null:frames.get(i));
 require('./nightshift.cjs').nightshift({w,h,c,source:timeline.g,bg,write});
 if(nightOnly){native?.dispose();return}
 const bag=G.make(G.encode(timeline.g));G.frame(bag,w,h,1);
 if(!S.letters.show(bag,-1,'list'))throw Error('The postbag did not open');
 G.draw(c,bag,w,h,1.86,bg);write('Album');global.gc?.();
 // Carry the very same letters into the next city. Ask Echo to send the
 // station, put it on the board and go to the counter for opening day.
 const host=G.make(G.encode(timeline.g));G.frame(host,w,h,1);
 G.start(host,R.SEED,2);G.frame(host,w,h,2);
 if(!S.letters.show(host,0,'reply',0)||!G.key(host,'f'))throw Error('Cannot invite Echo');
 G.frame(host,w,h,2.6);
 if(!G.perform(host,'build'))throw Error('No opening day');
 G.frame(host,w,h,4.31);
 for(const key of ['v','f'])if(!G.key(host,key))throw Error('Missing invitation');
 G.frame(host,w,h,4.78);
 if(!host.trip?.meet?.guest||!G.key(host,'e'))throw Error('Piano not found');
 G.draw(c,host,w,h,5.59,bg);write('Opening-Day');global.gc?.();
 // A second visit after the first construction, once the near pedestrian
 // has continued down the street. The controller poses the host on arrival.
 const guest=G.make();
 G.frame(guest,w,h,1);G.perform(guest,'build');
 G.frame(guest,w,h,19.39);G.perform(guest,'meetDots');
 G.draw(c,guest,w,h,20.006,bg);write('Dots');
 const g=G.make();g.s=R.showcase();
 G.frame(g,w,h,9.2);
 g.v={x:.644,y:2.976,z:-2.683,ax:.495,ay:.538,pitch:.525,yaw:.603,span:55.4};
 bg(g,S.scene.camera(g.v,w,h),{});write('Utopia');
 // The full walkthrough also gives the gallery a reproducible live
 // history, including an operating export terminal and a working tram.
 const journey=require('./walkthrough.cjs').run(w,h,c);
 const second=new Map([
    [21.254,'Great-Hall',true],[48.4,'Rides',true],[53.62,'Crimson-Tern'],
    [62.11,'Tideglass-Abbey'],[67.74,'Tidewater-Clock'],[71.13,'Club-88',true],
    [74.87,'Finch',true],[78.16,'Scooter'],[90.74,'Charter',true],
    [98.92,'Pier'],[106.64,'Jade-Line'],[161.82,'City-History',true],[169.45,'Solar-Crown']
 ].map(([t,s,hud])=>[at(t),[s,hud]]));
 for(let i=0;i<=Math.max(...second.keys());i++){
    frame(journey,i,second.get(i));
    if(i===at(133.16)){
       const atlas=G.make(G.encode(journey.g));
       G.frame(atlas,w,h,1);
       if(!G.key(atlas,'a'))throw Error('Atlas did not open');
       G.key(atlas,'2');
       G.draw(c,atlas,w,h,1.61,bg);write('Atlas');global.gc?.()
    }
 }
 // A visitor album made with the same stops, cameras and scenes as Roam.
 const visit=n=>{
    const b=G.make();b.s=R.showcase();G.frame(b,w,h,1);A.enter(b,n);b.trip.light=0;return b
 };
 const snap=(b,time,title,hud=false)=>{
    if(hud)G.draw(c,b,w,h,time,bg);
    else{G.frame(b,w,h,time);bg(b,A.camera(b,w,h),{})}
    write(title);global.gc?.()
 };
 const waitFrames=(a,n,view=false)=>{
    let t=a.now;
    for(let i=0;i<n;i++){
       G.frame(a,w,h,t+=1/30);if(view)A.camera(a,w,h)
    }
    return t+.001
 };
 const title=G.make();G.frame(title,w,h,1);G.page(title,'menu');snap(title,3.08,'Title',true);
 // The opening deal. Compare the second card, close the map and keep
 // building. The print uses the same full-bleed framing as the K shortcut.
 const hand=G.make();G.frame(hand,w,h,1);
 for(let n=0;n<5;n++){
    if(!G.perform(hand,'build'))throw Error('Opening deal failed at '+n);
    const mark=waitFrames(hand,72);
    if(n===0){
       if(!G.key(hand,'p')||hand.page!=='sites')throw Error('Site map unavailable');
       snap(hand,mark+.6,'Site-Map',true);G.key(hand,'Escape')
    }
 }
 if(hand.page!=='victory'||hand.s.progress!==116||hand.s.time!==8)throw Error('Skyline changed');
 snap(hand,hand.now+1,'Welcome',true);
 const printView={...hand.v,ax:.5,ay:.5};
 printView.span=Math.max(printView.span,printView.span/hand.l.W*hand.l.H*w/h);
 const photo={s:hand.s,v:printView,now:hand.now};
 bg(photo,S.scene.camera(printView,w,h),{});
 S.keepsake.poster(c,hand.s,w,h);write('Utopia-Print');
 const route=visit(16);route.settings.follow=1;
 waitFrames(route,45,true);
 if(!A.toggle(route,'travel'))throw Error('Travel map unavailable');
 route.trip.selected=31;
 snap(route,route.now+.35,'Travel-Map',true);
 if(!A.toggle(route,'directions'))throw Error('Cannot walk to Paradise Pier');
 snap(route,waitFrames(route,26,true),'Guided-Walk',true);
 const book=visit(16);S.journal.open(book,0);snap(book,2,'Field-Notes',true);
 S.journal.play(book,0);snap(book,3.08,'Rose-Light',true);
 const car=visit(17);car.settings.follow=0;S.drive.enter(car);car.trip.hint=false;
 if(!S.garage.open(car))throw Error('No car at the garage');
 for(const part of ['model.0','paint.2','trim.1'])S.garage.click(car,'shop.'+part);
 snap(car,2.2,'Garage',true);S.garage.click(car,'shop.drive');
 G.key(car,'w');snap(car,waitFrames(car,29,true),'Drive',true);
 G.key(car,'p');snap(car,waitFrames(car,35,true),'Sprint');
 const wheel=visit(22);A.toggle(wheel,'venue');wheel.trip.light=2;
 if(!wheel.trip.wheel)throw Error('No Bayfront cabin');
 snap(wheel,waitFrames(wheel,176),'Bayfront');
 const train=visit(17);A.toggle(train,'ride');train.trip.light=1;
 waitFrames(train,57);const r=train.trip;
 bg(train,S.street.camera(w,h,[r.x,r.y+r.roll,r.z],r.yaw,r.pitch+.069,r.light,.895,r.ride.d),{});
 write('Skyrail');
 const n=g.s.slots.indexOf(8),air=visit(n);
 if(!S.airways.board(air,n))throw Error('Bayliner boarding failed');
 air.trip.light=1;snap(air,waitFrames(air,406),'Bayliner');
 const scout=visit(30);scout.settings.follow=1;
 G.frame(scout,w,h,1.41);S.follow.wave(scout);
 scout.trip.yaw+=Math.PI;scout.trip.pitch=.02;
 snap(scout,1.94,'Scout');
 G.key(scout,'9');scout.trip.yaw-=Math.PI;
 scout.trip.pitch=.082;
 let clock=scout.now;
 const settle=n=>{for(let k=0;k<n;k++){G.frame(scout,w,h,clock+=1/30);A.camera(scout,w,h)}};
 settle(21);G.key(scout,'w');settle(9);A.keyUp(scout,'w');settle(17);
 scout.trip.yaw+=2.12;settle(14);snap(scout,clock+.003,'Bike');
 const desk=visit(17);S.places.enter(desk,17);
 Object.assign(desk.trip,{x:3.23,y:2.631,z:2.27,yaw:Math.PI+.796,pitch:-.447,zoom:1.102});
 desk.trip.room.active=true;snap(desk,3.16,'Map-Room');
 const church=visit(16);S.places.enter(church,16);
 for(let i=0;i<3;i++){G.frame(church,w,h,2+i);A.toggle(church,'interact')}
 G.frame(church,w,h,6);G.key(church,'z');G.frame(church,w,h,6.59);
 if(!church.trip.ride?.tower)throw Error('Tower did not open');
 G.key(church,'2');snap(church,6.807,'Bells',true);
 const eve=visit(22);eve.notebook.lantern=4;S.night.start(eve);
 for(let j=1;j<827;j++)G.frame(eve,w,h,1+j/30);
 snap(eve,1+827/30,'Lantern-Night');
 const maze=visit(28);S.trail.enter(maze);G.key(maze,'h');snap(maze,2.4,'Hedge-Maze',true);
 const pass=G.make();G.frame(pass,w,h,1);G.perform(pass,'passes');snap(pass,2,'Day-Passes',true);
 const tower=visit(32),eye=[24.24,1.23,11.62];
 const [x,y,z]=S.bay.lamp.map((u,i)=>u-eye[i]);
 native?.gpu.configure({...S.optics.normal(),sunbeams:1,adaptive:0});
 G.frame(tower,w,h,1.032);
 bg(tower,S.street.camera(w,h,eye,Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z))-.091,2,1.07),{});
 write('Wick-Light');native?.dispose()
}
if(require.main===module)gallery(path.resolve(process.argv.slice(2).find(x=>!x.startsWith('--'))||path.join(E.root,'dist')),process.argv.includes('--night'));
module.exports={gallery};


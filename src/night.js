'use strict';
// A small, untimed route through the four original addresses. Any city
// can host it. The notebook carries the invitation across repeat visits.
Sky.night=(()=>{
 const L=Sky.layout,I=Sky.ink,{text,rect,icon,line,disk}=I;
 const stops=[16,12,17,22],tune=[2,6,4,3];
 const tasks=[
    ['Tick at the abbey','Wind the tide clock once to call the musicians.'],
    ['Echo at the piano','Play the four numbers in the drawing, in order.'],
    ['Atlas in the Map Room','Find the little wheel. Tap Bayfront on the model.'],
    ['Sundae at the wheel','Board a cabin at C5. Watch the river.'],
    ['A light on the bay','The four neighbors have your invitation. You can ride again in any city.']
 ];
 const active=g=>!!g.trip?.invitation&&g.notebook.lantern<4;
 const progress=g=>g.notebook.lantern;
 const where=g=>stops[Math.min(progress(g),3)];
 function arrived(g){
    const r=g.trip;
    return active(g)&&(r.room?.n===where(g)||progress(g)===3&&Sky.roam.locate(r)===22&&!r.room&&!r.fly&&!r.ride&&!r.car)
 }
 function update(g,step){
    g.notebook.lantern=step;g.hover=g.focus=null;g.toast=null;
    const r=g.trip;
    if(r?.invitation){r.invitation.index=0;r.invitation.changed=g.now;r.hint=false}
    Sky.game.save(g);g.wire.change?.(g)
 }
 function show(g,again=false){
    const r=g.trip;
    if(!r?.wheel||!again&&(!active(g)||progress(g)!==3))return false;
    r.celebration={time:0};r.invitation=null;
    r.liveSky=false;r.light=2;r.pitch=.259;r.yaw=Math.PI-.184;r.zoom=.93;r.hint=false;
    update(g,4);return true
 }
 function tick(g,dt){
    const r=g.trip,h=r?.celebration;
    if(!h)return;
    const old=h.time;
    h.time+=dt;
    if(h.time>=Sky.lanterns.duration){r.celebration=null;return}
    if(g.still||r.light!==2||r.room||r.hedge)return;
    // Travel time is proportional to the observer's distance from the shell.
    // Check the crossing against the previous frame to avoid missing a cue.
    for(let i=0;i<Sky.lanterns.stars.length;i++){
       const [t,x,y,z]=Sky.lanterns.stars[i];
       if(t<old-1.38||t>h.time)continue;
       const d=Math.hypot(r.x-x,r.y-y,r.z-z),report=t+Math.min(1.28,d/20);
       if(report>old&&report<=h.time&&!(h.mask&1<<i)){
          h.mask=(h.mask||0)|1<<i;
          Sky.game.cue(g,'sky'+i)
       }
    }
 }
 function travel(g,n,inside){
    if(g.overlay)Sky.options.close(g);
    const A=Sky.roam;
    if(g.trip)A.visit(g,n);else A.enter(g,n);
    const r=g.trip;
    r.invitation={index:0,changed:g.now};r.celebration=null;r.liveSky=false;
    r.light=progress(g)===0?0:1;
    if(inside)Sky.places.enter(g,n);
    if(n===17&&r.room){
       // Pull the table forward in portrait views. Keep a clear path to
       // C5 even when sketching over a city with every parcel occupied.
       r.z=4.193;r.y=2.013;r.x=0;r.yaw=Math.PI;r.pitch=-.334;r.zoom=.959
    }
    r.hint=false;
    g.toast=g.focus=g.hover=null;g.wire.change?.(g);return true
 }
 function start(g,again=false){
    if(again)update(g,0);
    if(progress(g)===4){
       travel(g,22,true);return show(g,true)
    }
    return travel(g,where(g),progress(g)<3)
 }
 function pause(g){
    if(!g.trip?.invitation)return false;
    g.trip.invitation=null;
    if(g.overlay)Sky.options.close(g);
    Sky.game.note(g,'Continue in Field notes    /    Plate 05','book');
    return true
 }
 function clock(g){
    if(active(g)&&progress(g)===0&&g.trip.room?.id===11)update(g,1)
 }
 function note(g,index,sharp){
    if(!active(g)||progress(g)!==1||g.trip.room?.id!==12)return;
    const a=g.trip.invitation,n=sharp?-1:index-13;
    a.last=n;a.at=g.now;
    if(n===tune[a.index]){
       if(++a.index===tune.length)update(g,2)
    }else{a.index=n===tune[0]?1:0;a.wrong=g.now}
    g.wire.change?.(g)
 }
 function model(g,n){
    if(active(g)&&progress(g)===2&&n===22&&g.trip.room?.n===17){
       update(g,3);return true
    }
    return false
 }
 function choose(g){
    const A=Sky.roam,r=g.trip;
    if(!active(g)||progress(g)!==2||r.room?.id!==10)return false;
    if(!model(g,22))return false;
    Sky.places.exit(g);A.visit(g,22);r.hint=false;Sky.game.cue(g,'pick');return true
 }
 function click(g,id){
    if(!active(g))return false;
    if(id==='night.book')return Sky.journal.open(g,4);
    if(id==='night.visit')return start(g);
    if(id==='night.choose'||id==='night.pin')return choose(g);
    if(id==='night.play'&&arrived(g))return Sky.roam.toggle(g,progress(g)===3?'venue':'interact');
    if(/^night\.key[1-8]$/.test(id)&&arrived(g)&&progress(g)===1)return Sky.places.piano(g,13+Number(id.at(-1)));
    return false
 }
 function key(g,key){
    if(!active(g))return false;
    if(key==='5'&&progress(g)===2&&arrived(g))return choose(g);
    if(key==='b'&&arrived(g))return click(g,'night.book');
    if(key==='enter'&&!g.focus&&!arrived(g))return click(g,'night.visit');
    return false
 }
 function hud(c,g,l){
    if(!active(g))return;
    const r=g.trip,f=r.invitation,step=progress(g),here=arrived(g);
    const W=l.W,H=l.H,p=g.l.mobile,off=!r.room&&(p||g.touchDevice)?(p?122:180):0;
    const w=Math.min(499,W-2*(p?14:25)-off),x=off+(W-off-w)/2,y=p?94:105,h=here&&step===1?119:57;
    const b=x+w-9,edge=here?step===1?0:step===2?93:106:Math.min(154,w*.39);
    const hue='#ffd693',navy='#13263d';
    c.save();
    rect(c,x,y,w,h,14,'#0a1c32eb','#edd497ba',1.25);
    const badge=step===3?'04 / 04':'0'+(step+1)+' / 04';
    icon(c,'book',x+25,y+28,23,hue);
    const title=here?step===0?'Ring the abbey bell':step===1?'Play    2   6   4   3':step===2?'Find C5 on the model':'Step into a cabin':tasks[step][0];
    text(c,'LANTERN NIGHT     '+badge,x+46,y+17,12.72,hue,'number','left',w-59-edge,.76);
    text(c,title,x+46,y+37,18.61,'#fff','bold','left',w-60-edge);
    L.hit(g,'night.book',x,y,w-edge-(edge?14:0),57,'Lantern Night. '+tasks[step][0]+'. Open route notes.');
    if(!here){
       const street=Sky.rules.spots[where(g)].name;
       L.button(c,g,'night.visit',b-edge,y+8,edge,41,'Go to '+street,'light','right',16.9,false,'Visit '+tasks[step][0])
    }else if(step===0||step===3){
       L.button(c,g,'night.play',b-edge,y+8,edge,41,step===0?'Wind':'Ride','lime',step===0?'time':'wheel',17.3)
    }else if(step===1){
       const k=(w-25)/8,visible=g.now-f.at<.263;
       for(let i=1;i<=8;i++){
          const key='night.key'+i,a=x+13+k*(i-1),pressed=visible&&f.last===i;
          const hot=L.hover(g,key)||g.held===key,col=pressed?g.now-f.wrong<.261?'#ff957e':I.colors.lime:hot?'#beecff':'#f5f2e4';
          const yy=y+56+(pressed?3:0);
          rect(c,a,yy,k-4,47,6,col);
          text(c,i+'',a+k/2-2,yy+25,20,navy,'number','center');
          L.hit(g,key,a,y+54,k-3,53,'Play piano key '+i)
       }
       for(let j=0;j<tune.length;j++)disk(c,b-24-18*(3-j),y+27,5.4,j<f.index?I.colors.lime:'#43566b',j===f.index?hue:null,1.54)
    }else{
       L.button(c,g,'night.choose',b-edge,y+8,edge,41,'C5','light','pin',17,false,'Select Bayfront on the miniature');
       const p=Sky.rules.spots[22],cam=Sky.roam.camera(g,W,H),[ax,ay,d]=cam.proj([p.x*.094,1.025,p.z*.094-.637]);
       if(d>.5&&ax>60&&ax<W-61&&ay>y+h+57&&ay<H-26&&!(ax>W-265&&ay>H-284)&&!(ax<236&&ay>H-269)){
          const cy=ay-45;
          line(c,[[ax,cy+13],[ax,ay]],hue,2);
          disk(c,ax,ay,5.51,hue,navy,1.82);
          rect(c,ax-23,cy-16,46,31,10,hue,navy,1.26);
          text(c,'C5',ax,cy,16,navy,'number','center');
          L.hit(g,'night.pin',ax-28,cy-18,56,47,'Visit Bayfront from the model')
       }
    }
    c.restore()
 }
 return {active,progress,show,tick,clock,note,model,start,pause,click,key,hud,tasks,tune,stops}
})();

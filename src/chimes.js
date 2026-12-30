'use strict';
// Three turns of the tide clock leave a key in the watchmaker’s notebook.
// The player stands on a real open deck. The skylines on both sides are
// those of the current board, including all later construction.
Sky.chimes=(()=>{
 const B=Sky.belfry,{sin,cos}=Sky.mesh,L=Sky.layout;
 const A=()=>Sky.roam;
 const angle=x=>Math.atan2(sin(x),cos(x));
 function unlocked(g){return !!(g.notebook?.secrets&2)}
 function climb(g){
    const r=g.trip;
    if(r?.room?.id!==11||r.ride||g.overlay||r.map||r.guide)return false;
    if(!unlocked(g)){Sky.game.note(g,'Wind the clock three times to open the tower','lock');return true}
    const origin={};
    for(const id of ['x','y','z','room','roll','yaw','pitch','tilt','zoom','moved','first'])origin[id]=r[id];
    const b={tower:true,stop:16,baseZoom:g.l.mobile?.804:.865,origin,paused:true,d:0,window:false,swing:null,notes:Array(5).fill(-10),last:-1};
    A().clear(g);
    r.room=r.scout=r.tilt=null;r.roll=0;r.ride=b;r.then=r.first=r.flash=g.now;r.moved=false;r.hint=true;
    r.yaw=B.A;r.pitch=.089;r.zoom=b.baseZoom;r.selected=r.at=16;
    position(r,0,0);
    g.focus=g.hover=g.toast=null;Sky.game.cue(g,'gear');
    return true
 }
 function returnBelow(g){
    const r=g.trip,b=r.ride;
    if(!b?.tower)return false;
    A().clear(g);Object.assign(r,b.origin);
    g.toast=g.hover=g.focus=null;r.ride=null;r.flash=r.then=g.now;r.hint=false;
    return true
 }
 function position(r,f,bob){
    const a=B.A+Math.PI*f;
    r.x=B.X-.338*sin(a);r.z=B.Z-.338*cos(a);r.y=B.Y+.142+.02*f+bob
 }
 function turn(g){
    const r=g.trip,b=r?.ride;if(!b?.tower)return false;
    b.window=!b.window;
    b.swing={start:b.d,t:0,yaw:r.yaw,pitch:r.pitch,zoom:r.zoom};
    b.paused=false;r.moved=true;r.hint=false;g.focus=null;
    if(g.still)tick(r,2);
    Sky.game.cue(g,'gear');return true
 }
 function tick(r,dt){
    const b=r.ride,a=b.swing;
    if(!a)return;
    const k=L.clamp((a.t+=dt)/1.752),q=k*k*(3-2*k);
    const f=b.d=L.lerp(a.start,+b.window,q);
    position(r,f,.011*sin(Math.PI*5*k)*sin(k*Math.PI));
    r.zoom=L.lerp(a.zoom,b.window?.917:b.baseZoom,q);
    r.yaw=a.yaw+angle(B.A+(b.window?.096:0)-a.yaw)*q-.207*sin(q*Math.PI);
    r.pitch=L.lerp(a.pitch,b.window?-.068:.089,q);
    if(k===1){b.paused=true;b.swing=null}
 }
 function ring(g,i){
    const r=g.trip,b=r?.ride;
    if(!b?.tower||!B.rack[i])return false;
    if(g.now-b.notes[i]<.122)return true;
    b.notes[i]=g.now;b.last=i;r.moved=true;r.hint=false;
    Sky.game.cue(g,'chime'+i);
    return true
 }
 function target(g,cam,dir){
    const r=g.trip,b=r.ride;
    if(!b?.tower||b.swing)return false;
    // Transform to the row of bearings. Test the moving bell mouths in order
    // of distance so taps also work from the back of the rack.
    let id=-1,best=10;
    for(let i=0;i<5;i++){
       const [x,w,y]=B.rack[i],t=g.now-b.notes[i];
       const swing=g.still?0:Math.sin((9.1+1.17*i)*t)*Math.exp(-t*1.61)*.624;
       const z=-w*sin(swing);
       const a=B.X+x*cos(B.A)+z*sin(B.A)-cam.eye[0],c=B.Z-x*sin(B.A)+z*cos(B.A)-cam.eye[2];
       const v=B.Y+y-w*cos(swing)-cam.eye[1];
       const d=(a*dir[0]+v*dir[1]+c*dir[2])/Sky.mesh.dot(dir,dir);
       if(d<0||d>best)continue;
       const dx=a-d*dir[0],dy=(v-d*dir[1])*.841,dz=c-d*dir[2];
       if(dx*dx+dy*dy+dz*dz<(w*1.061)**2){id=i;best=d}
    }
    return id<0?false:{title:'Ring bell '+(id+1),run:()=>ring(g,id)}
 }
 function controls(c,g,l,bottom,side,width,x){
    const {text,rect,icon,colors:P}=Sky.ink,{button,hit,hover}=L;
    const {W,H,mobile}=l,b=g.trip.ride;
    const y=mobile?bottom-260:bottom-39,w=mobile?Math.min(330,W-44):315;
    const left=(W-w)/2,cell=(w-15)/5;
    rect(c,left,y-33,w,65,16,'#0d2037ef','#ebd5ab6a',1.2);
    for(let i=0;i<5;i++){
       const a=left+8+cell*i,id='chime'+i,k=g.now-b.notes[i],recent=k<.339;
       const bg=recent?P.lime:hover(g,id)?'#ffedc6':'#e7c28f';
       rect(c,a+2,y-25,cell-4,49,10,bg);
       icon(c,'bell',a+cell*.5,y-4,19.4-i*.93,'#432d26');
       text(c,String(i+1),a+cell*.5,y+14,12.6,'#402e2b','number','center');
       hit(g,id,a,y-27,cell,54,'Ring bell '+(i+1))
    }
    button(c,g,'ride',x,bottom-109,width,49,'Go downstairs','navy','door',18.3);
    button(c,g,'pauseRide',x,bottom-169,width,49,b.window?'To the bells':'Bay window','lime',b.window?'bell':'city',18.7);
    if(!mobile&&g.now-g.trip.first<6.52&&!g.trip.moved){
       const label='Click a bell or press 1–5';
       rect(c,W/2-147,y-84,294,39,11,'#081a31ed');
       text(c,label,W/2,y-64,17.8,'#fff','bold','center',270)
    }
 }
 return {climb,returnBelow,tick,turn,ring,unlocked,target,controls}
})();

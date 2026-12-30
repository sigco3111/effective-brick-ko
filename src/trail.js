'use strict';
// A pocket speedrun inside the D6 topiary park. No special movement or
// hidden walls. The garden is still there to walk through after the race.
Sky.trail=(()=>{
 const M=Sky.hedge,A=Sky.roam,G=Sky.game,L=Sky.layout,I=Sky.ink;
 const {rect,text,line,disk,icon,poly,grad,colors:P,para,flat,raise}=I;
 const {park,D,N,cell}=M,mark=0x7,step=L.clamp;
 const edges=()=>[...M.lamps,M.gate];
 const duration=t=>t>=60?Math.floor(t/60)+'m '+(t%60).toFixed(1)+'s':t.toFixed(1)+'s';
 function enter(g){
    if(!g.trip||!M.ready(g.s,M.n))return false;
    const r=g.trip;
    A.visit(g,M.n);
    const [x,z]=cell(M.source);
    r.x=park.x+x;r.z=park.z+z+.137;r.y=Sky.footpaths.ground(g.s,r.x,r.z)+.122;r.yaw=Math.PI;r.pitch=.046;
    r.hedge={visited:[],found:0,done:false,steps:0,time:0,cost:0,id:M.source,active:false,last:g.now,trace:null};
    r.zoom=1;r.flash=g.now;r.hint=false;A.clear(g);G.cue(g,'pencil');
    return true
 }
 function leave(g){
    const r=g.trip;r.hedge=null;
    A.clear(g);r.first=g.now;r.hint=true;r.flash=g.now;g.focus=null;
    G.cue(g,'tap');return true
 }
 function stop(g){
    const r=g.trip,p=r.hedge;
    p.done=true;p.active=false;p.trace=null;
    const b=g.notebook;
    p.score=Math.max(1,Math.round((p.time+p.cost)*10));
    if(!b.mazeBest||p.score<b.mazeBest){p.record=true;b.mazeBest=p.score}
    b.mazeWins=Math.min(9999,(b.mazeWins||0)+1);
    A.clear(g);G.cue(g,'win');G.save(g)
 }
 function advice(p){
    const choices=p.found===mark?[M.gate]:M.lamps.filter((j,i)=>!(p.found&1<<i));
    return choices.map(j=>M.path(p.id,j)).sort((a,b)=>a.length-b.length)[0]
 }
 function reveal(g){
    const p=g.trip.hedge;
    if(p.trace||p.done)return false;
    p.cost+=5;p.trace=advice(p);G.cue(g,'pencil');return true
 }
 function tick(g,dt,distance){
    const r=g.trip,p=r.hedge;
    if(p.done)return;
    const half=M.limit-.139;
    r.x=park.x+step(r.x-park.x,-half,half);r.z=park.z+step(r.z-park.z,-half,half);
    if(distance>.00051)p.active=true;
    if(p.active)p.time=Math.min(p.time+dt,9950);
    const id=M.locate(r.x,r.z),change=id!==p.id;
    if(change){p.id=id;p.steps++;if(p.trace)p.trace=advice(p)}
    p.visited[id]=true;
    for(const j of M.neighbors(id))p.visited[j]=true;
    const index=M.lamps.indexOf(id);
    if((index>=0&&!(p.found&1<<index))||id===M.gate){
       const [x,z]=cell(id);
       if(Math.hypot(r.x-(park.x+x),r.z-(park.z+z))<.345){
          if(index>=0){
             p.found|=1<<index;p.trace=null;p.last=g.now;G.cue(g,'bell')
          }else if(p.found===mark)stop(g);
          else if(change)G.note(g,'The north gate needs all three lights.','lock')
       }
    }
 }
 function click(g,id){
    if(id==='mazeHelp')return reveal(g);
    if(id==='mazeAgain')return enter(g);
    if(id==='mazeExit'||id==='back')return leave(g);
    return false
 }
 function key(g,k){
    const r=g.trip,p=r.hedge;
    if(k==='h'||k==='?')return reveal(g);
    if(k==='escape'||k==='r')return leave(g);
    if(k==='0'||k==='enter'&&p.done)return enter(g);
    if(k==='y'&&r.home){A.leave(g);return true}
    if(!p.done&&['w','s','d','a','arrowup','arrowdown','arrowleft','arrowright','i','o','j','l','shift'].includes(k)){
       if(!r.keys.has(k)){r.keys.add(k);r.lastKey=k;r.keyAt=g.now;g.focus=null}
       return true
    }
    return false
 }
 function floor(c,g,x,y,w){
    const r=g.trip,p=r.hedge,size=w-27,k=size/(D*N),u=x+w/2,v=y+w/2;
    const xy=j=>cell(j).map((a,i)=>(i?v:u)+k*a);
    rect(c,x,y,w,w,17,'#07192deb','#a3cdd470',1.4);
    // Unexplored paths are faint but legible. Every lit corridor has been seen.
    for(let j=0;j<N*N;j++)if(p.visited[j]){
       const [a,b]=xy(j);rect(c,a-D*k*.5,b-D*k*.5,D*k,D*k,1,'#284054')
    }
    for(const [a,b,count,t] of M.walls){
       const dx=t?0:count*D*k/2,dy=t?count*D*k/2:0;
       line(c,[[u+a*k-dx,v+b*k-dy],[u+a*k+dx,v+b*k+dy]],'#87b99d',Math.max(1.65,w*.011))
    }
    if(p.trace&&p.trace.length>1){
       const path=p.trace.map(xy);line(c,path,'#073039',5.82);line(c,path,P.lime,2.91)
    }
    M.lamps.forEach((j,i)=>{
       const [a,b]=xy(j);
       if(p.found&1<<i)icon(c,'check',a,b,w*.073,'#93daab');
       else icon(c,'spark',a,b,w*.085,'#ffda6b')
    });
    const [a,b]=xy(M.gate);
    icon(c,p.found===mark?'flag':'lock',a,b,w*.07,p.found===mark?P.lime:'#fff');
    Sky.walkHud.pin(c,u+(r.x-park.x)*k,v+(r.z-park.z)*k,w*.044,r.yaw)
 }
 function hud(c,g,l){
    const {W,H,mobile:m}=l,r=g.trip,p=r.hedge;
    const side=m?13:26,top=m?15:26,x=W-side,navy='#081d32ed';
    const show=p.done,ww=m?Math.min(W*.397,197):249;
    const statusWidth=m?W-2*side-ww-10:339;
    const B=(id,x,y,w,h,title,style,ic,size=18)=>L.button(c,g,id,x,y,w,h,title,style,ic,size);
    if(!show){
       c.fillStyle=grad(c,0,0,0,H,[[0,'#0b1a3285'],[.311,'#071b2f00'],[.663,'#081b3000'],[1,'#0819329f']]);c.fillRect(0,0,W,H);
       floor(c,g,x-ww,top,ww);
       rect(c,side,top,statusWidth,m?108:125,16,navy,'#bfdadc66',1.31);
       text(c,'D6    /    HEDGE MAZE',side+17,top+21,14.5,P.mint,'number','left',statusWidth-30,1.22);
       text(c,duration(p.time+p.cost),side+17,top+54,m?29:34,'#fff','number','left',statusWidth*.53-13);
       for(let j=0;j<3;j++){
          const x=side+statusWidth*(.609+j*.137),y=top+54;
          const lit=p.found&1<<j;
          disk(c,x,y,m?12:16,lit?'#775227':'#1e3748',lit?'#fed356':'#88a3b7',1.29);
          icon(c,'spark',x,y,m?17:22,lit?'#ffde7c':'#618096')
       }
       const sub=p.found===mark?'Reach the north gate':p.cost?'Hints   +'+p.cost+'s':'Collect the three lights';
       text(c,sub,side+17,top+(m?87:98),m?16.6:18.6,p.found===mark?P.lime:'#fff','bold','left',statusWidth-29);
       if(!p.active){
          const w=Math.min(W-2*side,546),y=m?top+ww+19:H-139;
          rect(c,(W-w)*.5,y,w,100,16,navy,'#f3f7ff47',1.24);
          text(c,'Find all three lights, then the north gate.',W/2,y+32,m?20.7:23.1,'#fff','italic','center',w-36,-.47);
          text(c,m||g.touchDevice?'Drag to look. The clock starts when you walk.':'WASD to move    /    Drag to look    /    Shift to sprint',W/2,y+68,m?16.4:17.4,P.mint,'bold','center',w-32)
       }
       Sky.walkHud.joystick(c,g,l);
       if(!p.trace)B('mazeHelp',x-182,H-side-109,182,49,'Hint   +5s','light','idea');
       else{
          rect(c,x-182,H-side-109,182,49,13,navy);
          text(c,'Follow the line',x-91,H-side-85,17.3,P.lime,'bold','center',166)
       }
       B('mazeExit',x-182,H-side-49,182,49,'Exit maze','navy','walk');
       return
    }
    const w=Math.min(W-28,478),h=419,xx=(W-w)/2,y=H*.5-h/2;
    rect(c,0,0,W,H,0,'#06182a7d');raise(c,.369,4,16);
    rect(c,xx,y,w,h,23,'#091d33fa','#e0f0fa6b',1.43);flat(c);
    text(c,p.record?'PERSONAL BEST':'D6    /    HEDGE MAZE',W/2,y+42,16.2,P.lime,'number','center',w-60,1.72);
    for(let i=-1;i<=1;i++)icon(c,'spark',W/2+i*52,y+98+(i!==0?6:0),i===0?53:39,'#ffd272');
    text(c,'North gate open',W/2,y+159,35.7,'#fff','italic','center',w-54,-1.045);
    text(c,duration(p.score*.1),W/2,y+218,49.1,P.mint,'number','center',w-30);
    text(c,p.steps+' paths crossed   /   Hints +'+p.cost+'s',W/2,y+261,17.5,'#d9e8f8','bold','center',w-58);
    text(c,'Best   '+duration(g.notebook.mazeBest*.1),W/2,y+302,17.9,'#fff','number','center',w-50);
    B('mazeExit',xx+22,y+340,(w-55)/2,55,'Keep walking','navy','walk');
    B('mazeAgain',W/2+5.5,y+340,(w-55)/2,55,'Race again','lime','loop')
 }
 return {enter,leave,advice,tick,key,click,hud}
})();

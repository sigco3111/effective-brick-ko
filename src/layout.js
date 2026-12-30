'use strict';
Sky.layout=(()=>{
 const I=Sky.ink,R=Sky.rules,{colors:P,icon,text,para,line,path,disk,rect,poly,raise,flat,grad,halo}=I;
 const Z=Sky.enamel,X=Sky.pixel;
 const sin=Math.sin,clamp=Sky.world.clamp,lerp=(a,b,t)=>a+(b-a)*t;
 const ease=x=>1-(1-clamp(x))**3,step=x=>{x=clamp(x);return x*x*(3-2*x)};
 const time=g=>g.still?0:g.now;
 function size(w,h){
    const ratio=w/h,mobile=ratio<1.145;
    const k=mobile?Math.min(w/458,h/714):Math.min(w/1266,h/900);
    const W=w/k,H=h/k;
    const pad=Math.max(0,(W-(mobile?708:2074))/2);
    const tiny=mobile&&H<810,top=mobile?132:86;
    const cw=mobile?Math.min(584,W-29):clamp(400*W/1500,357,410);
    const ch=mobile?(tiny?171:clamp(H*.221,184,219)):cw*1.296;
    const cx=mobile?W/2:W-pad-41-cw/2;
    const bw=mobile?cw:cw+1,bh=mobile?58:69,nh=mobile?49:56;
    const last=mobile?H-13-nh*.5:Math.min(H-50,(H+top)/2+(ch+bh+nh+32)*.5-nh/2+6);
    const choiceY=last-nh/2-bh/2-(mobile?10:15);
    const cy=choiceY-bh/2-(mobile?10:19)-ch/2;
    const cardY=cy-ch/2,mapW=mobile?W:cx-cw/2-13,mapH=(mobile?cardY-12:H-87)-top;
    const ax=mobile?W*.5:mapW*.5,ay=top+mapH*.506;
    return {W,H,k,mobile,tiny,top,cx,cy,cw,ch,bw,bh,nh,last,choiceY,cardY,pad,mapW,mapH,ax,ay};
 }
 function framing(l,s,site,big=false){
    const {W,H,mobile,top,mapW,mapH,ax,ay}=l;
    const avail=big?W:mapW,high=big?H-156:mapH;
    const u=R.uses(s);
    const dist=big?1.08:u<4?1.04:.992;
    const f=Sky.scene.fit(s,avail/high,site,{yaw:.548,pitch:big?.654:.604,margin:dist});
    let x=f.x,z=f.z,span=f.span*W/avail;
    if(!big&&u<2){
       x=1.313;z=2.66;
       span=Math.max(W/avail*32.6,W/high*(mobile?21.4:22.94))
    }
    if(!big&&u>=2){
       const p=R.spots[site];
       span=Math.min(span,Math.max(W/avail*(mobile?37:49),W/high*27));
       if(p){const amt=u<5?.191:.374;x=lerp(x,p.x,amt);z=lerp(z,p.z,amt)}
    }
    return {x,z,y:.725,yaw:f.yaw,pitch:f.pitch,span,ax:big?.5:ax/W,ay:big?.509:ay/H}
 }
 function hit(g,id,x,y,w,h,label,disabled=false,shape='rect'){
    const q={id,x,y,w,h,label,disabled,shape};g.hits.push(q);return q
 }
 function find(g,x,y){
   for(let i=g.hits.length-1;i>=0;i--){
     const a=g.hits[i];
     if(x<a.x||x>a.x+a.w||y<a.y||y>a.y+a.h)continue;
     if(a.shape==='round'&&Math.hypot((x-a.x)/a.w-.5,(y-a.y)/a.h-.5)>.5)continue;
     return a
   }return null
 }
 const hover=(g,key)=>g.hover===key||g.focus===key;
 function button(c,g,id,x,y,w,h,label,theme='navy',ic='',sz=20,blocked=false,aria=null,shortcut=''){
   const hot=hover(g,id)&&!blocked,pressed=g.held===id&&!blocked;
   const X=Sky.pixel,primary=theme==='lime';
   const skin=blocked?'off':primary?hot?'paper':'yellow':theme==='light'?hot?'mint':'paper':theme==='red'?hot?'clay':'red':theme==='blue'?hot?'mint':'blue':hot?'blue':'navy';
   const height=h<32?2:h<48?3:4;
   const fg=X.panel(c,x,y,w,h,skin,height,h<34?1.65:2.21,pressed);
   const cy=y+h*.5+(pressed?height*.56:-height*.45),is=ic?Math.min(28,h*.62,w*.76):0;
   const cap=Math.min(23,.396*h);
   const kw=shortcut?Math.max(cap,Math.round(shortcut.length*cap*.392+9)):0;
   const area=w-(shortcut?kw+11:0);
   const offset=ic?Math.min(area*.36,Math.min(28,is*.5+11)):0;
   const space=area-(ic?offset+is*.5+16:17);
   c.save();
   if(blocked)c.globalAlpha=.64;
   if(shortcut)Sky.enamel.keycap(c,x+w-kw-11,cy-cap*.5-1,shortcut,false,cap);
   if(ic)icon(c,ic,x+(label?offset:w/2),cy,is,fg);
   if(label){
      const draw=(skin==='blue'||skin==='navy'||skin==='red')?Sky.enamel.letter:text;
      draw(c,label,x+area/2+(ic?offset*.623:0),cy+.12,sz,fg,primary||theme==='red'?'italic':'bold','center',space,draw===text?0:1.86)
   }
   c.restore();
   hit(g,id,x,y,w,h,aria||label,blocked)
 }
 function small(c,g,id,ic,x,y,sz,desc,bg=false){
    const held=g.held===id,hot=hover(g,id)||held;
    const side=sz-2;
    if(bg||hot)Sky.pixel.panel(c,x-side/2,y-side/2,side,side,ic==='close'?'red':hot?'blue':'navy',3,1.95,held);
    icon(c,ic,x,y+(held?1:bg||hot?-1.1:0),sz*(bg?.548:.573),hot?P.lime:'#fff3d1');
    hit(g,id,x-sz/2,y-sz/2,sz,sz,desc)
 }
 function heading(c,g,l,o){
   const {W,H,pad,mobile,top}=l,s=g.s,ut=R.openCity(s);
   const width=W-2*pad,padX=pad+(mobile?14:28);
   const decision=!ut&&Sky.planner.deciding(g),pass=decision==='pass';
   const after=decision&&(pass||!o.blocked)?Sky.planner.forecast(s,o,pass):null;
   const ty=mobile?32:top*.5;
   // A continuous painted console leaves the district view uncluttered.
   c.fillStyle=Z.grad(c,0,0,0,top,['#539cde','#286fb8','#2250a1','#253e8a','#232763','#1a1a4e'],25);
   c.fillRect(0,0,W,top);c.fillStyle='#92e3ff';c.fillRect(0,0,W,2);
   c.fillStyle='#130e37';c.fillRect(0,top-4,W,5);
   c.fillStyle='#7176b7';c.fillRect(0,top-6,W,2);
   c.fillStyle='#0b193653';c.fillRect(0,top+1,W,4);
   const logoScale=mobile?Math.min(.779,(width-234-Sky.meet.badgeWidth(l))/224):Math.min(1,width/1421);
   const jump=!g.still&&g.motion?.kind==='build'?Sky.brand.launch(g.now-g.motion.at):0;
   I.logo(c,padX,ty,mobile?Math.min(.658,logoScale):logoScale,mobile?'short':'wide',jump);
   const ids=['book','help','audio','menu'],labels=['All districts','How to play',g.mute?'Enable sound':'Mute sound','Run menu'];
   for(let k=0;k<4;k++){
     const gap=mobile?46:54;
     small(c,g,ids[k],['deck','help',g.mute?'mute':'sound','menu'][k],W-pad-(mobile?34:50)-(3-k)*gap,ty,mobile?41:47,labels[k],true)
   }
   const span=mobile?width-30:Math.min(width-532,919),x=W/2-span/2+(mobile?0:12);
   const yy=mobile?95:ty;
   const a=ut?.335:mobile?.371:.323,b=ut?.63:mobile?.562:.573;
   if(mobile)Z.rule(c,padX,60,width-28);
   else Z.inset(c,x+2,yy-33,span-5,64,'base',!!after||hover(g,'ledger'),2.3);
   for(let u of [a,b])line(c,[[x+u*span,yy-21],[x+u*span,yy+21]],'#bdcfe641',1.3);
   const ds=mobile?.839:Math.min(span/794,1),nm=mobile?15:14,head=mobile?12.7:14.7;
   const iconGap=mobile?0:43;
   function item(px,w,ic,lab,val,tail='',alert=false){
      const left=x+px*span+(mobile?(px?13:0):27*ds),bound=x+(px+w)*span-(mobile?8:26);
      const tx=left+iconGap*ds;
      if(!mobile)icon(c,ic,left+10,yy+1,30*ds,alert?P.coral:'#bfd2e4');
      text(c,lab,tx,yy-nm,head,alert?'#ffae91':after?'#ffdc81':'#c8eaff','number','left',bound-tx,mobile?1:1.65);
      const big=ut?mobile?18:22:mobile?23.7:27;
      const max=bound-tx-(tail?(mobile?61:92):0);
      text(c,val,tx,yy+10,big,alert?'#ffad8f':after?'#ffebaa':'#ffffff','number','left',max);
      if(tail){
        const x0=tx+Math.min(max,c.measureText(val).width)+(mobile?4:10);
        text(c,tail,x0,yy+11,mobile?14.5:17,P.mint,'number','left',bound-x0)
      }
   }
   item(0,a,'money',ut?'ECONOMY':after?pass?'AFTER PASS':'AFTER BUILD':'BUDGET',
      ut?'Free build':R.money(after?.budget??s.budget),ut?'':'+'+R.money(after?.income??R.income(s))+'/day');
   const speedy=R.discovery(s),left=after?.left??s.days;
   item(a,b-a,'calendar',ut?'TIME':speedy?'CITY DAY':left===1?'DAY LEFT':'DAYS LEFT',ut?'Unlimited':speedy?(after?.time??s.time)+1:left,'',!ut&&!speedy&&left<3);
   const xx=x+span*b+(mobile?14:28),end=x+span-(mobile?1:12);
   if(ut){
     if(!mobile)icon(c,'trophy',xx+13,yy,31,P.lime);
     const offset=mobile?0:42;
     text(c,'POST-SINGULARITY',xx+offset,yy-nm,head,P.mint,'number','left',end-xx-offset,1.36);
     text(c,'Utopia',xx+offset,yy+10,mobile?23:26,'#fff','italic','left',end-xx-offset)
   }else{
     const label=after?.lost?'DEADLINE MISSED':after?.win?'UTOPIA':after?.phase?'PHASE COMPLETE':speedy?(mobile?'TO UTOPIA':'TO UTOPIA   /   '+R.stages[s.stage].toUpperCase()):(mobile?'P'+(s.stage+1):'PHASE 0'+(s.stage+1)+' / 03')+'   '+R.stages[s.stage].toUpperCase();
     text(c,label,xx,yy-nm,head,after?.lost?'#ffaf83':'#c8eaff','number','left',end-xx-(after?0:mobile?43:58),mobile?.9:1.21);
     const tx=xx+(mobile?20:32);
     icon(c,'evolve',xx+(mobile?6:9),yy+11,mobile?19:24,P.lime);
     const nums=(after?.progress??s.progress)+' / '+(speedy?'100':R.goal(s));
     text(c,nums,tx,yy+11,mobile?19.3:23.7,after?'#ffebaa':'#fff','number','left',mobile?63:92);
     const bx=tx+(mobile?68:105),bw=Math.max(12,end-bx);
     X.fill(c,bx,yy+1,bw,18,'#838ece',5);
     X.fill(c,bx,yy+1,bw,16,'#110e34',5);
     X.fill(c,bx+2,yy+3,bw-4,12,'#413d72',3);
     const limit=speedy?100:R.goal(s),f=clamp(s.progress/limit);
     // A solid gold segment is earned. The hatched span is the amount
     // at stake on this card and disappears with a hidden blueprint.
     const shown=after?.points??(!o.blocked&&Sky.planner.enabled(g)&&!g.pending?o.points:0);
     const future=clamp((s.progress+shown)/limit);
     if(future>f){
        const u=bx+2+(bw-4)*f,w=(bw-4)*(future-f);
        c.save();X.contour(c,u,yy+3,w,12,3);c.clip();
        c.fillStyle='#16485a';c.fillRect(u,yy+3,w,12);
        c.beginPath();
        for(let x=u-10;x<u+w;x+=8){
           c.moveTo(x,yy+16);c.lineTo(x+8,yy+2)
        }
        c.strokeStyle='#6eead0';c.lineWidth=3.4;c.stroke();c.restore();
        c.fillStyle='#c5fff4';c.fillRect(u+w-1.8,yy+3,1.8,12);
        if(!after)text(c,'+'+shown,end-2,yy-nm,mobile?15:17.2,'#92ffe1','number','right',mobile?40:56)
     }
     if(f>0)Z.band(c,bx+2,yy+3,(bw-4)*f,12,'sun',3);
     const goals=R.modes[s.mode].goals;
     for(let i=1;i<(speedy?goals.length:5);i++){
        const u=speedy?goals[i-1]/limit:i/5;
        c.fillStyle='#141337';c.fillRect(bx+1+(bw-4)*u,yy+2,2.3,14)
     }
   }
   hit(g,'ledger',x,yy-30,span,60,'Budget, days, progress and bonuses')
 }
 function cameraBar(c,g,l){
   const {W,H,mobile}=l;
   const x=mobile?12:27,y=H-42,size=mobile?39:48,step=mobile?42:51;
   const controls=[['turnL','turnL','Rotate left'],['turnR','turnR','Rotate right'],['less','minus','Zoom out'],['more','plus','Zoom in'],['focus','locate','Center the camera']];

   const w=controls.length*step+10;
   const left=x;
   Z.button(c,left,y-size/2-4,w,size+8,'navy',4,2.23);
   for(let j=0;j<controls.length;j++){
     const [id,ico,title]=controls[j];
     const tx=left+5+step*(j+.5);
     if(j%2===0&&j>0)line(c,[[tx-step*.5,y-12],[tx-step*.5,y+12]],'#11174da5',2);
     small(c,g,id,ico,tx,y,size,title)
   }
   Sky.meet.board(c,g,l,left,y,true);
   button(c,g,'save',W-(mobile?170:223),y-25,mobile?157:196,50,'Save view','lime','camera',mobile?17:19);
   button(c,g,'roam',W-(mobile?205:257),15,mobile?118:169,46,'Roam','navy','walk',mobile?17:19);
   small(c,g,'back','close',W-37,37,48,'Return',true);
   I.logo(c,23,38,mobile?.677:1,mobile?'short':'wide');
 }
 function aim(c,g,l,cam,o){
    const {mobile,W,H,mapW,cardY}=l,s=g.s,ut=R.openCity(s),all=g.page==='sites';
    if(g.page&&g.page!=='sites'||g.pause||g.pending||s.phase!=='play')return;
    if(all)return Sky.planner.parcelMap(c,g,l,cam,o);
    const t=time(g),site=R.spots[o.n];
    if(!site)return;
    const center=p=>cam.proj([p.x,.118,p.z]);
    const points=(p,r,h)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([x,z])=>cam.proj([p.x+x,h,p.z+z]));
    const [x,y]=center(site),fill=ut&&o.replace;
    const free=o.blocked==='',edge=free?P.lime:'#fbe1a5';
    const projected=Sky.game.previewLevel(g)>.03;
    const v=points(site,4.726,.099);
    if(!fill&&!projected){
       poly(c,v,free?'#64ff9f3d':'#ffe19526','#0f384787',5.1);
       c.save();path(c,v,true);c.clip();
       for(let i=-10;i<10;i++){
          const u=i*.75;
          line(c,[cam.proj([site.x+u-4,.117,site.z-5]),cam.proj([site.x+u+4,.117,site.z+5])],'#fffede3d',1.4)
       }
       c.restore()
    }
    const near=v.indexOf(v.reduce((a,b)=>a[1]>b[1]?a:b));
    c.save();c.setLineDash([7,7]);c.lineDashOffset=-16*t;
    if(projected)line(c,[v[(near+3)%4],v[near],v[(near+1)%4]],'#ffffffea',2.15);
    else poly(c,v,null,'#ffffffea',2.15);
    c.restore();
    for(let j=0;j<4;j++){
       if(projected&&j===(near+2)%4)continue;
       const a=v[j];
       const side=b=>[lerp(a[0],b[0],.218),lerp(a[1],b[1],.218)];
       const pts=[side(v[(j+1)%4]),a,side(v[(j+3)%4])];
       line(c,pts,'#0f333458',7);line(c,pts,edge,4.38)
    }
    if(o.bonus){
       const used=new Set();
       for(let n of site.neighbors){
          const a=R.cards[s.slots[n]];
          if(!a||used.has(a.era)||a.era===o.c.era)continue;
          used.add(a.era);
          const [u,j]=center(R.spots[n]);
          c.save();c.setLineDash([6,8]);c.lineDashOffset=t*24;
          line(c,[[x,y],[u,j]],'#d6ff7e',3.05);c.restore();
          disk(c,u,j,11,P.navy,P.lime,2);icon(c,'link',u,j,14,P.lime)
       }
    }
    const shelf=Sky.planner.shelf(l,g);
    const h=mobile?37:43;
    const lab=ut?(fill?'Replace '+R.cards[s.slots[o.n]].name:'Open site'):o.water?'Waterfront  +$2M':o.bonus?(o.bonus>2?'Era links  +':'Era link  +')+o.bonus:'Inland site';
    const w=(mobile?58:68)+lab.length*(mobile?7.51:9.02);
    const nearEdge=Math.max(...v.map(p=>p[1]));
    let yy=(projected?y+(nearEdge-y)*.828:y-3)+(g.still?0:1.74*sin(t*2.747));
    const xx=clamp(x,w/2+6,mapW-w/2-6);
    let labelVisible=x>=-25&&x<=mapW+25&&y>=l.top-2&&y<=(mobile?l.cardY:H)-13;
    const low=xx-w/2<shelf.right+4?shelf.y+shelf.h+11:l.top+5;
    yy=clamp(yy,low+h/2,(mobile?l.cardY-77:H-100)-h/2);
    if(g.cameraTools&&xx-w/2<shelf.x+400&&yy+h/2>(mobile?cardY-154:H-186))labelVisible=false;
    for(let a of R.options(s,o.id)){
       if(a.n===o.n||a.fill)continue;
       const p=R.spots[a.n],[u,j]=center(p),id='site'+a.n;
       if(u<22||j<l.top+23||u>mapW-22||j>(mobile?cardY-88:H-110))continue;
       if(u<shelf.right+22&&j<shelf.y+shelf.h+23)continue;
       if(g.cameraTools&&u<shelf.x+415&&j>(mobile?cardY-170:H-202))continue;
       if(!mobile&&g.s.perks.length&&u<shelf.x+347&&j<shelf.y+135)continue;
       if(labelVisible&&Math.abs(u-xx)<w/2+25&&Math.abs(j-yy)<h/2+25)continue;
       if(g.hits.some(b=>Math.abs(b.x+b.w/2-u)<36&&Math.abs(b.y+b.h/2-j)<36))continue;
       const hot=hover(g,id),r=(mobile?16:18)+(hot?2:0);
       if(hot)poly(c,points(p,4.68,.111),'#ffffff35','#f3ffce',1.57);
       X.fill(c,u-r-1.7,j-r-1.6,2*r+3.4,2*r+2,hot?'#ffcf45':'#fff2ca',11);
       Z.button(c,u-r,j-r,2*r,2*r,hot?'yellow':'black',2.5,1.9);
       const value=!ut?(a.water?'$2':a.join?'+'+2*a.join:''):'';
       if(value)text(c,value,u,j,15.7,hot?P.dark:a.water?P.mint:P.lime,'number','center',r*1.83);
       else icon(c,a.fill?'swap':'plus',u,j,r*1.32,hot?P.dark:'#fff');
       const rr=Math.min(25,r+7,u,W-u,j,H-j);
       hit(g,id,u-rr,j-rr,rr*2,rr*2,'Select '+(p.water?'waterfront':'inland')+' site '+p.name+(value?' · '+(a.water?'$2M rebate':value+' progress'):''),false,'round')
    }
    if(!labelVisible)return;
    X.fill(c,xx-w/2-2,yy-h/2-2,w+4,h+4,edge,12);
    Z.button(c,xx-w/2,yy-h/2,w,h,'black',2,1.6);
    const tag=mobile?36:43,tx=xx-w/2+6;
    X.fill(c,tx,yy-h/2+5,tag,h-11,edge,6);
    text(c,site.name,tx+tag/2,yy-1,mobile?17.2:19.3,'#201940','number','center',tag-4);
    text(c,lab,xx+tag/2+1,yy,mobile?15.7:17.5,'#ffffff','bold','center',w-tag-22);
    hit(g,'selected',xx-w/2,yy-h/2,w,h,site.name+'. '+lab+'. Choose another site');
 }
 function effects(c,g,l,cam){
   const t=time(g);
   const m=g.motion,s=g.s;
   const fx=g.effects||[];
   for(const e of fx){
      const [x,y]=cam.proj(e.v);
      if(x<-35||x>l.W+35||y<-32||y>l.H+48)continue;
      const k=cam.k;
      if(e.type==='sun'||e.type==='beacon'||e.type==='lamp'&&s.stage===2){
         const sun=e.type==='sun';
         const r=(sun?.93:e.type==='lamp'?.246:.278)*k;
         c.save();c.globalAlpha=.717+.189*sin(t*2+x);
         halo(c,x,y,r,sun?'#a5fbffd1':'#fff195d3',sun?'#83f7ff00':'#ffc84600');
         if(sun)icon(c,'spark',x,y,.98*r,'#ffffffef');
         c.restore()
      }else if(e.type==='smoke'){
         c.save();for(let i=0;i<6;i++){
            const f=(t*.357+i*.1667)%1;c.globalAlpha=.49*(1-f);
            disk(c,x+k*(f*f*.566+.046*sin(f*7+i)),y-f*k*.847,k*(.054+.187*f),'#f4f0e8')
         }c.restore()
      }else if(e.type==='spray'){
         for(let i=0;i<9;i++){
            const f=(t*1.52+i*.1932)%1;disk(c,x+(i%2?1:-1)*f*k*.258,y-(.843*f-f*f)*k,.028*k,'#d3fdfc')
         }
      }
   }
   if(!m||g.still||m.kind!=='build'||g.page)return;
   const dt=g.now-m.at,f=clamp((dt-.162)/1.13);if(f<=0||f>=1)return;
   const p=R.spots[m.o.n],[x,y]=cam.proj([p.x,.12,p.z]);
   c.save();c.globalAlpha=clamp((1-f)*2.81);
   const r=lerp(4.42,5.485,ease(f));
   const v=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,b])=>cam.proj([p.x+a,.127,p.z+b]));
   poly(c,v,null,'#cbff50',4*(1-f));
   for(let k=0;k<24;k++){
      const a=k*2.3999,r=2.5+(k%4)*.693;
      const [u,v]=cam.proj([p.x+r*Math.cos(a),f*(2.86+1.75*Math.cos(a*3)),p.z+r*Math.sin(a)]);
      line(c,[[u,v],[u,v+6*(1-f)]],k%2?'#c0fc45':'#fff',2.3)
   }
   const label=s.stage===3?'Built':'+'+m.o.points;
   const yy=Math.max(l.top+32,y-65-f*63);
   rect(c,x-41,yy-19,82,38,12,P.lime);text(c,label,x,yy,21,P.navy,'number','center');c.restore()
 }
 function controls(c,g,l,o){
    const {bw,bh,cx,choiceY:y,mobile,last,nh}=l,s=g.s,free=R.openCity(s);
    const gap=mobile?10:12,w=(bw-gap)/2;
    for(let i of [0,1]){
       const id=i?'build':'pass',x=cx-bw/2+(gap+w)*i;
       const off=i&&o.blocked,active=!off&&(g.drag?g.drag.dx*(i?1:-1)>32:hover(g,id));
       const col=off?'#e4eaf3':i?P.navy:'#f6fbff';
       const title=free?(i?o.replace?'Replace':'Place':'Next'):i?'Build':'Pass';
       
       c.save();c.translate(x,y-bh/2+(g.held===id?2:active?-1:0));
       Z.button(c,0,0,w,bh,off?'off':i?active?'paper':'yellow':active?'blue':'navy',5,2.5,g.held===id);
       c.translate(0,g.held===id?1.7:-2);
       icon(c,off?'lock':i?'right':'left',i?w-28:28,bh/2,mobile?24:27,col);
       const xx=w/2+(i?-1:1)*12;
       Z.letter(c,title,xx,bh*.359,mobile?23:25.1,col,'italic','center',w-62,2.4,i&&!off?'#ffe690':'#161640');
       const sub=Sky.planner.payoff(c,g,l,o,xx,w,bh,!i,off);
       c.restore();
       hit(g,id,x,y-bh/2,w,bh,title+(i?' '+o.c.name:'')+' · '+sub,!!off)
    }
    const x=cx-bw/2,ny=last-nh/2,prev=s.deck[1],dim=s.swapped&&!free;
    Z.button(c,x,ny,bw,nh,'black',3,2.4);
    const n=free?'Pick district':R.cards[prev].name;
    const tw=free?99:112;
    icon(c,'deck',x+24,last,22,P.mist);
    if(!free)text(c,'NEXT',x+42,last,13,P.mist,'number','left',44,1);
    text(c,n,x+(free?45:92),last,mobile?17.4:18.6,'#fff','bold','left',bw-tw-(free?52:100));
    const a=x+bw-tw,recover=!dim&&o.blocked&&!R.quote(s,prev,g.site).blocked;
    const swatch=dim?'#a8bad0':recover?P.navy:'#fff';
    Z.button(c,a-1,ny+5,tw-6,nh-11,dim?'off':recover?'yellow':hover(g,'swap')?'blue':'navy',3,2,g.held==='swap');
    icon(c,dim?'check':'swap',a+20,last,19.3,swatch);
    text(c,dim?'Used':'Swap',a+36,last,17,swatch);
    hit(g,free?'bookMore':'next',x,ny,bw-tw,nh,free?'Choose any district':'Preview '+n);
    hit(g,'swap',a,ny,tw,nh,'Swap with '+R.cards[prev].name,dim)
 }
 // The moving card uncovers a printed back. The offset brick courses
 // only need to be drawn while the top card is off its rest position.
 function cardBack(c,w,h){
    c.save();c.translate(-w/2,-h/2);
    Z.button(c,0,0,w,h,'paper',5,2.5);
    X.fill(c,7,7,w-14,h-16,'#d69756',11);
    Z.band(c,9,9,w-18,h-20,'deep',10);
    c.save();X.contour(c,14,14,w-28,h-30,9);c.clip();
    c.fillStyle='#0c1c5457';c.beginPath();
    for(let j=0;j<h/18;j++)for(let k=0;k<w/36+1;k++){
       c.rect(k*36+(j%2?0:18),14+j*18,33,15)
    }
    c.fill();c.restore();
    for(const x of [24,w-25])for(const y of [24,h-27])Z.glint(c,x,y,2.7);
    const r=Math.min(h*.35,w*.209);
    disk(c,w/2,h/2,r,'#181942','#ffc467',3);
    disk(c,w/2,h/2,r-7,'#25418c','#ffe49a',1.6);
    X.image(c,Sky.badge.icon(),w/2-r*.74,h/2-r*.8,r*1.5,r*1.6);
    c.restore()
 }
 function swipeCue(c,w,h){
    const x=Math.min(w*.426,h*1.043)*.5+4,y=h-58;
    X.fill(c,x-57,y-13,114,27,'#101643ec',7);
    icon(c,'left',x-42,y,16,'#91ebff');
    text(c,'SWIPE',x,y,15.3,'#fffbe1','number','center',61,1.3);
    icon(c,'right',x+42,y,16,P.lime)
 }
 // This is a preview until pointer-up. A diagonal drag that only looks
 // horizontal because of vertical damping must never show a check.
 function swipeTicket(c,g,l,o,dx,dy){
    const {cw:w,ch:h,mobile:m}=l,s=g.s,travel=dx/w,right=travel>0;
    const free=R.openCity(s),locked=right&&o.blocked;
    const ready=!locked&&Sky.planner.swipeReady(w,g.now-g.press.at,dx,g.drag.rawY||0);
    const risk=!free&&!locked&&Sky.planner.forecast(s,o,!right).lost;
    const verb=right?free?o.replace?'Replace':'Place':'Build':free?'Next':'Pass';
    const town=R.spots[o.n]?.name;
    const head=right?verb+(town?' '+town:''):free?'Next card':'Pass +'+R.money(R.passGain(s));
    const instruction=ready?'Release to '+(free&&!right?'skip':verb.toLowerCase()):right?'Swipe right':'Swipe left';
    const note=locked||(risk?'Deadline missed':instruction);
    const dark='#151538',accent=locked||risk?'#ff9c72':right?'#ffdc68':'#9de6ff';
    const W=m?201:223,H=m?73:82,cut=m?47:54;
    // Keep the permit legible even as the card slides off the screen.
    c.save();c.globalAlpha*=step((Math.abs(travel)-.036)/.061);
    c.translate(clamp(dx*.29,-w*.19,w*.19),dy*.61-(m?0:h*.032));
    c.rotate(right?-.067:.067);c.translate(-W/2,-H/2);
    X.fill(c,2,6,W,H,'#0c14375e',13);
    X.fill(c,0,0,W,H,dark,12);
    X.fill(c,3,3,W-6,H-6,accent,9);
    Z.band(c,5,5,W-10,H-10,'base',8);
    X.fill(c,5,5,cut-3,H-10,accent,7);
    c.fillStyle=dark;for(let y=9;y<H-6;y+=8)c.fillRect(cut-1,y,3,4);
    icon(c,locked?'lock':risk?'time':ready?'check':right?'right':'left',cut*.5+3,H*.5,m?29:33,dark);
    const cx=(W+cut)*.5,avail=W-cut-16;
    text(c,head,cx,H*.339,m?22.4:25,accent,'italic','center',avail);
    text(c,note,cx,H*.696,m?16.4:18,'#fff9e6','bold','center',avail);
    c.restore()
 }
 function deck(c,g,l,o){
    const {cx,cy,cw:w,ch:h,mobile}=l,t=g.now,s=g.s;
    const d=g.drag,dx=d?.dx||0,dy=d?.dy||0,m=g.motion,dt=m?t-m.at:88;
    const flying=m&&!g.still&&dt<.245&&['build','pass','swap'].includes(m.kind);
    const enter=flying?1-ease((dt-.017)/.228):0;
    c.save();c.translate(cx,cy);
    if(!mobile)for(let i of [1,-1]){
       c.save();c.rotate(i*.03);c.translate(4*i,-3);
       Z.button(c,-w/2,-h/2,w,h,i<0?'paper':'yellow',6,2.8);Z.inset(c,-w/2+6,-h/2+7,w-12,h-14,i<0?'deep':'reef');
       c.restore()
    }
    function card(o,x,y,rot,scale,hint=false){
      c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);c.translate(-w/2,-h/2);
      Sky.print.face(c,g,o,w,h,mobile);
      if(hint)swipeCue(c,w,h);
      c.restore()
    }
    let backX=0,backY=0;
    if(g.spring&&t-g.spring.at<.32){
       const f=(t-g.spring.at)/.32,amp=Math.cos(f*4.607)*(1-f)**2;backX=g.spring.dx*amp;backY=g.spring.dy*amp
    }
    if(g.bump&&t-g.bump<.34&&!g.still)backX+=Math.sin((t-g.bump)*61)*6*(1-(t-g.bump)/.34);
    const hint=mobile&&!g.page&&!s.history.length&&!R.openCity(s)&&!o.blocked&&!d&&!flying;
    if(Math.abs(dx+backX)+Math.abs(dy+backY)>2)cardBack(c,w,h);
    card(o,dx+backX,dy+backY+enter*10,(dx+backX)/w*.19-enter*.037,1+(d?.012:0)-enter*.05,hint);
    if(d&&g.press&&Math.abs(dx)>.036*w)swipeTicket(c,g,l,o,dx,dy);
    if(flying){
       const q=clamp(dt/.218),direction=m.kind==='pass'?-1:1;
       const u=m.dx+direction*q*q*w*1.368;
       c.save();c.globalAlpha=(1-q*q);card(m.o,u,m.dy+q*q*h*.1,u/w*.26,1-q*.129);c.restore()
    }
    c.restore();
    hit(g,'card',cx-w/2,cy-h/2,w,h,o.c.name+', '+R.eras[o.c.era]+'. '+(R.openCity(g.s)?'Free to build':R.money(o.cost)+'. '+R.count(o.days,'day')+'. +'+o.points+' progress. '+o.c.effect)+' Tap for details. Swipe left to '+(R.openCity(g.s)?'see another card or right to place.':'pass or right to build.'));
    controls(c,g,l,o)
 }
 function draw(c,g,l,cam,o){
   const {W,H,mobile}=l;
   c.save();
   if(g.page!=='explore'&&g.page!=='sites'){
     c.fillStyle=grad(c,0,0,0,H,[[0,'#06172e70'],[.187,'#07183200'],[.653,'#08183300'],[1,'#091a32c2']]);c.fillRect(0,0,W,H);
     if(!mobile){
       c.fillStyle=grad(c,l.mapW-128,0,W,0,['#0c183000','#07192f55','#07182f9e']);c.fillRect(l.mapW-128,0,W-l.mapW+128,H)
     }
   }
   effects(c,g,l,cam);
   if(g.page==='explore'){
      cameraBar(c,g,l);c.restore();return
   }
   if(g.page==='victory'){c.restore();return}
   aim(c,g,l,cam,o);
   if(g.page!=='sites'){
     heading(c,g,l,o);
     Sky.planner.controls(c,g,l,o);
     deck(c,g,l,o);
     if(!g.page)Sky.planner.shortcuts(c,g,l)
   }
   c.restore()
 }
 function focus(c,g){
    if(!g.focus)return;
    const q=g.hits.find(v=>v.id===g.focus);if(!q)return;
    rect(c,q.x-2,q.y-2,q.w+4,q.h+4,13,null,'#071d35',6);
    rect(c,q.x-2,q.y-2,q.w+4,q.h+4,13,null,P.lime,3)
 }
 return {draw,size,framing,find,hit,hover,button,swipeTicket,cardBack,small,aim,clamp,step,ease,lerp,focus,time}
})();

'use strict';
// The turntable uses the street meshes and a small depth buffer. The
// preview is discarded on exit. Only the borrowed car takes the new paint.
Sky.garage=(()=>{
 const {text,line,rect,poly,disk,grad,halo,icon,colors:P}=Sky.ink;
 const {button,small,hit,hover}=Sky.layout,{clamp}=Sky.world;
 const {models}=Sky.coach;
 const trims=['Standard','Circuit','City cab'];
 const swatches=[
    ['Porcelain',0xf7efe2],['Clementine',0xf89435],['Brick',0xde3b42],['Blossom',0xe594ba],
    ['Marina',0x367fdb],['Lagoon',0x32c4b7],['Citron',0xbce452],['Graphite',0x394754]
 ];
 const css=n=>'#'+(n&0xffffff).toString(16).padStart(6,'0');
 function label(g){
    const a=g.overlay;
    a.label='Garage. '+models[a.model].alias+' '+models[a.model].name+'. '+trims[a.trim]+'. '+(a.color<0?'Factory':swatches[a.color][0])+
       ' paint. '+(a.follow?'Follow camera.':'First person.')+' Enter to drive, Escape to cancel.';
    g.wire.change?.(g)
 }
 function open(g){
    const v=g.trip?.car;
    if(!v||g.overlay)return false;
    const color=!v.kit&&v.name==='Comet'?0x49c5c3:v.color;
    Sky.options.push(g,{kind:'garage',model:Math.max(0,models.findIndex(m=>m.name===(v.kit?.model||v.name))),
       paint:color,color:swatches.findIndex(s=>s[1]===color),trim:v.kit?.trim||0,follow:g.settings.follow,
       yaw:-.974,pitch:.282});
    label(g);Sky.game.cue(g,'gear');return true
 }
 function click(g,id){
    const a=g.overlay,v=g.trip?.car;
    if(!v)return false;
    if(id==='dismiss'||id==='back'||id==='shop.close'){
       Sky.game.cue(g,'tap');return Sky.options.close(g)
    }
    if(!id?.startsWith('shop.'))return false;
    const [,k,i]=id.split('.');
    if(k==='drive'){
       v.color=a.paint;v.name=models[a.model].name;
       v.kit={model:v.name,trim:a.trim};
       const change=a.follow!==g.settings.follow;
       g.trip.first=g.now;
       Sky.options.close(g);
       if(change)Sky.follow.switchView(g);
       Sky.game.cue(g,'door');return true
    }
    if(k==='model')a.model=(4+(+i))%4;
    else if(k==='paint'){
       a.color=(8+(+i))%8;a.paint=swatches[a.color][1]
    }else if(k==='trim')a.trim=+i;
    else if(k==='camera')a.follow=1-a.follow;
    else if(k==='turn')a.yaw+=(+i)*Math.PI/4;
    else if(k==='view')a.yaw+=Math.PI*.5;
    else return false;
    label(g);Sky.game.cue(g,k==='model'?'gear':k==='paint'?'pick':'tap');return true
 }
 function key(g,key){
    const a=g.overlay,k=key.toLowerCase(),go=id=>click(g,'shop.'+id);
    if(k==='escape'||k==='b')return go('close');
    if(k==='m'){g.mute=!g.mute;Sky.options.refresh(g);return true}
    if(g.focus&&(k==='enter'||k===' '))return false;
    if(k==='enter')return go('drive');
    if(k==='arrowleft'||k==='arrowright')return go('turn.'+(k==='arrowleft'?-1:1));
    if(k==='q'||k==='e')return go('paint.'+(a.color<0?(k==='q'?7:0):a.color+(k==='q'?-1:1)));
    if(/^[1-4]$/.test(k))return go('model.'+(+k-1));
    if(k==='p')return go('camera');
    if(k==='t')return go('trim.'+((a.trim+1)%3));
    return false
 }
 function drag(g,p,dx,dy){
    if(!p.moved&&Math.hypot(dx,dy)<5)return;
    const a=g.overlay;
    p.moved=true;p.yaw??=a.yaw;p.pitch??=a.pitch;
    a.yaw=p.yaw-dx/a.span*5.92;a.pitch=clamp(p.pitch+dy/a.span*1.34,.085,.483)
 }
 function render(a,fast){
    const key=[a.model,a.trim,a.paint].join('/');
    if(a.body!==key){
       const m=new Sky.mesh.Mesh();
       m.at(0,0,0,0,32,()=>Sky.world.car(m,0,0,0,a.paint,false,2,.44,{model:models[a.model].name,trim:a.trim,preview:true}));
       a.surface=m.finish();a.body=key
    }
    const id=[key,fast,a.yaw,a.pitch].join('/');
    if(a.frame===id)return a.image;
    const w=fast?480:984,h=Math.floor(w*.625),focus=[0,1.758,0];
    const cam=Sky.raster.view(w,h,11.73,a.yaw,a.pitch,focus,[.5,.491]);
    a.image=Sky.raster.make(cam,[a.surface],{shadow:fast?0:608,lightSpan:11,focus,ao:!fast}).canvas;
    a.frame=id;return a.image
 }
 function stage(c,g,x,y,w,h){
    const a=g.overlay,model=models[a.model],drag=g.press?.id==='shop.view'&&!!g.press.moved;
    const r=render(a,drag);
    Sky.paintbox.landscape(c,x,y,w,h,7);
    c.save();Sky.pixel.contour(c,x+4,y+4,w-8,h-8,14);c.clip();
    const sky=grad(c,x,y,x,y+h,[[0,'#19133a99'],[.21,'#25183d08'],[.58,'#2c175529'],[1,'#0b1139bf']]);
    c.fillStyle=sky;c.fillRect(x,y,w,h);
    const cx=x+w*.5,cy=y+h*(.503-Math.max(0,a.pitch-.303)*.159);
    const dw=Math.min(w*1.02,h*1.445)*(1-.376*Math.max(0,a.pitch-.342)),dh=dw*.625;
    c.save();c.translate(cx,cy+dw*(.15*Math.cos(a.pitch)-.0056));c.scale(1,Math.sin(a.pitch));
    disk(c,0,4,dw*.475,'#091a286f','#a4d1e470',2);
    disk(c,0,0,dw*.434,'#0510206a','#a4d1e435',1.5);
    for(let i=0;i<96;i++){
       const p=i*Math.PI/48+a.yaw,d=i%12?.45:.436;
       line(c,[[Math.sin(p)*dw*d,Math.cos(p)*dw*d],[Math.sin(p)*dw*.469,Math.cos(p)*dw*.469]],i%12?'#dff9ff69':P.lime,i%12?1.8:3.8)
    }
    // Project contact pools through the same orthographic axes as the tyres.
    c.rotate(a.yaw);
    for(let s of [-1,1])for(let e of [-1,1]){
       const j=model.name==='Estate'?.136:.127;
       halo(c,dw*.151*s,dw*e*j*.611/.3666,dw*.118,'#050e1af1','#07122500')
    }
    c.scale(.509,1.03);
    halo(c,0,0,dw*.416,'#06101bed','#05112c00');
    c.restore();
    c.drawImage(r,cx-dw/2,cy-dh/2,dw,dh);
    Sky.enamel.letter(c,model.alias,x+18,y+26,w>530?29:24,'#fff9da','italic','left',w*.46);
    text(c,(model.name+' / '+model.tag).toUpperCase(),x+w-18,y+26,w>530?16:13.5,P.mint,'number','right',w*.51,1.4);
    c.restore();
    hit(g,'shop.view',x+53,y+12,w-106,h-21,'Turn the car a quarter turn. Drag to look around.');
    for(const i of [-1,1])small(c,g,'shop.turn.'+i,i===1?'right':'left',cx+i*(w*.5-26),y+h-27,38,i===1?'Rotate right':'Rotate left',true);
    text(c,g.touchDevice||g.l.mobile?'Drag to rotate':'Drag or use the arrow keys',cx,y+h-18,15.8,'#ddedff','bold','center',w-116)
 }
 function stats(c,a,x,y,w){
    const v=models[a.model];
    const list=[['Acceleration',null],['Corner speed',Math.round(v.corner*61.2)+' km/h'],['Boost',Math.round(v.boost*61.2)+' km/h']];
    for(let i=0;i<3;i++){
       const u=x+w*(i+.5)/3;
       if(i)line(c,[[u-w/6,y+3],[u-w/6,y+44]],'#90adca70',1);
       text(c,list[i][0],u,y+8,15.6,'#b8cfe3','bold','center',w/3-18);
       if(i===0){
          const bw=(Math.min(w/3-25,129)+4)/9,fill=9*v.gas/6.4;
          for(let j=0;j<9;j++){
             const xx=u+bw*(j-4.5),len=bw-3.39;
             rect(c,xx,y+28,len,14,1.55,'#41617b');
             if(fill>j)rect(c,xx,y+28,len*Math.min(1,fill-j),14,1.55,P.lime)
          }
       }else text(c,list[i][1],u,y+35,21.2,'#fff','number','center',w/3-18)
    }
 }
 function draw(c,g,l){
    const a=g.overlay,m=l.mobile,w=m?468:1068,h=m?816:593;
    const z=Math.min((l.W-(m?18:72))/w,(l.H-(m?22:54))/h,m?1.36:1.262);
    const x=(l.W-w*z)/2,y=(l.H-h*z)/2;
    g.hits=[];hit(g,'dismiss',0,0,l.W,l.H,'Cancel changes');
    c.fillStyle='#061427ba';c.fillRect(0,0,l.W,l.H);
    c.save();c.translate(x,y);c.scale(z,z);
    hit(g,'sheet',0,0,w,h,'Meridian Garage',true);
    Sky.enamel.window(c,0,0,w,h);
    icon(c,'car',37,35,29,P.lime);
    Sky.enamel.letter(c,'Meridian Garage',64,35,m?27:32,'#fff9da','italic','left',w-142);
    if(!m)text(c,'Change cars for this drive.',w-87,36,18.5,'#bcd3e6','regular','right',398);
    small(c,g,'shop.close','close',w-36,35,43,'Cancel changes',true);
    const sw=m?428:592;
    a.span=z*sw;
    stage(c,g,20,69,sw,m?264:405);
    stats(c,a,20,m?355:504,sw);
    const sx=m?20:641,span=w-sx-20;
    const hot=(id,j,i,lab,px,py,bw,bh)=>{
       const key='shop.'+id+'.'+i,chosen=j===i;
       Sky.enamel.button(c,px,py,bw,bh,chosen?'yellow':hover(g,key)?'blue':'navy',3,2,chosen);
       text(c,lab,px+bw*.5,py+bh*.5,17.5,chosen?P.dark:'#f2faff','bold','center',bw-11);
       hit(g,key,px,py,bw,bh,lab+(chosen?', selected':''))
    };
    const cap=(s,py,tip)=>{
       text(c,s,sx,py,15.33,P.mint,'number','left',span*.47,1.62);
       if(tip)text(c,tip,sx+span,py,16.1,'#c6ddf1','bold','right',span*.52)
    };
    const ty=m?433:87;
    cap('MODEL',ty,!m?'1 – 4':'');
    for(let i=0;i<4;i++){
       const step=(span+8)/4;
       hot('model',a.model,i,models[i].name,sx+step*i,ty+19,step-8,m?49:55)
    }
    const py=m?532:202;
    cap('PAINT',py,(a.color<0?'Factory':swatches[a.color][0])+(!m?'   /   Q  E':''));
    for(let i=0;i<8;i++){
       const k='shop.paint.'+i,cx=sx+(i+.5)*span/8,cy=py+43;
       const hot=hover(g,k),active=i===a.color;
       disk(c,cx,cy,21.2,'#0a1522',active?P.lime:hot?'white':'#84a0b685',active?2.7:1.4);
       disk(c,cx,cy,17.15,css(swatches[i][1]));
       c.save();c.beginPath();c.arc(cx,cy,13.4,Math.PI*1.095,Math.PI*1.544);c.lineWidth=2;c.strokeStyle='#ffffff89';c.stroke();c.restore();
       hit(g,k,cx-span/16,cy-24,span/8,48,swatches[i][0]+' paint'+(active?', selected':''))
    }
    const fy=m?625:315;
    cap('TRIM',fy,!m?'T':'');
    for(let i=0;i<3;i++){
       const step=(span+8)/3;
       hot('trim',a.trim,i,trims[i],sx+step*i,fy+19,step-8,m?49:54)
    }
    const by=m?733:488;
    const gap=11,cw=span*.483;
    button(c,g,'shop.camera',sx,by,cw,m?58:63,a.follow?'Follow':'First person','navy','camera',18.5,false,'Camera set to '+(a.follow?'follow':'first person')+'. Change camera (P)');
    button(c,g,'shop.drive',sx+cw+gap,by,span-cw-gap,m?58:63,'Drive','lime','right',21.4,false,'Take this car (Enter)');
    if(!m)text(c,'P changes the camera. Enter to drive.',sx+span/2,444,17.6,'#bdcee0','regular','center',span);
    else text(c,'Applies to this drive.',w/2,713,15.66,'#bdd2df','regular','center',span);
    for(const q of g.hits.slice(1)){q.x=x+z*q.x;q.y=y+z*q.y;q.w*=z;q.h*=z}
    c.restore()
 }
 return {open,key,click,draw,drag}
})();

'use strict';
// A light table, optical finder and a printable contact sheet. All six
// thumbnails are made from the player's actual photographs.
Sky.darkroom=(()=>{
 const I=Sky.ink,L=Sky.layout,D=Sky.lens;
 const {text,para,icon,disk,rect,grad,line,raise,flat,colors:P}=I;
 const tint='#ff984e',paper='#fff5da',black='#07101b',slate='#a4bbcd',light='#ecf6ff';
 const num=n=>String(n+1).padStart(2,'0');
 function imprint(img,g,title,lightCode){
    const c=img.getContext('2d'),w=img.width,h=img.height,k=Math.min(w,h)/1080;
    c.save();c.scale(k,k);
    const W=w/k,H=h/k,caption='MERIDIAN BAY     /     '+Sky.roam.lights[lightCode].toUpperCase();
    rect(c,0,0,W,H,0,grad(c,0,H-292,0,H,[[0,'#03102300'],[.53,'#06172946'],[1,'#030f20d4']]));
    I.logo(c,46,H-78,1.26);
    text(c,title,W-46,H-100,47,'white','italic','right',W-455,-1.274);
    text(c,caption,W-46,H-53,19.5,'#e0efff','bold','right',W-455,2.61);
    c.restore()
 }
 function fit(c,img,x,y,w,h,bg=black){
    const k=Math.min(w/img.width,h/img.height),rw=img.width*k,rh=img.height*k;
    if(bg)rect(c,x,y,w,h,0,bg);
    c.drawImage(img,x+(w-rw)/2,y+(h-rh)/2,rw,rh)
 }
 function corners(c,x,y,w,h,d,col,width=3){
    for(let i of [-1,1])for(let j of [-1,1]){
       const u=x+(i===1?w:0),v=y+(j===1?h:0);
       line(c,[[u-i*d,v],[u,v],[u,v-j*d]],col,width)
    }
 }
 function mask(c,l,a){
    const {W,H}=l,b=D.frame(l,a.format),{x,y,w,h}=b;
    c.fillStyle='#06101ae8';c.fillRect(0,0,W,y);c.fillRect(0,H-y,W,y);
    c.fillRect(0,y,x,h);c.fillRect(W-x,y,x,h);
    if(a.capture)fit(c,a.capture.image,x,y,w,h);
    else{
       if(a.grid)for(let i=1;i<3;i++){
          line(c,[[x+w*i/3,y],[x+w*i/3,y+h]],'#f2f8ff4b',1);
          line(c,[[x,y+h*i/3],[x+w,y+h*i/3]],'#f2f8ff4b',1)
       }
       if(a.brand){
          c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);
          imprint({width:w,height:h,getContext:()=>c},null,a.title,a.light);c.restore()
       }
    }
    rect(c,x,y,w,h,0,null,'#ffffff82',1.3);
    corners(c,x-2,y-2,w+4,h+4,Math.min(23,Math.min(h,w)*.082),a.capture?paper:light,3);
    return b
 }
 function finder(c,g,l){
    const a=g.overlay,{W,H,mobile:m,pad}=l,M=W*.5;
    const width=Math.min(W-2*pad-24,1284),x=M-width/2;
    a.title=D.place(g);
    const b=mask(c,l,a),top=m?41:52,bottom=H-(m?61:65);
    const closed=!!a.capture,album='Album  '+D.tally(g)+'/6';
    L.small(c,g,'lens.close','close',x+27,top,51,'Close camera (U)',true);
    const albumWidth=m?144:171;
    L.button(c,g,'lens.album',W-x-albumWidth,top-25,albumWidth,50,album,'navy','book',m?17.6:19,a.busy,'Open photo walk and album (P)');
    if(closed){
       const r=a.capture;
       const title=r.id!=null?(r.first?'New print':'Print updated'):'Print preview';
       text(c,title,x+75,top,m?23:27,light,'italic','left',width-albumWidth-94,-.45);
       const msg=a.fault|| (r.temporary?'Print kept for this visit':r.name);
       const span=Math.min(543,W-34);
       if(m){
          text(c,msg,M,91,19.1,a.fault?'#ffaa76':P.mint,'bold','center',span)
       }else text(c,msg,M,top,21,a.fault?'#ffaa76':P.mint,'bold','center',width*.476);
       L.button(c,g,'lens.retry',M-span/2,bottom-31,span*.432,62,'Retake','navy','loop',20,a.busy);
       L.button(c,g,'lens.save',M-span*.048,bottom-31,span*.548,62,a.saved==='frame'?'Saved PNG':'Save PNG','lime',a.saved==='frame'?'check':'camera',21,a.busy);
       if(!g.still&&g.now-r.at<.274){
          c.save();c.globalAlpha=.44*(1-L.clamp((g.now-r.at)/.274))**2;c.fillStyle='white';c.fillRect(b.x,b.y,b.w,b.h);c.restore()
       }
       return
    }
    L.hit(g,'lens.view',b.x,b.y,b.w,b.h,'Drag inside the frame to look around');
    L.button(c,g,'lens.aspect',x+64,top-25,m?83:133,50,D.ratios[a.format][0],'navy',m?'':'fullscreen',19,a.busy,'Frame shape '+D.ratios[a.format][0]+' (X)');
    L.small(c,g,'lens.grid','map',x+(m?185:239),top,50,'Rule of thirds grid (G)',true);
    if(!m)text(c,'VIEWFINDER',W-x-213,top,14.2,slate,'number','right',126,1.34);
    const item=D.find(g);
    const busy=a.busy;
    if(item&&!g.press?.moved){
       const r=Math.max(21,Math.min(item.radius*.653,Math.min(b.w,b.h)*.128));
       const y=item.y,x=item.x;
       corners(c,x-r-1,y-r-1,2*r+2,2*r+2,10,'#07132570',5.57);
       corners(c,x-r,y-r,2*r,2*r,9,P.lime,2.7)
    }else{
       disk(c,M,H*.5,3,light,'#092337c0',1.7)
    }
    const status=a.fault||(busy?'Developing print…':item?num(item.id)+'   /   '+D.walk[item.id].title:'Drag to frame a photograph');
    const y=m?94:top;
    text(c,status,M,y,m?18.4:21.2,a.fault?tint:item?P.lime:slate,'bold','center',m?width-10:width*.412);
    const gap=m?36:49,d=m?49:56;
    const left=M-(m?209:315),right=W-left;
    L.small(c,g,'lens.wide','minus',left+d*.5,bottom,d,'Zoom out (−)',true);
    L.small(c,g,'lens.tele','plus',M-gap-d*.816,bottom,d,'Zoom in (+)',true);
    const zx=(left+d/2+M-gap-d*.816)*.5;
    const zw=m?61:106;
    text(c,a.zoom.toFixed(1)+'×',zx,bottom,m?17.6:20,light,'number','center',zw);
    L.hit(g,'lens.reset',zx-zw*.5,bottom-24,zw,48,'Reset zoom and direction (0)');
    // The shutter is the only round button on the control strip.
    const hot=L.hover(g,'lens.snap')||g.held==='lens.snap';
    const radius=m?39:43;
    disk(c,M,bottom,radius,'#0a1c30',busy?slate:hot?P.lime:light,3.65);
    disk(c,M,bottom,radius-(hot?11:6),busy?slate:item?P.lime:light);
    icon(c,'camera',M,bottom,31,black,2.1);
    L.hit(g,'lens.snap',M-radius,bottom-radius,radius*2,radius*2,'Take photograph (Space)',busy,'round');
    const sx=M+gap+d*.805;
    L.small(c,g,'lens.light',a.light===2?'moon':'sun',sx,bottom,d,Sky.roam.lights[a.light]+'. Change light (T)',true);
    const bx=sx+d*.5+12;
    L.button(c,g,'lens.brand',bx,bottom-d/2,right-bx,d,a.brand?'Stamped':'Clean',a.brand?'light':'navy',m?'':'quill',m?16.8:19,busy,'Toggle e/brick imprint (B)');
    if(!m){
       text(c,a.title,x+3,bottom-11,19.6,light,'bold','left',left-x-30);
       const [,px,py]=D.ratios[a.format];
       text(c,px+' × '+py+'    /    PNG',x+3,bottom+16,15.9,slate,'number','left',left-x-30);
       text(c,a.clock?'Live sky':Sky.roam.lights[a.light],W-x-3,bottom-11,19.6,light,'bold','right',left-x-30);
       text(c,'Space to shoot     /     P for album',W-x-3,bottom+16,15.9,slate,'regular','right',left-x-30)
    }
 }
 function film(c,g,j,x,y,w,h,interactive=false){
    const pic=g.prints?.[j],subject=D.walk[j],chosen=interactive&&g.overlay.selected===j;
    const printed=!!(g.notebook.photos&(1<<j)),mark=interactive?16:22;
    const pad=interactive?9:16,t=interactive?32:51;
    const hot=interactive&&L.hover(g,'lens.select.'+j);
    const border=chosen?tint:hot?'#daeefe':'#334353';
    rect(c,x,y,w,h,6,chosen?'#302119':'#0a131c',border,chosen?2.8:1.4);
    const sx=x+pad,sy=y+pad,sh=h-pad-t,sw=w-pad*2;
    if(pic)fit(c,pic,sx,sy,sw,sh,'#02050a');
    else{
       rect(c,sx,sy,sw,sh,1,'#192632');
       I.dots(c,sx+5,sy+6,sw-10,sh-12,13,'#aecae01a');
       icon(c,subject.icon,sx+sw/2,sy+sh*.49,Math.min(sh*.485,interactive?52:86),chosen?tint:printed?P.mint:'#7191a7');
       if(!interactive||sh>114)text(c,printed?'Framed':'Find this view',sx+sw*.5,sy+sh*.843,interactive?12:20,slate,'number','center',sw-7)
    }
    const tx=x+pad+1,ty=y+h-t*.50;
    text(c,num(j),tx,ty,mark-2,tint,'number','left',35);
    text(c,subject.title,tx+mark*1.71,ty,mark,chosen?'white':paper,'bold','left',sw-mark*1.71-(printed?mark+4:1),-.18);
    if(printed)icon(c,'check',x+w-pad-mark*.5,ty,mark,P.mint,2.8);
    if(interactive)L.hit(g,'lens.select.'+j,x,y,w,h,'View '+(j+1)+'. '+subject.title+'. '+(printed?'Collected. ':'')+subject.hint)
 }
 function album(c,g,l){
    const a=g.overlay,{W,H,mobile:m}=l;
    const w=m?492:1112,h=m?846:839,k=Math.min((W-15)/w,(H-19)/h,1.22);
    const x=(W-w*k)/2,y=(H-h*k)/2;
    const locked=a.busy;
    rect(c,0,0,W,H,0,'#030815a9');
    c.save();c.translate(x,y);c.scale(k,k);
    raise(c,.41,9,34);rect(c,0,0,w,h,23,grad(c,0,0,w,h,['#1b3446','#0c1a28','#0e1a26']),'#bfd0db89',1.62);flat(c);
    L.small(c,g,'lens.back','left',48,46,50,'Back to camera',true);
    text(c,'Six views of Meridian',89,46,m?27:35,paper,'italic','left',w-(m?211:320),-.81);
    const tally=D.tally(g);
    text(c,tally+' / 6'+(m?'':'   COLLECTED'),w-28,47,m?22:18,P.mint,'number','right',m?94:202,.85);
    const cols=m?2:3,gap=m?12:18,pad=m?17:28,top=m?93:96,bh=m?157:237;
    const bw=(w-pad*2-gap*(cols-1))/cols;
    for(let i=0;i<6;i++)film(c,g,i,pad+i%cols*(bw+gap),top+Math.floor(i/cols)*(bh+gap),bw,bh,true);
    const ty=m?606:615,subject=D.walk[a.selected]||D.walk[0],span=m?w-pad*2:w-504;
    text(c,subject.place,pad+2,ty+12,15,tint,'number','left',span,1.23);
    para(c,subject.hint,pad+2,ty+43,span,m?19.5:21,light,'regular',m?24.6:27,3);
    const action=m?h-121:h-168;
    if(!m){
       line(c,[[w-442,ty],[w-442,h-35]],'#fff4dc29',1.2);
       text(c,'CONTACT PRINT    /    PNG',w-399,ty+13,15.4,slate,'number','left',341,1.6)
    }
    const xx=m?pad:w-399,sw=m?w-2*pad:369,cell=(sw-10)/2;
    L.button(c,g,'lens.backToShot',xx,action,cell,56,'Camera','navy','camera',19,locked,'Return to camera');
    const any=g.prints?.some(Boolean);
    L.button(c,g,'lens.print',xx+cell+10,action,cell,56,a.saved==='sheet'?'Saved PNG':'Save sheet',any?'lime':'navy','book',m?19:17.6,!any||locked,'Save contact sheet as a PNG (K)');
    const note=a.fault||(tally===6?'Six of six. The collection is complete.':'Tap a frame for a clue. Prints stay on this device.');
    text(c,note,xx+sw/2,action+84,m?15.8:15.3,a.fault?tint:slate,'regular','center',sw);
    for(const q of g.hits){q.x=q.x*k+x;q.y=q.y*k+y;q.w*=k;q.h*=k}
    c.restore()
 }
 function sheet(g){
    const w=1800,h=1200,img=Sky.canvas(w,h),c=img.getContext('2d');
    c.imageSmoothingQuality='high';c.lineJoin=c.lineCap='round';
    rect(c,0,0,w,h,0,'#091520');rect(c,24,24,w-48,h-48,11,null,'#bfd6e23a',2);
    text(c,'Six views of Meridian',68,88,63,paper,'italic','left',975,-2.2);
    text(c,'FIELD NOTES     /     CONTACT PRINT',w-68,86,25,tint,'number','right',645,3);
    for(const y of [149,1037]){
       line(c,[[61,y],[w-61,y]],'#e3f1fe4a',1.63);
       for(let i=0;i<51;i++)rect(c,60+i*(w-146)/50,y-7,24,14,2,'#5d7785')
    }
    for(let i=0;i<6;i++)film(c,g,i,62+i%3*566,185+Math.floor(i/3)*422,544,399);
    I.logo(c,67,h-85,1.33);
    text(c,'MERIDIAN BAY    /    '+D.tally(g)+' OF 6',w-66,h-88,25,light,'number','right',786,2.75);
    return img
 }
 function draw(c,g,l){
    if(g.overlay.album)album(c,g,l);
    else finder(c,g,l)
 }
 return {draw,sheet,imprint}
})();

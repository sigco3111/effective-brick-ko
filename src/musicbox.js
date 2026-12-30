'use strict';
// Pier Orchestra. Each letter leaves a physical instrument on another pier.
// The toy, its addressee and its arrangement all come from the saved shelf.
Sky.musicbox=(()=>{
 const B=Sky.postbag,L=Sky.layout,G=Sky.game,Z=Sky.enamel,I=Sky.ink,M=Sky.mesh;
 const {rect,text,disk,line,icon}=I,{button,small,hit}=L;
 const {sin,cos,tau}=M;
 const range=[0,1,2,3,4,5];
 const clamp=x=>Math.max(0,Math.min(1,x));
 const step=x=>clamp(x)**2*(3-2*clamp(x));
 const seats=p=>range.filter(i=>B.gifts[B.parcel(p,i)]);
 const note=k=>'CDEFGABC'[+k-1],pitch=k=>[60,62,64,65,67,69,71,72][+k-1];
 const times=[.197,.576,1.041,1.422],span=2.39;
 // A piano, the wooden bus, Oat's bakery, the two flowers, two little
 // lights, a ship's bell, the clock and Sundae's three souvenirs.
 const reeds=[
    ['felt',12,1.35],['thumb',-12,.57],['wood',0,.48],['wire',0,1.1],
    ['bell',12,1.16],['wire',12,1.21],['thumb',12,.91],['rim',12,.63],
    ['bell',0,1.51],['wood',12,.44],['rim',0,.68],['felt',0,1.28],['wire',-12,1.39]
 ];
 function score(kind,hit){
    const match=/^box([0-9abc]{1,6})\.([1-8]{4})\.([0-4])$/.exec(kind);
    if(!match)return;
    const [_,voices,phrase,one]=match,count=voices.length;
    const tap=+one;
    if(!tap)for(let i=0;i<3;i++)hit(i*.052,63+i%2*5,'wood',.048-i*.008,.079,-.08+.07*i,.031);
    // The nearest toy plays straight through. The others enter in pairs,
    // on the spaces between the teeth and an octave under the last pin.
    for(let i=0;i<count;i++){
       const id=parseInt(voices[i],16),[sound,octave,decay]=reeds[id];
       const pan=i?(i%2?-1:1)*(.174+.063*i):0;
       for(let j=0;j<4;j++){
          if(tap&&tap!==j+1)continue;
          if(!tap&&i>1&&j!==3&&(j+i)%2)continue;
          const root=pitch(phrase[j]),upper=i===2||i===4;
          const m=root+(i===0?octave:upper?12:i===1?-12:0);
          const start=tap?i*.008:times[j]+(!i?0:j===3?.026*i:.016*i+.017*(i%2));
          const amount=i===0?.167:Math.min(.093,.195/(count-1));
          hit(start,m,sound,amount*(j===3?1:.887),decay,pan,.22);
          if(!tap&&id===7&&i===0&&j===3)
             for(let k of [1,2])hit(start+.101*k,m-12,'rim',.073/k,.272,.19,.12)
       }
    }
 }
 function available(g){
    if(!g.trip||g.trip.duet||!g.post||g.delivery||g.pending)return -1;
    const i=Sky.letters.near(g);
    return i>=0&&B.gifts[B.parcel(g.post,i)]?i:-1
 }
 function target(g,cam,dir){
    const i=available(g);if(i<0||!cam.eye)return false;
    const p=Sky.quay.piers[i];
    const u=[p.x-.407*p.d,.391,p.z+.477*p.d].map((v,k)=>v-cam.eye[k]);
    const t=M.dot(dir,u)/M.dot(dir,dir);
    if(t<.01||t>2.84||Math.hypot(...u.map((v,k)=>v-t*dir[k]))>.158)return false;
    return {title:'Wind up '+B.giftLabel(B.parcel(g.post,i)),run:()=>open(g)}
 }
 function describe(g,a){
    const who=B.person(a.pier),gift=B.giftLabel(B.parcel(g.post,a.pier));
    a.label='Pier Orchestra. '+gift+' for '+who+'. '+B.thanks(g.post,a.pier)+' '+
       (g.tune?'Your tune':'The 12:12')+'. '+a.theme.split('').map(note).join(' ')+'. Space winds the toy. Use 1 to 4 to play the pins. '+
       (a.list.length>1?'Left and right change piers. A plays all '+a.list.length+' piers. ':'')+
       (g.tune?'B makes a record. ':'')+(a.teach?'Z visits the piano. ':'')+'Escape returns to the pier.'
 }
 function play(g,a,all=false,tap=0){
    const list=[a.pier,...(all?a.list.filter(i=>i!==a.pier):[])];
    const cmd=list.map(i=>B.parcel(g.post,i).toString(16)).join('');
    // Catch the turntable at its current angle if a pin is pressed mid-spin.
    if(a.running&&!g.still){
       const hold=state(g,a).wind;
       a.yaw=(a.yaw+tau*hold)%tau
    }
    a.tap=tap;a.all=!!all;a.start=g.now;a.running=true;
    G.cue(g,'box'+cmd+'.'+a.theme+'.'+tap);
    return true
 }
 function open(g,returnTo=null){
    const near=available(g);if(near<0||g.overlay)return false;
    const list=seats(g.post),pier=list.includes(returnTo)?returnTo:near;
    const a={kind:'musicbox',list,pier,theme:g.tune||'1212',teach:g.s.slots.includes(12),yaw:0};
    describe(g,a);Sky.options.push(g,a);
    return play(g,a)
 }
 function stop(g){
    G.cue(g,'boxOff');
    return Sky.options.close(g)
 }
 function click(g,id){
    const a=g.overlay;if(a?.kind!=='musicbox')return false;
    if(id==='dismiss'||id==='box.close')return stop(g);
    if(id==='box.sound'){
       g.mute=!g.mute;Sky.options.refresh(g);
       if(!g.mute)play(g,a,a.all);
       return true
    }
    if(available(g)<0)return stop(g);
    if(id==='box.disc'&&g.tune){
       if(!g.wire.record)return false;
       stop(g);
       if(!Sky.club.open(g,true)||!Sky.club.jukebox(g))return Sky.options.push(g,a);
       g.overlay.boxGuest=a;
       return Sky.jukebox.sideB(g,true)
    }
    if(id==='box.teach'&&a.teach){
       const pier=a.pier;
       stop(g);
       if(Sky.duet.open(g,true)){g.trip.duet.pier=pier;return true}
       return open(g,pier)
    }
    if(id==='box.wind'||id==='box.stage')return play(g,a);
    if(id==='box.all'&&a.list.length>1)return play(g,a,true);
    if(/^box\.note[1-4]$/.test(id))return play(g,a,a.all,+id.slice(-1));
    if((id==='box.prev'||id==='box.next')&&a.list.length>1){
       a.pier=a.list[(a.list.indexOf(a.pier)+(id==='box.next'?1:-1)+a.list.length)%a.list.length];
       a.running=false;a.yaw=0;describe(g,a);return play(g,a)
    }
    return false
 }
 function key(g,k){
    k=k.toLowerCase();
    const action={escape:'close',m:'sound',b:'disc',z:'teach',' ':'wind',enter:'wind',arrowleft:'prev',arrowright:'next',a:'all'}[k];
    return /^[1-4]$/.test(k)?click(g,'box.note'+k):action?click(g,'box.'+action):false
 }
 function drag(g,p,dx,dy){
    const a=g.overlay;
    if(a?.kind!=='musicbox'||!p||p.id!=='box.stage'||Math.hypot(dx,dy)<4&&!p.moved)return;
    if(!p.moved){p.moved=true;p.yaw=a.yaw}
    a.yaw=(p.yaw-dx/(a.scale||1)*.028)%tau
 }
 function state(g,a){
    const t=g.now-a.start;
    a.running=t<(a.tap?.462:span);
    const j=a.tap?a.tap-1:times.findLastIndex(u=>t>=u);
    const age=j<0?10:t-(a.tap?0:times[j]);
    const beat=age<.323?1-step(age/.323):0;
    const wind=g.still||a.tap?0:step((t-.08)/2.11);
    return {t,wind,beat,j,lit:j>=0&&beat>.02,spin:-.421+a.yaw+tau*wind}
 }
 // An orthographic toy stage uses the gift mesh directly. Fit from the
 // swept radius rather than the current bearing, so it can't breathe when
 // the player turns the base. Cache only the most recent angles.
 const frames=new Map(),models=new Map();
 function model(id){
    if(!models.has(id)){
       const m=new M.Mesh();Sky.quay.miniature(m,id);
       const data=m.finish();
       let radius=0,high=0;
       for(let j=0;j<data.length;j+=10)for(let k=j;k<j+9;k+=3){
          radius=Math.max(radius,Math.hypot(data[k],data[k+2]));
          high=Math.max(high,data[k+1])
       }
       const len=Math.max(radius*2.35,(high*.933+radius*.73)*1.478);
       models.set(id,{data,len,high})
    }
    return models.get(id)
 }
 function cell(id,angle){
    const n=72,q=(Math.round(angle/tau*n)%n+n)%n,key=id*n+q;
    if(frames.has(key))return frames.get(key);
    const {data,len,high}=model(id);
    const c=Sky.raster.view(384,296,len,Math.PI+q*tau/n,.345,[0,high*.5,0]);
    const dest=Sky.raster.make(c,[data],{ao:true,shadow:224,focus:[0,high*.5,0],lightSpan:len*1.27});
    const entry={canvas:dest.canvas,base:c.proj([0,0,0])[1]};
    if(frames.size>=23)frames.delete(frames.keys().next().value);
    frames.set(key,entry);return entry
 }
 const navy='#190f30',ink='#141b43',cream='#fff3bf',amber='#ffca49',ruby='#bd2937';
 function oval(c,x,y,rx,ry,fill){
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill()
 }
 function star(c,x,y,r,color){
    I.poly(c,[[-1,0],[-.19,-.21],[0,-1.46],[.19,-.21],[1,0],[.19,.21],[0,1.46],[-.19,.21]].map(([u,v])=>[x+u*r,y+v*r]),color)
 }
 // Bring the actual owners down for a curtain call. Each one gets a
 // separate step, a different entrance beat and the light of their pier.
 function concert(c,m,a,q,mid,still){
    const count=a.list.length,all=count===6;
    const colors=['#ff84a6','#ffcb60','#95ea8e','#fcb560','#94d6ff','#df91f4'];
    for(let j=0;j<count;j++){
       const i=a.list[j],side=j%2?1:-1,row=Math.floor(j/2);
       const x=mid+side*((m?76:132)+row*(m?37:57));
       const y=374-row*(m?11:14),w=m?37:58,H=m?53:79;
       const hop=still||!q.lit?0:q.beat*(j%3===(q.j+1)%3?11:5);
       oval(c,x,y,w*.59,7,navy);oval(c,x,y-2,w*.56,5,colors[i]);
       oval(c,x,y-3,w*.42,3,'#64334c');
       const mode=q.lit?((j+q.j)%3===2?'wave':'dance'):a.pier===i?'wave':'idle';
       Sky.puppets.draw(c,x,y-1-hop,H,B.host(i),mode,still?0:(j+q.j+2)%4,0,side===1);
       if(a.pier===i||q.lit&&q.j===j%4)star(c,x-12*side,y-H-2-hop,5,cream)
    }
    if(all){
       for(let k=0;k<18;k++){
          const p=(k*.481+q.wind)%1,x=mid+(k%2?1:-1)*((m?68:108)+(k*35%(m?86:129)));
          const y=143+p*137;
          if(k%3)rect(c,x,y,3,5,0,colors[k%6]);
          else star(c,x,y,4,cream)
       }
    }
 }
 function stage(c,w,m,a,q,id,still){
    const x=16,y=71,h=315,W=w-32,mid=w/2;
    rect(c,x-2,y-2,W+4,h+4,11,navy);
    rect(c,x,y,W,h,9,Z.grad(c,x,y,W,h,['#fff0aa','#ee9134','#90382a','#faca68']));
    c.save();c.beginPath();c.rect(x+6,y+6,W-12,h-12);c.clip();
    rect(c,x,y,W,h,7,Z.grad(c,x,y,W,h,['#271649','#273576','#3a68ab','#ea9690','#ecb764'],22));
    // A little painted night set. The ferry passes behind the turntable.
    const rng=M.rng(7731);
    for(let j=0;j<58;j++){
       const u=x+12+rng()*(W-24),v=y+29+rng()*(h*.584),r=rng()*3;
       if(j%4)disk(c,u,v,.58+r*.276,'#fff2cd');
       else star(c,u,v,1.7+r,still||!q.lit||j%3?'#ffe279':'#fffbe8')
    }
    const moon=x+W*.238;
    disk(c,moon,157,21,'#ffedad');disk(c,moon+9,150,19,'#2c387a');
    for(let j=0;j<32;j++){
       const u=x+W*j/32,H=9+Math.floor(rng()*68),v=316-H;
       rect(c,u,v,W/32+2,H,0,j%3?'#293767':'#172b5d');
       if(j%4===1){rect(c,u+3,v-7,W/32-5,7,0,ink);rect(c,u+5,v-17,2,11,0,ink);disk(c,u+6,v-17,1.6,'#ff635e')}
       for(let n=0;n<Math.floor(H/8);n++)if(rng()>.38)rect(c,u+4,v+n*8+3,3,4,0,rng()<.5?'#ffdc97':'#79bbed')
    }
    rect(c,x,314,W,69,0,'#153761');
    for(let j=0;j<99;j++)rect(c,x+rng()*W,315+rng()*64,3+10*rng(),2,0,rng()>.8?'#e2ae72':'#286092');
    const ferry=x+W*(.021+q.wind*.946);
    I.poly(c,[[ferry-22,321],[ferry+21,321],[ferry+16,328],[ferry-15,328]],ink);
    rect(c,ferry-13,312,26,8,0,cream);rect(c,ferry+4,306,4,7,0,ruby);
    for(let j=-1;j<=1;j++)rect(c,ferry-2+j*7,314,4,4,0,ink);
    // Two scalloped curtains with gold piping and tassel ties.
    for(const s of [-1,1]){
       c.save();c.translate(mid+s*W/2,y);c.scale(-s*(m?.72:1.17),1);
       for(let j=0;j<4;j++){
          const u=103-j*19;
          c.beginPath();c.moveTo(-2,-4);c.lineTo(u,-4);
          c.bezierCurveTo(u-2,32,43-j*4,91,34-j*6,134);
          c.bezierCurveTo(26-j*3,173,64-j*12,245,65-j*11,314);
          c.lineTo(-3,314);c.closePath();
          c.fillStyle=['#591632','#db3944','#8c1936','#b02137'][j];c.fill();
          c.lineWidth=4;c.strokeStyle=j===1?'#f15c4a':j?'#7f1d34':'#f9ad58';c.stroke()
       }
       line(c,[[3,145],[36,132],[45,159]],'#761f31',10);
       line(c,[[3,142],[36,129],[46,159]],'#ffcd56',6);
       line(c,[[6,139],[36,128]],'#fff5b1',2);
       I.poly(c,[[46,150],[37,177],[57,173]],amber,'#852a28',2);
       disk(c,46,153,5,'#ffe68b');
       c.restore()
    }
    for(let j=-8;j<=8;j++){
       const u=j*W/18,y0=83+7*(1-Math.abs(j/8));
       disk(c,mid+u,y0,5.1,'#58202d');disk(c,mid+u,y0,3.61,j%4===q.j&&q.lit?'white':'#ffdf72')
    }
    Z.letter(c,a.all?a.list.length===6?'Six piers, one band!':'The waterfront band':B.giftLabel(id),mid,119,m?23:26,cream,'italic','center',m?281:475,2.5);
    const width=m?244:288,base=332;
    oval(c,mid,368,width*.589,18,'#111834');
    rect(c,mid-width/2,base+2,width,31,4,'#75212a');
    oval(c,mid,base+31,width*.5,11,'#922a33');
    for(let j=0;j<=1;j++){
       oval(c,mid,base+7+20*j,width*.51,15,'#ffbb5d');
       oval(c,mid,base+3+20*j,width*.51,15,'#b33839')
    }
    for(let j=-5;j<=5;j++){
       const u=j*.188;
       const x=mid+u*width*.5,y=base+25+10*Math.sqrt(1-u*u);
       disk(c,x,y,4,'#7a212b');disk(c,x,y-1,2.86,j===q.j*3-4&&q.lit?'white':'#ffe595')
    }
    oval(c,mid,base+2,width*.528,19,navy);
    oval(c,mid,base-1,width*.527,19,'#ffc956');
    oval(c,mid,base-2,width*.496,16,'#83362d');
    oval(c,mid,base-2,width*.35,12,'#3e1927');
    // The butterfly key turns with the four pins.
    c.save();c.translate(mid+width*.5+2,base+16);
    line(c,[[0,0],[25,0]],navy,9);line(c,[[0,0],[25,0]],'#e48529',6);
    line(c,[[1,-2],[23,-2]],'#fff89b',2);
    c.translate(26,0);c.scale(1,.28+.72*Math.abs(cos(q.wind*3*tau)));
    for(let j of [-1,1]){
       oval(c,0,j*10,9,13,navy);oval(c,0,j*10,7,11,'#ffce42');
       oval(c,1,j*11,3.3,5,navy);disk(c,-3,j*15,1.6,'#fff9bc')
    }
    disk(c,0,0,5,'#ef9d27');c.restore();
    const v=cell(id,q.spin),s=(m?259:278)/384;
    const lift=still?0:6*q.beat+5*sin(q.wind*Math.PI);
    c.save();c.translate(mid,base-lift);
    if(!still)c.rotate((q.j%2?1:-1)*q.beat*.064);
    c.scale(s,s);c.drawImage(v.canvas,-192,-v.base);c.restore();
    if(q.lit&&!still){
       for(let j=0;j<6;j++){
          const dir=j%2?1:-1,x=mid+dir*((m?73:118)+14*(j%3)+16*(1-q.beat));
          star(c,x,284-(1-q.beat)*33-j*19,(j%3?4:7)*q.beat+1,j%3?cream:amber)
       }
    }
    if(a.all)concert(c,m,a,q,mid,still);
    c.restore()
 }
 function draw(c,g,l){
    const a=g.overlay,m=l.mobile,id=B.parcel(g.post,a.pier),q=state(g,a);
    const w=m?438:722,h=m?686:638,mid=w/2;
    const s=Math.min((l.W-(m?18:36))/w,(l.H-(m?23:51))/h,m?1.34:1.225);
    const x=(l.W-w*s)/2,y=(l.H-h*s)/2;
    a.scale=s;g.hits=[];hit(g,'dismiss',0,0,l.W,l.H,'Back to pier');
    c.save();rect(c,0,0,l.W,l.H,0,'#050f2c9d');
    c.translate(x,y);c.scale(s,s);
    hit(g,'box.frame',0,0,w,h,a.label,true);
    Z.window(c,0,0,w,h,'deep');
    icon(c,'music',41,35,33,amber);Z.letter(c,'Pier Orchestra',68,36,m?24:31,cream,'italic','left',w-(g.tune?300:186));
    if(g.tune)button(c,g,'box.disc',w-(m?219:272),14,m?91:145,44,'Side B','light',m?'':'music',m?17.3:20,false,'Make a record with the toys on your piers (B)',m?'':'B');
    small(c,g,'box.sound',g.mute?'mute':'sound',w-91,35,44,g.mute?'Unmute (M)':'Mute (M)',true);
    small(c,g,'box.close','close',w-35,35,44,'Back to the pier (Esc)',true);
    stage(c,w,m,a,q,id,g.still);
    hit(g,'box.stage',20,76,w-40,303,'Spin the toy or tap to wind it up');
    const many=a.list.length>1;
    if(many){
       for(let i of [0,1]){
          const n=i?'next':'prev',name=i?'Next':'Previous';
          small(c,g,'box.'+n,i?'right':'left',i?w-45:45,237,46,name+' gift',true)
       }
    }
    const left=m?17:65,top=398,bw=(w-2*left-21)/4,kh=m?61:56;
    for(let j=0;j<4;j++){
       const px=left+j*(bw+7),k=a.theme[j],down=q.j===j&&q.lit;
       const py=top+(down?4:0),code='box.note'+(j+1);
       const active=L.hover(g,code)||g.held===code||down;
       const fg=Sky.pixel.panel(c,px,py,bw,kh-(down?4:0),active?down?'yellow':'mint':'paper',5,2.1,down);
       text(c,note(k)+(k==='8'?'′':''),px+bw/2,top+kh/2+(down?2:-2),30,fg,'bold','center',bw-39);
       text(c,String(j+1),px+17,py+17,14.6,'#90522c','number','center',17);
       hit(g,code,px,top,bw,kh,'Play '+note(k)+' ('+(j+1)+')')
    }
    const ty=top+kh+11,th=m?119:79;
    Z.inset(c,17,ty,w-34,th,'well');
    const portrait=m?64:70;
    const yy=ty+th/2-(m?14:0);
    Sky.puppets.head(c,63,yy-(g.still?0:q.beat*3),portrait,B.host(a.pier),q.lit);
    const title=B.person(a.pier)+'    /    '+(a.all?'All '+a.list.length+' piers':g.tune?'Your tune':'The 12:12');
    text(c,title.toUpperCase(),110,yy-16,15.5,'#8cffe3','number','left',w-156,.84);
    text(c,'“'+B.thanks(g.post,a.pier)+'”',110,yy+11,m?18.9:22,cream,'bold','left',w-150);
    if(many||m){
       const address=many?(a.list.indexOf(a.pier)+1)+' / '+a.list.length:'';
       if(!m)text(c,address,w-45,yy-16,17,'#ffe090','number','right',100);
       else text(c,many?'Gift '+address+'    ·    Swipe to spin':'Swipe to spin the toy',mid,ty+th-19,16,'#b9e4ff','bold','center',w-65)
    }
    const opts=[['box.wind','Wind up','lime','music','Space']];
    if(many)opts.push(['box.all','All piers','light','bell','A']);
    if(a.teach)opts.push(['box.teach','Piano','blue','music','Z']);
    const b=(w-34-(opts.length-1)*10)/opts.length;
    for(let k=0;k<opts.length;k++){
       const [cmd,label,color,ic,key]=opts[k];
       button(c,g,cmd,17+k*(b+10),ty+th+12,b,h-ty-th-30,label,color,b<138?'':ic,m?19.1:21.3,false,
          (cmd==='box.teach'?'Set the tune with Echo':label)+' ('+key+')',m?'':key)
    }
    for(let j=1;j<g.hits.length;j++){
       const b=g.hits[j];b.x=x+s*b.x;b.y=y+s*b.y;b.w*=s;b.h*=s
    }
    c.restore()
 }
 return {open,click,key,drag,target,available,score,state,cell,draw,seats,timbre:id=>reeds[id]}
})();

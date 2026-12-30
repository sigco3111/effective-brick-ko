'use strict';
// Mail from the bay. Every screen uses the same cut paper, little enamel
// switches and perforated stamps. No art is downloaded or rasterized at boot.
Sky.mailbox=(()=>{
 const B=Sky.postbag,T=Sky.letters,L=Sky.layout,R=Sky.rules,Z=Sky.enamel,I=Sky.ink,X=Sky.pixel,P=Sky.puppets;
 const {text,icon,para}=I,{hit,button,small}=L,{letter}=Z;
 const ink='#211e48',indigo='#243874',marine='#14618a',cream='#fffad6',buff='#fff0aa',coral='#ad3d42',mint='#98ffe4';
 const tones=[['#db547b','#99367c'],['#ffb745','#b84725'],['#63cb91','#168772'],['#66ceef','#2455a1'],['#7193d9','#43328a'],['#f3817d','#b52f59']];
 const tone=i=>tones[i]||tones[0],num=n=>('0'+(n+1)).slice(-2);
 const hot=(g,id)=>id===g.hover||id===g.focus;
 function inkbox(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function stripe(c,x,y,w){
    for(let a=0;a<w-11;a+=21){
       const color=(a/21)%2?'#2c77be':'#ea5b45';
       for(let j=0;j<3;j++)inkbox(c,x+a+4-j*2,y+j*2,10,2,color)
    }
 }
 function paper(c,x,y,w,h){
    X.fill(c,x-1,y-1,w+2,h+4,'#12133f',10);
    X.fill(c,x,y,w,h+1,'#bd7353',9);
    X.fill(c,x,y,w,h-3,'#ffd894',9);
    X.fill(c,x,y,w,h-7,Z.grad(c,x,y,w,h,['#ffffee','#fffae1','#fff3ce','#ffebba','#ffde9a'],32),9);
    stripe(c,x+9,y+6,w-14);stripe(c,x+9,y+h-18,w-14)
 }
 // Perforations and the two colors of the stamp are cut on an integer grid.
 function stamp(c,x,y,w,i,k=-1,tilt=0){
    const hue=tone(i);
    const sheet=X.sprite('bay stamp '+i,32,36,p=>{
       p.box(1,1,30,34,'#fffdea');
       for(let a=1;a<32;a+=4){p.box(a,0,2,2,'#fffdea');p.box(a,34,2,2,'#fffdea')}
       for(let a=2;a<35;a+=4){p.box(0,a,2,2,'#fffdea');p.box(30,a,2,2,'#fffdea')}
       p.box(3,3,26,30,hue[1]);p.box(4,4,24,22,hue[0]);
       for(let j=0;j<6;j++)p.box(4,19+2*j,24,1,hue[1]);
       p.box(6,6,5,1,'#fff2ae');p.box(6,7,1,3,'#fff2ae')
    });
    c.save();c.translate(x,y);c.rotate(tilt);
    const h=w*36/32;
    inkbox(c,-w*.47,-h*.41,w*.98,h*.945,'#31163370');
    X.image(c,sheet,-w/2,-h/2,w,h);
    icon(c,k<0?B.stories[i].icon:B.choice(k).icon,0,-w*.078,w*.63,cream);
    text(c,k<0?'BAY  '+num(i):'MB  '+num(k),0,w*.357,w*.205,cream,'number','center',w*.69);
    c.restore()
 }
 function cancel(c,x,y,w){
    c.save();c.translate(x,y);c.rotate(-.13);c.scale(w/100,w/100);c.globalAlpha=.67;
    const col='#35537f';
    for(let i=0;i<4;i++){
       c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(23,-10+6*i);
       c.bezierCurveTo(36,-5+6*i,42,-18+6*i,61,-11+6*i);c.stroke()
    }
    I.disk(c,0,0,25,null,col,2.2);I.disk(c,0,0,21,null,col,1);
    text(c,'BAY',0,-6,11,col,'number','center',31,1);
    text(c,'88',0,7,13,col,'number','center',26);
    c.restore()
 }
 function photo(c,g,x,y,w,h,i,k,short){
    const a=g.overlay,reply=k>=0,t=g.still?0:g.now-a.time;
    c.save();c.translate(x+w/2,y+h/2);c.rotate(short?-.009:-.042);
    x=-w/2;y=-h/2;
    inkbox(c,x+2,y+5,w,h,'#79373150');inkbox(c,x-1,y-1,w+2,h+2,'#c88356');inkbox(c,x,y,w,h,'#fffcef');
    const caption=short?0:37,pad=short?5:8,H=h-pad*2-caption;
    c.save();c.beginPath();c.rect(x+pad,y+pad,w-pad*2,H);c.clip();
    if(reply)Sky.souvenirs.photo(c,g.post,k,x+pad,y+pad,w-pad*2,H);
    else Sky.posters.draw(c,B.stories[i].art,x+pad,y+pad,w-pad*2,H);
    const fx=x+w*(short?.199:.31),fy=y+pad+H;
    const f=Z.grad(c,fx,fy,0,-H*.36,['#28105188','#18396900']);
    inkbox(c,x+pad,fy-H*.36,w-pad*2,H*.36,f);
    P.draw(c,fx,fy+H*.105,Math.min(H*1.14,w*.79),B.host(i),reply?'heart':'wave',g.still?1:reply?t*1.74:t%2.61<.231?0:1,0,true);
    c.restore();
    if(!short){
       const place=reply?R.spots[Sky.quay.piers[i].n].name+'  /  '+B.person(i)+'’s pier':
          ['Club 88','Mill House','Glasshouse','Sun Chamber','Tideglass Abbey','Bayfront Wheel'][i];
       text(c,place,x+w/2,h/2-25,23,indigo,'italic','center',w-23);
       c.save();c.translate(w*.08,y+2);c.rotate(.17);inkbox(c,-38,-9,76,18,'#ead290be');
       inkbox(c,-36,-7,72,2,'#fff7ce94');c.restore()
    }
    if(short||reply){
       const d=short?62:69,xx=w/2-(short?35:29),yy=y+(short?35:34);
       const size=g.still?1:1+.09*Math.sin(Math.min(1,t*3)*Math.PI);
       stamp(c,xx,yy,d*size,i,k,.12);
       cancel(c,xx-60,yy+12,short?76:95)
    }
    c.restore()
 }
 function page(c,g,m,W,reply){
    const p=g.post,a=g.overlay,i=a.i,k=reply?a.k:-1,v=B.stories[i];
    const x=m?12:20,y=m?67:75,w=W-x*2,h=m?339:278;
    paper(c,x,y,w,h);
    photo(c,g,x+(m?12:22),y+(m?18:31),m?w-24:305,m?120:211,i,k,m);
    const tx=x+(m?16:351),ty=y+(m?161:41),tw=x+w-tx-(m?16:24);
    if(!m){
       for(let t=0;t<23;t++)inkbox(c,tx-17,y+26+t*10,2,5,'#96535644');
       if(!reply){stamp(c,x+w-55,y+55,56,i,-1,.14);cancel(c,x+w-110,y+62,72)}
    }
    const span=!m&&!reply?tw-128:tw;
    text(c,(reply?'REPLY FROM ':'FROM ')+v.lead.toUpperCase()+(reply&&a.fresh?'    +2 TICKETS':''),tx,ty,m?14:16,reply?coral:marine,'number','left',span,.97);
    text(c,reply?B.choice(k).place:v.title,tx,ty+(m?29:37),m?26:32,ink,'italic','left',span);
    const start=ty+(m?60:83),n=m?4:5,step=m?23.7:25.25;
    for(let j=0;j<n;j++)inkbox(c,tx,start+step*j+step*.51,tw,1.25,'#a0654650');
    para(c,reply?B.reply(p,k):B.note(p,i),tx,start,tw,m?19.75:21,ink,'regular',step,n)
 }
 function choice(c,g,m,k,x,y,w,h,hi){
    const a=g.overlay,id='letters.go.'+k,i=B.owner(k),b=B.choice(k),pin=g.post.active===k;
    const seen=g.post.marks[k],spot=T.existing(g,k),built=spot>=0,can=T.enabled(g);
    const pressed=can&&g.held===id,active=can&&(hot(g,id)||hi),theme=!can?'off':active?'yellow':'navy';
    const title=built?'Visit '+T.targets[i]:b.title;
    const task=built?R.spots[spot].name+'   /   '+b.inside+' inside.':b.task;
    const extra=(pin?'Pinned. ':'')+(seen?'Already in album. ':'');
    const fg=Z.button(c,x,y,w,h,theme,5,2.42,pressed);
    hit(g,id,x,y,w,h,(k%2+1)+'. '+title+'. '+extra+task,!can);
    if(pressed)y+=3;
    const cy=y+h*.5-2,ix=m?39:46,tx=x+ix*2-2,tw=w-ix*2-(m?31:37);
    X.fill(c,x+12,cy-ix*.737,ix*1.431,ix*1.431,active?'#fc722b':'#0d184d',10);
    X.fill(c,x+14,cy-ix*.737+2,ix*1.431-4,ix*1.431-5,active?'#fff5bb':'#365ca2',8);
    icon(c,b.icon,x+ix+1,cy-1,ix*1.07);
    if(seen||pin)icon(c,pin?'pin':'star',x+ix+19,cy+19,23);
    const heads=active?text:letter;
    heads(c,title,tx,cy-(m?22:26),m?21.4:23.8,fg,'italic','left',tw,active?0:2);
    para(c,task,tx,cy+(m?4:5),tw,m?17.55:18.7,active?'#472338':'#ddecff','regular',m?19.2:21,2);
    if(m)icon(c,'right',x+w-21,cy,18,fg);
    else Z.keycap(c,x+w-26,cy-15,String(1+k%2),active,26)
 }
 function letterActions(c,g,m,w,h){
    const a=g.overlay,p=g.post,i=a.i,k0=2*i;
    const picked=B.latest(p,i),active=B.owner(p.active)===i;
    const pad=m?13:20,left=m?414:361,bw=m?w-pad*2:(w-pad*2-11)/2;
    const ok=T.enabled(g);
    const both=p.marks[k0]&&p.marks[k0+1];
    const hint=!ok?'Start a city to answer this letter':active?'Pinned    /    '+(p.active&1?'Tap to retry':T.hint(g,p.active)):
       both?'Try either route again':picked>=0?'Try the other route for a second stamp':'Pick a route to change the waterfront';
    letter(c,hint,w/2,left+(m?17:18),m?17:19,buff,'bold','center',w-35,1.9);
    const hover=g.hover?.startsWith('letters.go.')||g.focus?.startsWith('letters.go.');
    for(let n=0;n<2;n++)choice(c,g,m,k0+n,pad+(m?0:n*(bw+11)),left+(m?37+n*102:40),bw,m?95:116,!hover&&a.pick===n);
    const y=h-(m?61:66);
    if(picked>=0||active){
       const x=pad,both=active&&picked>=0,buttonW=both?(w-2*pad-9)/2:w-pad*2;
       if(active)button(c,g,'letters.cancel',x,y,buttonW,46,'Unpin letter','navy','pin',18);
       if(picked>=0)button(c,g,'letters.stamp.'+picked,both?x+buttonW+9:x,y,buttonW,46,'Read reply','navy','letter',18)
    }else{
       Z.inset(c,pad,y,w-2*pad,46,'base');
       icon(c,'ticket',pad+30,y+21,27);
       text(c,'2 tickets and a favor on your first reply',w/2+15,y+22,m?16:19,'#ffd579','bold','center',w-2*pad-72)
    }
 }
 function receipt(c,g,m,w,h){
    const p=g.post,a=g.overlay,i=a.i,k=a.k,v=B.choice(k),pick=B.latest(p,i),other=k^1;
    const next=!(i&1)&&B.latest(p,i+1)<0?i+1:-1,alt=!!p.marks[other],pad=m?13:20;
    const top=m?415:364,bw=(w-2*pad-9)/2;
    const ok=T.enabled(g),s=g.s,can=T.canFavor(g,k);
    const where=Sky.quay.piers[i].n,site=R.spots[where].name;
    const visit=pick!==k?'Restore & visit':B.count(p)===6?'Visit Lantern Night':'Visit '+site+' pier';
    const id=B.parcel(p,i);
    const info=pick!==k?'Restoring swaps the landmark on '+site+' pier.':id>=0?
       B.person(i)+' kept '+B.giftLabel(id)+' on the pier.':B.count(p)===6?'All six piers are lit. Take the night ferry!':
       B.count(p)>=2?'Send a gift by night ferry with Night Post.':'A second pier opens Night Post.';
    text(c,info,w/2,top+16,m?16.3:18.25,buff,'bold','center',w-2*pad-5);
    const here=s.opening?.k===k,ready=!here&&p.invite===k&&ok;
    const prior=p.marks[k]?.shop,spot=here?R.spots[s.opening.n].name:'';
    const title=here?'Meet '+B.person(i)+' at '+spot:ready?'Invited '+B.person(i):can&&s.deck[0]===v.card?'Invite '+B.person(i):'Ask for '+R.cards[v.card].name;
    const message=here?'Opening day! '+B.person(i)+' brought the '+B.carts[k][0]+'.':
       ready?'Build '+R.cards[v.card].name+'. '+B.person(i)+' will bring the '+B.carts[k][0]+'.':
       !R.discovery(s)||R.openCity(s)||!ok?'Use a favor in your next Discovery game.':
       s.history.some(q=>q[0]==='favor')?'Favor used. A new city gets another.':
       s.deck[0]===v.card?'Use a favor to bring '+B.person(i)+' to your '+R.cards[v.card].name+'.':
       prior&&p.tours>prior.city?'Remember '+R.spots[prior.n].name+'? Ask me to bring the '+B.carts[k][0]+' back.':
       'One favor per run. Build it and '+B.person(i)+' visits.';
    if(m){
       button(c,g,'letters.visit',pad,top+37,w-2*pad,56,visit,'lime','pin',22,!ok,visit+'. '+v.place);
       button(c,g,'letters.favor',pad,top+98,w-2*pad,51,title,here?'yellow':'blue',here?'waveDot':'card',19,!(can||here&&ok),title+'. '+message)
    }else{
       button(c,g,'letters.visit',pad,top+38,bw,61,visit,'lime','pin',22,!ok,visit+'. '+v.place);
       button(c,g,'letters.favor',pad+bw+9,top+38,bw,61,title,here?'yellow':'blue',here?'waveDot':'card',20,!(can||here&&ok),title+'. '+message)
    }
    const y=top+(m?171:119);
    text(c,message,w/2,y,m?15.9:18,'#c7eafa','bold','center',w-2*pad-4);
    Z.rule(c,pad,y+17,w-pad*2);
    const line=h-(m?71:72),cw=next>=0&&alt?(w-2*pad-16)/3:bw;
    button(c,g,'letters.rewrite',pad,line,cw,52,alt?'Replay':'Other route','navy','swap',m?17.5:19);
    if(alt)button(c,g,'letters.stamp.'+other,pad+cw+8,line,cw,52,'Flip reply','navy','book',m?17.5:19);
    if(next>=0)button(c,g,'letters.letter.'+next,w-pad-cw,line,cw,52,'Read '+B.person(next),'light','letter',m?18:20,false,'New letter from '+B.person(next));
    else if(!alt)button(c,g,'letters.list.alt',pad+bw+9,line,bw,52,'All letters','navy','letter',m?18:20)
 }
 function list(c,g,m,w,h){
    const a=g.overlay,p=g.post,done=B.count(p),pad=m?13:20;
    const bw=m?w-pad*2:(w-pad*2-12)/2,bh=m?85:116,top=m?100:118;
    const highlight=g.focus?.startsWith('letters.read.')||g.hover?.startsWith('letters.read.');
    text(c,done===6?'Lantern Night is on at every pier!':'Bring six neighbors to the pier for Lantern Night.',w/2,m?79:88,m?16.4:20,buff,'bold','center',w-30);
    for(let i=0;i<6;i++){
       const v=B.stories[i],k=B.latest(p,i),open=B.unlocked(p,i),id='letters.read.'+i;
       const x=pad+(m?0:i%2*(bw+12)),y=top+(m?i*(bh+5):Math.floor(i/2)*(bh+11));
       const pin=i===B.owner(p.active),fresh=i===B.owner(p.unread),newMail=B.pending(p)===i,ready=k>=0;
       const active=open&&(!highlight&&a.pick===i||hot(g,id)),press=g.held===id;
       const visit=g.s.opening?.k===k&&k>=0&&T.waiting(g)===k;
       const title=visit?'Meet at '+R.spots[g.s.opening.n].name:!open?'Help '+B.person(i-1)+' first':pin?'Pinned   /   '+B.choice(p.active).title:fresh?'New reply!':newMail?'New letter!':ready?B.choice(k).place:v.title;
       const label=v.lead+'. '+title;
       const fg=Z.button(c,x,y,bw,bh,!open?'black':active?'yellow':'paper',4,2.2,press);
       hit(g,id,x,y,bw,bh,label,!open);
       const cy=y+bh/2-2+(press?2:0),r=m?34:42,tx=x+2*r+24,tw=bw-r*2-(m?106:122);
       X.fill(c,x+11,cy-r,2*r,2*r,'#111a47',12);
       X.fill(c,x+13,cy-r+2,2*r-4,2*r-4,Z.grad(c,x,cy-r,0,2*r,open?tone(i):'gray'),10);
       c.save();if(!open)c.globalAlpha=.71;
       P.head(c,x+11+r,cy,2.05*r,v.host,active||ready);c.restore();
       text(c,v.lead,tx,cy-(m?14:18),m?23:27,open?ink:'#b1cae0','italic','left',tw-12);
       text(c,title,tx,cy+(m?14:15),m?17.4:18.8,open?(visit||pin||fresh||newMail?coral:'#3b3763'):'#afc5ec','bold','left',tw);
       if(ready){
          const w=m?35:41;
          if(p.marks[k^1])stamp(c,x+bw-(m?57:69),cy-6,w,i,k^1,-.18);
          stamp(c,x+bw-(m?36:40),cy+2,w,i,k,.1)
       }else icon(c,open?(pin?'pin':'letter'):'lock',x+bw-(m?43:55),cy,m?36:47,fg)
    }
    const y=h-(m?68:76);
    Z.inset(c,pad,y,w-2*pad,m?51:56,'base');
    icon(c,'star',pad+29,y+25,26);
    text(c,p.order.length+' / 12 stamps',pad+51,y+(m?25:27),m?16.8:20,buff,'bold','left',m?154:225);
    text(c,done+' / 6 landmarks',w-pad-21,y+(m?25:27),m?16.8:20,mint,'bold','right',m?185:245)
 }
 // Photograph the actual object on a little piece of blue card. A stamp
 // stays crisp at phone sizes and never needs another scene render.
 const photos=[];
 function packagePhoto(c,x,y,w,h,id){
    if(!photos[id]){
       const m=new Sky.mesh.Mesh();Sky.quay.miniature(m,id);
       const data=m.finish(),cam=Sky.scene.cameraForPrint(id,194,154,{data},Math.PI-.381,.31,.06);
       photos[id]=Sky.raster.make(cam,[data],{shadow:192,lightSpan:.6}).canvas
    }
    c.save();c.translate(x+w/2,y+h/2);c.rotate(-.056);
    x=-w/2;y=-h/2;
    inkbox(c,x+2,y+5,w,h,'#53234653');inkbox(c,x-1,y-1,w+2,h+2,'#b68e60');inkbox(c,x,y,w,h,'#ffffef');
    inkbox(c,x+6,y+6,w-12,h-12,Z.grad(c,x,y,w,h,['#171e50','#235c92','#3cb3cf'],19));
    for(let j=0;j<13;j++)inkbox(c,x+10+(j*29)%(w-22),y+10+(j*47)%(h-22),j%4?2:3,2,'#fcebb2bb');
    c.fillStyle='#101b4861';c.beginPath();c.ellipse(0,h*.342,w*.311,h*.058,0,0,Math.PI*2);c.fill();
    c.drawImage(photos[id],x+7,y+6,w-14,h-12);
    c.rotate(.209);inkbox(c,-w*.17,y-6,w*.34,15,'#e6c57ec9');inkbox(c,-w*.16,y-4,w*.32,2,'#ffeabecc');
    c.restore()
 }
 function nightPost(c,g,m,w,h){
    const a=g.overlay,p=g.post,from=a.i,to=a.pick,id=B.giftId(p,a.k),[name,note]=B.gifts[id];
    const target=B.person(to),place=B.choice(B.latest(p,to)).place,prior=B.parcel(p,to),same=prior===id;
    const pad=m?13:20,y=m?67:75,wide=w-pad*2;
    paper(c,pad,y,wide,m?317:246);
    packagePhoto(c,pad+(m?17:25),y+(m?42:38),m?145:207,m?125:165,id);
    const x=m?193:284,ty=y+(m?51:60),span=m?212:272;
    text(c,'FROM '+B.person(from).toUpperCase(),x,ty,m?14.5:16,coral,'number','left',span,.88);
    text(c,name[0].toUpperCase()+name.slice(1),x,ty+(m?34:41),m?25:32,ink,'italic','left',span);
    const base=ty+(m?71:88);
    for(let j=0;j<2;j++)inkbox(c,x,base+12+j*(m?23:25),span,1.2,'#a0654650');
    para(c,'“'+note+'”',x,base,span,m?18:20,indigo,'regular',m?23:25,2);
    if(m)for(let j=0;j<37;j++)inkbox(c,33+j*10,y+193,5,2,'#96535655');
    else for(let j=0;j<19;j++)inkbox(c,582,y+29+j*10,2,5,'#96535655');
    const tx=m?40:608,ay=y+(m?219:75),tw=m?242:210;
    text(c,'TO   /   '+R.spots[Sky.quay.piers[to].n].name,tx,ay,m?14.5:16,marine,'number','left',tw,1.1);
    text(c,target,tx,ay+(m?28:41),m?26:32,ink,'italic','left',tw);
    text(c,place,tx,ay+(m?55:78),m?18:20,indigo,'bold','left',tw);
    stamp(c,m?367:795,y+(m?244:67),m?65:71,from,a.k,.126);
    cancel(c,m?315:735,y+(m?259:83),m?79:95);
    const bar=m?413:345,top=m?441:369,gap=m?6:9,bw=(wide-4*gap)/5,bh=m?105:100;
    text(c,'Choose a pier',pad+5,bar,m?19:21,cream,'bold');
    text(c,B.count(p)<6?'Replies open more piers':'All piers open',w-pad-5,bar,m?15.8:17.3,'#b6defa','bold','right',wide-176);
    for(let i=0,j=0;i<6;i++){
       if(i===from)continue;
       const key='letters.to.'+i,person=B.person(i),open=B.latest(p,i)>=0,selected=i===to;
       const x=pad+j++*(bw+gap),cx=x+bw*.5,pressed=g.held===key&&open,cy=top+(m?38:36)+(pressed?2:0);
       const fg=Z.button(c,x,top,bw,bh,!open?'black':selected?'yellow':hot(g,key)?'mint':'paper',4,2.1,pressed);
       hit(g,key,x,top,bw,bh,open?'Send to '+person+(selected?', selected':''):'Earn a reply from '+person,!open);
       c.save();if(!open)c.globalAlpha=.46;
       P.head(c,cx,cy,56,B.host(i),selected);c.restore();
       text(c,person,cx,cy+40,m?16.3:20,open?ink:'#bcc8e4','bold','center',bw-8);
       if(!open||selected)icon(c,open?'check':'lock',x+bw-(m?13:21),top+(m?16:22),m?20:25,fg);
       if(open&&!m)Z.keycap(c,x+20,top+15,String(i+1),selected,25)
    }
    const line=same?target+' already has this one.':prior>=0?'Replaces the '+B.gifts[prior][0]+' on '+target+'’s pier.':
       target+' will keep it here, even in a new city.';
    text(c,line,w/2,m?578:495,m?17:19,prior>=0&&!same?buff:mint,'bold','center',wide-8);
    if(m)text(c,'Go straight there or take the night ferry.',w/2,605,16.3,'#bddffa','regular','center',wide-9);
    const action=same?'Visit gift':'Deliver now',ww=(wide-9)/2,by=h-(m?86:79);
    button(c,g,'letters.send',pad,by,ww,59,action,'lime',same?'pin':'letter',m?19.6:22,false,action+' to '+target,m?'':'Enter');
    button(c,g,'letters.carry',pad+ww+9,by,ww,59,'Ride along','blue','boat',m?19.6:22,false,'Take the ferry to '+target,m?'':'Z')
 }
 function draw(c,g,l){
    const a=g.overlay,m=l.mobile,w=m?438:876,h=m?719:601;
    const scale=Math.min((l.W-(m?14:61))/w,(l.H-(m?20:81))/h,m?1.56:1.33);
    const x=(l.W-w*scale)/2,y=(l.H-h*scale)/2;
    g.hits=[];hit(g,'dismiss',0,0,l.W,l.H,'Return');
    c.save();
    inkbox(c,0,0,l.W,l.H,'#0b133292');
    c.translate(x,y);c.scale(scale,scale);
    hit(g,'sheet',0,0,w,h,a.label,true);
    Z.window(c,0,0,w,h,'deep');
    const all=a.screen==='list',reply=a.screen==='reply',cards=a.screen==='cards',post=a.screen==='post',cy=m?34:38;
    if(all){
       icon(c,'letter',m?40:47,cy,m?39:44);
       letter(c,'Letters',m?68:84,cy,m?25:32,cream);
       if(g.post.order.length)button(c,g,'letters.cards',w-(m?242:295),cy-22,m?167:198,44,'Postcards','blue','book',m?17.6:20,false,'See all postcards (P)');
       else text(c,'MERIDIAN BAY',w-(m?74:93),cy,m?13.8:17,'#bde9ff','number','right',m?153:280,1.3)
    }else if(post){
       button(c,g,'letters.reply',m?12:20,cy-22,m?118:155,44,'Reply','navy','left',m?17.8:20,false,'Back to reply');
       icon(c,'boat',m?163:214,cy,m?35:44);
       letter(c,'Night Post',m?190:250,cy,m?23:30,cream,'italic','left',m?169:301);
       if(!m)text(c,'MERIDIAN BAY   /   POST',w-99,cy,15.8,'#c5ecff','number','right',279,1.35)
    }else if(cards){
       button(c,g,'letters.list',m?12:20,cy-22,m?128:155,44,'Letters','navy','left',m?17.8:20,false,'All letters');
       letter(c,'Postcards',m?162:208,cy,m?24.4:30,cream,'italic','left',m?189:335);
       if(!m)text(c,'MERIDIAN BAY   /   POST',w-99,cy,15.8,'#c5ecff','number','right',279,1.35)
    }else{
       button(c,g,'letters.list',m?12:20,cy-22,m?128:155,44,'Letters','navy','left',m?17.8:20,false,'All letters');
       const send=reply&&T.canPost(g,a.i,a.k);
       if(!send||!m)icon(c,reply?'star':'letter',m?170:209,cy,m?30:38);
       letter(c,reply?'Reply  '+num(a.k):'Letter  '+num(a.i),m?send?151:195:244,cy,m?send?17.8:21.5:26,cream,'italic','left',m?send?81:159:271);
       if(send)button(c,g,'letters.post',w-(m?199:302),cy-22,m?131:214,44,'Night Post','light',m?'':'boat',m?17.1:20,false,'Send a gift by Night Post (H)',m?'':'H');
       else if(!m)text(c,'MERIDIAN BAY   /   POST',w-99,cy,15.8,'#c5ecff','number','right',279,1.35)
    }
    small(c,g,'letters.close','close',w-(m?35:41),cy,m?43:49,'Close letters',true);
    if(all)list(c,g,m,w,h);
    else if(cards)Sky.souvenirs.wall(c,g,m,w,h);
    else if(post)nightPost(c,g,m,w,h);
    else{
       page(c,g,m,w,reply);
       if(reply)receipt(c,g,m,w,h);else letterActions(c,g,m,w,h)
    }
    for(let j=1;j<g.hits.length;j++){
       const q=g.hits[j];q.x=x+scale*q.x;q.y=y+scale*q.y;q.w*=scale;q.h*=scale
    }
    c.restore()
 }
 // A short reaction belongs to the person on the dock. Use the same
 // anchor in both views and let it leave the frame when the camera turns.
 function reaction(c,g,l,i,below=0,right=l.W){
    const entry=g.trip?.receipt,cam=g.cam;if(!entry||entry.i!==i||!cam?.proj)return;
    const age=g.now-entry.at;if(age<0||age>=T.receiptTime)return;
    const [u,v]=Sky.quay.resident(g.s,i),[sx,sy,depth]=cam.proj([u,.209,v]);
    const msg=B.thanks(g.post,i),m=l.mobile,sz=m?17.8:20;
    if(!msg||depth<.19||depth>1.9||sx<26||sx>l.W-26||sy>l.H*.75)return;
    c.save();c.font=sz+'px '+I.fonts.bold+', sans-serif';
    const max=Math.min(l.W*.48,m?244:337),width=c.measureText(msg).width+26;
    const w=Math.min(max,width),h=width>max?sz*2+27:sz+24;
    const x=Math.max(10,Math.min(l.W-10-w,sx-w/2)),y=sy-h-20;
    if(y<below&&(x<right||y<95)){c.restore();return}
    if(!g.still)c.globalAlpha=Math.min(1,age*7,(T.receiptTime-age)*2.7);
    for(const edge of [3,0]){
       const fill=edge?ink:cream;
       X.fill(c,x-edge,y-edge,w+edge*2,h+edge*2,fill,12);
       for(let j=0;j<4;j++)inkbox(c,sx-10+j*2-edge,y+h-3+j*4,20-j*4+edge*2,4+edge,fill)
    }
    para(c,msg,x+w/2,y+(width>max?sz/2+12:h/2),w-24,sz,ink,'bold',sz+3,2,'center');
    c.restore();return true
 }
 function street(c,g,l){
    const r=g.trip,k=g.post.active;
    if(!T.native(g)||r.guide||r.map||r.hedge||r.ride||r.wheel||r.invitation||r.vista||g.shift?.job||g.shift?.pin)return;
    const d=T.driving(g),stop=T.near(g),inside=k>=0&&r.room&&
       (k===9&&r.room.id===11||!(k&1)&&r.room.id===B.choice(k).venue&&r.room.n===T.existing(g,k));
    if(!d&&stop<0&&!inside)return;
    const i=d?d.i:stop<0?B.owner(k):stop;
    const {mobile:m,W}=l;
    const receipt=stop>=0&&r.receipt?.i===stop&&g.now-r.receipt.at<T.receiptTime?B.parcel(g.post,stop):-1;
    const caption=receipt>=0?'Night Post':d?(d.ferry?(d.near?'Docked':d.auto?'Ferry':'Manual'):d.auto?'Auto':d.near?'Arrived':'Manual')+'   /   '+Math.ceil(d.d*17)+' m':
       inside?k===9?'Clock   '+r.room.count+' / 3':'Inside':'Pier   '+R.spots[Sky.quay.piers[stop].n].name;
    const line=receipt>=0?B.giftLabel(receipt):d?d.goal:inside?Sky.places.label(r.room)+(m?'':'   /   E'):B.choice(B.latest(g.post,i)).place;
    const key=d?'storyDrive':inside?'storyOpen':'storyDock';
    // On short screens use the space beside the minimap so neither
    // the gift nor its owner is covered by the letter action.
    const compact=m&&l.H<890&&stop>=0&&B.parcel(g.post,i)>=0;
    const action=d?d.action:inside||compact?'Letter':'Read letter',bind=d?'Z':inside?'':'E';
    const top=compact?148:m?d?.bus?267:211:stop>=0&&g.touchDevice?270:105;
    const w=compact?W-142:m?W-26:d?540:stop>=0?445:488,h=compact?58:m?64:70;
    const x=compact?129:!m&&stop>=0?25:(W-w)/2+(m?0:r.craft?54:0);
    const cy=top+h*.5,offset=compact?11:m?60:70,bw=compact?102:m?140:stop>=0?152:174;
    const age=g.now-r.stampAt;
    if(m&&r.stampAt!=null&&age<2.77&&!inside&&!d&&l.H<785)return;
    if(d)Sky.radio.drawTarget(c,g,d.target,d.near,false,top+h+14);
    const said=receipt>=0&&reaction(c,g,l,stop,top+h+6,x+w+8);
    Z.inset(c,x,top,w,h,'base',!!d?.near);
    const box=stop>=0&&Sky.musicbox?.available(g)===stop;
    if(box){
       const name=B.giftLabel(B.parcel(g.post,stop));
       const tx=x+(compact?6:offset),tw=w-bw-(tx-x)-15;
       const hot=L.hover(g,'storyBox')||g.held==='storyBox';
       Z.button(c,tx,top+6,tw,h-12,hot?'blue':'navy',3,1.8,g.held==='storyBox');
       const caption=(m?'':B.person(i)+'   /   ')+'Wind up';
       text(c,caption.toUpperCase(),tx+10,cy-(m?10:11),m?12.9:14.3,mint,'number','left',tw-50,.7);
       text(c,receipt>=0&&!said?B.thanks(g.post,i):name,tx+10,cy+(m?8:9),m?16:19,cream,'bold','left',tw-21);
       if(m)icon(c,'music',tx+tw-18,cy-9,15,cream);
       else Z.keycap(c,tx+tw-32,cy-20,'1',false,20);
       hit(g,'storyBox',tx,top+6,tw,h-12,'Wind up '+name+' (1)')
    }
    if(!compact)P.head(c,x+offset/2+3,cy,offset-10,B.host(i),!!d?.near||stop>=0);
    if(!box){
    const tx=x+offset+2,space=w-bw-offset-23;
    text(c,(B.person(i)+'    /    '+caption).toUpperCase(),tx,cy-(m?13:14.5),m?13.35:14.8,mint,'number','left',space,.65);
    text(c,receipt>=0&&!said?B.thanks(g.post,i):line,tx,cy+(m?9.6:10.8),m?18.3:20.4,cream,'bold','left',space);
    }
    const label=action+(m||!bind?'':'   '+bind);
    button(c,g,key,x+w-bw-8,top+8,bw,h-16,label,inside?'navy':d&&!d.near?'light':'lime',d?d.near?'check':d.auto?'hand':'pin':'letter',m?16.4:17.25,false,action+(bind?' ('+bind+')':''))
 }
 return {draw,stamp,street,reaction}
})();

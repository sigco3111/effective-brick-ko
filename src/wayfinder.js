'use strict';
// A physical road atlas at two pixels per city unit. Use a bounded cache
// so a long tour never retains the entire run as a set of map tiles.
Sky.wayfinder=(()=>{
 const R=Sky.rules,L=Sky.layout,A=Sky.roam,X=Sky.pixel,Z=Sky.enamel,I=Sky.ink;
 const {icon,text,poly,line,disk,colors:P}=I,{small,hit,hover,button}=L;
 const ink='#101338',milk='#fff8dc',yellow='#ffda63',mint='#8bfada';
 const atlas=new Map();
 function plate(s){
   const key=(R.openCity(s)?'1':'0')+s.slots.join(',');
   let bitmap=atlas.get(key);if(bitmap)return bitmap;
   const p=X.grid(162,162,40113),{box,oval,line,dot,rand}=p;
   const grass='#50946a',pine='#215963',water='#107aa3',sand='#e2b474';
   box(0,0,162,162,pine);
   // The river continues past both outlying piers.
   box(0,89,162,24,sand);box(0,91,162,20,water);
   for(let i=0;i<115;i++)box(rand()*162,92+rand()*17,rand()*6,1,i%3?'#45b6cd':'#226fa6');
   for(let i=0;i<284;i++){
      const x=rand()*162,y=rand()*162;
      if(y>84&&y<117)continue;
      oval(x,y,2,3,'#1e455e');oval(x-1,y-2,2,2,'#378063');
      line(x-2,y-3,x-1,y-4,'#70a86c')
   }
   for(const p of R.spots){
      const x=p.x*2+81,y=p.z*2+81,id=s.slots[p.n];
      box(x-10,y-10,21,21,'#21405c');
      line(x-10,y-10,x+10,y-10,'#567088');
      line(x-10,y-10,x-10,y+10,'#567088');
      const field=id<0;
      box(x-8,y-8,17,17,field?'#306453':'#accbb3');
      box(x-8,y-8,16,16,field?grass:'#e8c997');
      if(!field){
         const era=R.cards[id]?.era??1;
         // Street cut, square, west-facing shadow and sunlit roofs.
         box(x-1,y-8,2,17,'#748794');box(x-8,y,16,2,'#748794');
         for(const [a,b]of [[-7,-7],[2,-7],[-7,2],[2,2]]){
            const w=Math.floor(4+rand()*2.9),h=Math.floor(3+rand()*2.8);
            box(x+a+1,y+b+2,w,h,'#546076');
            box(x+a,y+b,w,h,['#ac4e42','#5594b5','#8057b7'][era]);
            box(x+a,y+b,w,h-2,['#fe9956','#74c7e8','#ad9fec'][era]);
            box(x+a,y+b,w,1,milk)
         }
         if(id===13){
            oval(x,y,7,7,'#224e78');oval(x,y,6,6,yellow);
            oval(x,y,4,4,'#356c90');box(x-1,y-1,3,3,milk)
         }else if(id===5||id===0){
            oval(x,y,5,4,'#3f9963');oval(x-1,y-1,4,3,'#87c349');dot(x,y,milk)
         }else if(id===4){
            box(x-9,y-3,18,5,ink);box(x-8,y-2,16,3,'#ffd453');box(x-7,y-2,14,1,milk)
         }
      }else{
         for(let n=0;n<4;n++){
            const a=x-5+rand()*10,b=y-5+rand()*10;
            oval(a+1,b+1,2,2,pine);oval(a,b,2,2,rand()<.5?'#74bb70':'#8ec771')
         }
         if(R.openCity(s))box(x-2,y-2,4,4,'#d8e578')
      }
   }
   for(const i of Sky.world.bridgeHeights.keys()){
      const u=i*2+81;
      box(u-3,90,7,22,'#1c4362');box(u-2,90,5,21,'#fff0c2');box(u-1,90,3,21,'#829fb0')
   }
   for(const k of [-1,1]){
      const x=81+k*61,y=101-k*6;
      line(x,y,81+k*51,y,k===1?'#ffdb86':sand,3);
      oval(x,y,4,4,'#0c325c');oval(x,y,3,3,k===1?'#ff7045':'#ea94bd');box(x-1,y-2,3,2,milk)
   }
   box(31,10,1,62,'#8da89e');
   bitmap=p.bitmap();
   if(atlas.size>=4)atlas.delete(atlas.keys().next().value);
   atlas.set(key,bitmap);return bitmap
 }
 function mini(c,g,x,y,size){
    const map=plate(g.s);
    X.fill(c,x-1,y+4,size+2,size,'#07163266',17);
    X.fill(c,x-2,y-2,size+4,size+4,ink,17);
    X.fill(c,x,y,size,size,hover(g,'minimap')?yellow:'#bbdeef',15);
    c.save();X.contour(c,x+2.5,y+2.5,size-5,size-5,13);c.clip();
    X.image(c,map,x,y,size,size);c.restore();
    const u=x+size*.111,v=y+size*.155,z=size*.107;
    disk(c,u,v,z,ink,'#ffe796',1.4);
    poly(c,[[u,v-z*.94],[u+z*.28,v-z*.52],[u-z*.28,v-z*.52]],'#fb745b');
    text(c,'N',u,v+z*.093,z*.98,milk,'number','center');
    c.save();c.translate(x+size/2,y+size/2);
    const n=A.locate(g.trip),p=R.spots[n],d=size/81;
    if(p){
       const a=(p.x-4.61)*d,b=(p.z-4.61)*d,w=9.22*d;
       I.rect(c,a,b,w,w,2.1,null,'#102144',3.7);
       I.rect(c,a,b,w,w,2.1,null,'#ffe66e',1.85)
    }
    c.restore()
 }
 function instruments(l,g){
    const {mobile:m,H}=l,car=g.trip.car;
    const size=m?106:car||g.touchDevice?136:171,x=m?13:25;
    return {size,x,y:m?94:g.touchDevice||car?103:H-size-25}
 }
 function position(c,x,y,k,yaw){
    c.save();c.translate(x,y);c.rotate(-yaw+Math.PI);
    const arc=c.createRadialGradient(0,0,k*.72,0,0,k*3.59);
    arc.addColorStop(0,'#fff56be5');arc.addColorStop(1,'#fffebb00');
    c.beginPath();c.moveTo(0,0);c.arc(0,0,3.61*k,-2.231,-.911);c.closePath();c.fillStyle=arc;c.fill();
    const v=[[0,-k*1.5],[k*.974,k],[0,k*.67],[-k*.974,k]];
    poly(c,v,yellow,ink,3.9);poly(c,v,yellow,milk,1.58);
    poly(c,[[0,-k*1.33],[0,k*.45],[-k*.85,k*.87]],'#ff873d');
    c.restore()
 }
 // Contextual actions stay above the movement strip. A resident and a
 // front door can share an address without hiding either destination.
 function bar(c,g,l,n,side,bottom,maze,venue){
    const {mobile:m,W}=l,s=g.s,r=g.trip,shore=n>30,active=Sky.follow.enabled(g);
    const touch=m||g.touchDevice,showBike=active&&g.settings.bike;
    const width=m?Math.min(W-side-183,302):384;
    const x=W-side-width,h=m?77:84,y=bottom-h,cell=(width-12)*.25;
    const near=Sky.drive.nearby(g);
    const items=[['bike',showBike?'walk':'bike',showBike?'Walk':'Bike','9'],['drive','car','Drive','C'],
       ['fly','fly','Fly','F'],['travel','map','Map','V']];
    Z.button(c,x,y,width,h,'black',4,2.65);
    for(const [i,[key,ic,label,k]]of items.entries()){
       const tx=x+6+i*cell,mx=tx+cell/2,dy=g.held===key?3:0,hot=hover(g,key);
       if(i)line(c,[[tx,y+13],[tx,y+h-14]],'#bedcf558',1.5);
       if(hot)Z.button(c,tx+2,y+4,cell-4,h-9,'blue',2.73,1.68,g.held===key);
       const yy=y+dy;
       icon(c,ic,mx,yy+h*.33,m?30.5:34,milk);
       Z.letter(c,label,mx,yy+h*.74,m?16.7:18.7,hot?yellow:milk,'bold','center',cell-4,1.9,ink);
       if(!touch)Z.keycap(c,tx+cell-24,yy+8,k,false,17.2);
       hit(g,key,tx,y,cell,h,(key==='drive'&&near?'Drive '+near.name:key==='travel'?'Travel map':label)+' ('+k+')')
    }
    const by=y-(m?62:72),bh=m?53:61;
    let action;
    if(shore)action=['visitPier',Sky.shores.label(n),n===31?'camera':'sun','E'];
    else if(venue){
       const zone=s.slots[n],wheel=zone===13;
       const host=s.opening?.n===n?Sky.opening.owners[s.opening.k>>1]:zone;
       const title=Sky.dotModel.cast[host].name;
       const a=Math.floor(width*(m?.427:.441));
       Z.button(c,x,by,a,bh,hover(g,'meetDots')?'blue':'navy',4,2.1,g.held==='meetDots');
       const head=m?40:52,ty=by+bh*.47+(g.held==='meetDots'?3:0);
       Sky.puppets.head(c,x+head*.5+5,ty-1,head,host,true);
       const tx=x+head+7;
       text(c,touch?'MEET':'MEET   G',tx,ty-(m?10:11),m?12.5:13.5,mint,'number','left',a-head-12,1.3);
       Z.letter(c,title,tx,ty+(m?9:10),m?17.2:20.5,milk,'bold','left',a-head-13,1.8);
       hit(g,'meetDots',x,by,a,bh,'Meet '+title+' (G)');
       const ww=width-a-8,lab=wheel?'Ride wheel':m?'Go in':'Go inside';
       button(c,g,'venue',x+a+8,by,ww,bh,lab,'lime',wheel?'wheel':'door',m?18.9:19.6,false,(wheel?'Ride ':'Enter ')+Sky.places.name(zone)+' (Enter)',touch?'':'Enter')
    }else if(maze){
       const site=A.survey(g),ww=site>=0?(width-8)*.5:width;
       button(c,g,'maze',x,by,ww,bh,'Maze run','lime','network',m?17.6:20);
       if(site>=0)button(c,g,'survey',x+ww+8,by,ww,bh,'Plan '+R.spots[site].name,'navy','pin',m?17.6:20)
    }else if(A.survey(g)>=0)action=['survey','Plan at '+R.spots[n].name,'pin','B'];
    if(action){
       const [id,label,ic,letter]=action;
       button(c,g,id,x,by,width,bh,label,'lime',ic,m?19.2:21.4,false,label+' ('+letter+')')
    }
    const to=g.post?Sky.letters.nextPier(g):-1;
    if(to>=0)button(c,g,'storyFerry',x,by-bh-8,width,bh,'Ferry to '+Sky.postbag.person(to),'light','boat',m?18:20,false,'Night ferry to '+Sky.postbag.person(to)+' (Z)')
 }
 function tools(c,g,l,room,wheel,train,car,craft,side,top,w,back){
    const {mobile:m,W}=l,compact=m&&W<743,rx=W-side;
    const eyes=!room&&!wheel&&!train&&!craft&&!g.trip.fly;
    const view=g.settings.follow?'First person':'Follow Scout';
    const row=[['studio','camera','Photo walk (U)'],['daylight',g.trip.light===2?'moon':'sun',A.lights[g.trip.light]+'. Change light (T)'],['walkHelp','help','Roaming controls (H)']];
    if(compact)row.push(['closeWalk','close','Exit roam (R)']);
    else button(c,g,'closeWalk',rx-136,top+7,136,54,back,'navy','left',19.9);
    let available=(rx-(compact?0:148))-(side+w+12);
    if(!m&&!wheel&&!train?.tower)available-=206;
    if(!compact&&Sky.journal&&!car&&available>322)row.unshift(['notes','book','Field notes and games (N)']);
    if(eyes&&((compact&&available>224)||!compact&&available>300))row.unshift(['follow',g.settings.follow?'locate':'walk',view+' (P)']);
    const cell=compact?Math.min(46.2,(available-10)/row.length):55.5;
    const width=cell*row.length+10;
    const left=rx-width-(compact?0:148);
    Z.button(c,left,top+6,width,56,'black',4,2.1);
    for(let i=0;i<row.length;i++){
       const [id,ic,label]=row[i];
       const cx=left+5+cell*(i+.5);
       if(i)line(c,[[cx-cell/2,top+17],[cx-cell/2,top+47]],'#cbd6ff44',1.51);
       small(c,g,id,ic,cx,top+33,Math.min(cell-1,48),label,ic==='close');
       if(hover(g,id)&&!g.touchDevice&&!m&&!g.toast&&!car){
          const tw=label.length*9+28,tx=Math.min(rx-tw,cx-tw*.5);
          X.fill(c,tx,top+70,tw,37,'#0b1234ec',8);
          text(c,label,tx+tw/2,top+88,16.5,milk,'bold','center',tw-14)
       }
    }
    if(compact&&eyes&&!row.some(a=>a[0]==='follow')&&!car){
       const x=side+106+10+156+10;
       button(c,g,'follow',x,top+80,Math.min(172,rx-x),46,g.settings.follow?'First person':'Follow','navy',g.settings.follow?'locate':'walk',16.2,false,view+' (P)')
    }
 }
 // A continuous street grid, with river, tiny squares and the footpaths in
 // each garden. The model plates stay separate so a late worker result can
 // replace its marker without regenerating the whole travel map.
 let paper,edition;
 function chart(s){
    const key=s.slots.join(',');
    if(paper&&key===edition)return paper;
    const p=X.grid(280,250,7568),{box,line,oval,dot,rand}=p;
    const road='#35506a',edge='#213753',stripe='#a0b7be',pine='#23615c';
    const tree=(x,y)=>{
       oval(x+1,y+1,3,1,'#447d5c');box(x,y-2,1,4,'#67543f');
       oval(x,y-3,2,2,pine);oval(x,y-4,2,2,'#33865c');
       oval(x-1,y-5,1,1,'#a7d854');dot(x+1,y-4,'#68b04a')
    };
    box(0,0,280,250,road);
    for(let j=0;j<7;j++){
       if(j===4)continue;
       const y=2+j*35+(j>4?35:0);
       for(let i=1;i<280;i+=6)box(i,y,3,1,stripe)
    }
    for(let i=0;i<6;i++){
       const x=2+i*55;
       for(let j=1;j<249;j+=5)box(x,j,1,2,stripe)
    }
    for(let k=0;k<30;k++){
       const a=5+k%5*55,b=5+Math.floor(k/5)*35+(k>19?35:0),id=s.slots[k];
       const big=id>=0;
       box(a-1,b-1,52,32,edge);
       box(a,b,50,30,big?'#c9b086':'#367965');
       box(a,b,50,29,big?'#ffedc1':'#b5d374');
       box(a+1,b+1,48,27,big?'#e6d6ae':'#71b765');
       if(!big){
          // Short sandy paths join the sidewalks at the corners of the parks.
          box(a+1,b+1,48,6,'#9acd68');
          for(let j=0;j<38;j++){
             const u=a+1+rand()*46,v=b+2+rand()*24;
             box(u,v,2,1,j%3?'#91c55a':'#60a351')
          }
          const turn=k%2===0?13:35;
          line(a+turn,b+1,a+turn,b+11,'#fae3a6',2);
          line(a+turn,b+11,a+26,b+17,'#fae3a6',2);
          line(a+26,b+17,a+28,b+27,'#fae3a6',2);
          for(const [x,y]of [[6,17],[9,13],[43,12],[46,18]])tree(a+x,b+y+Math.floor(rand()*3)-1)
       }else{
          for(const [x,y]of [[5,11],[42,5],[40,24],[3,24]]){
             box(a+x-2,b+y-2,7,4,'#a8c56c')
          }
          tree(a+6,b+17);tree(a+44,b+9)
       }
       if((k+2)%3===0){
          box(a+13,b-4,5,2,edge);
          box(a+13,b-5,5,2,k%2?'#ff8a4e':'#ffd04b');dot(a+14,b-5,milk)
       }
    }
    // Both quays, four road bridges and the wakes of passing boats.
    box(0,142,280,37,edge);box(0,143,280,35,'#b07c52');
    box(0,144,280,33,'#fad39a');box(0,145,280,31,'#38bdd0');
    box(0,147,280,27,'#147aaa');box(0,148,280,24,'#228bb7');
    for(let j=0;j<148;j++){
       const x=rand()*280,y=147+rand()*26;
       box(x,y,rand()*7+1,1,['#62d5d5','#2da2c1','#1477ac'][j%3])
    }
    for(const i of Sky.world.bridgeHeights.keys()){
       const x=140+i*5.5;
       box(x-3,139,7,42,edge);box(x-2,139,5,42,'#e9e9cc');
       box(x-1,139,3,42,road);
       for(let j=139;j<182;j+=4)box(x,j,1,2,stripe)
    }
    edition=key;paper=p.bitmap();return paper
 }
 // Each park has its own miniature, so it is legible beside the buildings
 // even before the full-size illustrated plan finishes loading.
 function park(c,estate,x,y,sz){
    const image=X.sprite('park/'+estate,27,21,p=>{
       const {box:b,line:l,oval:o,poly}=p;
       const base='#183b53',shadow='#276354',sky='#9fe7ff',jade='#2f9874',coral='#e95946';
       o(13,17,11,2,shadow);
       if(estate==='The Orangery'){
          for(let i=-1;i<=1;i++){
             const a=13+i*7,k=i?10:5;
             b(a-3,k,7,17-k,base);b(a-2,k,5,16-k,'#64caf0');
             poly([[a-4,k],[a,k-4],[a+4,k]],'#b1e8f1',base);
             l(a,k,a,16,milk);b(a-3,13,7,2,jade);
             o(a-1,13,1,1,'#ff7f2a');b(a,12,1,1,yellow)
          }
          b(2,16,23,2,base);b(2,16,23,1,milk)
       }else if(estate==='Solstice Court'){
          for(let i=0;i<8;i++){
             const s=Math.sin(i*Math.PI/4),a=Math.cos(i*Math.PI/4);
             l(13+s*7,9+a*7,13+s*9,9+a*9,yellow,2)
          }
          o(13,9,6,6,'#e7762f');o(13,8,5,5,yellow);o(11,6,2,1,milk);
          b(8,15,11,2,milk);b(6,17,15,1,'#c5573d')
       }else if(estate==='Rain Garden'){
          o(13,15,11,4,base);o(13,14,10,3,'#419cd5');o(13,14,7,2,sky);o(13,14,5,1,'#3085b7');
          b(11,9,5,6,base);b(12,9,2,5,'#ffe1a4');o(13,9,6,2,base);b(8,8,11,1,milk);
          for(let a of [-1,1]){
             l(13,7,13+3*a,4,sky,2);l(13+3*a,4,13+7*a,6,sky,2);
             b(13+a*7,7,1,5,milk);b(12+a*9,13,3,1,milk)
          }
          b(13,2,1,6,milk)
       }else if(estate==='Sky Terrace'){
          for(const i of [0,-1,1]){
             const a=13+i*7,h=i?11:4;
             b(a-3,h,7,18-h,base);b(a-2,h+1,4,16-h,'#4194c5');
             for(let j=h+2;j<=16;j+=3)b(a-3,j,6,1,sky);
             b(a-4,h,9,1,milk);b(a-3,h-2,7,2,'#489644');o(a-1,h-2,2,1,'#c7e263')
          }
       }else if(estate==='Hedge Maze'){
          b(2,3,23,15,base);b(3,4,21,13,'#daec93');
          for(const [u,v,w,h] of [[3,4,18,2],[3,5,2,12],[7,8,2,6],[8,8,10,2],[11,11,2,6],[22,4,2,13],[16,9,2,5],[5,16,7,1],[18,16,6,1]]){
             b(u,v,w,h,shadow);b(u,v,w,1,jade)
          }
          b(13,1,1,6,milk);b(14,1,5,3,coral)
       }else if(estate==='The Lyre'){
          for(let i=9;i<=17;i+=2)b(i,7,1,8,milk);
          for(const d of [-1,1]){
             l(13+d*9,5,13+d*6,14,'#e59730',3);l(13+d*6,14,13,17,yellow,3);
             o(13+d*9,4,2,2,yellow);b(13+d*9,4,1,1,coral)
          }
          b(6,6,15,2,'#ef9821');b(9,17,9,2,'#f5ac3c');b(10,17,7,1,milk)
       }else{
          b(12,9,3,9,'#714228');o(13,9,9,5,shadow);o(9,8,5,4,jade);o(16,6,6,5,'#76b53f');
          o(14,5,3,2,'#ceea66');o(9,9,1,1,coral);o(16,9,1,1,coral)
       }
       p.trim(ink)
    });
    X.image(c,image,x-sz*.643,y-sz*.5,sz*1.286,sz)
 }
 function districts(c,g,x,y,width,height,valid){
    const {s,trip:r}=g,scale=width/280,deep=height/250,v=Math.min(scale,deep*1.27),n=A.locate(r);
    X.fill(c,x-4,y-4,width+8,height+8,ink,8);c.save();
    X.contour(c,x,y,width,height,6);c.clip();
    X.image(c,chart(s),x,y,width,height);
    for(const p of R.spots){
       const id=s.slots[p.n],k='goLot'+p.n,active=r.selected===p.n,hot=hover(g,k),open=valid.has(p.n)&&id<0;
       const a=x+(5+(p.n%5)*55)*scale,b=y+(5+35*Math.floor(p.n/5)+(p.n>19?35:0))*deep;
       const w=50*scale,h=30*deep,mx=a+w*.5,my=b+h*.5;
       if(active||hot){
          X.fill(c,a-scale,b-deep,w+scale*2,h+deep*2,ink,v*2);
          X.fill(c,a,b,w,h,active?'#ff9c33':milk,2*v);
          X.fill(c,a+1.6*v,b+1.6*v,w-v*3.2,h-v*3.2,active?'#ffdf77':'#cef3f2',2*v)
       }
       if(id>=0){
          const size=Math.min(w*.97,h*1.54);
          Sky.print.model(c,g,id,mx-size*.46,my-size*.34,size,size*.69,false)
       }else if(R.openCity(s)){
          const [estate]=Sky.utopia.gardens(p.n);
          const sub=Math.min(h*.356,11.6*scale);
          park(c,estate,mx+scale*2.3,b+(h-sub)*.51,Math.min(w*.428,(h-sub)*.972));
          X.fill(c,a+scale,b+h-sub,w-2*scale,sub-deep,active?ink:'#1a554b',1.3*v);
          text(c,estate,mx,b+h-sub*.531,Math.min(sub*.824,8.9*scale),milk,'bold','center',w-5*scale)
       }else if(open||active)icon(c,'pin',mx,my+deep,Math.min(22*v,h*.73),yellow);
       const th=Math.min(11.3*scale,h*.38);
       X.fill(c,a,b,th*1.435,th,active?'#67292f':ink,1.5*v);
       text(c,p.name,a+th*.717,b+th*.512,th*.745,active?yellow:milk,'number','center',th*1.28);
       if(n===p.n){
          const cx=a+w-v*6,cy=b+v*5;
          disk(c,cx,cy,v*5.54,ink,milk,1);
          position(c,cx,cy,3.74*v,r.yaw)
       }
       hit(g,k,a-scale,b-deep,w+2*scale,h+2*deep,p.name+' · '+A.mapName(s,p.n)+(open?' · Open site':'')+(active?' · Selected':''))
    }
    for(const [i,a,w,label,image] of [[31,3,81,'Paradise Pier','camera'],[30,89,102,'Meridian Bridge','water'],[32,196,81,'Wick Light','sun']]){
       const k='goLot'+i,active=r.selected===i,hot=hover(g,k),ax=x+a*scale,ay=y+160.3*deep;
       const h=Math.min(scale*22,21*deep);
       X.fill(c,ax,ay-h*.5+deep,w*scale,h,ink,3*v);
       X.fill(c,ax,ay-h*.5,w*scale,h-v,active?yellow:hot?milk:'#143361',3*v);
       icon(c,image,ax+v*9,ay-v*.5,13*v,active?ink:milk);
       text(c,label,ax+(w*scale+v*13)*.5,ay-v*.4,9.61*scale,active||hot?ink:milk,'bold','center',w*scale-19*v);
       if(n===i)position(c,ax+7*v,ay-8*v,3.71*v,r.yaw);
       hit(g,k,ax,ay-deep*14,w*scale,deep*28,label+(active?' · Selected':''))
    }
    c.restore()
 }
 return {mini,instruments,position,bar,tools,plate,districts,park}
})();

'use strict';
Sky.print=(()=>{
 const R=Sky.rules,I=Sky.ink,{colors:P,icon,rect,grad,text,disk,line,poly,raise,flat,para}=I;
 const accents=[
   {hue:'#aa4c19',lo:'#d7743c',hi:'#fed4a1',bg:'#f8bd71',ink:'#703111'},
   {hue:'#0864bc',lo:'#1486e1',hi:'#bcebf9',bg:'#75d1f8',ink:'#135499'},
   {hue:'#7441d2',lo:'#6440c8',hi:'#ddd1ff',bg:'#c1adf8',ink:'#522ea1'}
 ];
 const cache=new Map();
 function store(id,img){cache.set(id,img)}
 function source(g,id){
   if(!cache.has(id)){
     const q={type:'print',id,w:684,h:480};
     if(g?.wire?.ask){g.wire.ask(q);return null}
     store(id,Sky.scene.render(q).canvas)
   }
   return cache.get(id)
 }
 function model(c,g,id,x,y,w,h,shade=true){
    const a=source(g,id);
    if(!a){
      icon(c,'cube',x+w/2,y+h*.512,Math.min(w,h)*.245,'#ffffff90');return
    }
    const s=Math.min(w/a.width,h/a.height),ww=a.width*s,hh=a.height*s;
    if(shade)raise(c,.34,8,10);c.drawImage(a,x+(w-ww)/2,y+(h-hh)/2,ww,hh);if(shade)flat(c)
 }
 function art(c,g,id,x,y,w,h,top=0){
    const card=R.cards[id],era=card?.era??1,Z=Sky.enamel,X=Sky.pixel;
    const sheet=[['#735047','#ba7060','#e3a856'],['#163673','#255b9e','#3295b8'],['#3a265c','#694997','#9774cb']][era];
    c.save();Z.inset(c,x,y,w,h,'base');c.translate(x,y);
    X.contour(c,3,3,w-6,h-7,11);c.clip();
    c.fillStyle=Z.grad(c,0,0,w,h,sheet,26,.07);c.fillRect(0,0,w,h);
    // Isometric drafting paper. Keep labels away from the model.
    const spacing=h*.096;
    for(let side of [-1,1])for(let j=-10;j<20;j++){
       const base=spacing*j;
       line(c,[[-1,base],[w+1,base+side*w*.445]],j%4?'#ddfaff25':'#fff5cd50',j%4?1:1.45)
    }
    for(let a of [14,w-15])for(let b of [15,h-16]){
       c.fillStyle='#fff6da';c.fillRect(a-4,b-1,10,2);c.fillRect(a,b-5,2,10)
    }
    for(let j=0;j<6;j++){
       c.fillStyle=j%2?'#fff8cc':'#20204e';c.fillRect(25+j*6,h-19,6,5)
    }
    text(c,'NO. '+String(id+1).padStart(2,'0'),w-30,19,15,'#fff7cd','number','right',63);
    model(c,g,id,w*.009,top+3,w*.982,h-top-9);
    c.restore()
 }
 function era(c,id,x,y,s=1){
    const a=R.cards[id],l=R.eras[a.era];
    c.save();c.translate(x,y);c.scale(s,s);
    const w=[133,125,112][a.era];
    rect(c,0,0,w,32,9,'#0b233eea','#ffffff45',1.12);
    icon(c,l.toLowerCase(),17,16,19,'#fff');
    text(c,l.toUpperCase(),33,16.4,14,'#fff','number','left',w-42,1.18);
    c.restore()
 }
 const frameColors=[
    ['#62334a','#fe884e','#ffa650','#ffd37b','#ac4932','#60203a'],
    ['#193468','#4696db','#7be3e9','#a1ffff','#2663c7','#243473'],
    ['#402564','#a474db','#cd98ff','#ffe0fb','#714cc2','#382268']
 ];
 // The picture has its own space on the card. No type or other badges
 // cover the landmark, even in the portrait layout.
 function foil(c,w,h,era,mini=false){
    const X=Sky.pixel,Z=Sky.enamel,cols=frameColors[era],a=mini?1.78:2.46;
    X.fill(c,2*a,3*a,w,h,'#13143590',19);
    X.fill(c,0,0,w,h,'#181435',20);
    X.fill(c,a,a,w-2*a,h-2*a,Z.grad(c,0,0,w,h,['#fffcd4','#ffd07d','#e18b58','#ffdc74','#ba6753'],14),18);
    X.fill(c,2*a,2*a,w-4*a,h-4*a,cols[0],15);
    X.fill(c,3*a,3*a,w-6*a,h-6*a,Z.grad(c,0,0,w,h,[cols[1],cols[5],cols[1],cols[4],cols[0]],25,.07),12);
    X.fill(c,4*a,4*a,w-8*a,h-8*a,Z.grad(c,0,0,w,h,'paper',22),10);
    for(let j=0;j<2;j++){
       const x=j?w-7*a:6*a;
       c.fillStyle='#fffce2';c.fillRect(x,1.5*a,5*a,a);
       c.fillStyle='#fdb756';c.fillRect(x,h-2*a,5*a,.66*a)
    }
 }
 function body(c,o,x,y,w,k=1,free=false,base=o.c.value){
    const good='#006856',col=frameColors[o.c.era],Z=Sky.enamel,X=Sky.pixel;
    const y0=y+54*k;
    Z.letter(c,o.c.name,x,y,38*k,col[5],'italic','left',w-42*k,2.4*k,'#ffffff');
    icon(c,'info',x+w-12*k,y,26*k,'#203e7b');
    X.fill(c,x-3*k,y0-20*k,w+6*k,42*k,'#da9c69',10);
    X.fill(c,x-3*k,y0-18*k,w+6*k,38*k,'#fff8d6',10);
    if(free){
       icon(c,'infinite',x+20*k,y0,25*k,good);
       text(c,'Free construction',x+45*k,y0,21*k,good,'bold','left',w-47*k)
    }else{
       icon(c,'time',x+19*k,y0,25*k,P.navy);
       text(c,R.count(o.days,'day'),x+41*k,y0+.5*k,20.7*k,o.days<o.c.days?good:P.navy,'number','left',w*.38-44*k);
       c.fillStyle='#e3af74';c.fillRect(x+w*.396,y0-13*k,2*k,26*k);
       icon(c,'evolve',x+w*.47,y0,27*k,P.dark);
       text(c,'+'+o.points+' progress',x+w*.47+22*k,y0+.5*k,21*k,o.points>base?good:col[5],'number','left',w*.51-24*k)
    }
    para(c,free?o.c.detail+'.':o.c.effect,x+3*k,y+105*k,w-6*k,21*k,'#282146','regular',24.5*k,3)
 }
 function face(c,g,o,w,h,mini=false){
    c.save();
    const Z=Sky.enamel,X=Sky.pixel,e=o.c.era,cols=frameColors[e],free=R.openCity(g.s);
    const val=free?'FREE':R.money(o.cost),offer=free||o.cost<o.c.cost;
    if(mini){
       foil(c,w,h,e,true);
       const media=Math.min(w*.426,h*1.043),txt=media+14,space=w-txt-17;
       X.fill(c,7,7,media-7,h-14,cols[5],8);
       Sky.posters.draw(c,o.id,10,11,media-13,h-51);
       icon(c,R.eras[e].toLowerCase(),23,h-24,21,'#fffad6');
       text(c,R.eras[e],38,h-24,15.9,'#fffad6','bold','left',media-99);
       text(c,val,media-8,h-24,17.7,offer?'#96ffca':'#ffdf7e','number','right',54);
       const y=mini&&h<181?30:35;
       Z.letter(c,o.c.name,txt,y,Math.min(26,h*.15),cols[5],'italic','left',space-22,1.6,'#ffffff');
       icon(c,'info',txt+space-8,y,18,'#203e7b');
       const v=y+(h<181?32:39);
       X.fill(c,txt-2,v-14,space+4,29,'#fff9de',7);
       if(free){
          icon(c,'infinite',txt+14,v,24,'#056e59');
          text(c,'Free build',txt+33,v,18,'#066d5f','number')
       }else{
          icon(c,'time',txt+12,v,21,'#355372');
          text(c,o.days+'d',txt+28,v,18.5,o.days<o.c.days?'#037968':P.navy,'number','left',space*.31-29);
          icon(c,'evolve',txt+space*.36,v,21,'#1671c7');
          text(c,'+'+o.points+' progress',txt+space*.36+15,v,18,o.points>R.base(g.s,o.c)?'#037968':cols[5],'number','left',space*.635-16)
       }
       const top=v+(h<181?33:39),rows=Math.max(2,Math.floor((h-top-4)/22));
       para(c,free?o.c.detail+'.':o.c.effect,txt,top,space,18.3,'#282146','regular',22,rows);
       c.restore();return
    }
    const k=w/400,H=h/k;
    c.scale(k,k);
    foil(c,400,H,e);
    X.fill(c,10,10,380,286,cols[0],12);
    X.fill(c,11,11,378,277,Z.grad(c,0,9,0,74,[cols[1],cols[5],cols[0]]),10);
    const label=R.eras[e].toUpperCase();
    icon(c,label.toLowerCase(),35,31,25,'#fff6d2');
    Z.letter(c,label,56,31,17.3,'#fff6d2','bold','left',146,2.2,'#221235',1.7);
    const n=String(o.id+1).padStart(2,'0');
    text(c,n+' / 10',258,31,15.6,'#fff6d2','number','right',70,1.02);
    X.fill(c,275,15,107,33,'#151233',9);
    icon(c,'money',293,31,20,'#fff3cf');
    text(c,val,342,31,21.3,offer?'#8cf7c6':'#fff7a7','number','center',64);
    c.fillStyle='#141635';c.fillRect(12,50,376,245);
    Sky.posters.draw(c,o.id,15,53,370,239);
    c.fillStyle=cols[4];c.fillRect(11,295,378,4);
    c.fillStyle=cols[1];c.fillRect(11,299,378,2);
    c.fillStyle='#fffde5';c.fillRect(11,301,378,2);
    body(c,o,27,336,346,1,free,R.base(g.s,o.c));
    for(const x of [18,379]){c.fillStyle='#b7795c';c.fillRect(x,H-22,4,4)}
    c.restore()
 }
 return {face,foil,era,art,body,model,source,store,cache,accents}
})();

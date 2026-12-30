'use strict';
// Build the celebration from places that really opened during the run. No
// secondary save data and no fictitious awards. Each ticket is a street stop.
Sky.keepsake=(()=>{
 const R=Sky.rules,L=Sky.layout,I=Sky.ink,X=Sky.pixel,Z=Sky.enamel;
 const {text,disk,icon,line,grad}=I,{button,hit,hover}=L;
 const cream='#fff5d4',yellow='#ffdb5b',blue='#151736';
 function stops(s){
    return s.history.filter(([key,n])=>key==='build'&&R.cards[s.slots[n]]).slice(-5).map(([,n])=>{
       const id=s.slots[n],name=R.cards[id].name;
       const who=s.opening?.n===n?Sky.opening.owners[s.opening.k>>1]:id;
       return {n,id,name,who,person:Sky.dotModel?.cast[who].name||name,code:R.spots[n].name}
    })
 }
 function visit(g,i){
    if(g.page!=='victory'||g.trip||g.overlay)return false;
    const item=stops(g.s)[i];if(!item)return false;
    Sky.game.cue(g,'door');Sky.roam.enter(g,item.n);return true
 }
 function lineUp(c,g,x,y,w,h,compact=false,print=false){
    const items=stops(g.s),b=w/items.length,t=g.still||print?0:g.now;
    if(!items.length)return;
    Z.button(c,x,y,w,h,print?'paper':'navy',4,2.55);
    const narrow=compact&&b<124;
    const size=narrow?Math.min(h*.607,b*.872):h*.888;
    for(const [i,a] of items.entries()){
       const key='welcome'+i,hot=!print&&(hover(g,key)||g.held===key),tx=x+b*i;
       if(i)for(let j=11;j<h-11;j+=9){
          c.fillStyle=print?'#b9895f':'#baedfb73';c.fillRect(tx-1,y+j,2,4.6)
       }
       const mid=tx+b*.5;
       if(hot)Z.button(c,tx+3,y+3,b-6,h-6,'yellow',3,1.9,g.held===key);
       const dark=hot||print,fg=dark?blue:cream,accent=dark?'#853e29':'#9ff7de';
       const mx=narrow?mid:tx+size*.456+6;
       const beat=Math.floor(t*3.5+i*.88);
       const bounce=t>0&&!print?Math.max(0,Math.sin((t-g.wonAt-i*.068)*6.72))*2:0;
       if(Sky.puppets)Sky.puppets.draw(c,mx,y+(narrow?h*.641:h*.874)-bounce,size,a.who,
          hot?'dance':(t&&beat%14<4?'wave':'idle'),beat,0,i>2);
       else icon(c,'city',mx,y+h*.5,size*.67,fg);
       if(narrow){
          text(c,hot?a.code:a.person,mid,y+h*.788,Math.min(18,h*.217),fg,'bold','center',b-8)
       }else{
          const u=mx+size*.474,area=tx+b-u-9;
          text(c,a.code+'   '+a.person.toUpperCase(),u,y+h*.302,h*.192,accent,'number','left',area,.57);
          text(c,a.name,u,y+h*.608,h*.242,fg,'bold','left',area)
       }
       if(!print)hit(g,key,tx+1,y+1,b-2,h-2,'Visit '+a.person+' at '+a.name+', '+a.code+' ('+(i+1)+')')
    }
 }
 function heading(c,s,w,y,k,compact=false){
    const r=s.win;
    const cap=(r.districts===1?'1 new district':r.districts+' new districts')+'   /   '+R.count(s.time,'day')+'   /   '+r.progress+' progress';
    const title='Post-singularity utopia';
    const size=compact?Math.min(39,w*.089):57*k;
    const a=compact?Math.min(w*.446,217):Math.min(461*k,w*.45);
    if(!compact){
       for(const sign of [-1,1]){
          const x=w*.5+sign*(a-21*k);
          icon(c,'star',x,y,36*k,cream);
          icon(c,'star',x+sign*36*k,y-10*k,21*k,cream)
       }
    }
    Z.letter(c,title,w/2,y,size,cream,'italic','center',compact?w-27:a*2-105*k,4.16*k,'#071735');
    const yy=y+(compact?42:54*k);
    Z.letter(c,cap,w/2,yy,compact?18.1:21*k,yellow,'number','center',w-27,2.3*k,'#101031')
 }
 function shade(c,w,h,low){
    c.fillStyle=grad(c,0,0,0,h,[[0,'#071839b2'],[.22,'#07183900'],[.45,'#07183900'],[1,'#0718395a']]);c.fillRect(0,0,w,h);
    c.fillStyle=grad(c,0,low,0,h,[[0,'#07163800'],[.37,'#071638bd'],[1,'#080f27ee']]);c.fillRect(0,low,w,h-low)
 }
 function screen(c,g,l){
    const {W,H,mobile:m}=l,age=g.now-g.wonAt;
    const q=g.still?1:L.step((age-.156)/.339);
    if(!q)return;
    const compact=m&&W<722,margin=compact?15:29,limit=compact?593:1021;
    const w=Math.min(W-margin*2,limit),x=W/2-w/2;
    const buttons=H-(compact?126:85);
    const h=compact?105:88,top=buttons-(compact?11:17)-h;
    const header=top-(compact?105:126);
    c.save();c.globalAlpha=q;
    shade(c,W,H,header-(compact?88:119));
    I.logo(c,compact?14:24,compact?40:47,compact?.59:1,compact?'short':'wide',g.still?0:Sky.brand.launch(age-.43));
    const b=g.hits.length,u=compact?124:193,k=compact?47:56,edge=W-margin;
    const mail=Sky.planner.letter(g);
    button(c,g,'letters',edge-u*2-11,22,u,k,mail.label,mail.alert?'light':'navy','mail',compact?16.5:20,false,mail.label+' (V)');
    if(mail.alert)disk(c,edge-u-16,26,compact?5.6:7.6,'#ee4334',cream,1.77);
    button(c,g,'save',edge-u,22,u,k,compact?'Save':'Save print','navy','camera',compact?17.6:19.5,!!g.saving,'Save a souvenir of your city as a PNG (K)');
    const d=compact?1:Math.min(1,w/945);
    heading(c,g.s,W,header,d,compact);
    const hint=compact||g.touchDevice?'Tap a neighbour to visit':'Pick a neighbour to visit    /    1 – '+stops(g.s).length;
    Z.letter(c,hint,W*.5,top-(compact?21:23),compact?16.6:18.1,'#ecf5ff','bold','center',w-11,2.4);
    lineUp(c,g,x,top,w,h,m);
    if(compact){
       button(c,g,'continue',x,buttons,w,50,'Keep building for free','lime','infinite',20.7);
       button(c,g,'roam',x,buttons+60,(w-10)*.5,49,'Roam','navy','walk',19.3);
       button(c,g,'new',W*.5+5,buttons+60,(w-10)*.5,49,'New city','navy','city',19.3)
    }else{
       const a=w*.259,b=w-2*a-32;
       button(c,g,'roam',x,buttons,a,58,'Roam the streets','navy','walk',21);
       button(c,g,'continue',x+a+16,buttons,b,58,'Keep building for free','lime','infinite',23);
       button(c,g,'new',x+w-a,buttons,a,58,'New city','navy','city',21)
    }
    if(q<.44)g.hits.length=b;
    c.restore()
 }
 function poster(c,s,w,h){
    const k=w/1920;c.save();c.scale(k,k);h/=k;w=1920;
    shade(c,w,h,h-445);
    const g={s,still:true};
    lineUp(c,g,128,h-171,w-256,113,false,true);
    heading(c,s,w,h-297,1.27);
    I.logo(c,55,92,1.62);
    const seal=X.sprite('city-seal',111,42,p=>{
       const {box,oval,poly,line}=p;
       box(0,0,111,42,'#192246');box(1,1,109,40,cream);box(3,3,105,36,'#92344d');box(4,4,103,34,'#d7533e');
       for(let x=6;x<108;x+=7)for(let y of [1,40])box(x,y-1,2,3,'#192246');
       for(let y=4;y<41;y+=7)for(let x of [1,109])box(x-1,y,3,2,'#192246');
       oval(24,21,16,16,'#92344d');oval(24,21,14,14,'#ffb144');
       for(let j=0;j<3;j++)line(11+j*3,28+j*2,35-j*3,28+j*2,'#f55b46');
       poly([[19,30],[21,15],[26,15],[28,30]],cream);
       box(21,23,6,4,'#ee432f');box(20,14,7,5,'#1f326a');box(21,14,5,4,yellow);
       box(19,18,9,2,'#1e2544');poly([[19,13],[23,10],[28,13]],'#852f30');
       line(23,7,23,10,blue);box(23,7,5,2,'#bf2629')
    });
    c.translate(1670,119);c.rotate(.074);
    X.image(c,seal,-172,-65,344,130);
    text(c,'MERIDIAN',55,-18,29,cream,'number','center',188,1.67);
    text(c,'BAY',56,16,36,cream,'italic','center',171,3.9);
    c.restore();
    c.save();c.lineWidth=16*k;c.strokeStyle=cream;c.strokeRect(8*k,8*k,w*k-16*k,h*k-16*k);c.restore()
 }
 return {screen,stops,visit,poster}
})();

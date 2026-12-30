'use strict';
// A visitor can ride the completed town before placing a single district.
// Each admission slip has a tiny technical vignette drawn with the field pencil.
Sky.visitors=(()=>{
 const L=Sky.layout,I=Sky.ink,{text,poly,rect,icon,line,disk,colors:P}=I;
 const {sin,cos,tau}=Sky.mesh;
 const passes=[
   ['Bayliner flight','SUNSET   /   AEROPORT','Circle the skyline in 44 seconds.','#b44228','#ffb594','fly'],
   ['Skyrail','DAYLIGHT   /   CITY LOOP','Watch the river from the front car.','#12636b','#84ebe0','rail'],
   ['Night drive','BLUE HOUR   /   FINANCE ROW','Ride to the Exchange or take over.','#485595','#b5c6ff','car'],
   ['Tideglass Abbey','MORNING   /   OLD PORT','Turn the clock and find the rose.','#805726','#ffd271','door']
 ];
 const scraps=[];
 function sketch(i){
   if(scraps[i])return scraps[i];
   const paper=Sky.canvas(270,195),c=paper.getContext('2d'),S=Sky.pencil;
   c.scale(1.5,1.5);c.lineJoin=c.lineCap='round';
   const {face,pen,stroke,hatch,shape,loop,circle,curve,random}=S.pencil(c,1907+i*10091),color=passes[i][3];
   const black='#162b3d',cream='#fff5dc';
   const shell=(p,d=.16,w=1.9,col=black,bg=cream)=>face(p,d,col,w,.61,bg);
   const fill=(p,c=color,a=.79)=>{shape(p,c,a);stroke([...p,p[0]],1.28,black,.88)};
   const strokeAt=(p,w=1.66,a=.97)=>stroke(p,w,black,a);
   const light=(l,t,r,b,w=.63)=>pen(l,t,r,b,w,black,.59);
   const rods=(a,b,k,step,depth)=>{for(let j=0;j<k;j++)light(a+j*step,b,a+j*step+.34,b+depth)};
   pen(8,108,172,108,.67,color,.52);
   pen(16,23,154,23,.55,black,.35);pen(22,12,22,116,.63,black,.29);
   for(let j=0;j<4;j++)light(14+random()*29,113+j*1.41,134+random()*25,109+j*.36);
   if(i===0){
      // Tilt-rotor and two cowls in a three-quarter departure view.
      c.save();c.translate(1,4);c.rotate(-.064);
      fill([[103,65],[111,21],[119,18],[126,58]]);
      shell([[55,56],[29,36],[39,32],[91,48]],.32);
      for(const [x,y,s] of [[32,34,.95],[145,79,1.09]]){
         shell([[x-23*s,y-3],[x-23*s,y+5],[x-14*s,y+12],[x+14*s,y+12],[x+23*s,y+6],[x+23*s,y-3]],.61);
         shell(circle(x,y-2,s*23,8,25),.14,1.34);
         fill(circle(x,y-2,s*17,5,20),black);
         strokeAt([[x-16*s,y-5],[x+16*s,y+1]],1.3);
         fill(circle(x,y-4,4.5,3.1,12),color)
      }
      shell([[31,80],[40,68],[68,50],[108,43],[133,49],[125,65],[79,86],[49,90],[32,87]],.13);
      fill([[36,76],[51,61],[68,53],[85,57],[69,68],[50,77]],color,.81);
      strokeAt([[42,79],[72,70],[91,55],[117,49]],1.09);
      pen(58,59,69,69,1.91,black);pen(71,53,80,63,1.61,black);
      shell([[69,71],[128,67],[144,77],[93,89],[60,83]],.33);
      fill([[77,72],[128,68],[134,72],[89,77]]);
      fill([[108,59],[141,27],[149,30],[139,57]]);
      hatch([[37,85],[80,79],[88,83],[48,91]],2.4,-.82,black,.76,1);
      for(let j=0;j<3;j++)light(117,43+4*j,169,35+5*j);
      c.restore()
   }else if(i===1){
      // Viaduct, catenary and the first two articulated cars.
      for(let j=0;j<4;j++){
        const x=41+j*35,y=102-.131*x;
        shell([[x,y],[x+9,y-2],[x+7,113],[x+4,115]],.53,1.08)
      }
      strokeAt([[11,106],[170,80]],2.7);strokeAt([[13,111],[172,84]],1.3);
      for(let j=0;j<3;j++){
         const x=42+j*53;
         strokeAt([[x,76],[x,16],[x-17,16]],1.38);light(x-14,17,x,28,1.05)
      }
      curve([[11,18],[49,23],[91,19],[137,23],[171,16]],.96,black);
      shell([[52,37],[165,34],[165,76],[52,96]],.22);
      fill([[53,65],[165,55],[165,64],[56,81]],color);
      shell([[54,37],[62,45],[65,90],[45,99],[19,95],[14,83],[17,52],[23,41],[32,37]],.14);
      fill([[23,48],[52,47],[55,67],[19,67]],black);
      fill([[18,71],[55,70],[56,79],[18,82]],color);
      rods(55,40,7,16,31);
      for(let k=0;k<5;k++){
         const x=69+k*18,y=41-k*.71;
         fill([[x,y],[x+11,y-.42],[x+11,y+12],[x,y+14]],black);
         light(x-3,y+17,x-1,92-k*3,1.24)
      }
      for(const x of [23,51])fill(circle(x,84,4,2.2,8),cream);
      strokeAt([[68,31],[88,23],[78,15],[102,15]],1.57)
   }else if(i===2){
      // Northbound coupe with polished rims and a two-point street line.
      for(let j=0;j<8;j++){
         const x=24+j*17,y=18+random()*38;
         stroke([[x,y+47],[x,y],[x+11,y-3],[x+11,y+35]],.64,color,.52);
         for(let i=0;i<5;i++)pen(x+4,y+i*5,x+9,y+i*5,.74,color,.48)
      }
      for(let j of [0,1]){const x=j?135:65,y=j?84:96;
         shell(circle(x,y,12,15,16),.852);shell(circle(x,y,7,9,14),.445);loop(x,y,2,4,1.25,black)
      }
      shell([[13,92],[14,76],[28,65],[51,61],[72,42],[107,36],[125,38],[146,55],[157,57],[166,74],[161,82],[149,85],[142,71],[131,69],[121,76],[118,89],[82,97],[75,85],[65,80],[54,84],[49,99]],.23);
      fill([[57,62],[75,44],[105,39],[88,62]]);
      fill([[95,61],[112,39],[123,41],[139,55]],black);
      strokeAt([[17,78],[45,81],[59,72],[128,62],[161,58]],1.35);
      strokeAt([[18,85],[47,88]],3.35);
      pen(99,62,98,94,1.37,black);pen(105,67,112,66,1.74,black);
      fill([[15,75],[24,76],[28,81],[15,81]],color);fill([[35,79],[50,77],[47,83],[36,83]],color);
      light(80,107,172,92,1.12);light(5,112,108,97)
   }else{
      for(let sign of [-1,1]){
         const x=92+47*sign;
         shell([[x-16,104],[x-13,47],[x+13,44],[x+16,105]],.26);
         fill([[x-17,47],[x,10],[x+15,46]],color);
         light(x,8,x,40,1.7);
         for(let j of [-5,5])strokeAt([[x+j-3,67],[x+j-3,56],[x+j,51],[x+j+3,56],[x+j+3,67]],1.48);
         rods(x-14,71,6,5,21)
      }
      shell([[55,107],[56,49],[92,22],[128,49],[129,107]],.23);
      for(const r of [22,18,15,6])loop(92,57,r,r,r===22?2.4:1.22,r===15?color:black);
      for(let j=0;j<12;j++){
         const a=j*tau/12;
         fill([[92+7*sin(a),57+7*cos(a)],[92+11*sin(a+.207),57+11*cos(a+.207)],[92+16*sin(a),57+16*cos(a)],[92+11*sin(a-.207),57+11*cos(a-.207)]],color)
      }
      fill([[79,106],[80,89],[92,79],[104,89],[105,106]],black);light(92,83,92,108,1.44);
      strokeAt([[29,106],[151,106]],2);strokeAt([[21,113],[159,113]],1.57)
   }
   scraps[i]=paper;return paper
 }
 function draw(c,g,l){
   Sky.panels.dialog(c,g,l,543,806,'Free roam','Meridian Bay    /    Day passes',true,(w,h)=>{
      L.button(c,g,'walkTown',24,124,w-48,58,'Walk in my city','lime','walk',23,false,'Walk in your city (R)');
      text(c,'Or visit a finished utopia',w/2,207,18.7,'#ffe99a','bold','center',w-48);
      for(let i=0;i<4;i++){
         const [name,kicker,desc,ink,glow,ic]=passes[i];
         const id='daypass'+i,x=24,y=231+i*130,b=w-48,height=116;
         const hot=L.hover(g,id),press=g.held===id;
         c.save();if(hot&&!press)c.translate(0,-2);
         Sky.enamel.button(c,x,y,b,height,hot?'yellow':'paper',4,2.1,press);
         c.save();c.beginPath();c.roundRect(x,y,b,height,12);c.clip();
         rect(c,x,y,6,height,0,ink);
         c.fillStyle=ink+'13';c.fillRect(x+6,y,142,height);
         c.drawImage(sketch(i),x+6,y+6,142,104);
         for(let j=0;j<10;j++)line(c,[[x+148,y+4+11.9*j],[x+148,y+10+11.9*j]],ink+'92',1.12);
         c.restore();
         for(let d of [0,height])disk(c,x+148,y+d,6.7,'#0f2338');
         const left=x+166;
         text(c,'0'+(i+1)+'   /   '+kicker,left,y+24,13.6,ink,'number','left',b-219,.55);
         text(c,name,left,y+54,26.4,'#11283a','italic','left',b-217,-.43);
         text(c,desc,left,y+87,16.55,'#203750','regular','left',b-182);
         disk(c,x+b-33,y+47,17.5,ink);icon(c,hot?'right':ic,x+b-33,y+47,19.8,'#fff7e4');
         c.restore();
         L.hit(g,id,x,y,b,height,'Take the '+name+' tour. '+desc)
      }
      text(c,'Leave the tour at any time to return to your city.',w/2,766,16.9,'#9adbd8','bold','center',w-49)
   })
 }
 function start(g,i){
    const G=Sky.game,A=Sky.roam;
    if(!passes[i]||g.trip)return false;
    const home=g.s,city=Sky.rules.showcase();
    if(!city)return false;
    G.cue(g,'page');G.page(g,g.passReturn||(g.homeBoard?'charter':null));g.passReturn=null;
    g.s=city;
    A.enter(g,[10,30,22,16][i]);g.trip.home=home;
    if(i===0)Sky.airways.board(g,10);
    if(i===1)A.toggle(g,'ride');
    if(i===2){Sky.drive.enter(g);Sky.drive.route(g,18)}
    if(i===3)Sky.places.enter(g,16);
    g.trip.liveSky=false;g.trip.light=[1,0,2,0][i];return true
 }
 return {start,draw,sketch}
})();

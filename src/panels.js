'use strict';
Sky.panels=(()=>{
 const R=Sky.rules,B=Sky.layout,I=Sky.ink,{colors:P,icon,text,para,rect,line,poly,disk,raise,flat,grad}=I;
 const {hit,button,small,hover}=B;
 const dim='#cfe1f8',Z=Sky.enamel,X=Sky.pixel;
 const nameOf=id=>R.cards[id]?.name||['Civic Center','Old Port','North Terrace','Bayfront'][id-10];
 const stageName=s=>s.stage===3?'Post-singularity utopia':'Phase 0'+(s.stage+1)+'  /  '+R.stages[s.stage];
 function dialog(c,g,l,w,h,title,eyebrow,canClose,draw){
    const a=Math.min((l.W-24)/w,(l.H-26)/h,l.mobile?1.18:1.08),x=(l.W-a*w)/2,y=(l.H-a*h)/2;
    c.save();c.fillStyle='#051224aa';c.fillRect(0,0,l.W,l.H);
    g.hits=[];if(canClose)hit(g,'dismiss',0,0,l.W,l.H,'Close');
    const n=g.hits.length;
    c.translate(x,y);c.scale(a,a);
    Sky.enamel.window(c,0,0,w,h,'deep');
    hit(g,'sheet',0,0,w,h,title,true);
    text(c,eyebrow.toUpperCase(),30,32,14.73,'#fff2a4','number','left',w-115,1.42);
    Sky.enamel.letter(c,title,29,73,37,'#fff8e2','italic','left',w-85,3.74);
    Sky.enamel.rule(c,29,106,w-58);
    if(canClose)small(c,g,'back','close',w-40,40,42,'Close',true);
    draw(w,h);
    for(let j=n;j<g.hits.length;j++){
       const q=g.hits[j];q.x=q.x*a+x;q.y=q.y*a+y;q.w*=a;q.h*=a
    }
    c.restore()
 }
 function row(c,x,y,w,ic,title,desc){
   Z.inset(c,x,y-4,42,42,'base');
   icon(c,ic,x+20.5,y+17.5,25,P.mint);
   text(c,title,x+54,y+5,20.8,'#fff','bold','left',w-56);
   para(c,desc,x+54,y+31,w-56,17.4,dim,'regular',20.4,2);
 }
 function help(c,g,l){
   dialog(c,g,l,542,793,'How to play','Meridian Bay    /    Field guide',true,(w,h)=>{
     const tab=g.helpTab||0,b=(w-48)/3;
     ['Cards','Explore','Charter'].forEach((label,j)=>{
        const key='guide'+j,x=24+b*j,active=j===tab;
        Z.button(c,x+3,126,b-6,44,active?'yellow':hover(g,key)?'blue':'navy',3,2,g.held===key);
        text(c,label,x+b/2,148,18,active?P.dark:'#fff','bold','center',b-28);
        hit(g,key,x+3,126,b-6,44,label+' guide')
     });
     const [a,mid,z]=R.modes[g.s.mode].goals;
     const data=tab===1?[
       ['ticket','Free roam   /   T','Tour a finished city or take a walk in your own. When you leave, your cards are just where you left them.'],
       ['walk','Step onto the street   /   R','WASD to move, drag to look. Press V, pick a stop and choose Guide me. Enter goes inside.'],
       ['radio','Rides and radio   /   L','Take a scooter, boat, floatplane, bus, bicycle or cab. Ask Finch for a job or directions.'],
       ['book','Open field notes   /   F','Find Lantern Night on page five. In the street, N opens the book and G introduces the Dots.'],
       ['camera','Take photographs   /   U','Find all six scenes on the photo walk. Check the time of day, then frame a shot and press Space.'],
       ['club','Visit Club 88','Press G on the title screen. In town, press G then C. Tap a Dot, try a new outfit or dance at the jukebox.']
     ]:tab===2?[
       ['flag','Start a charter   /   J','Four historic districts, two rivals, one bay. The council keeps a separate save for your strategy game.'],
       ['survey','Survey and settle','Survey unknown parcels. Press A to compare sites. Build eight districts and unlock a technology.'],
       ['trophy','Pick a project   /   V','Track one route to utopia. Trade wants two allies, Energy needs surplus power and Civic needs trust.'],
       ['link','Negotiate   /   N','Rivals claim land and gain mandate. Fill port orders, buy time with a blockade or form a lasting alliance.'],
       ['rail','Build a network   /   Z','Use Transit to draw cable lines and ease bottlenecks. Ride your own route between stations.'],
       ['time','Revisit the past   /   I','Replay each round in City history. Choose a moment and save a front page of The Meridian Gazette.']
     ]:[
       R.discovery(g.s)?['evolve','Reach 100 progress','Discovery takes about five builds. Standard and Expert give you a set number of city days. Take your time.']:['evolve','Beat three deadlines','Reach '+a+', '+mid+' and '+z+' total progress to unlock post-singularity utopia. Missing a goal ends the run.'],
       ['right','Swipe right to build','Pay the card price up front. Build shows what you’ll have left after daily income and refunds.'],
       ['left','Swipe left to pass','Trade one day for $3M plus daily income. Finance Row adds $2M to every pass.'],
       ['pin','Choose the site','Press P to compare sites. The river returns $2M. Inland, each other era next door adds 2 progress.'],
       ['swap','Look one card ahead',R.discovery(g.s)?'Swap once per phase. With a letter pinned, press K to spend that swap on the district a resident needs.':'Swap the top two cards free once per phase. Tap a card or Next to see the outcome.'],
       ['stack','Build on your choices','Repeat districts earn 2 extra progress. Effects stack. In utopia, build or replace districts for free.']
     ];
     data.forEach(([ic,t,d],i)=>row(c,30,205+i*83,w-60,ic,t,d));
     const id=tab===2?'charter':tab===1?'passes':'guide1';
     button(c,g,id,28,h-80,(w-66)/2,53,tab===2?'Open charter':tab===1?'Choose a tour':'Explore guide','navy',tab===2?'flag':tab===1?'ticket':'walk',18);
     button(c,g,'ok',w/2+5,h-80,(w-66)/2,53,'Got it','lime','check')
   })
 }
 function ledger(c,g,l){
   const s=g.s,free=R.openCity(s);
   dialog(c,g,l,504,636,'City progress','Meridian Bay  /  '+R.modes[s.mode].title,true,(w,h)=>{
     R.stages.slice(0,3).forEach((title,i)=>{
       const active=s.stage===i,y=147+51*i;
       if(active)Z.inset(c,24,y-22,w-48,44,'well',true);
       icon(c,s.stage>i?'check':'evolve',50,y,24,s.stage>=i?P.lime:dim);
       text(c,title,74,y,19.4,'#fff');
       const day=s.stage>i?'Cleared':R.discovery(s)?active?'Now':'Later':R.count(active?s.days:R.modes[s.mode].duration[i]+(R.has(s,0)?2:0),'day')+(active?' left':'');
       text(c,day,255,y,16.5,active?P.lime:dim,'number','center',103);
       text(c,R.modes[s.mode].goals[i]+' progress',w-37,y,17,'#fff','number','right',127)
     });
     text(c,free?'Post-singularity utopia unlocked':'At 100, unlock post-singularity utopia.',w/2,294,18.4,P.mint,'bold','center',w-52);
     text(c,R.count(R.uses(s),'build')+'   /   '+R.count(s.time,'day')+' used   /   '+R.count(s.skips,'pass','passes'),w*.5,325,17,dim,'number','center',w-57);
     line(c,[[31,352],[w-31,352]],'#bfd5f041',1.41);
     text(c,R.discovery(s)?'Discovery':'Active bonuses',30,382,22,'#fff');
     if(R.discovery(s)){
        row(c,30,419,w-60,'time','Make time count','Each day cut from construction or returned by Quantum Labs adds 2 progress.');
        row(c,30,492,w-60,'walk','Take a detour','Walk, drive or fly at any time. Your city clock only moves when you build or pass.')
     }else if(!s.perks.length)para(c,'Clear a phase to choose a permanent bonus for this run. Every unused day at the first two deadlines also becomes $1M.',30,433,w-60,19.6,dim,'regular',24.8,4);
     else s.perks.forEach((i,j)=>{let a=R.perks[i];row(c,30,419+j*73,w-60,a.icon,a.title,a.description)});
     button(c,g,'ok',29,h-76,w-58,50,'Back to the city','lime')
   })
 }
 function book(c,g,l){
   const s=g.s,free=R.openCity(s);
   dialog(c,g,l,547,735,free?'Choose a district':'Districts',free?'Post-singularity utopia':'Ten cards  /  Three eras',true,(w,h)=>{
      text(c,free?'Tap a district to put it in your hand.':'Tap a district for its cost, timing and effects.',29,134,17.7,dim,'regular','left',w-58);
      for(const a of R.cards){
         const id=a.id,tx=25+252*(id%2),ty=161+108*Math.floor(id/2);
         const k='pickCard'+id,act=hover(g,k),col=Sky.print.accents[a.era];
         Z.button(c,tx,ty,242,98,act?'yellow':'paper',3,2.2,g.held===k);
         X.fill(c,tx+5,ty+5,90,84,'#231637',9);
         c.save();X.contour(c,tx+7,ty+7,86,80,7);c.clip();
         Sky.posters.draw(c,id,tx+7,ty+7,86,80);c.restore();
         text(c,a.name,tx+103,ty+23,18.7,P.dark,'italic','left',130,-.2);
         text(c,R.eras[a.era],tx+103,ty+47,15.7,col.ink,'bold','left');
         const line=free?(s.levels[id]?s.levels[id]+' built':'Free to place'):R.money(a.cost)+'  /  '+a.days+'d  /  +'+R.base(s,a);
         text(c,line,tx+103,ty+70,16.1,'#322747','number','left',131);
         if(s.levels[id]){disk(c,tx+15,ty+15,10,P.navy);icon(c,'check',tx+15,ty+15,14,P.lime)}
         hit(g,k,tx,ty,242,98,a.name+', '+R.eras[a.era]+'. '+s.levels[id]+' built.')
      }
      text(c,free?'Select any card, then choose its site.':'Base price    /    Build time    /    Progress',w*.5,h-27,16.4,dim,'bold','center',w-65)
   })
 }
 function details(c,g,l){
   const s=g.s,id=g.inspect,card=R.cards[id],base=g.from==='book',next=g.from==='next',built=g.from==='explore'||g.from==='map',free=R.openCity(s);
   const o=card?(built&&g.receipt||R.quote(s,id,g.site)):null,cost=card?R.money(base?card.cost:o.cost):'';
   let sub=!card?'Founding district':R.eras[card.era]+'   /   '+(built?'Site '+R.spots[g.inspectedSite].name:base?'Base plan':next?'Up next':'In hand');
   dialog(c,g,l,490,674,nameOf(id),sub,true,(w,h)=>{
      Sky.print.art(c,g,id,28,124,w-56,235,6);
      if(card){
        if(free)text(c,'No cost   /   No deadline',w*.5,390,21.8,P.lime,'bold','center');
        else {
          const stats=[['money',cost],['time',R.count(base?card.days:o.days,'day')],['evolve','+'+(base?R.base(s,card):o.points)+' progress']];
          stats.forEach(([ic,t],j)=>{
             const x=[43,167,298][j];icon(c,ic,x,389,24,P.lime);text(c,t,x+19,389,19.6,'#fff','number','left',j===2?131:100)
          })
        }
        para(c,card.effect,w*.5,434,w-62,19.8,'#fff','regular',24,2,'center');
      }else{
        const intro=['The original city center connects both banks through the main bridge.','Trading houses surround the clock tower on the north bank.','Apartments and an outdoor court anchor the northern suburbs.','The Ferris wheel and riverside fair mark the south bank.'][id-10];
        para(c,intro,w*.5,398,w-73,20.2,'#fff','regular',24,3,'center')
      }
      Z.inset(c,27,485,w-54,92,'base');
      if(!card||built||base||free){
        const a=!card?'Part of the original city. It cannot be replaced and does not count for era bonuses.':base?card.detail+'. '+(!s.levels[id]?'No copies in this city.':s.levels[id]===1?'Built once.':'Built '+s.levels[id]+' times.'):built?card.detail+'. '+(free?'You can replace this district in free build.':'Its effect lasts for this run.'):card.detail+'. The city now supports free construction and redevelopment.';
        para(c,a,w*.5,517,w-90,18.1,dim,'regular',22,2,'center')
      }else if(o.blocked){
         text(c,o.blocked,w*.5,510,19.7,'#ffc78e','bold','center');
         text(c,'Pass for '+R.money(R.passGain(s))+(s.swapped?'.':' or swap the top two cards for free.'),w/2,545,17.1,dim,'regular','center',w-78)
      }else{
         const site=o.rebate?'$2M waterfront refund':o.bonus?'+'+o.bonus+' from nearby eras':o.lv?'Repeat bonus included':'Daily income included';
         text(c,'After building   /   '+site,w*.5,510,16.65,dim,'bold','center',w-82);
         const clock=R.discovery(s)?'Day '+(1+Math.max(0,s.time+o.days-o.refund)):R.count(o.left,'day')+' left';
         text(c,R.money(o.balance)+'   /   '+clock+'   /   '+o.total+' progress',w*.5,544,19.4,P.mint,'number','center',w-70)
      }
      const action=built||base?'backInfo':next&&!s.swapped?'swapNow':!next&&!o.blocked?'buildNow':'backInfo';
      const lab=action==='swapNow'?'Swap for free':action==='buildNow'?free?'Place district':'Build for '+cost:built?'Back to the city':base?'Back to districts':'Back to hand';
      if(built){
         button(c,g,'backInfo',28,h-77,147,52,'Back','navy','left');
         button(c,g,'visitSite',187,h-77,w-215,52,'Visit on foot','lime','walk')
      }else button(c,g,action,28,h-77,w-56,52,lab,'lime')
   })
 }
 function menu(c,g,l){Sky.title.screen(c,g,l)}
 function confirm(c,g,l){
   const s=g.s,mode=g.nextMode;
    dialog(c,g,l,464,399,g.nextSeed===s.seed&&mode===s.mode?'Replay this run?':'Start a new city?',R.modes[mode].title,true,(w,h)=>{
     const warning=g.post?.order?.length?'This replaces your city. You keep your letters, piers and records.':'This replaces your current city. Your best score and win count will stay.';
     para(c,warning,w/2,151,w-87,19.5,'#e5f0fc','regular',24,3,'center');
     text(c,'Targets    '+R.modes[mode].goals.join('   /   '),w/2,222,20,P.lime,'number','center');
     button(c,g,'confirm',27,263,w-54,53,'Start run','lime','',20,false,'Start run. '+warning);
     button(c,g,'ok',27,326,w-54,48,'Keep playing','navy')
   })
 }
 function choose(c,g,l){
   const s=g.s;
   dialog(c,g,l,543,607,'Choose a bonus',R.stages[s.stage]+' complete',false,(w,h)=>{
     text(c,R.stages[s.stage+1]+'   /   Reach '+R.modes[s.mode].goals[s.stage+1]+' total progress',w/2,139,20.5,'#fff','bold','center',w-54);
     text(c,s.days?R.count(s.days,'unused day')+(s.days===1?' earns ':' earn ')+R.money(s.days)+' for the next phase.':'You cleared this phase on the last day.',w/2,170,17.75,dim,'regular','center',w-62);
     s.choices.forEach((id,j)=>{
       const x=28,y=201+j*115,b=w-56,key='perkPick'+id,v=R.perks[id],hot=hover(g,key);
       Z.button(c,x,y,b,101,hot?'yellow':'paper',4,2.2,g.held===key);
       Z.inset(c,x+17,y+22,55,55,'well');
       icon(c,v.icon,x+44,y+49,31,P.lime);
       text(c,v.title,x+88,y+29,24,P.dark,'italic','left',b-150,-.47);
       para(c,v.description,x+88,y+58,b-133,18.4,'#374b60','regular',21,2);
       icon(c,'angle',x+b-24,y+49,23,P.navy);
       hit(g,key,x,y,b,101,v.title+'. '+v.description)
     });
     text(c,'This bonus lasts for the rest of the run.',w/2,h-35,17.6,dim,'regular','center')
   })
 }
 function lost(c,g,l){
   const s=g.s,gap=R.goal(s)-s.progress;
   dialog(c,g,l,486,491,'Time ran out',R.stages[s.stage]+'  /  Run ended',false,(w,h)=>{
     text(c,s.progress+' / '+R.goal(s)+' progress',w*.5,157,30,P.lime,'number','center');
     text(c,R.count(R.uses(s),'new district')+'   /   '+R.count(s.skips,'pass','passes')+'   /   '+R.count(s.time,'day'),w/2,203,17.8,dim,'number','center',w-64);
     const tip=s.skips>3?'An Aeroport turns passes into progress.':!s.swapped?'Try swapping to get a faster project.':'Try an inland site next to a different era.';
     para(c,'You needed '+gap+' more progress. '+tip,w*.5,246,w-79,18.6,'#fff','regular',23,2,'center');
     button(c,g,'replay',28,301,w-56,51,'Replay this shuffle','lime','loop');
     button(c,g,'new',28,363,w-56,49,'New city','navy','city');
     button(c,g,'roam',28,422,w-56,46,'Roam your city','navy','walk',18.8)
   })
 }
 function delivery(c,g,l){
   const a=Sky.planner.delivery(g);
   if(!a)return;
   const {q,k,task,id,where,cmd,reason,person,host}=a,free=R.openCity(g.s);
   const title=Sky.postbag.stories[k>>1].title;
   dialog(c,g,l,534,623,title,person+'’s request    /    '+String(1+(k>>1)).padStart(2,'0'),true,(w,h)=>{
      const x=28,y=125,wide=w-56,end=y+270;
      // A perforated ticket from the city post office. Its right end
      // carries the resident's face as a cancellation mark.
      X.fill(c,x,y+6,wide,270,'#101134',16);
      X.fill(c,x,y,wide,270,Z.grad(c,x,y,0,270,'paper'),15);
      X.fill(c,x+12,y+12,wide-24,251,'#fff8df',9);
      const m=x+18,n=y+19;
      X.fill(c,m-2,n-2,202,141,'#463155',7);
      Sky.posters.draw(c,id,m+2,n+2,194,133);
      const sx=x+237;
      text(c,'DISTRICT CARD',sx,y+38,16,'#8b443a','number','left',wide-265,1.4);
      Z.letter(c,R.cards[id].name,sx,y+75,29.4,'#242053','italic','left',wide-251,2.7,'#ffffff');
      const detail=!where?'No open lot':where.name+'   '+(where.water?'Waterfront':'Inland');
      icon(c,'pin',sx+10,y+112,22,P.navy);
      text(c,detail,sx+29,y+112,19.6,'#194b72','bold','left',wide-283);
      const line2=free?'Free build':q?R.money(q.cost)+'   /   '+R.count(q.days,'day')+'   /   +'+q.points:'';
      text(c,line2,sx,y+143,19,'#17594e','number','left',wide-258);
      for(let j=18;j<wide-14;j+=13){c.fillStyle='#ae795e';c.fillRect(x+j,y+171,7.5,2)}
      for(let xx of [x,x+wide])disk(c,xx,y+172,9,'#1a2569');
      Sky.puppets.head(c,x+54,end-51,74,host,true);
      para(c,task.task,x+100,end-65,wide-128,20.9,'#322248','bold',26,2);
      Z.inset(c,x,end+24,wide,95,'base');
      const mark=cmd==='plan'||cmd==='focus'?'pin':cmd?'swap':'lock';
      icon(c,mark,x+35,end+70,32,P.lime);
      const compact=reason.length<78;
      para(c,reason,x+65,end+(compact?58:48),wide-84,19.7,'#fff8d9','regular',23,3);
      button(c,g,'back',x,h-82,146,56,'Back','navy','left',20.5);
      const label=!cmd?'Not available':cmd==='focus'?'Mark '+where.name:cmd==='plan'?'Choose district':'Use my swap';
      button(c,g,'acceptPlan',x+159,h-82,wide-159,56,label,'lime',mark,22,!cmd)
   })
 }
 function render(c,g,l,o){
   switch(g.page){
     case 'delivery':return delivery(c,g,l);
     case 'passes':return Sky.visitors.draw(c,g,l);
     case 'help':return help(c,g,l);case 'ledger':return ledger(c,g,l);
     case 'book':return book(c,g,l);case 'detail':return details(c,g,l);
     case 'menu':return menu(c,g,l);case 'confirm':return confirm(c,g,l);
     case 'choose':return choose(c,g,l);case 'lost':return lost(c,g,l);
     case 'victory':return Sky.keepsake.screen(c,g,l);case 'sites':return Sky.planner.compare(c,g,l,o)
   }
 }
 return {render,nameOf,dialog,row}
})();

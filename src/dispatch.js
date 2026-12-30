'use strict';
// Out-of-turn decisions and the municipal desk. No timer runs behind these panes.
Sky.dispatch=(()=>{
 const C=Sky.charter,I=Sky.ink,L=Sky.layout,R=Sky.rules;
 const {text,para,icon,line,rect,grad,disk,poly,raise,flat,colors:P}=I;
 const weak='#b5cbdf',bright='#88f1d7',warn='#ffad86',navy='#0b2037',pale='#e9f3ff';
 function draw(c,g,l){
    const u=g.council,X=g.charter,A=u.a,page=u.page;
    const dialog=(height,heading,kicker,body,w=500,closable=true)=>Sky.panels.dialog(c,g,l,w,height,heading,kicker,closable,body);
    const btn=(id,x,y,w,h,s,theme='navy',ic='',sz=18.6,off=false,label=null)=>L.button(c,g,'cc.'+id,x,y,w,h,s,theme,ic,sz,off,label);
    const full=(id,y,w,s,theme='navy',ic='',off=false,sz=19.1,desc=null)=>btn(id,24,y,w-48,50,s,theme,ic,sz,off,desc);
    const pair=(y,w,A,B)=>{[A,B].forEach(([id,s,theme,ic,off],k)=>btn(id,24+(w-38)/2*k,y,(w-58)*.5,49,s,theme,ic,18.3,off))};
    const rule=(w,y)=>Sky.enamel.rule(c,26,y,w-52);
    function tabs(w,labels,tints=[],y=130){
       const span=(w-42)/labels.length;
       labels.forEach((s,i)=>{
          const key='cc.tab.'+i,x=21+span*i,on=u.tab===i;
          const hue=tints[i];
          Sky.enamel.button(c,x+3,y,span-6,42,on?'yellow':L.hover(g,key)?'blue':'navy',3,2,on);if(hue&&!on)Sky.pixel.fill(c,x+14,y+35,span-28,3,hue,0);
          text(c,s,x+span/2,y+21,16.9,on?P.dark:'#fff','bold','center',span-19);
          L.hit(g,key,x,y,span,42,s)
       })
    }
    function row(y,w,ic,title,detail,tint=bright){
       Sky.enamel.inset(c,26,y,41,41,'base');icon(c,ic,46.5,y+20.5,25,tint);
       text(c,title,81,y+7,20.1,'#fff','bold','left',w-103);
       para(c,detail,81,y+32,w-111,17.8,weak,'regular',21.6,3)
    }
    const info=(s,w,y,sz=17.1,tint=weak)=>text(c,s,w/2,y,sz,tint,'bold','center',w-50);
    if(page==='zones'||page==='zoningGuide')return Sky.zoning.draw(c,g,l);
    if(page==='intro')return dialog(705,'The Meridian Charter','Strategy   /   A separate city',(w,h)=>{
       // Small locator plate. The chart is drawn from this run's real geography.
       const y=121;
       Sky.enamel.inset(c,25,y,w-50,145,'well');
       const x=w-152;
       for(let p of R.spots){
          const px=x+Math.round((p.i+2)*21),py=y+17+(p.j+3)*18.2,owner=X.owner[p.n];
          const tint=owner<0?'#325470':owner===0?P.lime:C.cities[owner-1].tint;
          rect(c,px,py,18,15,3,tint);
          if(owner>=0)icon(c,owner?'flag':'city',px+9,py+7.7,11,navy)
       }
       for(let j=0;j<3;j++)line(c,[[x,y+86+5*j],[x+24,y+84+5*j],[x+62,y+87+5*j],[x+103,y+83+5*j]],'#70d3ec99',1.4);
       Sky.enamel.letter(c,'Beat two',43,y+36,30,'#fff9da','italic','left',w-217);
       Sky.enamel.letter(c,'rival mayors',43,y+70,30,P.lime,'italic','left',w-217);
       Sky.enamel.letter(c,'to utopia!',43,y+104,30,'#fff9da','italic','left',w-217);
       row(291,w,'survey','Explore the frontier','Survey striped parcels to find resources. The first scan each round is free.');
       row(380,w,'city','Build eight districts','Pick a plan and a connected site. Building, retrofitting or taking a grant ends the round.');
       row(472,w,'trophy','Win a race to utopia','Meet one project’s goals before another city wins the mandate. Keep trust above zero.',P.lime);
       full('start.0',566,w,'Found a city   /   16 rounds','lime','flag');
       pair(626,w,['start.1','Expert · 14 rounds','navy','bolt'],['exit','Back to cards','navy','left'])
    });
    if(page==='works'){
       const n=u.n,site=R.spots[n],id=u.tab,s=C.facilities[id],f=C.facility(X,n);
       const same=f===s,locked=!!f&&!C.free(X),free=C.free(X);
       const q=same?null:Sky.chamber.forecast(g,'retro',n,id);
       const target=id?C.reach(X,n):[n,...site.neighbors.filter(i=>X.owner[i]===0)];
       const overlap=id?target.filter(i=>A.services[id][i]>(same?1:0)):[];
       const fresh=target.length-overlap.length;
       return dialog(680,'Public works',site.name+'    /    '+Sky.panels.nameOf(X.slots[n])+'    /    '+(free?'Free':R.money(X.cash)),(w,h)=>{
          tabs(w,C.facilities.map(a=>a.short),C.facilities.map(a=>a.tint));
          const hue=s.tint;
          Sky.enamel.inset(c,25,191,w-50,267,'base');
          const x0=41,y0=207,cx=35,cy=34;
          // Keep the same five by six geography and actual links as the main map.
          line(c,[[x0-6,y0+144],[x0+59,y0+142],[x0+114,y0+147],[x0+174,y0+144]],'#2a6693',6);
          for(const p of R.spots){
             const i=p.n,x=x0+cx*(p.i+2),y=y0+cy*(p.j+3)-(p.j>0?14:0);
             if(i>=15&&i<=18)line(c,[[x+15,y+22],[x+15,y+cy+30]],'#516782',4);
             const our=X.owner[i]===0,on=target.includes(i),duplicate=overlap.includes(i);
             const tone=i===n?hue:on&&!duplicate?hue+'65':our?'#24415c':'#142940';
             rect(c,x,y,30,28,5,tone,on||our?(on?hue:'#7191aa'):null,i===n?2:1);
             if(i===n)icon(c,s.icon,x+15,y+14,20,navy);
             else if(duplicate)icon(c,'check',x+15,y+14,15,hue);
             else if(our)text(c,p.name,x+15,y+14,14,on?'#fff':weak,'number','center',25)
          }
          const l=234,r=w-l-36;
          text(c,s.name,l,224,23.5,hue,'italic','left',r,-.45);
          para(c,s.detail,l,258,r,17.3,pale,'regular',21.5,4);
          const count=id?target.length:target.length-1;
          const units=id?count===1?'district':'districts':count===1?'road':'roads';
          text(c,count+' '+units+(id?' in reach':' linked'),l,348,18.1,hue,'bold','left',r);
          const extra=id?(overlap.length?fresh+' unique, '+overlap.length+' shared. ':'')+'Two roads or one bridge. '+(overlap.length?'Shared sites count once.':'Only new districts count.'):'Extra lanes apply to new roads here as your city expands.';
          para(c,extra,l,380,r,16.4,weak,'regular',20.6,3);
          const a=q?.a||A;
          const label=same?'Installed   /   current network':locked?'Preview only   /   '+f.short+' installed':free?'Free construction':'After this round';
          text(c,label.toUpperCase(),26,486,14.2,weak,'number','left',w-111,.95);
          const data=[['Budget',R.money(Math.max(0,!free&&q?q.balance:X.cash)),!free&&q?.balance<0],
             ['Power',C.sign(a.grid),a.grid<0],['Excess',a.jams,a.jams>0],
             ['Trust',!free&&q?q.confidence:X.trust,!free&&q?.confidence<X.trust],['Ideas',X.ideas+(!free&&q?a.ideas:0),false]];
          const span=(w-50)/5;
          Sky.enamel.inset(c,25,506,w-50,71,'base');
          data.forEach(([key,v,danger],i)=>{
             const x=25+span*(i+.5);
             text(c,key,x,525,15.8,weak,'bold','center',span-7);
             text(c,v,x,554,21,danger?warn:bright,'number','center',span-7)
          });
          if(locked||same)full('back',600,w,'Back to district','navy','left');
          else full('install',600,w,q.block||('Install '+s.short.toLowerCase()+'   /   '+(free?'Free':'$6M  ·  1 round')),'lime',q.block?'lock':s.icon,!!q.block)
       },510)
    }
    if(page==='tech')return dialog(691,'Research',X.ideas+' ideas    /    '+C.sign(A.ideas)+' per round',(w,h)=>{
       tabs(w,C.fields,C.tints);
       const field=u.tab,hue=C.tints[field];
       for(let j=0;j<3;j++){
          const t=C.tech[field*3+j],on=C.has(X,t.id),blocked=C.check(X,'study',t.id,0);
          const y=189+j*137;
          if(j)line(c,[[48,y-20],[48,y+8]],on?hue:'#466078',3);
          Sky.enamel.inset(c,24,y,w-48,125,on?'well':'base',on);
          disk(c,49,y+26,14,on?hue:'#0b2034');
          if(on)icon(c,'check',49,y+26,17,navy);
          else text(c,j+1,49,y+26,16.5,hue,'number','center');
          text(c,t.name,73,y+26,21,'#fff','bold','left',w-202);
          text(c,t.cost+' ideas',w-40,y+26,17.6,hue,'number','right',100);
          para(c,t.desc,40,y+55,w-80,16.35,pale,'regular',18.5,2);
          const title=on?'Learned':blocked||'Learn   ·   '+t.cost+' ideas';
          if(!on&&!blocked)btn('do.study.'+t.id,38,y+81,w-76,35,title,'lime','idea',16.6);
          else text(c,title,41,y+99,15.8,on?bright:weak,'number','left',w-80)
       }
       full('goals',610,w,'View utopia projects','navy','trophy')
    });
    if(page==='goals')return dialog(675,'Utopia projects',A.lots+' new districts   /   '+(C.free(X)?'Utopia':'Round '+X.turn+' of '+X.limit),(w,h)=>{
       tabs(w,C.fields,C.tints);
       const p=u.projects[u.tab];
       const hue=C.tints[p.id];
       icon(c,p.icon,48,215,29,hue);text(c,p.name,77,215,29,hue,'italic','left',w-254,-.65);
       text(c,p.desc,29,253,17.9,pale,'regular','left',w-58);
       p.rows.forEach((a,j)=>{
          const jobs=a.label==='Residents at work',tight=p.rows.length===6;
          const y=(tight?290:296)+j*(tight?42:51);
          Sky.enamel.inset(c,25,y-(tight?18:21),w-50,tight?37:43,a.ok?'well':'base');
          icon(c,a.ok?'check':'lock',48,y,19.5,a.ok?bright:weak);
          text(c,jobs?a.label+'   /   Zoning  ›':a.label,69,y,17.3,jobs?bright:'#fff','bold','left',w-193);
          if(jobs&&!C.terminal(X))L.hit(g,'cc.zones',25,y-18,w-50,37,'Zone homes and jobs');
          const val=a.need===0?a.val+' excess':a.need===1&&j===1?a.ok?'Learned':'Research':a.val+' / '+a.need;
          text(c,val,w-40,y,16.6,a.ok?bright:weak,'number','right',102)
       });
       if(!C.free(X)&&!p.ready){
          const tracked=g.projectPin===p.id;
          btn('pin',w-158,194,133,41,tracked?'Unpin':'Track',tracked?'lime':'navy','pin',17.4)
       }
       const help=C.free(X)?C.goals[X.goal].name+' inaugurated':p.ready?'Ready to inaugurate. No further turn required.':X.hard&&A.workers.filled<C.employedGoal?'Open Zoning (D) to connect homes and jobs.':g.projectPin===p.id?'Tracking this project on the city map.':'Choose one path. Track it from the map.';
       info(help,w,550,17.15,p.ready||C.free(X)?P.lime:pale);
       if(C.free(X))pair(584,w,['resume','View city','navy','map'],['vista','Fly to project','lime','fly']);
       else if(p.ready&&!C.terminal(X))full('do.found.'+p.id,584,w,'Found '+p.name,'lime','trophy');
       else pair(584,w,[p.id===0?'neighbors':'tech',p.id===0?'Other cities':'Research','navy',p.id===0?'flag':'idea'],['resume','View city','lime','map'])
    });
    if(page==='neighbors')return dialog(689,'Other cities','Mandate race    /    First to '+X.threat,(w,h)=>{
       X.rivals.forEach((r,i)=>{
          const city=C.cities[i],x=24,y=126+i*223,tint=city.tint;
          Sky.enamel.inset(c,x,y,w-48,210,'base');
          rect(c,x+14,y+14,36,36,10,tint);icon(c,'flag',x+32,y+32,22,navy);
          text(c,city.name,x+62,y+31,22.5,'#fff','bold','left',w-231);
          text(c,r.allied?'ALLIED':r.power+' / '+X.threat,w-39,y+31,18.3,tint,'number','right',117);
          rect(c,x+16,y+60,w-80,6,3,'#061a2e');
          rect(c,x+16,y+60,Math.max(2,(w-80)*(r.allied?1:Math.min(1,r.power/X.threat))),6,3,tint);
          const bonus=C.bounty(X,r);
          const msg=r.allied?city.pledge:r.frozen>=X.turn?'Blockade active through round '+r.frozen:'+'+C.rivalsScore(X,r)+' mandate per round    /    '+Math.min(r.deals,C.trades(X))+' of '+C.trades(X)+' credits';
          text(c,msg,41,y+90,16.5,tint,'number','left',w-82);
          const alert=bonus?'They’ll gain another '+bonus+' mandate if they claim '+R.spots[r.target].name+'. Build there first to stop them.':city.bio;
          para(c,r.allied&&r.pier>=0?'Deliveries from '+R.spots[r.pier].name+' bring in $2M each round.':alert,41,y+115,w-82,16,bonus?warn:pale,'regular',18.5,2);
          const lot=r.target>=0?r.target:city.start,name=r.target>=0?'Target '+R.spots[lot].name+' · R'+r.due:'Capital '+R.spots[lot].name;
          btn('target.'+lot,38,y+152,(w-86)*.5,43,name,'navy','map',16.7);
          btn('deal.'+i,w*.5+5,y+152,(w-86)*.5,43,r.allied?'Treaty':'Negotiate','light','link',17.9)
       });
       const n=X.rivals.filter(r=>r.pier>=0).length,ok=X.rivals.some((r,i)=>!r.allied&&r.pier<0&&C.shipping(X,i).ports.length);
       full('shipping',582,w,'Port orders    /    '+n+' of 2',ok?'lime':'navy','water');
       info(X.hard?'Expert pacts need three credits including a port order.':'Sign pacts to retire rivals from the race.',w,660,16.1)
    });
    if(page==='deal'){
       const i=u.tab,r=X.rivals[i],city=C.cities[i];
       return dialog(669,city.name,Math.min(C.trades(X),r.deals)+' of '+C.trades(X)+' credits   /   '+R.money(X.cash)+' on hand',(w,h)=>{
          info(r.allied?'Permanent treaty  ·  '+city.pledge:r.next>X.turn?'Envoy returns in round '+r.next:'A trade needs two rounds to settle.',w,137,17.6,city.tint);
          const options=[['deal',city.trade,city.fee,city.reward+(i===0&&r.until>=X.turn?' Active through round '+r.until+'.':'')],
            ['pact','Sign a pact',8,city.pledge+' They leave the race. '+(X.hard?'Three credits including a port order.':'Two trade credits.')],
            ['block','Blockade',4,'Stops them for three rounds. Lose 5 trust, a credit and their port order.']];
          options.forEach(([op,name,cost,effect],j)=>{
             const y=167+j*135,block=C.check(X,op,i,0);
             Sky.enamel.inset(c,24,y,w-48,124,'base');
             text(c,name,40,y+22,20,'#fff','bold','left',w-164);
             text(c,R.money(cost),w-42,y+22,19,city.tint,'number','right',82);
             para(c,effect,40,y+46,w-80,16.4,pale,'regular',18.3,2);
             const title=block||name+'    '+R.money(cost);
             btn('do.'+op+'.'+i,38,y+79,w-76,36,title,j===2?'red':'lime','',16.9,!!block)
          });
          pair(590,w,['neighbors','All cities','navy','left'],['shipping','Port orders','navy','water'])
       })
    }
    if(page==='shipping')return dialog(731,'Port orders','Foreign trade    /    +$'+A.exports+'M per round',(w,h)=>{
       para(c,'Build either listed district on the waterfront. Shipping earns one trade credit and $2M per round. Your partner gets 4 mandate now.',26,136,w-52,17.4,pale,'regular',21.5,3);
       X.rivals.forEach((r,i)=>{
          const y=210+i*201,city=C.cities[i],hue=city.tint;
          const sh=C.shipping(X,i),port=sh.ports.includes(u.n)?u.n:sh.select;
          const status=sh.live?'DELIVERING':r.allied?'CLOSED':port>=0?'SUPPLIER READY':'REQUEST';
          Sky.enamel.inset(c,24,y,w-48,189,'base');
          rect(c,40,y+16,31,31,9,hue);icon(c,'flag',55.5,y+31.5,18,navy);
          text(c,sh.title,82,y+31.5,21.5,'#fff','italic','left',w-265,-.35);
          text(c,status,w-41,y+31.5,13.8,sh.live||port>=0?P.lime:hue,'number','right',145,.54);
          text(c,city.name+'   /   '+r.power+' of '+X.threat+' mandate',42,y+66,16.8,hue,'number','left',w-84);
          const names=sh.types.map(j=>C.plans[j].name).join(' or ');
          const desc=sh.live?Sky.panels.nameOf(X.slots[r.pier])+'   ·   +$2M per round':names;
          icon(c,'water',51,y+99,19,bright);
          text(c,desc,68,y+99,17.6,pale,'bold','left',w-106);
          const plan=port<0&&sh.slot>=0&&!r.allied&&!sh.live;
          const block=sh.live||plan?'':r.allied?'Treaty signed':port<0?'No free waterfront nearby':C.check(X,'export',i,port);
          const act=sh.live?'quay.'+i:plan?'supplier.'+i:'ship.'+i;
          const label=block||(sh.live?'Visit pier '+R.spots[r.pier].name:plan?'Plan '+C.plans[sh.id].name+' at '+R.spots[sh.slot].name:'Ship from '+R.spots[port].name+'    /    +4 to '+city.short);
          btn(act,39,y+124,w-78,49,label,sh.live||plan?'navy':'lime',block?'lock':sh.live?'fly':plan?'map':'water',18.5,!!block)
       });
       info(X.hard?'You need an active delivery for each Expert pact.':'Accept an order before signing a pact.',w,631,16.1);
       full('neighbors',655,w,'All cities','navy','left')
    },520);
    if(page==='policy')return dialog(716,'City services','Policy    /    Changes take effect next round',(w,h)=>{
       const labels=[['Budget',R.money(X.cash),C.sign(A.cash)],['Power',C.sign(A.grid),'spare'],['Traffic',A.jams,'excess'],['Trust',X.trust,C.sign(A.trust)],['Ideas',X.ideas,C.sign(A.ideas)]];
       const span=(w-50)/5;
       labels.forEach(([name,val,detail],j)=>{
          const x=25+span*(j+.5);
          text(c,name,x,138,15.9,weak,'bold','center',span-5);
          text(c,val,x,166,22,'#fff','number','center',span-5);
          text(c,detail,x,189,14.7,bright,'bold','center',span-5)
       });
       const trouble=A.jams||A.shortage;
       Sky.enamel.inset(c,25,218,w-50,104,'base');
       text(c,trouble?'Service alert':'Service report',40,242,19.3,trouble?warn:bright);
       const report=A.jams?'Excess trips cost income and trust. Add a Metro Hub, solar canopies or cable cars in Transit.':A.shortage?'Blackouts halve ideas and cost trust. Add mills, Helio or buy batteries from Ochre.':'Roads and power are healthy. Three new districts cost $1M and 1 trust in upkeep per round.';
       para(c,report,40,268,w-80,16.5,pale,'regular',19.4,3);
       C.taxes.forEach((t,j)=>{
          const y=342+68*j,key='cc.do.tax.'+j,on=X.tax===j;
          Sky.enamel.button(c,25,y,w-50,60,on||L.hover(g,key)?'blue':'navy',2,2,on);
          text(c,t.name,42,y+18,18.9,on?bright:'#fff');
          text(c,t.desc,42,y+42,16,weak,'regular','left',w-107);
          icon(c,on?'check':'angle',w-54,y+30,23,on?bright:weak);
          L.hit(g,key,25,y,w-50,60,t.name+' · '+t.desc,on)
       });
       const ww=(w-67)/3;
       btn('atlas',24,637,ww,49,'City atlas','navy','map',16.8,false,'Review local output on the city map (A)');
       btn('zones',34+ww,637,ww,49,'Zoning','navy','city',16.8,false,'Zone homes and jobs (D)');
       btn('resume',44+2*ww,637,ww,49,'Apply','lime','check',16.8)
    });
    if(page==='cards')return dialog(750,'District plans',C.free(X)?'Free construction':'Reserve plans cost $3M extra',(w,h)=>{
       const n=u.n;
       C.plans.forEach((p,j)=>{
          const x=23+(j%2)*(w-36)*.5,y=128+Math.floor(j/2)*109,ww=(w-56)*.5;
          const id=p.id,key='cc.card.'+id,on=u.plan===id;
          const price=C.price(X,n,id,A),tint=on?P.lime:L.hover(g,key)?'#fff':'#38536c';
          Sky.enamel.inset(c,x,y,ww,99,'base',on);
          Sky.print.model(c,g,id,x+5,y+30,70,52,false);
          text(c,p.name,x+10,y+16,17,'#fff','bold','left',ww-65);
          text(c,R.money(price),x+ww-9,y+16,15.4,price>X.cash?warn:bright,'number','right',51);
          const effect=[['income',p.cash],['power',p.grid],['trust',p.trust],['ideas',p.ideas]].filter(e=>e[1]).map(([s,v])=>C.sign(v)+' '+s);
          if(!p.trips)effect.unshift('Station');
          text(c,effect[0]||'District',x+80,y+43,15.25,pale,'number','left',ww-87);
          text(c,effect[1]||p.trips+' trips',x+80,y+64,15,weak,'number','left',ww-87);
          text(c,X.hand.includes(id)?'In hand':'Reserve',x+ww-10,y+84,13.1,X.hand.includes(id)?P.lime:weak,'number','right',ww-25);
          L.hit(g,key,x,y,ww,99,'Select '+p.name+' for '+R.money(price))
       });
       full('compare',678,w,'Compare sites for '+C.plans[u.plan].name,'light','map',false,18.1,'Compare sites for '+C.plans[u.plan].name+' (A)')
    },540);
    if(page==='help')return dialog(734,'How to govern','The Meridian Charter    /    '+X.limit+' rounds',(w,h)=>{
       tabs(w,['City','Network','Works','Rivals']);
       const guides=[
         [['survey','Survey the frontier','Scan the striped parcels to discover clay, orchards, sunlight, archives or artifacts. One free scan each round.'],
          ['deck','Choose a plan','Three district cards arrive every round. Use the swap once or choose any reserve plan for $3M more.'],
          ['city','Connect a district','Build beside your city. You can build across a bridge. Check the five totals before confirming.'],
          ['time','End the round','Build, acquire, retrofit or take a grant. Other decisions are free turns. Each round pays income and brings a new hand.']],
         [['bolt','Keep the lights on','Negative power halves your research and drains trust. Solar plants, mills and sunny sites add power.'],
          ['network','Follow the commuters','Traffic follows streets to a station. Each road carries three trips, each bridge two. Select Traffic to preview your plan.'],
          ['rail','Remove the bottleneck','Red roads cost cash and trust. In Transit, link your districts to add two lanes, then ride the cable car.'],
          ['heart','Zone homes and jobs   /   D','In Policy, choose Zoning. Link homes to shops or studios within two roads or on one cable line. Expert needs four workers.']],
         [['city','Upgrade a district','Select one of your new districts. Spend $6M and a round on a single upgrade. Swap freely after victory.'],
          ['sun','Watch the roads','Solar canopies add three lanes on each road from the site. They also raise power, income and ideas.'],
          ['heart','Plan a service area','Clinics raise trust. Libraries boost research. They serve new districts up to two roads away, including their own.'],
          ['book','Space them out','Bridges count as two roads. Hubs pass the service along. Each district can use one clinic and one library.']],
         [['flag','Watch their flags','Two independent cities claim parcels and gain mandate. Beat both to their target, or invite them to leave the race.'],
          ['link','Send an envoy',X.hard?'Expert pacts cost three credits including a port order. Trade, supply a waterfront district, then return for a pact.':'Two trades unlock a pact. Filling a port order also counts. Blockades buy time. Buy outposts at your border.'],
          ['idea','Research one branch','Ideas buy technology. Focus on one branch to unlock its final project. Extra ideas can fund a second branch.'],
          ['trophy','Found a utopia',X.hard?'Build eight districts and connect four residents to jobs in Zoning. Complete and inaugurate one project.':'Build eight districts, complete one project and inaugurate it. You can keep building for free after victory.']]
       ];
       guides[u.tab].forEach(([ic,title,desc],j)=>row(206+110*j,w,ic,title,desc));
       full('back',655,w,'Got it','lime','check')
    });
    if(page==='vote'){
       const q=C.incidents[X.event];
       if(!q)return;
       return dialog(536,q[0],'Round '+X.turn+'   /   Council vote',(w,h)=>{
          icon(c,'hand',w/2,151,45,P.lime);
          para(c,q[1],w/2,202,w-75,19.6,pale,'regular',24.6,3,'center');
          for(let i=0;i<2;i++){
             const choice=q[i+2],block=C.check(X,'event',i,0);
             const y=290+83*i,key='cc.do.event.'+i;
             Sky.enamel.button(c,26,y,w-52,72,block?'off':L.hover(g,key)?'blue':'navy',3,2);
             text(c,choice[0],44,y+23,20.5,'#fff');
             text(c,block||C.delta(...choice.slice(1)),44,y+49,16.9,block?warn:bright,'number','left',w-121);
             icon(c,block?'lock':'right',w-57,y+36,23,block?warn:bright);
             L.hit(g,key,26,y,w-52,72,choice[0]+' · '+C.delta(...choice.slice(1)),!!block)
          }
          info('Optional. The motion expires at the end of this round.',w,487,16.1)
       })
    }
    if(page==='log')return dialog(707,'Council record','Seed '+X.seed+'    /    '+X.limit+' rounds',(w,h)=>{
       tabs(w,['Latest','Earlier']);
       const lines=X.log.slice(u.tab*9,u.tab*9+9);
       if(!lines.length)info('No more entries.',w,268);
       lines.forEach(({round,line:label},i)=>{
          const y=201+i*47;
          text(c,'R'+round,28,y+4,15.8,bright,'number','left',38);
          para(c,label,73,y,w-100,16,pale,'regular',18.4,2);
          rule(w,y+32)
       });
       pair(630,w,['back','Return','navy','left'],['history','City history','light','time'])
    });
    if(page==='menu')return dialog(680,'Council menu',(X.hard?'Expert':'Charter')+'    /    Seed '+X.seed,(w,h)=>{
       full('resume',131,w,'Resume city','lime','map');
       pair(194,w,['help','How to play','navy','help'],['log','Record','navy','calendar']);
       pair(257,w,['settings','Graphics & sound','navy','settings'],['vault','Save & share','light','link']);
       pair(320,w,['notes','Field notes','navy','quill'],['see.16','Old Port','navy','walk']);
       pair(383,w,['exit','Back to cards','navy','left'],['history','City history','light','time']);
       rule(w,462);pair(484,w,['atlas','City atlas','light','map'],['reset','New charter','navy','loop']);
       para(c,'Open City atlas to compare sites before a build. Your charter and card game save separately.',w/2,578,w-82,18,weak,'regular',23,3,'center')
    });
    if(page==='reset')return dialog(495,'Replace this charter?','New city',(w,h)=>{
       para(c,'This replaces your current charter. Your original card game and field notes will stay.',w/2,149,w-69,18.5,pale,'regular',23.4,3,'center');
       full('replay',231,w,'Replay this map','navy','loop');
       full('start.0',292,w,'New charter   /   16 rounds','navy','flag');
       full('start.1',353,w,'Expert charter   /   14 rounds','navy','bolt');
       full('back',414,w,'Keep playing','lime','check')
    });
    if(page==='result'){
       const won=C.free(X);
       return dialog(628,won?C.goals[X.goal].name:'A new council',won?'Post-singularity utopia':'Mandate over',(w,h)=>{
          I.halo(c,w/2,197,101,won?'#cdff702f':'#ff946927');
          icon(c,won?'trophy':'flag',w/2,193,73,won?P.lime:warn);
          info(A.lots+' districts   /   Round '+X.turn+'   /   '+X.trust+' trust',w,273,19.6,bright);
          para(c,won?'Your project now floats above the river. Fly up for a closer look, or keep building for free.':X.reason,w/2,322,w-78,19.2,pale,'regular',24,4,'center');
          full(won?'resume':'reset',422,w,won?'Continue in utopia':'New charter','lime',won?'city':'loop');
          if(won)pair(483,w,['see','Walk the streets','navy','walk'],['vista','Fly to project','navy','fly']);
          else full('see',483,w,'Walk the streets','navy','walk');
          pair(544,w,['exit','Back to cards','navy','left'],['history','City history','light','time'])
       },500,won)
    }
 }
 return {draw}
})();

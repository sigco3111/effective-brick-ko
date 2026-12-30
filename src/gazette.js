'use strict';
// An exportable front page typeset from a single turn of the player's own game.
// Everything here, including the skyline photograph, is generated locally.
Sky.gazette=(()=>{
 const {rect,text,line,disk,poly,icon,para}=Sky.ink,{goals,cities}=Sky.charter;
 const R=Sky.rules,ink='#162a33',muted='#455863',rust='#a63c21',aqua='#09695e';
 const W=1800,H=2250,X=78,right=W-X,span=right-X;
 const font='Georgia, "Times New Roman", serif';
 function type(c,msg,x,y,max,sz=60,style='bold',color=ink,align='left'){
    c.font=style+' '+sz+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
    c.fillText(msg,x,y,max)
 }
 function heading(f){
    return f.tag==='start'?'Three cities stake a claim':
       f.tag==='lost'?'New council takes the helm':
       f.tag==='win'?['Open Strait unites the bay','A second sun over Meridian','A garden takes to the skies'][f.goal]:
       f.tag==='grant'?'City lands a $6M grant':f.tag==='retro'?f.title+' opens its doors':
       f.tag==='annex'?f.title:f.tag==='build'?f.title+' opens for business':'Council reconvenes on the bay'
 }
 function chart(c,frames,x,y,w,h,field,max,color){
    const N=frames.length;
    const points=frames.map((f,i)=>[x+5+(w-10)*i/Math.max(1,N-1),y+h-h*f[field]/max]);
    for(let j=0;j<3;j++)line(c,[[x,y+j*h/2],[x+w,y+j*h/2]],'#2e525a50',1.5);
    if(N>1){
       poly(c,[[x+5,y+h],...points,[x+w-5,y+h]],color+'1c');line(c,points,color,4.2)
    }
    for(let j=0;j<N;j++)disk(c,points[j][0],points[j][1],j===N-1?7:4.1,color,'#f5edd4',1.8)
 }
 function graph(c,a,f){
    const w=485;
    text(c,'CITY ACCOUNTS',X,1532,25,rust,'number','left',w,2.64);
    [0,1].forEach(j=>{
       const y=1603+j*249;
       type(c,j?'Public trust':'Treasury',X,y,331,48,'bold');
       text(c,j?f.trust+' / 100':R.money(f.cash),X+w,y,33,j?aqua:rust,'number','right',171);
       const max=j?100:Math.max(24,...a.map(q=>q.cash));
       chart(c,a,X,y+65,w,113,j?'trust':'cash',max,j?aqua:rust)
    });
    text(c,a.length>1?'FOUNDING   —   ROUND '+f.no:'OPENING BALANCE',X,2089,24,muted,'number','left',w,1.81)
 }
 function dispatch(c,a,f){
    const x=631,w=550;
    text(c,'FROM THE COUNCIL',x,1532,25,rust,'number','left',w,2.64);
    const n=f.marker.filter(r=>r.treaty).length,piers=f.marker.filter(r=>r.pier>=0).length;
    const tech=f.techs+' '+(f.techs===1?'advance':'advances');
    const lead=f.tag==='win'?goals[f.goal].name:f.tag==='lost'?'Mandate ends':n===2?'A common cause':piers?'Commerce afloat':f.jams?'Traffic report':f.grid<0?'Lights flicker':f.techs?'At the academy':'Roll call';
    const headline=f.tag==='win'?['The three cities have signed a common charter. A ceremonial airship now circles above the river.','Engineers lit the Solar Crown today. Its rings throw a second dawn across the water.','Garden Union opened its flying conservatory. The city’s first aerial orchard is now in season.'][f.goal]:
       f.tag==='lost'?'The council has left office. Its last act was to file this account of the city for the next administration.':
       n===2?'Ochre Works and Violet Quay have joined the federation. Both cities have left the race for the mandate.':
       piers?'The port now fills '+(piers===1?'one overseas order':'two overseas orders')+'. The quays bring in '+R.money(2*piers)+' every round.':
       f.jams?'The streets are over capacity by '+f.jams+' '+(f.jams===1?'trip.':'trips.')+' Planners are weighing a new cable line to take the load off the roads.':
       f.grid<0?'A power shortage has cut the pace of research. The city needs another '+(-f.grid)+' units of electricity to balance the grid.':
       f.techs?'Researchers report '+tech+'. They have '+f.ideas+' ideas left to pursue under the current budget.':
       'Four historic districts form the heart of the charter. Across the bay, two rival councils are drawing up their own plans.';
    type(c,lead,x,1603,w,48,'bold');
    const count=para(c,headline,x,1679,w-6,32,ink,'regular',42,5);
    const y=1679+count*42+28;
    line(c,[[x,y],[x+w,y]],'#41565666',1.5);
    const shift=f.pop-a[0].pop;
    const line2=shift>0?'The census counts '+shift+' more Dot'+(shift===1?'':'s')+' than at the founding. Each counts for exactly one.':'Every Dot gets a vote. The Office of Weights and Measures confirms that every vote weighs the same.';
    para(c,line2,x,y+56,w-5,30,muted,'regular',38,4)
 }
 function field(c,f){
    const page=f.goal===0||f.marker.some(q=>q.pier>=0)?2:f.goal===1||f.techs>=7?1:f.goal===2?3:0;
    const x=1251,w=471;
    text(c,'FIELD NOTES',x,1532,25,rust,'number','left',w,2.64);
    const paper=Sky.pencil.image(page),height=w*paper.height/paper.width;
    c.save();c.globalCompositeOperation='multiply';c.drawImage(paper,x,1583,w,height);c.restore();
    const caption=['Tideglass Abbey, Old Port','City Hall and the station','Meridian Bridge','Tick, the clockmaker'][page];
    type(c,caption,x,1979,w,35,'italic',ink);
    para(c,['Twelve lights, one bell and a long tradition of arriving early.','The steel frame carries an aerial above the station roof.','A pilot’s survey of the channel and the arches at low tide.','Tick keeps the Abbey clock five minutes slow, just in case.'][page],x,2043,w,28,muted,'regular',36,3)
 }
 function paper(c,campaign,a,f,photo){
    const no=String(f.no).padStart(2,'0'),name=f.tag==='start'?'FOUNDING EDITION':f.tag==='win'?'UTOPIA EDITION':f.tag==='lost'?'FINAL EDITION':'CITY EDITION';
    Sky.pencil.stock(c,W,H,campaign.seed+f.no);
    const rule=(y,t=2,col=ink)=>line(c,[[X,y],[right,y]],col,t);
    const center=(label,y,s,color=ink,spacing=1)=>text(c,label,W*.5,y,s,color,'number','center',span-40,spacing);
    c.lineJoin='round';c.lineCap='butt';
    rule(61,5);rule(73,1.7);
    text(c,'MERIDIAN BAY',X,116,27,ink,'number','left',494,3.2);
    center(name,116,28,rust,4.1);
    text(c,'ONE BRICK',right,116,27,ink,'number','right',369,3.2);
    type(c,'The Meridian Gazette',900,246,span-1,176,'bold',ink,'center');
    rule(354,4.3);rule(429,2.6);
    text(c,(campaign.hard?'EXPERT':'CHARTER')+'    /    NO. '+no,X,392,28,ink,'number','left',544,2.54);
    center('ALL THE GOOD WE CAN FIT',392,27,ink,3.14);
    text(c,'SEED '+campaign.seed,right,392,28,ink,'number','right',533,2.3);
    type(c,heading(f),900,527,span-9,106,'bold',ink,'center');
    const lot=f.lots===1?'district':'districts';
    const deck=f.lots+' new '+lot+'     •     '+f.pop+' Dots     •     '+f.ideas+' ideas     •     '+(f.grid<0?-f.grid+' power needed':f.grid+' spare power');
    type(c,deck,900,635,span-80,44,'italic',muted,'center');
    rect(c,X-3,689,span+6,712,0,null,ink,3.1);
    c.drawImage(photo,X+4,696,span-8,698);
    c.save();c.globalCompositeOperation='multiply';c.fillStyle='#f6ecdb';c.fillRect(X+4,696,span-8,698);c.restore();
    type(c,'Meridian Bay seen from the air, '+(f.no?'round '+f.no:'on the first morning')+'.',X,1446,1166,32,'italic',ink);
    text(c,'MUNICIPAL SURVEY',right,1446,24,muted,'number','right',468,2);
    rule(1492,2.4);
    line(c,[[598,1516],[598,2113]],'#233b487e',1.6);
    line(c,[[1218,1516],[1218,2113]],'#233b487e',1.6);
    graph(c,a,f);dispatch(c,a,f);field(c,f);
    rule(2143,1.7);rule(2155,4.1);
    text(c,'EFFECTIVE BRICK',X,2204,26,ink,'number','left',544,2.6);
    text(c,'THE MUNICIPAL PRINT OFFICE',right,2204,25,muted,'number','right',807,2.6);
    icon(c,'cube',900,2203,35,rust)
 }
 async function print(c,frames,i,capture,t){
    const f=frames[i],w=span-8,h=698;
    // This crop deliberately follows the civic center, not the unbuilt outskirts.
    const pitch=.479,yaw=.386;
    const v={x:-.63,y:f.goal>=0?3.2:1.21,z:2.44,span:f.goal>=0?48.4:43.5,pitch,yaw,ax:.5,ay:.5};
    const photo=await capture(f.s,v,w,h,t);
    const sheet=Sky.canvas(W,H);
    paper(sheet.getContext('2d'),c,frames.slice(0,i+1),f,photo);
    return sheet
 }
 return {heading,print}
})();

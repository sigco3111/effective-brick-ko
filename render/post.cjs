'use strict';
// The postal insert is printed at 300 dpi. The same type and link geometry
// supplies the searchable, clickable layer when binding the field guide.
const {Sky:S,init,path,fs,root}=require('./env.cjs');
function page(print=true){
 const {img,c}=init(print?2400:1,print?3000:1),type=[],links=[];
 const {rect,text,disk}=S.ink,P=S.pencil,B=S.postbag;
 const ink='#203848',bay='#0c6664',brick='#a5452e',sand='#f1e6c9',paper='#fcf8e9',rule='#a99778',blue='#23608a';
 const {pen,note,loop,arrow}=P.pencil(c,64226);
 function line(s,x,y,sz,f='Body',w=1090,col=ink,align='left',space=-.18){
    type.push([s,x,y,sz,f,align,w,space]);
    if(print)text(c,s,x,y,sz,col,({Body:'Instrument',Head:'Sprint',Label:'InstrumentB',Plate:'OutfitB'})[f],align,w,space)
 }
 const tag=(s,x,y,w=1090,col=bay,align='left',sz=17.45)=>line(s,x,y,sz,'Plate',w,col,align,1.26);
 const title=(s,x,y,sz=40,w=520)=>line(s,x,y,sz,'Head',w,ink,'left',-sz*.031);
 const prose=(arr,x,y,w,sz=24.3,delta=33.6)=>arr.forEach((s,i)=>line(s,x,y+i*delta,sz,'Body',w));
 const link=(...args)=>links.push(args);
 if(print){
    const {img:tile,c:p}=init(475,390);P.stock(p,475,390,88291);
    for(let y=0;y<3000;y+=390)for(let x=0;x<2400;x+=475)c.drawImage(tile,x,y);
    c.scale(2,2);
    rect(c,22,22,1156,1456,0,null,ink,2.42);
    rect(c,28,28,1144,1444,0,null,ink,.89);
    for(const y of [42,1458])for(let i=0;i<46;i++){
       const x=50+i*24;
       pen(x,y+4,x+6,y-4,5,i&1?brick:blue,.85)
    }
 }
 tag('EFFECTIVE BRICK    /    MERIDIAN POST',55,83,640,bay,'left',18);
 tag('NIGHT COLLECTION    /    12:12',1146,83,480,brick,'right',17);
 pen(54,105,1146,105,2.3,ink);
 title('Last train',50,177,99,552);
 title('home',49,269,99,557);
 prose(['“My set ends at 12:10. The last train leaves','at twelve. Skip says I could cut the encore.','Please tell me you have a better idea.”'],56,363,534,26,35);
 tag('ECHO    /    CLUB 88',56,483,421,brick);
 link('#letters','Read a letter from a neighbor',51,115,552,336);
 link('#club','Meet the band at Club 88',54,454,400,52);
 if(print){
    c.save();c.translate(881,312);c.rotate(.038);
    rect(c,-245,-158,500,339,1,'#64311e4a');rect(c,-250,-166,500,339,0,'#fffdf3','#9d8466',1.25);
    c.save();c.beginPath();c.rect(-238,-154,476,282);c.clip();
    S.paintbox.landscape(c,-238,-154,476,282,3);
    S.puppets.draw(c,-71,157,292,B.host(0),'wave',.29,0,true);
    c.restore();
    note('SAVE ONE SEAT FOR THE PIANO',-214,143,14.8,-.005,blue,.97);
    c.save();c.translate(-86,-164);c.rotate(-.067);rect(c,-70,-12,142,25,0,'#deca9396');c.restore();
    S.mailbox.stamp(c,189,-105,105,0,-1,.087);
    c.save();c.translate(105,-56);c.rotate(-.18);
    loop(0,0,45,45,2.3,ink,.8);loop(0,0,39,39,1.4,ink,.77);
    note('BAY',-20,-19,13,.01,ink,.92);note('88',-12,3,14,.01,ink,.92);
    for(let j=-2;j<=2;j++)for(let i=0;i<17;i++)pen(46+i*5,j*9+4*Math.sin(i*.5),51+i*5,j*9+4*Math.sin((i+1)*.5),1.7,ink,.75);
    c.restore();c.restore();
    arrow([[286,482],[443,487],[517,474],[614,427]],brick)
 }
 link('#letters','Open Letters on the board',607,116,545,395);
 pen(54,530,1147,530,2.1,ink);
 tag('OPEN LETTERS    /    V ON THE BOARD',56,567,560,brick);
 tag('THREE PAIRS OF NEIGHBORS',694,567,468,brick);
 pen(54,601,1147,601,1.4,rule);pen(663,619,663,1110,1.3,rule);
 title('Give Echo a lift',55,653,43.5,580);
 prose(['Pick 1 for the train. Press K, then choose','Use my swap. Build the Metro Hub by the','water. K takes you to the station. Board','with E. Prefer the bus? Pick 2 instead and','press Z when it stops at C3 to let Echo off.'],57,711,577,24.8,33);
 link('#letters','Open the postbag and choose Echo',51,610,598,256);
 pen(56,878,633,878,1.35,rule);
 title('Deliver a tray of rolls',55,927,42.5,575);
 prose(['Choose “Read Oat” on Echo’s reply. Pick 2','to take the bread boat. At C4, press Z to','unload. Visit a pier from either reply. Press Z','to catch the night ferry and Z again to land.'],57,985,573,24.8,33);
 link('#letters','Read Oat’s letter after helping Echo',51,883,598,238);
 const tint=['#c1dfea','#f5c595','#c4e1ba','#ffe192','#c7cedf','#f7c5b4'];
 for(let i=0;i<6;i++){
    const row=i>>1,x=(i&1)?1042:794,y=684+170*row;
    if(print){
       disk(c,x,y,53,tint[i]);
       loop(x,y,54,54,1.3,ink,.79);
       c.save();c.beginPath();c.arc(x,y,53,0,Math.PI*2);c.clip();
       S.puppets.head(c,x,y+1,106,B.host(i),!(i&1));
       c.restore();
       if(!(i&1)){
          arrow([[x+80,y+3],[x+115,y-5],[x+166,y+2]],brick);
          if(i<4)pen(693,y+97,1146,y+97,1.35,rule)
       }
    }
    line('0'+(i+1)+'   '+B.person(i),x,y+74,23.3,'Label',205,ink,'center');
    if(!(i&1))link('#letters','Open Letters for '+B.person(i)+' and '+B.person(i+1),683,y-72,466,163)
 }
 for(let i=0;i<73;i++)pen(55+i*15,1134,62+i*15,1134,1.7,ink,.81);
 rect(c,54,1156,1092,220,8,sand,ink,1.79);rect(c,63,1165,1074,202,5,null,rule,1);
 tag('KEEP THIS SLIP    /    ONE FAVOR PER DISCOVERY RUN',87,1200,938,brick);
 title('A place in the next city',85,1250,42,800);
 prose(['Your piers come with you. In a reply, press F to invite a neighbor.','Build their card at the usual price. Press F on that reply to meet up.'],87,1304,828,23.6,31);
 if(print){
    for(let j=0;j<10;j++)pen(942,1174+j*19,942,1180+j*19,1.4,rule,.82);
    S.mailbox.stamp(c,1016,1276,97,1,3,-.12);S.mailbox.stamp(c,1076,1252,93,0,0,.14)
 }
 link('#letters','Open the album and call in a favor',55,1156,1091,220);
 tag('B    LETTERS     P    POSTCARDS',55,1417,375,bay,'left',16.6);
 line('Ask Finch who remembers you',599,1417,20.8,'Label',414,ink,'center');
 tag('R    /    OTHER ROUTE',1145,1417,335,bay,'right',16.6);
 link('#letters','Browse the six letters',47,1385,318,56);
 link('#finch','Talk to Finch about a resident',390,1385,423,56);
 link('#letters','Read a reply and try its other route',856,1385,296,56);
 return print?img:{type,links}
}
if(require.main===module){
 const dest=path.join(root,'dist');fs.mkdirSync(dest,{recursive:true});
 fs.writeFileSync(path.join(dest,'Effective-Brick-Post.png'),page().toBuffer('image/png'));
 console.log('Printed the Meridian Post insert.')
}
module.exports={page};

'use strict';
// Reverse of the visitors' map. The printed QR encodes the public game URL
// below, error correction M. Each line is a row of modules, dark = 1.
const {Sky:S,init,path,fs,root}=require('./env.cjs');
const origin='https://effective-brick.modestglove128.chatgpt.site/';
const modules=[
 '111111101111011011111111001111111',
 '100000101010010010100001101000001',
 '101110100101000111010011001011101',
 '101110101000001110010010001011101',
 '101110100001101001001010101011101',
 '100000100111011001011000101000001',
 '111111101010101010101010101111111',
 '000000001100101001110000100000000',
 '101101110001001001100100001001011',
 '011001001010000010111101001101111',
 '001111101101101011001011110111011',
 '001100000100111000100010111101001',
 '001000100110100100100000110111011',
 '010011010000000010111100100000010',
 '000111101111111111011010001010100',
 '010100011011001010001110011111100',
 '111111101111000100000111011011100',
 '100001010110100101001101111011011',
 '011001100010101101000010100110110',
 '111110010011111010011000110010001',
 '101001101001011000110100100101101',
 '100010011001111101111111001101101',
 '000110111010110010101111111010011',
 '010010011111000010011010000010010',
 '101000111011110101000010111111010',
 '000000001011000111010001100011000',
 '111111101010110000011111101010000',
 '100000101110110010001111100011111',
 '101110100010111101010111111110111',
 '101110101111000001101010100100001',
 '101110101100111000001111101101100',
 '100000100010111111101011100111001',
 '111111101101011111100111010011100'
];
// The paper pass and the PDF's selectable text share the route copy.
const visits=[
  ['DISCOVERY    /    ARROWS','Play the first hand','',[
    'Press P to compare sites. Pick the river',
    'for a refund or link eras for progress.',
    'Swipe right to build. Five builds take this',
    'deal to utopia. Press K to save a print.'
  ],0],
  ['STREET LEVEL    /    R','Walk with Finch','#map/D4',[
    'Press V, pick a stop, then choose Guide me.',
    'Finch marks the turns in gold. Steer with',
    'WASD to take over. Z resumes the walk.',
    'Try 9 for a bicycle or C for a car.'
  ],2],
  ['OLD PORT    /    B4','Listen at the abbey','#abbey',[
    'On foot, press V and pick B4. Use Enter',
    'to travel and Enter again to go inside.',
    'Wind the clock three times with E, then',
    'climb with Z. Play the bells with 1 to 5.'
  ],11],
  ['MERIDIAN CHARTER    /    J','Plan a commute','#charter',[
    'Press J on the board. Build two districts',
    'side by side. Use D to zone one for homes',
    'and the other for shops, one per round.',
    'Choose Follow to ride to work with a Dot.'
  ],4]
];
function card(){
 const {img,c}=init(2400,3000);
 const {text,rect,line,disk}=S.ink,P=S.pencil;
 const ink='#203848',bay='#0c6664',brick='#a5452e',sand='#f8f2dd',light='#fcf8e9',rule='#a99778';
 const {img:f,c:paper}=init(475,390);P.stock(paper,475,390,88291);
 for(let y=0;y<3000;y+=390)for(let x=0;x<2400;x+=475)c.drawImage(f,x,y);
 c.scale(2,2);c.lineJoin=c.lineCap='round';
 const k=P.pencil(c,15621),{pen,note,loop,stroke}=k;
 const label=(v,x,y,tint=bay,size=17.75,align='left',max=960)=>text(c,v,x,y,size,tint,'number',align,max,1.33);
 const heading=(v,x,y,sz,max=1040,col=ink)=>text(c,v,x,y,sz,col,'italic','left',max,-sz*.03);
 const prose=(a,x,y,w,sz=24,dy=32.6,col=ink,f='regular')=>{
   for(let v of a){
      text(c,v,x,y,sz,col,f,'left',w,-.176);y+=dy
   }
 };
 rect(c,22,22,1156,1456,0,null,ink,2.42);
 rect(c,28,28,1144,1444,0,null,ink,.89);
 label('EFFECTIVE BRICK    /    VISITOR’S GUIDE',54,63,bay,18);
 label('FIELD COPY    /    13991',1147,63,brick,17,'right');
 pen(54,85,1146,85,2.3,ink);
 c.save();c.beginPath();c.rect(627,102,524,377);c.clip();
 c.globalCompositeOperation='multiply';c.globalAlpha=.976;c.drawImage(P.image(0),627,102,524,375);
 c.restore();
 heading('A day in',51,154,100,550);
 heading('Meridian Bay',50,249,98.2,553);
 prose(['Put a castle next to a glass office tower.','Walk through the gate and look up.','That skybridge was on the card.'],56,334,529,26.4,34.5,ink,'regular');
 k.arrow([[386,448],[481,460],[554,450],[628,406]],brick);
 note('B4 / TIDEGLASS ABBEY',65,439,16.8,-.018,brick,.99);
 pen(54,496,1147,496,2.08,ink);
 label('FOUR WAYS INTO THE CITY',55,531,brick,18.6);
 text(c,'Every visit leaves the city clock where you left it.',1148,531,20.3,ink,'regular','right',625,-.28);
 pen(54,561,1147,561,1.42,rule);
 const atlas=S.surveyor.engrave();
 const mark=(j,x,y,w)=>{
   c.drawImage(atlas,(j%5)*368,Math.floor(j/5)*204,368,204,x,y,w,w*204/368)
 };
 const item=(i,x,y,title,hint,body,id)=>{
    const t=i%3===0?brick:bay;
    loop(x+27,y+38,24,24,1.89,t,.94);
    note('0'+(i+1),x+15,y+30,15.98,-.04,t,.98);
    label(hint,x+65,y+38,t,16.65,'left',337);
    if(i===1)c.drawImage(S.visitors.sketch(2),x+401,y+4,109,78.7);
    else mark(id,x+392,y+8,124);
    heading(title,x,y+96,42.6,505);
    prose(body,x+1,y+151,505,23.3,31.3)
 };
 visits.forEach(([hint,title,route,body,id],i)=>item(i,57+570*(i%2),581+300*(i>>1),title,hint,body,id));
 pen(601,583,601,1161,1.35,rule);
 pen(54,866,575,866,1.45,rule);pen(627,866,1147,866,1.45,rule);
 // A detachable day pass with a four-module quiet area around the code.
 for(let j=0;j<73;j++)pen(55+j*15,1180,62+j*15,1180,1.7,ink,.81);
 rect(c,54,1205,1092,235,10,'#efe6c8',ink,1.79);
 rect(c,63,1214,1074,217,6,null,rule,.92);
 rect(c,77,1220,205,205,0,light);
 c.fillStyle=ink;
 for(let j=0;j<33;j++)for(let i=0;i<33;i++)if(modules[j][i]==='1')c.fillRect(97+i*5,1240+j*5,5,5);
 label('SCAN TO PLAY    /    ALL ROUTES',312,1252,brick,16.1);
 heading('Meridian day pass',309,1303,49.5,661);
 prose(['Press T on the board for a flight, a train ride,','a night drive or a visit to the abbey.'],312,1354,596,22.1,28.6);
 text(c,origin.slice(8,-1),312,1411,18.2,bay,'bold','left',559,.14);
 for(let j=0;j<11;j++)pen(902,1225+j*18.3,902,1233+j*18.3,1.43,rule,.84);
 c.save();c.translate(1016,1324);c.rotate(-.124);
 loop(0,0,87,87,2.59,brick,.97);loop(0,0,80,80,1.33,brick,.97);
 label('ADMIT',0,-54,brick,13,'center');
 c.drawImage(S.visitors.sketch(0),-63,-44,126,91);
 label('ONE DOT',0,56,brick,13,'center');
 c.restore();
 return img
}
if(require.main===module){
 const dest=path.join(root,'dist');fs.mkdirSync(dest,{recursive:true});
 fs.writeFileSync(path.join(dest,'Effective-Brick-Visitor-Guide.png'),card().toBuffer('image/png'));
 console.log('Printed the reverse of the Meridian map.')
}
module.exports={card,origin,visits};

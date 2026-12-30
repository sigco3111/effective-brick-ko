'use strict';
// Start exactly where the playthrough leaves off. All six piers, 12
// replies and both film endings have been earned by game actions.
const E=require('./env.cjs'),assert=require('node:assert/strict');
const {Sky:S,fs,path,root}=E,{game:G,roam:A,postbag:B,letters:T,vault:V}=S;
async function session(print=false){
 const completed=require('../test/residents.cjs');
 const desk={state:'idle',pos:0,repeat:false};
 // A silent transport for studio exports. The full WAV is made by the
 // same code as the game. No sound device or browser is needed.
 const wire={record(op,data){
    if(op==='flip')Object.assign(desk,{state:'idle',side:data,pos:0});
    if(op==='play')desk.state='playing';
    if(op==='levels')return null;
    if(op==='stop')Object.assign(desk,{pos:0,state:'idle'});
    return desk
 }};
 const folder=path.join(root,'dist'),w=1920,h=1080;
 let g=G.make(completed,wire),actions=0,flips=0,at=0;
 const step=(dt=.2)=>G.frame(g,w,h,at+=dt);
 const key=k=>{assert(G.key(g,k),'missed '+k+' on '+g.page+' '+g.overlay?.page);actions++};
 const press=id=>{assert(G.perform(g,id),id);actions++};
 const picture=name=>{
    if(!print)return;
    const {c,img}=E.init(w,h);G.draw(c,g,w,h,at+=.017);
    fs.writeFileSync(path.join(folder,'Effective-Brick-'+name+'.png'),img.toBuffer('image/png'))
 };
 const again=()=>{
    const d=G.encode(g),copy=V.read(V.archive(g));
    assert.equal(copy.tune,g.tune);assert.deepEqual(copy.post,g.post);
    assert.equal(copy.s.parcels,g.s.parcels);
    const pass=V.readPass(V.pass(g.s));
    assert(!pass.parcels&&!pass.tune&&!pass.letters);
    g=G.make(JSON.parse(JSON.stringify(d)),wire);step();flips++;
    assert.deepEqual(g.post,d.letters)
 };
 if(print)fs.mkdirSync(folder,{recursive:true});
 step();assert.equal(B.count(g.post),6);assert.equal(g.post.order.length,12);
 press('menu');step();key('x');step(.45);key('z');
 for(const k of '5316'){step(.218);key(k)}
 key('s');step(2.77);key('Escape');step(.27);key('r');step(.28);
 assert.equal(g.page,'menu');again();assert.equal(g.tune,'5316');
 const ids=[2,0,7,5,12,8];
 for(const [i,id] of ids.entries()){
    const k=B.giftKey(id);assert.equal(B.giftId(g.post,k),id);
    key('v');step();assert.equal(g.overlay.kind,'letters');
    if(g.overlay.screen!=='list')key('b');
    press('letters.stamp.'+k);step();key('h');step();key(String(i+1));step();
    if(i===1||i===4){
       key('z');step(.095);assert.equal(T.driving(g).ferry.parcel,id);
       for(let j=0;j<900&&!T.driving(g)?.near;j++)step(1/30);
       assert.equal(T.driving(g)?.action,'Deliver');key('z')
    }else key('Enter');
    step(.48);assert.equal(T.near(g),i);assert.equal(B.parcel(g.post,i),id);
    key('r');step();again()
 }
 assert.equal(S.musicbox.seats(g.post).length,6);
 // Check who is actually waiting for us on each new title screen.
 const hosts=new Set();
 for(let n=0;n<6;n++){
    G.start(g,4221+n,2);step(.51);
    assert(g.tune==='5316'&&S.musicbox.seats(g.post).length===6);
    press('menu');step();
    const waiting=[...new Set(g.post.order.map(B.owner))][g.post.tours%6];
    if(waiting===0)picture('Homecoming');
    key('p');step();const p=T.near(g);
    assert.equal(p,waiting);hosts.add(p);
    if(n<5){key('r');step();again()}
 }
 assert.equal(hosts.size,6);key('1');step();key('a');step(.25);
 assert(g.overlay.all&&g.overlay.theme==='5316');picture('Curtain-Call');
 const before=G.encode(g),original=g.overlay;
 key('b');assert(g.cutting);await g.cutting.work;await new Promise(resolve=>setImmediate(resolve));
 assert.equal(g.overlay.page,'jukebox');assert(desk.side?.wave);
 const side=desk.side;assert.deepEqual(side.parts,ids);
 assert.equal(side.wave.length,3704444);assert.equal(side.duration,21);
 // Use the player's real export buttons.
 let audio,cover;
 wire.file=(name,data,type)=>{assert.equal(type,'audio/wav');audio=data};
 wire.download=(pic)=>{cover=pic};
 key('k');key('c');await new Promise(resolve=>setImmediate(resolve));
 assert.equal(audio,side.wave);assert.equal(cover.width,2400);assert.equal(cover.height,2400);
 key('s');step();picture('Jukebox-B');
 if(print){
    fs.writeFileSync(path.join(folder,'Effective-Brick-Marginal-Notes.wav'),audio);
    fs.writeFileSync(path.join(folder,'Effective-Brick-Marginal-Notes.png'),cover.toBuffer('image/png'))
 }
 key('Escape');step();assert.equal(g.overlay,original);
 key('Escape');step();assert.equal(T.near(g),original.pier);
 key('r');step();again();press('menu');step();key('x');step(.84);
 for(const k of '1212'){key(k);step(.084)}
 assert(g.trip.ride.solved&&g.trip.ride.guest===12);
 assert.equal(g.tune,'5316');key('r');step();
 assert.deepEqual(G.encode(g).letters,before.letters);assert.deepEqual(G.encode(g).run,before.run);
 console.log('Late set verified.',actions,'actions,',flips,'reloads, six shelf deliveries, six welcome visits, record',side.key,side.wave.length,'bytes. Same city and album on return.')
}
if(require.main===module)session(process.argv.includes('--print')).catch(e=>{console.error(e);process.exitCode=1});
module.exports={session};

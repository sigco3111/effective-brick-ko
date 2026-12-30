'use strict';
// A portrait afterword. Start with three purchases, perform the first
// train route, then take the same guest through a save and a new city.
// No map, actor, budget, mail or camera data is substituted for this cut.
const E=require('./env.cjs'),{Sky:S,path,fs,root}=E;
const {game:G,rules:R,ink:I,layout:L,letters:T}=S;
const ok=require('node:assert/strict'),cp=require('node:child_process'),{ffmpeg}=require('./film.cjs');
const {listener,locationMix}=require('./location.cjs');
const fps=30,at=t=>Math.round(t*fps),rate=48000,seconds=29,offset=6;
const cuts=[
 [0,'Echo played past midnight.','I held the last train for her.'],
 [2.65,'She wrote back.','I asked for one more station.'],
 [5.66,'The new stop went up','on the corner at E3.'],
 [8.66,'Echo rolled her piano','all the way to E3.'],
 [12.4,'Then I started over.','Same deck. Fresh streets.'],
 [15.76,'Her letter was still there.','So was her old address.'],
 [19.55,'This time I built','by the water, at D4.'],
 [22.83,'She remembered E3.','I stayed for the encore.']
];
const marks=[1.35,4.72,7.26,9.61,11.61,13.24,15,16.41,18.38,20.97,24.14,27.86];
const steps=[
 [0,'@e'],[5.66,'letters.favor'],[7.69,'swipe'],[8.9,'meetDots'],
 [10.06,'waveDot'],[11.37,'waveDot'],[12.49,'@r'],[12.76,'menu'],[13.59,'cityTitle'],
 [14.43,'replay'],[15.69,'confirm'],[15.82,'restore'],[16.66,'letters'],
 [17.48,'letters.read.0'],[19.79,'letters.favor'],[21.64,'swipe'],
 [22.96,'meetDots'],[26.08,'waveDot'],[27.03,'waveDot']
].map(([time,id])=>({f:at(time),id,start:at(time-(id==='swipe'?.793:0))}));
function build(w,h,c){
 const events=[],sounds=[],record=listener(),wire={cue(type,g){
    if(g.now<offset)return;
    const time=g.now-offset;
    events.push(...S.audio.cues(type,time));sounds.push({type,time})
 }};
 let g=G.make({settings:{follow:1}},wire),i=0,mark=null,from=null;
 const frame=t=>G.frame(g,w,h,t);
 frame(.17);ok.ok(G.key(g,'v'));ok.ok(G.key(g,'1'));
 for(let j=0;j<3;j++){frame(.745+j);ok.ok(G.perform(g,'build'))}
 frame(3.807);ok.equal(g.s.last,4);ok.ok(R.spots[g.s.lastSite].water);
 ok.ok(G.key(g,'v'));ok.ok(G.key(g,'1'));ok.equal(g.trip.room.id,4);
 frame(5.92);
 function button(id,t){
    c.save();c.beginPath();c.rect(-10,-10,1,1);c.clip();G.draw(c,g,w,h,t);c.restore();
    const p=g.hits.find(p=>p.id===id&&!p.disabled);
    ok.ok(p,'Missing '+id+' at '+(t-offset)+' on '+g.page+' '+g.hits.map(q=>q.id).join());
    return [p.x+p.w/2,p.y+p.h/2]
 }
 function step(f,bg){
    const t=offset+f/fps;g.now=t;G.ready(g);
    const a=steps[i];
    if(a&&f>=a.start){
       const {id}=a;
       if(id==='swipe'){
          if(f===a.start){
             from=button('card',t);
             from[0]-=g.l.cw*.102;from[1]-=g.l.ch*.082;
             G.down(g,...from);ok.ok(g.drag)
          }
          const v=L.step((f-a.start)/(a.f-a.start)),x=from[0]+g.l.cw*.47*v,y=from[1]-g.l.cw*.086*Math.sin(v*Math.PI*.935);
          G.move(g,x,y);mark={f,x,y,held:f!==a.f};
          if(f===a.f){
             G.up(g,x,y);ok.equal(g.s.opening?.k,0);
             ok.equal(R.spots[g.s.opening.n].name,g.post.tours?'D4':'E3');i++
          }
       }else if(id==='restore'){
          ok.ok(g.post.marks[0]?.shop);ok.equal(g.s.history.length,0);
          const copy=JSON.parse(JSON.stringify(G.encode(g)));g=G.make(copy,wire);frame(t);
          ok.deepEqual(g.post,copy.letters);ok.equal(g.post.tours,1);ok.ok(g.s.quay);i++
       }else if(id[0]==='@'){
          ok.ok(G.key(g,id.slice(1)));i++
       }else{
          const [x,y]=button(id,t);
          ok.ok(G.perform(g,id),id);mark={f,x,y};i++
       }
    }
    if(bg)G.draw(c,g,w,h,t,bg);else frame(t);
    record.sample(g);
    if(f===at(3))ok.equal(g.overlay.k,0);
    if(f===at(9.51))ok.equal(g.trip.meet?.guest,true);
    if(f===at(24)){
       ok.equal(g.post.tours,1);ok.ok(g.trip.meet?.guest);
       const words=S.meet.description(g);ok.match(words,/E3/);ok.match(words,/D4/)
    }
    if(f===at(seconds)-1)ok.equal(i,steps.length);
    return {mark,g}
 }
 return {step,events,sounds,record}
}
function footer(c,w,h,m,f,g){
 const k=w/1080,t=f/fps,j=cuts.findLastIndex(a=>a[0]<=t);
 c.save();
 if(m&&f-m.f<=13){
    const a=m.held?0:(f-m.f)/14,scale=g.l.k,r=scale*(12+a*14);
    c.globalAlpha=(1-a)*.92;I.disk(c,m.x*scale,m.y*scale,r+scale,'#e8572e52','#111235',3.5*scale);
    I.disk(c,m.x*scale,m.y*scale,r,null,'#fff5b7',2.5*scale);c.globalAlpha=1
 }
 c.translate(0,h);c.scale(k,k);
 const panel=I.grad(c,0,0,0,278,['#264889','#202e69','#16143a']);
 const b=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 b(0,0,1080,285,panel);b(0,0,1080,5,'#0d1032');b(0,6,1080,4,'#70b4da');
 b(0,5,Math.round(1080*f/(at(seconds)-1)),5,'#ffbc4a');
 S.badge.logotype(c,34,43,311);
 I.text(c,g.post.tours?'CITY  02':'CITY  01',186,174,30,'#ffc64e','number','center',290,3.3);
 I.text(c,t>=22.82?'D4   /   METRO':t>=19.54?'WATERFRONT':t>=15.76?'THE ALBUM':t>=12.4?'REPLAY':t>=5.66?'E3   /   METRO':'LAST TRAIN',186,216,23,'#aee8ff','number','center',306,2.61);
 for(let i=0;i<12;i++)b(368,33+i*19,3,10,'#7293c0');
 const lines=cuts[j];
 I.text(c,lines[1],413,98,50,'#fff8df','italic','left',626,-.85);
 I.text(c,lines[2],413,169,47,'#ffdb75','bold','left',626,-.62);
 c.restore()
}
function soundtrack(session,exe,folder){
 const {events,sounds,record}=session,n=seconds*rate;
 const mix=new Float32Array(n*2),send=new Float32Array(n);
 for(const [t,m,d,v,amp,pan=0,wet=.24,seed=0] of events){
    const sample=S.audio.tone(rate,m,d,v,seed),first=Math.round(t*rate);
    const gain=amp*(v==='felt'?1.24:v==='drum'?.45:.767);
    const left=gain*Math.sqrt(1-pan),right=gain*Math.sqrt(1+pan);
    for(let j=0;j<sample.length&&j+first<n;j++){
       const a=first+j;mix[a*2]+=sample[j]*left;mix[a*2+1]+=sample[j]*right;
       send[a]+=gain*wet*sample[j]
    }
 }
 for(const a of record.steps)a[0]-=offset;
 locationMix(exe,rate,fps,record,sounds,mix,send);
 const delays=[2003,2713,3697,5101,7373,8541],tails=delays.map(d=>new Float32Array(d));
 for(let i=0;i<n;i++){
    let left=0,right=0;
    for(let j=0;j<6;j++){
       const line=tails[j],p=i%line.length,u=line[p];
       line[p]=send[i]+u*(.703-j*.055);
       if(j%2)left+=u;else right+=u
    }
    const env=Math.min(1,i/1700,(n-i)/30500);
    mix[2*i]=(mix[2*i]+left*.31)*env;mix[2*i+1]=(mix[2*i+1]+right*.31)*env
 }
 fs.writeFileSync(path.join(folder,'stereo.f32'),Buffer.from(mix.buffer));
 console.log('Original game audio',events.length,'cues')
}
async function main(){
 const proof=process.argv.includes('--proof'),test=process.argv.includes('--verify'),audio=process.argv.includes('--audio');
 const scale=proof?.5:1,w=1080*scale,h=1640*scale,H=1920*scale;
 const {img,c}=E.init(w,H),session=build(w,h,c),folder=path.join(root,'film-encore');
 const emit=!proof&&!test&&!audio,exe=test||proof?null:ffmpeg();
 if(!test)fs.mkdirSync(folder,{recursive:true});
 const raw=path.join(folder,'street.mp4');
 let child,done;
 if(emit){
    child=cp.spawn(exe,['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+H,'-r','30','-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','60','-movflags','+faststart',raw],{stdio:['pipe','ignore','inherit'],windowsHide:true});
    done=new Promise((ok,no)=>{child.on('error',no);child.on('exit',n=>n?no(Error('encoder '+n)):ok())})
 }
 const native=(emit||proof)&&process.platform==='win32'&&process.env.EFFECTIVE_BRICK_CPU!=='1'?require('../test/lights-native.cjs')(w,h,{samples:0}):null;
 if(native)native.gpu.configure({...S.optics.initial,...S.optics.presets[2],sunbeams:1,adaptive:0});
 let previous='',cache={},aerial;
 function background(g,cam,motion){
    c.save();c.beginPath();c.rect(0,0,w,h);c.clip();g.effects=S.scene.blocks(g.s).fx;
    if(native)c.drawImage(native.draw(g.s,cam,g.now,motion),0,0,w,h);
    else if(g.trip)c.drawImage(S.street.render(g.s,cam,g.now,cache),0,0,w,h);
    else{
       const name=S.scene.key(g.s)+JSON.stringify(g.v);
       if(name!==previous){cache={};previous=name;aerial=S.scene.render({s:g.s,v:g.v,w,h})}
       S.scene.draw(c,g.s,aerial,w,h,g.now,cache)
    }
    c.restore()
 }
 const keep=marks.map(at);
 try{
    for(let f=0;f<at(seconds);f++){
       const show=emit||proof&&keep.includes(f);
       const {mark,g}=session.step(f,show?background:null);
       if(show){
          footer(c,w,h,mark,f,g);
          if(proof)fs.writeFileSync(path.join(folder,'shot'+keep.indexOf(f)+'.png'),img.toBuffer('image/png'));
          if(emit)await new Promise((ok,no)=>child.stdin.write(Buffer.from(img.data()),err=>err?no(err):ok()))
       }
       if(f%90===89&&emit)console.log('Opening Day',f+1,'frames');
       if(f%70===69)global.gc?.()
    }
    if(child){child.stdin.end();await done}
    if(native)native.check()
 }finally{native?.dispose();if(child&&child.exitCode===null)child.stdin.end()}
 console.log('Confirmed invitation at E3, save, restart, remembered address at D4.');
 if(!emit&&!audio)return;
 soundtrack(session,exe,folder);
 fs.mkdirSync(path.join(root,'dist'),{recursive:true});
 cp.execFileSync(exe,['-y','-loglevel','error','-i',raw,'-f','f32le','-ar','48000','-ac','2','-i',path.join(folder,'stereo.f32'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-ar','48000','-b:a','224k','-af','loudnorm=I=-16:TP=-1.9:LRA=9,aresample=48000','-movflags','+faststart','-metadata','title=Effective Brick / Echo’s Encore','-metadata','artist=Meridian Bay Post','-t',String(seconds),path.join(root,'dist/Effective-Brick-Opening-Day.mp4')],{windowsHide:true,stdio:'inherit'})
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={build,steps}

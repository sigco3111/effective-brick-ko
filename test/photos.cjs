'use strict';
const ok=require('node:assert/strict'),E=require('../render/env.cjs'),S=E.Sky;
const {game:G,lens:D,roam:A}=S;
const pics=process.argv.includes('--render'),w=1212,h=721;
const native=pics?require('./lights-native.cjs')(w,h,{samples:0}):null;
const saved=[],prints=[],sound=[];
const g=G.make(null,{
    capture(s,cam,t){
       let out=S.canvas(cam.w,cam.h);if(native)ok(native.gpu.photo(s,cam,t,out));
       native?.check();return out
    },
    download:async(img,f)=>{saved.push([img.width,img.height,f]);if(pics)E.png(img,'lens-print-'+saved.length)},
    remember:(id,img)=>prints.push([id,img.width,img.height]),
    cue:k=>sound.push(k)
});
let view=E.init(w,h),t=6.347;
function show(name){
   const {c,img}=view;
   c.clearRect(0,0,w,h);
   G.draw(c,g,w,h,t+=.441,(_,cam)=>{
      if(native&&name&&!g.overlay?.capture)c.drawImage(native.draw(g.s,cam,g.overlay?.when||g.now),0,0)
   });
   if(native&&name)E.png(img,'lens-'+name)
}
function activate(s){
   const q=g.hits.find(o=>o.id===s);ok(q&&!q.disabled,s);
   const x=q.x+q.w/2,y=q.y+q.h/2;
   ok.equal(S.layout.find(g,x,y).id,s);
   if(g.overlay){G.down(g,x,y);G.up(g,x,y)}
   else{A.input(g,'down',1,x,y);A.input(g,'up',1,x,y)}
   show()
}
async function test(){
   show();const before=JSON.stringify(g.s);
   for(let [id,n] of [[1,16],[2,12],[3,17],[4,22],[5,30],[0,16]]){
      if(!g.trip)A.enter(g,n);else A.visit(g,n);
      g.trip.light=id===5?2:0;
      if(id>=1&&id<=3)ok(S.places.enter(g,n));
      if(id===0)ok(S.meet.open(g,16));
      show();const r=g.trip,spot=[r.x,r.y,r.z,r.pitch,r.yaw,r.light];
      activate('studio');const a=g.overlay;ok.equal(a.kind,'photo');
      if(id===4||id===0)activate('lens.aspect');
      if(id===3){D.key(g,'x');D.key(g,'x')}
      if(id===4||id===1)activate('lens.brand');
      show('finder-'+id);
      ok.equal(a.match?.id,id);
      const l=g.l,box=D.frame(l,a.format),[,px,py]=D.ratios[a.format];
      const finder=D.camera(g,l.W,l.H),full=D.camera(g,px,py,true);
      const target=a.match.delta.map((v,i)=>v+finder.eye[i]);
      const [sx,sy]=finder.proj(target),[u,v]=full.proj(target);
      ok(Math.abs(sx-box.x-u*box.k)<.0001);ok(Math.abs(sy-box.y-v*box.k)<.0001);
      ok(await D.shoot(g));ok.equal(a.capture.id,id);ok(a.capture.first);
      ok(g.notebook.photos&(1<<id));show('review-'+id);
      if(id===4||id===1)ok(await D.download(g));
      activate('lens.album');ok(a.album);
      if(id===0){show('roll');ok(await D.download(g,true))}
      activate('lens.backToShot');ok(!a.album);activate('lens.retry');ok(!a.capture);
      const angle=a.yaw,mid=[g.l.W/2,g.l.H/2];
      G.down(g,...mid);G.move(g,mid[0]+65,mid[1]+90);G.up(g,mid[0]+65,mid[1]+90);
      ok(Math.abs(a.yaw-angle)>.03);ok.equal(r.yaw,spot[4]);
      G.key(g,'g');G.key(g,'t');G.key(g,'-');
      ok(!a.grid);ok(a.zoom<1);G.key(g,'0');ok.equal(a.zoom,1);
      ok(G.key(g,'u'));ok(!g.overlay);ok.deepEqual([r.x,r.y,r.z,r.pitch,r.yaw,r.light],spot)
   }
   ok.equal(JSON.stringify(g.s),before);
   ok.equal(g.notebook.photos,63);ok.equal(G.make(G.encode(g)).notebook.photos,63);
   ok.equal(saved.length,3);ok.equal(prints.length,6);ok.equal(sound.filter(s=>s==='shutter').length,6);
   ok.deepEqual(saved.map(a=>a.slice(0,2)),[[1920,1080],[1080,1920],[1800,1200]]);
   if(g.trip?.meet)S.meet.action(g,'closeMeet');
   if(!g.trip)A.enter(g,16);else A.visit(g,16);S.places.enter(g,16);
   ok(D.open(g));
   for(let [width,height] of [[320,568],[390,844],[768,1024],[844,390],[1000,667],[1400,886],[2560,1440]]){
      const {img,c}=E.init(width,height),a=g.overlay;
      const paint=name=>{
         c.clearRect(0,0,width,height);
         G.draw(c,g,width,height,t+=.3,(_,cam)=>{
            if(native&&name)c.drawImage(native.draw(g.s,cam,a.when),0,0,width,height)
         });
         for(const q of g.hits){
            ok(q.x>=-1&&q.x+q.w<=g.l.W+1&&q.y>=-1&&q.y+q.h<=g.l.H+1,q.id+' '+width);
            ok.equal(S.layout.find(g,q.x+q.w/2,q.y+q.h/2)?.id,q.id)
         }
         if(native&&name)E.png(img,'lens-'+width+'-'+name)
      };
      for(let i=0;i<3;i++){a.format=i;paint(width===390?'frame'+i:null)}
      D.key(g,'p');paint(width===390||width===844?'album':null);D.key(g,'p')
   }
   // Looking through the back wall must never get credit for a rose window.
   g.overlay.yaw+=Math.PI;ok.notEqual(D.find(g)?.id,1);
   console.log('Six distinct subjects, crop correspondence, local collection, 7 viewports, two formats and the souvenir sheet verified.',saved)
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>native?.dispose());

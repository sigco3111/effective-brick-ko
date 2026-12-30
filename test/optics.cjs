'use strict';
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),S=E.Sky,G=S.game,R=S.rules,A=S.roam;
const w=Number(process.env.WIDTH)||1080,h=Number(process.env.HEIGHT)||657,tag=process.env.TAG||'opt';
const native=require('./lights-native.cjs')(w,h,{samples:0}),gpu=native.gpu,g=G.make(null,{}),seen=new Set();
G.frame(g,w,h,1);
const get=(name,cam,opts={},level=2)=>{
    const target=S.optics.normal(opts),actual=S.optics.bounded(target,level);
    gpu.configure(opts);gpu.setQuality(level);
    let img=native.draw(g.s,cam,14.21);
    native.check();const s=gpu.stats;
    if(!s.post&&target.aa===2)console.log('Post unavailable',name,s);
    assert.equal(s.ao,actual.ao,name);assert.equal(s.shadowEdge,[0,1024,1536,2048][actual.shadows]);
    if(target.aa===2&&level===2&&target.ao)assert.ok(s.msaa>0,name);
    if(!actual.shadows)assert.equal(s.shadowDraws,0);
    if(!actual.rays)assert.equal(s.traceDraws,0);
    const bytes=img.getContext('2d').getImageData(0,0,w,h).data;
    let mean=0,sq=0;for(let i=0;i<bytes.length;i+=92){mean+=bytes[i];sq+=bytes[i]*bytes[i]}
    mean=mean*92/bytes.length;
    assert.ok(mean>7&&mean<247&&sq*92/bytes.length>mean*mean+50);
    seen.add(mean);console.log(name,'post',s.post,'ao',s.ao,'msaa',s.msaa,'mean',mean.toFixed(2));
    if(!process.env.NO_CAPTURE)E.png(img,tag+'-'+name);
};
try{
   const city=S.scene.camera(g.v,w,h);
   const cam=S.street.camera(w,h,[-10.647,.33,.101],Math.PI+.689,.419,1,.87);
   const water=S.street.camera(w,h,[.92,.21,11.97],Math.PI-.247,.107,2);
   get('effects-off',cam,{shadows:0,rays:0,ao:0,aa:0,bloom:0,vignette:0,sharp:0});
   get('balanced',cam);get('city',city);
   get('overcast',city,{weather:1,grade:1});
   get('drizzle',cam,{weather:2,grade:2});
   get('rain',water,{weather:2,grade:2,bloom:2});
   get('fast',cam,S.optics.presets[0],0);
   get('high',cam,S.optics.presets[2]);
   get('focus',cam,{focus:1,grade:3,grain:1});get('macro',city,{focus:2,grade:1});
   A.enter(g,16);S.places.enter(g,16);g.trip.light=0;
   const nave=A.camera(g,w,h);
   get('nave',nave);get('nave-fast',nave,S.optics.presets[0]);get('nave-high',nave,S.optics.presets[2]);
   assert.ok(seen.size>=11);
   const photo=E.createCanvas(1000,645);assert.ok(gpu.photo(g.s,A.camera(g,1000,645),2,photo));native.check()
}finally{native.dispose()}

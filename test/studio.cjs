'use strict';
const E=require('../render/env.cjs'),S=E.Sky,R=S.rules,{sin,cos}=Math;
const assert=require('node:assert/strict');
const sets=[
  [0,'mill',[-.583,.899,.442],[-2.311,1.776,-2.364],0,.86],
  [0,'bread',[1.522,.163,4.465],[1.3,.293,4.092],1,.853],
  [1,'iron',[.212,1.23,.604],[-2.214,1.296,-1.846],1,.836],
  [2,'souk',[.05,.495,.36],[-2.34,1.097,-2.34],0,.891],
  [3,'gate',[.422,.196,5.441],[0,.829,3.943],1,.867],
  [3,'keep',[.076,.867,-.095],[-2.147,2.244,-2.291],1,.827],
  [4,'station',[-.282,.155,.523],[-2.24,.405,-2.03],2,.869],
  [5,'garden',[.242,1.17,.407],[-2.32,2.071,-2.39],0,.821],
  [6,'spire',[-.298,.667,1.271],[0,3.492,-1.912],1,.796],
  [6,'spire2',[3.51,5.923,2.396],[0,4.957,-1.912],2,1.21],
  [6,'bond',[1.169,.153,4.315],[2.311,.678,2.512],0,.906],
  [7,'sun',[-.37,4.866,-.237],[-2.372,3.633,-2.422],2,1.282],
  [8,'vessel',[-.277,2.785,-.046],[-2.339,2.311,-2.184],1,.935],
  [9,'prism',[.916,3.812,-1.169],[-2.318,3.31,-2.291],2,1.051],
  [10,'civic',[.392,.967,1.116],[-2.23,3.311,-2.26],0,.859],
  [11,'time',[.283,.176,.285],[-1.399,.785,-1.077],1,.796],
  [11,'port',[2.191,.198,2.552],[3.334,.343,2.289],1,1.259],
  [12,'flats',[.17,.152,.132],[-2.206,1.086,-2.118],0,.914],
  [13,'wheel',[.247,.31,.321],[-2.119,1.184,-2.286],0,.79],
];
const draw=process.argv.includes('--render'),old=process.argv.includes('--before');
const w=1080,h=642,gpu=draw?require('./lights-native.cjs')(w,h,{samples:0}):null;
const oldSite=8;let peak=0,extra=0,motion=0,checked=0;
try{
  for(const [id,name,eye,at,light,zoom] of sets){
    const s=R.fresh();
    const n=id<10?oldSite:s.slots.indexOf(id),p=R.spots[n];
    assert(p,'Cannot find '+id);
    if(id<10){s.slots[n]=id;s.levels[id]=1}
    const dx=at[0]-eye[0],dy=at[1]-eye[1],dz=at[2]-eye[2];
    const cam=S.street.camera(w,h,[eye[0]+p.x,eye[1],eye[2]+p.z],Math.atan2(dx,dz),Math.atan2(dy,Math.hypot(dx,dz)),light,zoom);
    const a=S.world.district(id,n);
    const parts=S.street.sceneParts(s,cam).parts;
    assert(a.data.every(Number.isFinite));
    const all=parts.filter(p=>p.key.startsWith('craft/'));
    for(const p of all){
       extra=Math.max(extra,p.data.length/10);
       assert(p.data.every(Number.isFinite))
    }
    const fx=S.scene.blocks(s).fx;
    const moving=S.scene.transient(s,fx,21.93,cam);
    for(const t of moving){assert(t.every(Number.isFinite));motion=Math.max(motion,t.length/10)}
    peak=Math.max(peak,a.data.length/10);checked++;
    if(draw){
      const t=id===8?28.68:23.74;
      E.png(gpu.draw(s,cam,t),(old?'before-':'atelier-')+name);gpu.check();
    }
  }
}finally{gpu?.dispose()}
console.log({checked,peak,extra,motion});

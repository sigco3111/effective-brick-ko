'use strict';
const E=require('../render/env.cjs'),S=E.Sky,R=S.regatta,G=S.game;
const w=Number(process.env.WIDTH)||1040,h=Number(process.env.HEIGHT)||652,tag=process.env.TAG||'pilot';
const native=require('./lights-native.cjs')(w,h,{samples:0}),gpu=native.gpu,g=G.make(null,{});
G.frame(g,w,h,1);g.overlay={kind:'pilot',light:+process.env.LIGHT||0,game:R.fresh(1337)};
const p=g.overlay.game;p.running=true;const cli=process.argv.slice(2);
try{
   for(let i=0;i<1600&&!p.finished;i++){
     const q=p.gates[p.index];if(q)R.steer(p,q.dir);
     R.tick(p,1/60);
     const shot=[[1,'start'],[147,'race'],[269,'arch'],[616,'course'],[849,'cable'],[944,'east']].find(([n])=>n===i);
     if(!shot||cli.length&&!cli.includes(shot[1]))continue;
     const cam=R.camera(g,w,h);
     const {img,c}=E.init(w,h);
     c.drawImage(native.draw(g.s,cam,7+p.time),0,0);
     if(S.journal?.pilotHUD)S.journal.pilotHUD(c,g,{...g.l,W:w,H:h});
     E.png(img,tag+'-'+shot[1]);console.log(shot[1],p.x.toFixed(2),p.z.toFixed(2),p.success)
   }
   console.log('Finish',p.solved,p.success,p.points)
}finally{native.dispose()}

'use strict';
// "Right of Way" — a slow moving bass line against clipped, syncopated bow strokes.
// Pitches are MIDI numbers. Each voicing keeps a common tone with its neighbour.
Sky.music=(()=>{
 const chords={
   D:[38,45,53,57,64],d:[38,45,52,55,62],b:[34,41,50,57,60],B:[34,41,53,57,62],
   a:[33,40,48,55,62],A:[33,45,52,57,62],F:[29,41,48,57,64],f:[41,48,55,60,69],
   G:[31,43,50,57,62],g:[31,43,50,58,65],C:[36,43,52,55,62],c:[36,43,50,57,64],
   E:[40,47,55,62,65],e:[40,45,52,57,62],S:[38,45,54,57,64],s:[38,45,52,59,66],
   H:[35,42,50,57,64],L:[31,43,50,59,66],N:[36,43,52,57,60],o:[33,45,52,56,64]
 };
 const grooves={
    dawn:[.21,.16,.07],walk:[.63,.38,.32],street:[.95,.82,.69],rail:[.95,.94,.96],
    lab:[.55,.22,.48],float:[.09,0,.05],lift:[.82,.74,.61],quiet:[.21,0,.12],night:[.45,.18,.17]
 };
 function section(put,start,end,changes,part,gain=1,seed=0){
    const [motor,drums,grain]=grooves[part],duration=(end-start)/changes.length;
    const beat=duration/8;
    const fast=part==='rail',space=part==='float'||part==='quiet',rising=part==='lift';
    const tap=(t,n,d,v,a,p,s,q=0)=>{if(a>.001)put(t,n,d,v,a*gain,p,s,q)};
    for(let i=0;i<changes.length;i++){
       const t=start+i*duration,ch=chords[changes[i]],j=i+seed;
       if(!ch)throw Error('Unknown harmony '+changes[i]);
       const [root,base,third,fifth,high]=ch,side=j%2?-1:1;
       const long=duration+Math.min(1.32,duration*.36),tilt=Math.sin(j*1.41);
       const stage=rising?.82+.34*i/changes.length:1;
       tap(t,root,duration+.25,'low',stage*(.133+.016*drums),0,.064,j%3);
       tap(t+.021,base,long,'bed',.088*stage,-.281,.39,(j+2)%4);
       tap(t+.047,third,long,'bed',.075*stage,.412,.52,j%3);
       tap(t+.074,fifth,long-.161,'reed',.089*stage,-.566,.55,(j+1)%3);
       tap(t+.163,high,long-.194,'bed',.049*stage,.23+.17*tilt,.65,j%4);
       if(j%2===0||rising||fast){
          tap(t+.14,third,long*.92,'bow',.048*stage,-.49,.37,2);
          tap(t+.24,fifth,long*.83,'bow',.039*stage,.62,.54,1)
       }
       const rhythm=fast?[0,.75,1.5,2.5,3.26,4,4.76,5.5,6.5,7.25]:
          j%3===2?[0,1.48,2.51,3.26,4.03,5.5,6.52,7.02]:
          [0,1.5,3,4,5.5,6.76];
       for(let h=0;h<rhythm.length;h++){
          const b=rhythm[h],lift=h%3===0;
          const pitch=lift?root+12:h%3===1?base:third;
          const at=t+b*beat+.009*Math.sin(j*12.63+h*3.782);
          tap(Math.max(0,at),pitch,lift?.71:.448,'pulse',(lift?.245:.172)*motor*(1+tilt*.09),lift?.018*side:.17*Math.cos(h*5.23),.143,h%3);
          if(h%3===1&&!space)tap(at+.009,base+12,.178,'thumb',.065*motor,.48*side,.169,j%2)
       }
       // A short counter-rhythm passes between the two string desks. Each
       // pair leans into a different offbeat as the train gathers speed.
       if(!space&&part!=='night'&&(part!=='dawn'||i>0)){
          const groups=fast?[.46,.97,2.25,3.49,3.97,4.47,5.96,6.94,7.53]:
             rising?[.02,.51,1.47,2.98,3.48,4.47,5.48,6.99,7.51]:
             j%2?[.48,1.02,2.45,3.49,4.97,5.48,7.49]:[.46,1.47,1.98,3.53,4.98,6.51,7.02];
          for(let h=0;h<groups.length;h++){
             const lead=h%3===0,accent=h%3===2;
             const p=fast?[third,third,base+12,fifth,fifth,third,base,base,third][h]:
                rising?[fifth,fifth,third,high,fifth,third,third,fifth,base+12][h]:
                [third,third,base+12,fifth,fifth,third,third][h];
             const v=(.885+.115*Math.sin(h*3.7+j))*(.014+.072*motor)*(lead?1.13:accent?.985:.61);
             tap(Math.max(0,t+groups[h]*beat+.011*Math.sin(h*5.21-j)),p,lead?.429:accent?.321:.253,'stroke',v,side*(h%2?.43:-.37),.416,h%3)
          }
       }
       // Scherzo accents on the passing upbeats. No metronome underneath the quiet scenes.
       const strikes=fast?[0,1.745,3,4,5.5,6.76]:rising?[0,1.5,3,4,6.51]:j%2?[0,2.51,4,5.49,7.24]:[0,1.515,4,6.51];
       for(const b of strikes){
          const down=b===0||b===4;
          tap(t+beat*b,down?30:33,down?.478:.32,'drum',drums*(down?.322:.205),0,.082,0)
       }
       for(const b of [2.018,6.025]){
          tap(t+beat*b,0,.216,'snap',.137*drums,-.14*side,.203,j%4);
          tap(t+beat*b+.008,50,.137,'rim',.07*drums,.062,.15,1)
       }
       for(let h=0;h<16;h++){
          if(h%2===0&&!fast&&h%8!==0||h%5===0)continue;
          const p=t+beat*(h*.5+(h%2?.031:0))+.008*Math.sin(h*7.45+j);
          const amp=(.017+.051*Math.abs(Math.sin(h*4.226+j)))*(h%4===1?1.22:.68);
          tap(p,0,h%4===1?.144:.071,'dust',grain*amp,.32*Math.sin(1.9*h),.163,(j+h)%7)
       }
       if(fast||part==='street')for(const b of [.75,3.735,5.25,7.748]){
          tap(t+beat*b,b<4?48:51,.122,'brick',.034+.012*tilt,.432*side,.162,3)
       }
       if(!space&&j%3!==1){
          tap(t+beat*3.08,high-12,beat*2.4,'wire',.052*stage,.22*side,.558,2);
          tap(t+beat*6.46,fifth-12,beat*1.39,'wire',.038*stage,-.332*side,.51,1)
       }
    }
 }
 function loop(at,seq,stage){
    const list=[],write=(...n)=>list.push(n);
    const sets=[
       ['DbaC','dawn'],['dGcb','walk'],['FDcG','quiet'],['baCd','street'],
       ['DGba','walk'],['CdbG','lab'],['AHeL','lift'],['sLAe','night']
    ];
    const [seqs,style]=sets[(seq+stage*2)%sets.length];
    section(write,at,at+16,seqs,style,.628,seq%7);
    return list.sort((a,b)=>a[0]-b[0])
 }
 return {section,loop};
})();

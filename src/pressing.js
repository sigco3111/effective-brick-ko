'use strict';
// Marginal Notes, the other side of Echo's single. The four notes on the
// player's slip and the six actual pier shelves are the entire save data.
// A side is cut locally on request. No audio is fetched or uploaded.
Sky.pressing=(()=>{
 const duration=21,rate=44100;
 function plan(g){
    if(!Sky.duet.valid(g.tune))return null;
    const B=Sky.postbag,piers=Sky.musicbox.seats(g.post);
    const parts=piers.map(i=>B.parcel(g.post,i));
    return {theme:g.tune,piers,parts,key:g.tune+'-'+piers.join('')+'-'+parts.map(n=>n.toString(16)).join(''),duration}
 }
 // A two-bar figure at 120. Scout supplies the right hand. The bridge
 // leaves the beat to the train wheels and the little clock at the pier.
 function chart(side){
    const events=[],hand=side.theme.split('').map(k=>[0,2,4,5,7,9,11,12][+k-1]+60);
    const put=(t,n,len,voice,level,pan=0,space=.15,seed=0)=>events.push([t,n,len,voice,level,pan,space,seed]);
    const rhodes=(t,n,v=1,p=0,len=1.32)=>{
       put(t,n,len,'felt',v*.172,p,.32,1);
       put(t+.006,n,len*.77,'thumb',v*.062,p*.7+.05,.23,2);
       put(t+.015,n+12,len*.28,'wire',v*.019,p-.08,.33,0)
    };
    // Closed voicings, with a different bass at each turn of the bay.
    // Omit a top note under a melody a semitone higher.
    const chords=[
       [41,48,52,55,57],[40,47,50,55,59],[38,45,48,53,55],[43,48,50,53,57],
       [36,43,47,52,62],[35,45,50,55,59],[33,40,47,52,55],[38,45,48,52,53],
       [43,50,53,57,60],[36,43,52,55,62]
    ];
    const chord=(t,i,level,length)=>{
       let skip=hand.reduce((n,x,j)=>Math.abs(i*2+[.045,.62,1.038,1.742][j]-t)<.29?x:n,-20);
       chords[i].slice(1).forEach((m,j)=>{
          if((Math.abs(m-skip)%12===1||Math.abs(m-skip)%12===11)&&Math.abs(m-skip)<14)return;
          put(t+j*.009,m,length,'felt',level*(.081-j*.006),j%2?.37:-.33,.28,j%2);
          if(j>0&&j<3)put(t+.013+j*.006,m,length*.44,'pulse',level*.037,j===1?.52:-.45,.18)
       })
    };
    const bass=(t,n,v,len)=>{
       put(t,n,len,'low',v*.24,0,.033);
       put(t+.004,n+12,len*.7,'thumb',v*.084,-.063,.1,1)
    };
    const beats=[.048,.602,1.048,1.71];
    for(let i=0;i<10;i++){
       const x=2*i,root=chords[i][0];
       if(i===9){
          bass(x+.006,36,.97,1.92);chord(x+.003,9,1.31,2.71);
          rhodes(x+.034,hand[3],.86,.15,2.47);
          put(x+.086,72,2.32,'wire',.108,-.18,.39,3);
          put(x+.149,79,2.44,'felt',.082,.42,.38);
          put(x+.784,84,1.57,'thumb',.061,.24,.35);break
       }
       if(i!==6){
          const pick=i===0||i===8;
          bass(x+.022,root,i===0?.61:.93,pick?.992:.69);
          chord(x+.014,i,pick?.76:.87,pick?1.94:1.06);
          if(!pick){
             bass(x+(i%2?.845:.785),root+7,.56,.3);
             bass(x+1.241,root+(i%2?12:0),.733,.51);
             chord(x+1.272,i,.68,.56)
          }
          if(i===2||i===4||i===7)chord(x+.486,i,.36,.37);
          if(i===3||i===5||i===7)bass(x+1.764,chords[i+1][0]+(i===3?-1:1),.41,.245)
       }
       if(i===0||i===4||i===7||i===8){
          const offsets=i===8?[.016,.534,.793,1.467]:beats;
          for(let j=0;j<4;j++){
             const n=hand[j];
             rhodes(x+offsets[j],n,[.98,.76,.9,.82][j],-.094+(j%2)*.17,j===3?1.45:1.23);
             if(i===7||i===8)put(x+offsets[j]+.024,n+12,.86,'thumb',.049,.36,.28)
          }
       }else if(i===1||i===3||i===5){
          const row=i===3?[1,2,0,3]:[3,1,2,0];
          for(let j=0;j<4;j++){
             const n=hand[row[j]]+(i===5?12:0),at=x+[.179,.478,1.046,1.329][j];
             if(i===3&&j===0)continue;
             put(at,n,.96,'thumb',[.089,.132,.128,.113][j],.15,.31,j%2);
             if(j!==1)put(at+.015,n,1.46,'wire',.083,-.26,.31)
          }
       }else if(i===2){
          for(let j=0;j<4;j++)rhodes(x+[.071,.54,1.211,1.585][j],hand[j],.69,-.11,.873)
       }else{
          for(let j=0;j<4;j++){
             put(x+.049+j*.425,j%2?76:72,1.18,'bell',.075-.007*j,.32-j*.18,.326,1);
             put(x+.023+j*.425,49+j%2*3,.078,'wood',.081,-.36+j*.22,.113)
          }
          put(x+.13,33,1.305,'low',.096,0,.114)
       }
       if(i>0&&i!==6&&i!==8){
          for(let j=0;j<8;j++){
             const t=x+j*.25+(j%2?.018:0);
             const v=[.042,.024,.033,.028,.042,.019,.036,.022][j];
             put(t+.009,68,i%2&&j===7?.223:.079,'hat',v,-.32,.053,j%3)
          }
          for(const d of i===2||i===5?[0,.766,1.258]:i===7?[0,.313,1,1.759]:[0,1.022])
             put(x+d,34,.32,'drum',d===0?.218:d<1?.144:.179,0,.029);
          for(const d of [.508,1.513]){
             put(x+d,53,.111,'rim',.067,.21,.093);
             put(x+d+.007,53,.167,'snap',.135,.16,.089);
             put(x+d+.018,63,.118,'wood',.052,-.14,.164)
          }
          if(i===3||i===5||i===7)for(let j=0;j<3;j++)put(x+1.703+j*.085,46-j*2,.139,'floor',.049+j*.017,-.5+j*.47,.131)
       }
    }
    // Each parcel brings its real music-box voice. These parts answer one
    // another across the water. The sender picks the sound, the pier the pan.
    const count=side.parts.length,trim=1/Math.sqrt(1+count*.133);
    for(let i=0;i<count;i++){
       const seat=side.piers[i],id=side.parts[i];
       const [voice,shift,len]=Sky.musicbox.timbre(id);
       const pan=[-.46,.53,.24,-.31,.66,-.68][seat];
       const partial=voice==='bell'||voice==='rim';
       const play=(t,k,gain,final=false)=>{
          put(t,hand[k]+shift,Math.min(final?2.1:1.89,len*(final?1.5:1)),voice,(partial?.085:.107)*gain*trim,pan,.273,seat%3)
       };
       const entry=2+2*i;
       for(let j=0;j<4;j++)play(entry+beats[j]+.023,j,1);
       for(let j=0;j<4;j++)if(!i||j===i%4||j===3)play(14+beats[j]+i*.018,j,.676);
       play(16.019+i*.278,i%4,.868);play(18.084+i*.052,3,.8,true)
    }
    put(3.615,56,.407,'swipe',.067,.46,.2);put(7.59,56,.489,'rush',.062,-.28,.25);
    put(13.595,55,.434,'wind',.084,.13,.207);put(17.72,32,.918,'floor',.169,0,.13);
    for(let j=0;j<3;j++)put(17.747+.151*j,[55,60,67][j],.244,'wood',.08+.022*j,.33-j*.33,.24,j);
    return events.sort((a,b)=>a[0]-b[0])
 }
 // This generator can run on a music worker or in short cooperative slices.
 // The WAV used by the jukebox is also the one saved from the label.
 function* mix(T,events,hz,seconds){
    const n=hz*seconds,L=new Float32Array(n),R=new Float32Array(n);
    const sl=new Float32Array(n),sr=new Float32Array(n),memo=new Map();
    for(const [at,m,d,v,g,p,s,seed] of events){
       const start=Math.round(at*hz),key=[m,d,v,seed].join('/');
       let b=memo.get(key);
       if(!b){
          b=T.tone(hz,m,d,v,seed);
          if(memo.size>=32)memo.delete(memo.keys().next().value);
          memo.set(key,b)
       }
       const a=g*Math.sqrt(.5-p*.5),c=g*Math.sqrt(.5+p*.5);
       for(let j=0,k=start,u=Math.min(b.length,n-start);j<u;j++,k++){
          const x=b[j];L[k]+=x*a;R[k]+=x*c;sl[k]+=x*a*s;sr[k]+=x*c*s
       }
       yield
    }
    for(const [delay,fall,lp] of [[.0297,.258,.39],[.0679,.32,.3],[.1237,.263,.226],[.3747,.272,.181]]){
       const d=Math.round(delay*hz);let a=0,b=0;
       for(let i=d;i<n;i++){
          a+=lp*(sl[i-d]-a);b+=lp*(sr[i-d]-b);
          sl[i]+=b*fall;sr[i]+=a*fall
       }
       yield
    }
    let mean=0,peak=0,ride=0;
    for(let i=0;i<n;i++){
       const fade=Math.min(1,i/(hz*.017),(n-i)/(hz*.62));
       const l=(L[i]+sr[i]*.479-sl[i]*.134)*fade,r=(R[i]+sl[i]*.479-sr[i]*.134)*fade;
       const z=Math.max(Math.abs(l),Math.abs(r));
       ride+=(z>ride?.008:.00016)*(z-ride);
       const hold=1.66/(1+Math.max(0,ride-.16)*1.37);
       L[i]=Math.tanh(l*hold);R[i]=Math.tanh(r*hold);
       peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]));
       mean+=L[i]*L[i]+R[i]*R[i];
       if((i&65535)===0)yield
    }
    const gain=Math.min(.831/peak,.162/Math.sqrt(mean/(2*n)));
    const bytes=new Uint8Array(44+n*4),u=new DataView(bytes.buffer);
    const w=(i,v)=>u.setUint32(i,v,true),q=(i,v)=>u.setInt16(i,v,true);
    const tag=(i,s)=>{for(let j=0;j<s.length;j++)bytes[i+j]=s.charCodeAt(j)};
    tag(0,'RIFF');w(4,36+n*4);tag(8,'WAVEfmt ');w(16,16);q(20,1);q(22,2);
    w(24,hz);w(28,hz*4);q(32,4);q(34,16);tag(36,'data');w(40,n*4);
    for(let i=0;i<n;i++){
       q(44+4*i,Math.round(L[i]*gain*32767));q(46+4*i,Math.round(R[i]*gain*32767));
       if((i&131071)===0)yield
    }
    return bytes
 }
 function cut(side){
    const events=chart(side);
    return new Promise((resolve,reject)=>{
       let worker=null,url=null,work=null,done=false;
       function retire(){
          worker?.terminate();worker=null;
          if(url){URL.revokeObjectURL(url);url=null}
       }
       function finish(b){
          if(done)return;
          done=true;retire();resolve(b)
       }
       function fallback(){
          if(done||work)return;
          retire();work=mix(Sky.makeTimbre(),events,rate,duration);
          const slice=()=>{
             try{
                const from=performance.now();
                do{
                   const a=work.next();if(a.done){finish(a.value);return}
                }while(performance.now()-from<6);
                setTimeout(slice,1)
             }catch(e){reject(e)}
          };
          setTimeout(slice,1)
       }
       try{
          const source='const T=('+Sky.makeTimbre.toString()+')(),render='+mix.toString()+
            ';onmessage=e=>{const it=render(T,e.data,'+rate+','+duration+');let o;do{o=it.next()}while(!o.done);postMessage(o.value,[o.value.buffer])}';
          url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
          worker=new Worker(url);worker.onerror=fallback;
          worker.onmessage=e=>{if(!work&&e.data?.length===44+rate*duration*4)finish(e.data);else fallback()};
          worker.postMessage(events)
       }catch{fallback()}
    })
 }
 return {duration,rate,plan,chart,mix,cut}
})();

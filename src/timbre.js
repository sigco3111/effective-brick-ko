'use strict';
// Procedural instruments shared by the offline score and Web Audio.
// Cached wave cycles keep the live instrument small enough for the first move.
Sky.makeTimbre=function makeTimbre(){
 const TAU=2*Math.PI,frequency=n=>440*2**((n-69)/12);
 const wave=Float32Array.from({length:16384},(_,i)=>Math.sin(i*TAU/16384));
 const sine=p=>wave[(p*16384)&16383];
 const bell=(x,center,bw)=>Math.exp(-.5*((x-center)/bw)**2);
 const cycles=new Map();
 function spectrum(voice,f,rate,bright){
    const key=[voice,f,rate,bright].join('.');
    if(cycles.has(key))return cycles.get(key);
    const w=new Float32Array(2049),depth=2**bright;
    const count=Math.min(42,Math.floor(Math.min(8400,rate*.43)/f));
    for(let j=1;j<=count;j++){
       const hz=j*f;
       let power=0;
       if(voice==='bow'){
          const body=.62+1.47*bell(hz,428,119)+.74*bell(hz,824,183)+.44*bell(hz,1510,253)+.76*bell(hz,2570,360);
          power=(j===1?.87:body/(j**.97))*Math.exp(-hz/(1780*depth))*(j%5===0?.53:1)
       }else if(voice==='bed'){
          power=(j===2?.64:j===3?.41:j===5?.172:j===7?.085:1/j**1.74)*Math.exp(-hz/(1150*depth))
       }else if(voice==='reed'){
          power=(j%2===1?.83:.52)/j**1.23*(.7+.67*bell(hz,789,270))*Math.exp(-hz/(1040*depth))
       }else if(voice==='low'){
          power=(j<4?[0,.86,.43,.252][j]:.87/j**1.28)*Math.exp(-hz/(371*depth))
       }else{
          power=(j<5?[0,1,.39,.26,.11][j]:.72/j**1.29)*Math.exp(-hz/(621*depth))
       }
       if(power<.00031)continue;
       const start=voice==='bow'?.028*j+.073*Math.sin(j*2.33):.124*Math.cos(j*3.54);
       for(let i=0;i<2048;i++)w[i]+=power*sine(start+i*j/2048)
    }
    w[2048]=w[0];cycles.set(key,w);
    if(cycles.size>210)cycles.delete(cycles.keys().next().value);
    return w
 }
 function sample(a,p){
    const u=p*2048,i=u|0,k=i&2047;
    return a[k]+(a[k+1]-a[k])*(u-i)
 }
 function tone(rate,m,d,voice='thumb',seed=0){
    const n=Math.max(1,Math.round(rate*d)),out=new Float32Array(n),f=frequency(m);
    let x=(0x6412bd87+Math.round(m*131)+seed*7429+voice.charCodeAt(0)*367)>>>0;
    const rand=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return x/2147483648};
    const dt=1/rate,k=f*dt,det=rand(),st=rand()*.5;
    if(['bow','bed','reed','low','pulse','stroke'].includes(voice)){
       const stroke=voice==='stroke',arch=voice==='bow'||stroke,cloud=voice==='bed',bass=voice==='low',pluck=voice==='pulse';
       const slow=cloud||voice==='reed',rich=arch||slow;
       const timbre=stroke?'bow':voice;
       const a=spectrum(timbre,f,rate,-.42),b=spectrum(timbre,f,rate,arch?.96:.69);
       let p=.5+rand()*.5,q=.5+rand()*.5,r=.5+rand()*.5,lp=0,broad=0;
       const attack=1/Math.min(d*.324,cloud?.88:stroke?.034:arch?.271:bass?.072:pluck?.014:.516);
       const release=1/Math.min(d*.39,cloud?1.47:arch?.517:bass?.318:pluck?.117:.837);
       const speed=4.67+.339*det+seed*.031;
       const filt=1-Math.exp(-TAU*2450/rate),filt2=1-Math.exp(-TAU*1080/rate);
       const drift=arch?.00241:cloud?.00149:bass?.00034:.00127;
       for(let i=0;i<n;i++){
          const t=i*dt,u=i/n,v=sine(.242*t+st),grow=Math.min(1,t*attack),fade=Math.min(1,(d-t)*release);
          const bend=arch?.00284*sine(t*speed+.112*v+st)*Math.min(1,t*3.7)-.0068*(1-grow)**3:pluck?.018*Math.exp(-64*t):.00056*v;
          p+=k*(1+bend+drift*(v*.37+.253*det));
          q+=k*(1-.00204*Number(rich)+bend*.75+drift*(sine(t*.438-st)*.62-.39));
          r+=k*(1+.00309*Number(rich)+bend*.53+drift*(sine(t*.352+st)*.42+.16));
          const air=rand();lp+=filt*(air-lp);broad+=filt2*(lp-broad);
          const open=pluck?.84*Math.exp(-t*12):stroke?.23+.74*Math.exp(-t*9):arch?.48+.31*sine(.61*u-.093)+.16*v:cloud?.32+.26*sine(.69*u+.071)+.125*v:.47+.23*v;
          const center=sample(a,p)*(1-open)+sample(b,p)*open;
          let y=rich?center*.49+sample(a,q)*.354+sample(b,r)*.313:center*.834+sample(a,q)*.166;
          y+=(lp-broad)*(arch?.111+.044*sine(1.95*t):slow?.039:.006);
          const body=pluck?Math.exp(-3.3*u)*(.64+.36*Math.exp(-t*19)):stroke?1.16*Math.exp(-2.8*u):bass?.85+.15*Math.exp(-6*t):.72+.18*sine(.577*u-.017)+.072*v+.043*sine(2.68*t-st);
          out[i]=y*body*grow*grow*(3-2*grow)*fade*fade*(3-2*fade)
       }
    }else if(['felt','wire','brick','thumb','wood','rim','bell'].includes(voice)){
       const piano=voice==='felt',wire=voice==='wire',stone=voice==='brick',copper=voice==='bell';
       // A hammer, a string and a block of clay have different overtone spacing.
       const modes=piano?[[1,1,1],[1.00134,.46,.8],[2.0009,.43,.64],[3.0027,.34,.49],[4.006,.184,.43],[5.014,.125,.35],[6.03,.082,.29],[7.055,.044,.21],[8.08,.072,.16],[10.163,.04,.1]]:
          copper?[[1,.83,1],[1.008,.43,.77],[1.512,.43,.6],[2.06,.21,.59],[2.792,.16,.45],[4.13,.085,.39],[5.49,.04,.28]]:
          stone?[[1,.64,1],[1.37,.4,.44],[2.43,.37,.55],[3.784,.28,.71],[5.4,.19,.34],[7.23,.167,.29],[10.46,.11,.29]]:
          wire?[[1,.9,1],[.998,.31,.71],[2.001,.44,.6],[3.002,.27,.5],[4.008,.081,.59],[5.02,.18,.32],[7.023,.073,.18]]:
          voice==='rim'?[[1,.57,1],[1.96,.45,.52],[3.06,.29,.62],[3.927,.21,.32],[5.324,.215,.3]]:
          [[1,.88,1],[2.014,.21,.52],[3.018,.115,.35],[4.135,.087,.29],[7.381,.044,.13]];
       for(const [ratio,gain,dec] of modes){
          let phase=.25+rand()*.21,amp=gain*(piano?.657:.84);
          const step=ratio*k,fade=Math.exp(-5.34/(n*dec));
          if(step>.435)continue;
          for(let i=0;i<n&&amp>.00008;i++){
             phase+=step;out[i]+=amp*sine(phase);amp*=fade
          }
       }
       let lo=0,hi=0;
       const hammer=piano?.0106:stone?.0013:wire?.0062:.0027;
       const scale=stone?.963:piano?.141:wire?.168:.242;
       const fc=1-Math.exp(-TAU*(stone?5740:1850)/rate);
       for(let i=0;i<n;i++){
          const t=i*dt;lo+=fc*(rand()-lo);hi+=.145*(lo-hi);
          const noise=(lo-.69*hi)*scale*Math.exp(-t/(piano?.03:.016));
          out[i]=(out[i]+noise)*Math.min(1,t/hammer,(d-t)/.024)
       }
    }else if(voice==='drum'||voice==='floor'){
       let p=0,lo=0;
       const deep=voice==='floor';
       for(let i=0;i<n;i++){
          const t=i*dt;
          p+=dt*(f+(deep?37:78)*Math.exp(-t*(deep?13:27))+91*Math.exp(-t*132));
          lo+=.113*(rand()-lo);
          const y=(sine(p)+.17*sine(2*p)+.088*sine(3*p))*Math.exp(-5.6*i/n)+.12*lo*Math.exp(-44*t);
          out[i]=Math.tanh(y*1.35)*Math.min(1,t/(deep?.012:.0024),(d-t)/.021)
       }
    }else{
       const sweep=voice==='rush'||voice==='wind'||voice==='swipe',snap=voice==='snap',wind=voice==='wind';
       let lo=0,hi=0,e=0,band=0;
       const a=1-Math.exp(-TAU*(wind?177:sweep?449:snap?3350:6380)/rate);
       const b=1-Math.exp(-TAU*(wind?38:sweep?159:snap?910:3320)/rate);
       const c=1-Math.exp(-TAU*(wind?821:sweep?3566:10900)/rate);
       for(let i=0;i<n;i++){
          const t=i*dt,u=i/n,z=rand();lo+=a*(z-lo);hi+=b*(lo-hi);e+=c*(z-e);band+=.022*(e-band);
          const env=sweep?sine(.5*u)**2*(.78+.21*sine(t*2.17+st)):snap?
              (.69+.414*sine(75*t)*Math.exp(-t*38))*Math.exp(-6.4*u):Math.exp(-6.8*u);
          const signal=sweep?(lo-hi)*3.32+(e-band)*(wind?.34:voice==='swipe'?.34:.167):snap?(lo-hi)*1.46+.246*(e-lo):e-.86*hi-.14*lo;
          out[i]=signal*env*Math.min(1,t/.0018,(d-t)/.013)
       }
    }
    return out
 }
 return {tone,frequency};
};
Sky.timbre=Sky.makeTimbre();

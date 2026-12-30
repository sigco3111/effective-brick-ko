'use strict';
// Director's score. Time is measured in thirtieths; an edit owns its first
// frame. This makes stills, subsamples, vertical framing and retakes agree.
const E=require('./env.cjs'),S=E.Sky,G=S.game,A=S.roam,R=S.rules;
const assert=require('node:assert/strict'),P=require('./postmark.cjs');
const {sin,cos,atan2,hypot,PI}=Math;
const clamp=v=>Math.min(1,Math.max(0,v));
const smooth=u=>clamp(u)**2*(3-2*clamp(u)),ease=u=>1-(1-clamp(u))**3;
const line=(a,b,u)=>a+(b-a)*u;
const curve=(a,b,u)=>line(a,b,smooth(u));
const between=(a,b,u)=>a.map((x,i)=>line(x,b[i],u));
const beats=[0,60,120,173,194,214,239,296,356,417,532,630];
const cut=f=>beats.findLastIndex(x=>x<=f);
const folder=E.path.join(E.root,'film-trailer');
const proof=[0,5,14,29,47,57,60,65,79,95,107,118,120,126,135,144,153,160,167,170,172,173,180,192,194,204,213,214,227,238,239,252,267,284,295,296,314,334,355,356,364,376,391,406,415,417,430,444,453,463,477,484,496,507,517,531,532,540,547,557,567,575,593,617,629];
function play(){
   // Use Discovery's real build, quote, swipe predicate and construction
   // records. One card shown in close-up is the card that actually lands.
   let g=G.make(),tick=t=>G.frame(g,1920,1080,t);
   tick(.15);assert(G.key(g,'v'));assert(G.key(g,'1'));
   tick(.62);assert(G.perform(g,'build'));tick(1.27);assert(G.perform(g,'build'));
   tick(2.06);
   const {cx,cy,cw,ch}=g.l,offer=R.quote(g.s,g.s.deck[0],g.site);
   assert.equal(offer.id,4);assert.equal(R.spots[offer.n].name,'E4');
   assert(R.spots[offer.n].water);
   S.layout.hit(g,'card',cx-cw/2,cy-ch/2,cw,ch,'Metro Hub');
   G.down(g,cx,cy);assert(g.drag);
   const hand={...g,s:R.clone(g.s),hits:[],drag:{...g.drag},press:{...g.press}};
   const states=[null,null,{s:R.clone(g.s),motion:{n:-98,grow:1,preview:.862,site:offer.n,wave:-1}}];
   function build(){
      const m=G.frame(g,1920,1080,g.now+.0001);
      assert(m.n>=0&&g.motion.kind==='build');
      states.push({s:R.clone(g.s),motion:{...m,preview:0},offer:g.motion.o})
   }
   tick(2.74);G.move(g,cx+cw*.32,cy-.048*ch);G.up(g,cx+cw*.32,cy-.048*ch);build();
   assert.equal(g.s.last,4);assert.equal(g.s.lastSite,offer.n);
   tick(3.89);assert(G.key(g,'v'));assert(G.key(g,'1'));assert.equal(g.trip.room.id,4);
   assert(G.key(g,'e'));assert.equal(g.trip.ride.guest,12);assert(g.post.marks[0]);
   for(let i=0;i<75;i++)tick(3.9+i/24);
   assert.equal(g.overlay?.screen,'reply');
   assert(G.key(g,'Escape'));assert(G.key(g,'r'));tick(7.35);
   for(const t of [7.43,8.42]){tick(t);assert(G.perform(g,'build'));build()}
   assert.equal(g.s.win.progress,116);
   const saved=G.encode(g);
   const ret=G.make(saved);G.frame(ret,1920,1080,1);
   assert(ret.post.marks[0]);
   const ticket=G.make(saved);
   G.frame(ticket,1920,1080,.17);assert(G.perform(ticket,'tour'));
   S.carriage.lastTrain(ticket);assert(G.key(ticket,'z'));
   for(const k of '5316')assert(G.key(ticket,k));
   assert(G.key(ticket,'s'));assert(G.key(ticket,'Escape'));
   const bike=G.make({settings:{follow:1,bike:1}});
   G.frame(bike,1920,1080,1);assert(G.perform(bike,'tour'));assert(G.key(bike,'x'));
   const pianist=G.make();G.frame(pianist,1920,1080,.11);A.enter(pianist,12);S.places.enter(pianist,12);G.key(pianist,'z');
   assert(pianist.trip.duet);
   return {states,offer,hand,ticket,bike,pianist,town:ticket.s}
}
function director(w,h){
   const {states,offer,hand,ticket,bike,pianist,town}=play(),V=w<h;
   const config={...S.optics.initial,...S.optics.presets[2],adaptive:0,grade:0,sunbeams:2,grain:0,sharp:1};
   function look(eye,at,stage,scale){
      const [x,y,z]=at.map((p,i)=>p-eye[i]);
      return S.street.camera(w,h,eye,atan2(x,z),atan2(y,hypot(x,z)),stage,scale)
   }
   function shot(f,stillLens=null){
      const t=f/30,i=cut(f),u=(f-beats[i])/(beats[i+1]-beats[i]),time=12.34+t;
      const take=(s,cam,clock=time,settings={},motion={})=>({s,cam,clock,cfg:{...config,...settings},motion});
      if(i===0){
         // The record starts on frame zero. The black keys rise separately
         // under the two swung ornaments. She looks up after the last one.
         pianist.now=t+5;
         const lens={
            eye:between([-2.115,1.872,-.715],[-2.52,1.971,-.61],u),
            at:between([-.451,1.412,V?.273:.16],[-.465,1.437,V?.294:.13],u),
            scale:V?1.193:1.129
         };
         const c=S.duet.camera(pianist,w,h,lens),r=c.room,o=c.mates[0];
         o.seed=411;o.tilt=.119+.037*sin(14*t)-.146*smooth((u-.657)*3.25);
         o.turn=.389+.058*sin(7*t)+.46*smooth((u-.628)*3.57);
         r.high=r.low=r.note=-1;
         let hand=19.5,down=0,sharp=1;
         for(const [at,key] of [[0,19.5],[.5,21],[.9,22],[1.49,22.5],[1.734,21],[1.884,22]]){
            const age=t-at,p=smooth((age+.113)/.103);
            hand=line(hand,key,p);sharp=line(sharp,key%1?1:0,p);
            const touch=smooth((age+.05)/.061)*(1-smooth((age-.054)/.119));
            down=Math.max(down,touch);
            if(age>=-.006&&age<.123){
               if(key%1){r.note=key*2;r.noteAt=pianist.now}
               else r.high=key
            }
         }
         o.wrists[0]=[-.236-(hand-17)*.098,1.319-.107*down+sharp*.061,.78-.156*sharp];
         o.wrists[1]=[.381,1.296+.012*sin(t*13),.756];
         r.active=true;r.score='';r.count=1;r.at=4.5;
         return take(pianist.s,c,pianist.now,{focus:1,bloom:1})
      }
      if(i===1){
         const d=44.836+6.44*u;
         const eye=[9.019+.939*u,1.499+.048*u,-5.627+.09*u];
         const at=[11.511+4.549*u,1.316,-4.81];
         const c=look(eye,at,2,V?1.33:1.694);
         c.rail=d;c.midnight=true;c.cabin={d,loop:false,outside:true,since:[]};
         c.focusDistance=Math.max(.878,d-36.748-eye[0]);
         return take(states[3].s,c,13.5+t,{focus:1})
      }
      if(i>=2&&i<=5){
         const a=states[i],d=clamp((f-120)/119),m={...a.motion};
         let target=[19.275,1.02,-.27],span=V?27.2:33.4;
         let ax=V?.524:.658,ay=V?.315:.516;
         // The camera follows one arc through all three builds. The blocks
         // change on the offbeats, but the horizon doesn't skip a frame.
         const pan=smooth((f-163)/51),widen=smooth((f-192)/57);
         ax=line(ax,.521,pan)+.016*sin(clamp((f-120)/53)*PI);
         ay=line(ay,.478,pan);
         target=between(target,[17.314,1.48,-5.04],pan);
         target=between(target,[7.86,1.94,-6.66],widen);
         span*=1.042-.157*smooth((f-120)/61)+.242*pan+.798*widen;
         if(i>2){
            m.grow=clamp(.012+u*1.029);
            m.print=i===3;
            if(i===5)m.wave=28*u
         }
         const v={x:target[0],y:target[1],z:target[2],yaw:.441+.24*d,pitch:.567+.047*d,span,ax,ay};
         const cam=S.scene.camera(v,w,h);cam.blueprint=v;
         return take(a.s,cam,15+t,{boardLight:i===5?4:1,focus:1},m)
      }
      if(i===6){
         // Pedal distance, wheel rotation and the angle of each shoe are
         // tied together by the bicycle rig. Ride down Meridian Bridge.
         const b=bike.trip,k=2.31*u,x=5.351+.012*sin(u*PI),z=10.896-k;
         const y=S.footpaths.ground(town,x,z);
         Object.assign(b,{x,z,y:y+.122,yaw:PI,pitch:.072,light:1});
         const j=b.scout||{car:false,facing:PI,phase:0,walk:1,board:0,arm:1,wave:-20};
         b.scout={...j,then:time,facing:PI-.009*cos(u*PI),view:PI,bank:.052*sin(6*u),distance:k+.178};
         bike.now=time;
         const rider=S.follow.frame(bike,w,h,1).avatar;
         assert(rider&&rider.bike);
         const eye=[x+line(.188,-.122,u),y+line(.154,.123,u),z-line(.333,.367,u)];
         const c=look(eye,[x+(V?0:.032),y+.108,z],1,V?1.403:1.172);
         c.avatar=rider;
         return take(town,c,time,{focus:1})
      }
      if(i===7){
         const d=70.53+8.683*u,p=S.rail.at(true,d),C=cos(p.a),D=sin(p.a);
         const local=(x,y,z)=>[p.x+C*x+D*z,p.y+y,p.z-D*x+C*z];
         const eye=local(.527+.668*u,.228+.457*u,(V?1.113:.996)+.795*u);
         const at=local(0,.198,-.216-.249*u);
         const c=look(eye,at,1,V?1.194:1.218);
         c.rail=d;c.cabin={outside:true,d,loop:true,since:[]};
         return take(town,c,14.42+u*1.975,{bloom:1})
      }
      if(i===8){
         const a=ease(clamp(u*1.196)),y=line(.19,.909,a),z=line(.06,-.936,a);
         const scale=line(1.141,V?1.725:1.786,a)+u*.089;
         const cam=S.street.camera(w,h,[10,y,z],PI,atan2(.909-y,z+1.891),2,scale);
         cam.focusDistance=hypot(.909-y,z+1.891);
         return take(town,cam,11+t,{focus:1})
      }
      if(i===9){
         const r=ticket.trip,b=r.ride;
         ticket.now=5+(f-417)/30;b.d=65+(f-417)*.12;b.wave=7.045;b.boarded=0;
         r.light=2;
         const a=smooth((f-424)/53),drift=clamp((f-470)/62);
         const lens={
            eye:between([.006,.218,.184],[-.079,.19,-.077+.016*drift],a),
            yaw:line(-.023,V?.485:.373,a)-.015*drift,
            pitch:line(.183,-.058,a)+.012*drift,
            scale:line(V?1.713:2.023,V?1.305:1.08,a)+drift*.062
         };
         const c=S.carriage.camera(ticket,w,h,1,stillLens||lens);
         c.focusDistance=stillLens?.focus??line(.258,.218,a);
         return take(town,c,ticket.now,{focus:1})
      }
      if(i===10){
         const eye=between([-25,6.682,-12.15],[-33.79,9.183,-14.514],.5*u+.5*ease(u));
         const c=look(eye,V?[0,12.239,2.78]:[0,13.132,1.59],1,V?1.26:1.425);
         c.clock=true;c.solarTime=line(109.83,120.51,smooth(u));
         return take(town,c,17+3.29*u,{boardLight:5,bloom:1})
      }
      throw Error('Bad picture number '+f)
   }
   function card(c,f){
      // A live swipe, framed tightly. Keep the original print, foil, quote
      // and signed permit. The support behind it is a second face-down card.
      const l=hand.l,b=l.cw,h0=l.ch;
      const u=clamp((f-120)/53);
      const on=ease((f-119)/10),released=clamp((f-166.1)/7);
      const x=smooth((f-139.3)/16.8);
      const width=V?w*.552:h*.492;
      const cx=w*(V?.456:.235),cy=h*(V?.606:.493);
      hand.now=hand.press.at+.001+u*1.17;
      G.move(hand,l.cx+b*(x*.32),l.cy-h0*.06*x);
      const dx=hand.drag.dx,dy=hand.drag.dy;
      c.save();
      const shade=c.createLinearGradient(0,0,V?0:w,V?h:0);
      if(!V){shade.addColorStop(0,'#131734b8');shade.addColorStop(.54,'#1315380c');shade.addColorStop(1,'#0f142000')}
      else{shade.addColorStop(0,'#10204000');shade.addColorStop(.49,'#1218352e');shade.addColorStop(1,'#0a183a90')}
      c.globalAlpha=on*(1-released);c.fillStyle=shade;c.fillRect(0,0,w,h);
      c.translate(cx-(1-on)*width*.834,cy+(1-on)*width*.263);
      c.scale(width/b,width/b);
      c.rotate(-.037-(1-on)*.114);
      c.save();c.rotate(-.028);c.translate(-7,-2);
      c.shadowColor='#070825ad';c.shadowOffsetY=width*.031;c.shadowBlur=width*.032;
      S.layout.cardBack(c,b,h0);
      c.restore();
      c.save();
      c.globalAlpha=on*(1-released**3);
      c.translate(dx+b*released**2*1.962,dy-.073*h0*released);
      c.rotate(dx/b*.223+.204*released);
      const k=1+.019*x-.154*released;
      c.scale(k,k);c.translate(-b/2,-h0/2);
      S.print.face(c,hand,offer,b,h0,false);c.restore();
      if(x>.01&&released===0){
         // Rack closer as the permit catches the notch.
         const a=ease((f-141)/9),press=1+.282*a+.084*sin(PI*clamp((f-148)/9));
         c.save();c.translate(b*.079*a,0);c.scale(press,press);
         S.layout.swipeTicket(c,hand,l,offer,dx,dy);c.restore()
      }
      c.restore()
   }
   function brand(c,f){
      // Three attacks of the band. Brick, name, landing.
      const icon=S.badge.icon(),name=S.badge.title();
      const ww=(V?.871:.601)*w,k=ww/237,hh=66*k;
      const x=(w-ww)*.5,y=h*(V?.298:.199)-hh*.238;
      const a=ease((f-531.8)/10.1),b=ease((f-543.8)/12),d=clamp((f-557)/10);
      c.save();c.imageSmoothingEnabled=false;
      function mark(x,y,k){
         c.save();c.translate(x,y);c.scale(k,k);
         c.shadowColor='#06143491';c.shadowBlur=7*k;c.shadowOffsetY=3*k;
         c.drawImage(icon,-30,-32,60,64);c.restore()
      }
      const hop=f<567?0:3.9*sin((f-567)*.31)*Math.exp(-(f-567)*.073);
      const shift=(1-b)*16*k;
      mark(x+(31+32*(1-b))*k-(1-a)*w*.76,y+(31+hop)*k+(1-a)*w*.174,k*(1+.32*(1-b)));
      if(b>0){
         c.save();c.globalAlpha=b;c.translate(x+56*k+shift,y-hh*(1-b)*.47);
         c.shadowColor='#051430b6';c.shadowBlur=4*k;c.shadowOffsetY=k*3;
         const scale=(1-.41*(1-b))*(1+.073*sin(d*PI));
         c.translate(90*k,33*k);c.scale(scale,scale);c.translate(-90*k,-33*k);
         c.drawImage(name,0,0,181*k,66*k);
         c.restore()
      }
      c.restore()
   }
   function overlay(c,f){
      c.save();
      if(f<60)P.slip(c,w,h,f/30,0);
      if(f>=60&&f<120)P.slip(c,w,h,(f-60)/30,1);
      if(f>=120&&f<173)card(c,f);
      if(f>=389&&f<416){
         c.save();c.globalAlpha=clamp((416-f)/3);
         const {cam}=shot(f);
         const xy=cam.proj([10,.909,-1.891]),edge=cam.proj([10.248,.909,-1.891]);
         P.circle(c,xy[0],xy[1],Math.abs(edge[0]-xy[0]),(f-389)/30);c.restore()
      }
      if(f>=481&&f<532)P.slip(c,w,h,(f-481)/30,2);
      if(f>=532)brand(c,f);
      c.restore()
   }
   return {shot,overlay}
}
module.exports={director,cut,beats,folder,proof,play};

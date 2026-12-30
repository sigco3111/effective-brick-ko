'use strict';
// Post-processing stays below the 2D UI. It consumes this frame's real depth
// attachment, reconstructed with the exact perspective / orthographic projection.
// No previous-frame history, so instant travel and rotating the city never smear.
Sky.optics=(()=>{
 const presets=[
   {name:'Performance',scale:1,adaptive:1,shadows:1,rays:1,ao:0,bloom:0,aa:1,sunbeams:0,detail:0},
   {name:'Balanced',scale:2,adaptive:1,shadows:3,rays:3,ao:1,bloom:1,aa:2,sunbeams:1,detail:1},
   {name:'Cinematic',scale:3,adaptive:1,shadows:3,rays:3,ao:2,bloom:2,aa:2,sunbeams:2,detail:2}
 ];
 const initial={...presets[1],weather:0,season:0,vignette:1,grade:0,focus:0,grain:0,boardLight:0,sharp:1,shake:1,
    music:5,ambience:7,fx:7,steps:5,master:7,look:2,view:1,follow:0,bike:0,rate:1};
 delete initial.name;
 const limits={scale:3,adaptive:1,shadows:3,rays:3,ao:2,bloom:2,aa:2,sunbeams:2,weather:2,season:3,vignette:1,grade:3,focus:2,grain:1,boardLight:5,sharp:2,shake:1,
    music:10,ambience:10,fx:10,steps:10,master:10,detail:2,look:4,view:3,follow:1,bike:1,rate:4};
 function normal(s){
    const a={...initial};
    for(const k of Object.keys(a))if(Number.isInteger(s?.[k]))a[k]=Math.min(limits[k],Math.max(0,s[k]));
    return a
 }
 function active(s){
    return presets.findIndex(q=>Object.keys(q).every(k=>k==='name'||q[k]===s[k]))
 }
 function bounded(s,quality){
    const q=s.adaptive?quality:2;
    // Capping effects never changes the explicit preferences held in the save.
    return {...s,sunbeams:q===0?Math.min(s.sunbeams,1):s.sunbeams,shadows:Math.min(s.shadows,1+q),rays:Math.min(s.rays,1+q),detail:Math.min(s.detail,q),
      ao:Math.min(s.ao,q),bloom:Math.min(s.bloom,q),aa:q===2?s.aa:Math.min(1,s.aa)}
 }
 // One accelerated solar day. A full rotation never touches the campaign clock.
 const cycle=156;
 function eased(low,high,h){
    const k=Math.min(1,Math.max(0,(h-low)/(high-low)));return k*k*(3-2*k)
 }
 function phase(t){
    const a=(t%cycle)*(Math.PI*2/cycle),h=Math.cos(a);
    return (1-eased(.016,.75,h))+(1-eased(-.38,.016,h))
 }
 function direction(t){
    const a=t*(Math.PI*2/cycle),h=Math.cos(a),x=Math.sin(a);
    return Sky.mesh.unit([-.585*h-1.195*x,.87*h,.38*h-.21*x])
 }
 function solar(s,cam,cfg,t,q=2){
    const walk=!!cam.street,manual=cfg.boardLight,live=manual===5&&cam.clock!==false;
    const time=(typeof cam.solarTime==='number'?cam.solarTime:t)%cycle;
    const stage=live?phase(time):walk?cam.light:manual&&manual<5?manual-1:s.stage;
    const dusk=Math.max(0,1-Math.abs(stage-2)),gold=Math.max(0,1-Math.abs(stage-1));
    const night=live?1-eased(-.957,-.23,Math.cos(time*(Math.PI*2/cycle))):0;
    const def=Sky.mesh.sun;
    const sun=live?direction(time):stage===1?Sky.mesh.unit([-.585,.187,.38]):stage===2?[-def[0],-def[1],-def[2]]:def;
    // Cache the costly depth pass between changes in azimuth. The sky,
    // reflected disc, window lights and air color always update continuously.
    const resolution=[112,236,494][q];
    const index=live?Math.round(((time%cycle)+cycle)%cycle*resolution/cycle)%resolution:0;
    const projected=live?direction(index*(cycle/resolution)):sun;
    const side=projected[1]>=0?1:-1;
    const lamp=Sky.mesh.unit([projected[0]*side,Math.max(.28,Math.abs(projected[1])),projected[2]*side]);
    const strength=(live?eased(.012,.251,Math.abs(sun[1])):1)*(1-dusk*.43)*(cam.room?1:cfg.weather===2?.4:cfg.weather===1?.68:1);
    function paint(colors,dark){
       return colors[0].map((v,k)=>{
          const col=live?v+(colors[1][k]-v)*gold+(colors[2][k]-v)*dusk:colors[stage][k];
          return (col+(dark[k]-col)*night)/255
       })
    }
    const haze=paint(walk?Sky.street.horizon:Sky.scene.air,walk?[29,51,95]:[44,62,105]);
    const blue=paint(Sky.street.zenith,[7,12,41]);
    return {stage,haze,blue,lamp,strength,source:[...sun,night],
       key:cam.room?'roof':live?'clock'+resolution+'.'+index:stage===1?'low':'high'}
 }
 const composite=`#version 300 es
 precision highp float;
 precision highp int;
 in vec2 pix;
 uniform highp sampler2D plate;
 uniform highp sampler2D depthField;
 uniform highp sampler2D halation;
 uniform highp sampler2D ambientField;
 uniform vec4 lens;
 uniform vec4 frameFX;
 uniform vec4 film;
 uniform vec4 sunlight;
 uniform vec4 airFX;
 uniform float tick;
 out vec4 outputColor;
 const vec3 luma=vec3(.242,.667,.091);
 float grey(vec3 v){return dot(v,luma);}
 vec3 paper(vec2 uv){return texture(plate,uv).rgb;}
 float viewZ(vec2 uv){
    float z=textureLod(depthField,uv,0.).x;
    return lens.w>.5?.01800210415/max(.0001169,1.0001168968-z):(z-.5)*376.;
 }
 vec3 pointAt(vec2 uv,float z){
    return vec3((uv-.5)/lens.xy*lens.z*(lens.w>.5?z:1.),-z);
 }
 vec3 offsetAt(vec2 uv,vec3 here){
    return pointAt(uv,viewZ(uv))-here;
 }
 // A near-side normal rejects the discontinuity on silhouette pixels. A tiny
 // screen-space rotation distributes the two six-tap rings along contact edges.
 float contact(vec2 uv,float z){
    vec3 origin=pointAt(uv,z);
    vec2 along=vec2(lens.x,0.),down=vec2(0.,lens.y);
    vec3 ax=offsetAt(uv+along,origin),bx=-offsetAt(uv-along,origin);
    vec3 ay=offsetAt(uv+down,origin),by=-offsetAt(uv-down,origin);
    vec3 n=normalize(cross(abs(ax.z)<abs(bx.z)?ax:bx,abs(ay.z)<abs(by.z)?ay:by));
    float scale=lens.z*(lens.w>.5?z:1.);
    float radius=lens.w>.5?clamp(z*.062,.078,airFX.z>.5?.82:.39):.83;
    float pixelRange=clamp(radius/scale,2.8,frameFX.x>1.5?29.:19.);
    vec2 jitter=mod(floor(gl_FragCoord.xy),2.);
    float theta=.37*(jitter.x+2.*jitter.y);
    vec2 r=vec2(cos(theta),sin(theta));
    float total=0.;
    int taps=frameFX.x>1.5?12:6;
    for(int i=0;i<12;i++){
       if(i>=taps)break;
       float s=(float(i)+.91)/float(taps);
       vec2 delta=round(r*(1.27+pixelRange*s*s*.91));
       vec3 v=offsetAt(uv+delta*lens.xy,origin);
       float vv=max(dot(v,v),.000000001);
       float fall=max(0.,1.-vv/(radius*radius));
       total+=max(0.,(dot(n,v)-scale*.16)*inversesqrt(vv)-.065)*fall;
       r=mat2(-.737369,.67549,-.67549,-.737369)*r;
    }
    float fade=lens.w>.5?1.-smoothstep(12.,42.,z):1.;
    return min(.42,total*(frameFX.x>1.5?.152:.254))*fade;
 }
 // The two low channels carry the eye depth in a near-log encoding. A 3x3
 // bilateral resolve spreads fine occlusion without bleeding over silhouettes.
 float depthKey(float z){return lens.w>.5?(log2(max(.012,z))+7.)/16.:(z+188.)/376.;}
 float smoothContact(vec2 uv,float z){
    float key=depthKey(z);
    float scale=lens.w>.5?max(.000049,lens.z*.359):max(.000052,lens.z*.0122);
    float weight=0.,sum=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec3 s=textureLod(ambientField,uv+vec2(float(i),float(j))*lens.xy,0.).rgb;
        float d=(s.g+s.b/255.-key)/scale;
        float r=1./((1.+d*d)*(1.+float(i*i+j*j)*.218));
        sum+=s.r*r;weight+=r;
    }
    return sum/max(.0001,weight);
 }
 // Edge-directed antialiasing. Axis-aligned edges stay sharp and the
 // reconstruction is clamped to the local contrast envelope.
 vec3 resolve(vec2 uv,vec3 ctr){
    vec2 tx=lens.xy;
    vec3 n=paper(uv+vec2(0.,tx.y)),s=paper(uv-vec2(0.,tx.y));
    vec3 w=paper(uv-vec2(tx.x,0.)),e=paper(uv+vec2(tx.x,0.));
    vec3 lo=min(ctr,min(min(n,s),min(w,e))),hi=max(ctr,max(max(n,s),max(w,e)));
    vec3 soft=(n+s+w+e)*.25;
    float edge=grey(hi-lo);
    if(frameFX.z>.5&&edge>.072){
       vec2 dir=vec2(grey(n-s),grey(w-e));
       float k=max(.065,max(abs(dir.x),abs(dir.y)));
       vec2 d=dir/k*tx;
       vec3 a=(paper(uv+d*.46)+paper(uv-d*.46))*.5;
       vec3 b=(paper(uv+d*1.26)+paper(uv-d*1.26))*.5;
       vec3 smoothColor=clamp(a*.82+b*.18,lo,hi);
       float thin=smoothstep(.01,.22,abs(grey(ctr-soft)));
       ctr=mix(ctr,mix(smoothColor,soft,.24*thin),.69);
    }
    float clarity=frameFX.w*.18*(1.-smoothstep(.08,.38,edge));
    return clamp(ctr+(ctr-soft)*clarity,lo,hi);
 }
 vec3 bloom(vec2 uv){
    vec2 t=lens.xy*3.72;
    vec3 color=texture(halation,uv).rgb*.25;
    for(int i=0;i<4;i++){
       float a=1.5707963*float(i);
       vec2 p=vec2(cos(a),sin(a));
       color+=texture(halation,uv+p*t*1.23).rgb*.115;
       color+=texture(halation,uv+vec2(p.x-p.y,p.y+p.x)*t*2.1).rgb*.0725;
    }
    return color;
 }
 vec3 defocus(vec2 uv,float z,vec3 col){
    float blurred=0.;
    if(lens.w<.5)blurred=smoothstep(.29,.94,abs(pix.y));
    else if(film.y<1.5||film.y>2.5){
       float focus=film.y>2.5?film.y-3.:max(.08,viewZ(vec2(.5,.492)));
       blurred=smoothstep(.17,.77,abs(1.-focus/max(z,.018)));
    }else blurred=smoothstep(airFX.z>.5?5.:1.8,airFX.z>.5?16.:8.,z);
    if(blurred<.05)return col;
    vec2 d=vec2(.71,.71);
    vec3 sum=col;
    for(int i=0;i<10;i++){
       vec2 offset=d*lens.xy*blurred*(1.75+float(i)*.412);
       sum+=paper(uv+offset);d=mat2(-.737369,.67549,-.67549,-.737369)*d;
    }
    return sum*(1./11.);
 }
 float hash21(vec2 uv){
    vec3 p=fract(vec3(uv.xyx)*vec3(.1371,.1423,.1276));
    p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);
 }
 float snowfall(vec2 uv,float scale,float wind){
    // Independent parallax layers scatter at different rates. The cell's
    // seed sets size and sway so a flake never changes course mid-flight.
    vec2 p=uv*vec2(lens.y/lens.x,1.)*scale;
    p.y+=tick*(2.9+wind);
    p.x+=sin(tick*.568)*wind-tick*(wind*.48+.2);
    vec2 tile=floor(p);vec2 f=fract(p);
    float seed=hash21(tile);
    vec2 shift=.5+vec2(.32*sin(tick*.817+38.26*seed),.63*(fract(seed*12.)-.5));
    float d=length(f-shift);
    float w=.022+.052*fract(16.77*seed);
    return smoothstep(.52,.88,seed)*(1.-smoothstep(.22*w,w,d));
 }
 float rain(vec2 uv,float rate){
    vec2 uvw=uv*vec2(lens.y/lens.x,1.);
    uvw.x-=uvw.y*.148;
    vec2 xy=uvw*vec2(86.,12.)*rate;
    xy.y+=tick*rate*13.76;
    vec2 q=floor(xy);vec2 p=fract(xy);
    float seed=hash21(q);
    float dx=abs(p.x-.07-.86*fract(seed*19.37));
    return smoothstep(.84,1.,seed)*(1.-smoothstep(.012,.091*rate,dx))*
           (1.-smoothstep(.068,.34,abs(p.y-.46)));
 }
 void main(){
    vec2 uv=pix*.5+.5;
    vec3 col=paper(uv);
    if(frameFX.z>0.||frameFX.w>0.)col=resolve(uv,col);
    float z=viewZ(uv);
    if(film.y>0.)col=defocus(uv,z,col);
    if(frameFX.x>.0&&z<128.){
       float occlusion=smoothContact(uv,z);
       col*=1.-occlusion*vec3(.974,.922,.81);
    }
    if(frameFX.y>.0){
       vec3 glow=bloom(uv);
       col+=glow*vec3(1.,.912,.833)*(frameFX.y==1.?.212:.402)*(1.-col*.76);
    }
    if(sunlight.w>0.){
       // Resolve the quarter-resolution scattering integral. Reject the
       // overshoot at foreground silhouettes by the local surface depth.
       vec2 d=lens.xy*3.26;
       float shaft=texture(halation,uv).a*.4;
       shaft+=.15*(texture(halation,uv+d).a+texture(halation,uv-d).a+
                   texture(halation,uv+vec2(d.x,-d.y)).a+texture(halation,uv+vec2(-d.x,d.y)).a);
       col+=sunlight.rgb*min(shaft,z*.109)*sunlight.w*(1.-col*.84);
    }
    if(airFX.x>0.){
       float rainMix=airFX.x>1.5?1.:.47;
       float mist=lens.w>.5?smoothstep(0.,28.,z):.28;
       col=mix(col,vec3(grey(col))*.75+vec3(.042,.109,.174),rainMix*.44);
       float night=max(0.,1.-abs(airFX.y-2.));
       col=mix(col,mix(vec3(.478,.604,.681),vec3(.204,.283,.415),night),rainMix*mist*.66);
       if(airFX.x>1.5){
          float drops=airFX.w>2.5?
             snowfall(uv,9.9,.78)*.51+snowfall(uv,18.5,.54)*.434+snowfall(uv,29.2,.37)*.33:
             rain(uv,.72)*.24+rain(uv,1.39)*.15+rain(uv,2.41)*.12;
          float w=lens.w>.5?smoothstep(.07,.53,z):.67;
          col+=vec3(.73,.886,.94)*drops*w;
       }
    }
    if(film.x>.5&&film.x<1.5){
       col=(col-.46)*1.10+.46;
       col=mix(col,col*vec3(1.09,1.015,.895)+vec3(.008,.012,.023),.91);
    }else if(film.x>1.5&&film.x<2.5){
       col=mix(col,vec3(grey(col)),.142);
       col=(col-.5)*1.105+.51;col*=vec3(.91,1.,1.084);
    }else if(film.x>2.5){
       col=vec3(grey(col));col=(col-.43)*1.12+.43;
    }
    if(film.z>.5)col*=1.-.164*smoothstep(.34,1.95,dot(pix,pix));
    if(film.w>.5)col+=(hash21(gl_FragCoord.xy+floor(tick*17.)*.06)-.5)*.038;
    outputColor=vec4(col,1.);
 }`;
 const occlusion=composite.slice(0,composite.indexOf(' float smoothContact'))+`
 void main(){
    vec2 uv=pix*.5+.5;
    float z=viewZ(uv);
    float d=clamp(depthKey(z),0.,.999999)*255.;
    float raw=z>=128.?0.:contact(uv,z);
    outputColor=vec4(raw,floor(d)/255.,fract(d),1.);
 }`;
 const bright=`#version 300 es
 precision highp float;
 in vec2 pix;
 uniform highp sampler2D plate;
 uniform highp sampler2DShadow shadowMap;
 uniform highp sampler2D depthField;
 uniform vec4 lens;
 uniform vec3 eye;
 uniform vec3 face;
 uniform vec3 skyRight;
 uniform vec3 skyUp;
 uniform vec4 lightX;
 uniform vec4 lightY;
 uniform vec4 lightZ;
 uniform vec3 blue;
 uniform float lightScale;
 out vec4 outputColor;
 vec3 gate(vec2 uv){
    vec3 v=texture(plate,uv).rgb;
    float l=dot(v,vec3(.262,.637,.101))+.14*max(max(v.r,v.g),v.b);
    return v*smoothstep(.717,1.084,l);
 }
 void main(){
    vec2 uv=pix*.5+.5;
    vec2 x=vec2(lens.x,0.),y=vec2(0.,lens.y);
    float shaft=0.;
    if(lightScale>0.){
       // Project a camera ray into the same sun-space volume as the
       // buildings. Sample only the air in front of the nearest surface.
       vec3 ray=face+pix.x*skyRight+pix.y*skyUp;
       float z=textureLod(depthField,uv,0.).x;
       float distance=.01800210415/max(.0001169,1.0001168968-z);
       float reach=min(16.6,distance*length(ray));
       vec3 v=normalize(ray);
       float mu=max(0.,dot(v,blue));
       float phase=.125+.275*mu*mu+.6*pow(mu,10.);
       vec4 eye4=vec4(eye,1.);
       vec3 p=vec3(dot(lightX,eye4),dot(lightY,eye4),dot(lightZ,eye4))*.5+.5;
       vec3 stepDir=.5*vec3(dot(lightX.xyz,v),dot(lightY.xyz,v),dot(lightZ.xyz,v));
       float stride=reach/24.;
       float d=stride*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
       for(int i=0;i<24;i++){
          vec3 s=p+stepDir*d;
          float height=eye.y+d*v.y;
          float density=(1.-smoothstep(1.6,13.,height))/(1.+d*.06);
          vec2 edge=min(s.xy,1.-s.xy);
          float weight=smoothstep(0.,.12,min(edge.x,edge.y));
          float visibility=textureLod(shadowMap,vec3(lightScale*s.xy,s.z-.000027),0.);
          shaft+=density*mix(.525,visibility,weight);
          d+=stride;
       }
       shaft=clamp(shaft*stride*phase*.092,0.,1.);
    }
    outputColor=vec4(.25*(gate(uv+x+y)+gate(uv-x-y)+gate(uv+x-y)+gate(uv-x+y)),shaft);
 }`;
 function create(gl,program,vs){
    const maxSamples=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
    let effect=null,threshold=null,occlude=null,disabled=false,gpu=null;
    function release(){
       if(!gpu)return;
       for(const f of gpu.fb)gl.deleteFramebuffer(f);
       for(const t of gpu.tex)gl.deleteTexture(t);
       for(const b of gpu.rb)gl.deleteRenderbuffer(b);
       gpu=null
    }
    function dispose(){
       release();
       if(effect)gl.deleteProgram(effect.p);
       if(threshold)gl.deleteProgram(threshold.p);
       if(occlude)gl.deleteProgram(occlude.p);
       effect=threshold=occlude=null
    }
    function resize(w,h,ms,bloom,ao){
       if(gpu&&gpu.w===w&&gpu.h===h&&gpu.ms===ms&&gpu.bloom===bloom&&gpu.ao===ao)return gpu;
       release();
       const a=gpu={w,h,ms,bloom,ao,fb:[],tex:[],rb:[],bw:Math.ceil(w/4),bh:Math.ceil(h/4)};
       function buffer(){
          const f=gl.createFramebuffer();a.fb.push(f);gl.bindFramebuffer(gl.FRAMEBUFFER,f);return f
       }
       function validate(){
          if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('This device cannot allocate the selected image buffers.')
       }
       function texture(unit,u,v,depth=false){
          const t=gl.createTexture();a.tex.push(t);
          gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
          gl.texImage2D(gl.TEXTURE_2D,0,depth?gl.DEPTH_COMPONENT24:gl.RGBA8,u,v,0,depth?gl.DEPTH_COMPONENT:gl.RGBA,depth?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null);
          for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,depth?gl.NEAREST:gl.LINEAR);
          for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
          gl.framebufferTexture2D(gl.FRAMEBUFFER,depth?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
          return t
       }
       a.plate=buffer();a.color=texture(2,w,h);a.depth=texture(3,w,h,true);validate();
       a.glow=buffer();a.halo=texture(4,bloom?a.bw:1,bloom?a.bh:1);validate();
       a.ambient=buffer();a.mask=texture(5,ao?w:1,ao?h:1);validate();
       a.scene=a.plate;
       if(ms){
          a.scene=buffer();
          for(const [format,where] of [[gl.RGBA8,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){
             const b=gl.createRenderbuffer();a.rb.push(b);
             gl.bindRenderbuffer(gl.RENDERBUFFER,b);
             gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,format,w,h);
             gl.framebufferRenderbuffer(gl.FRAMEBUFFER,where,gl.RENDERBUFFER,b)
          }
          gl.bindRenderbuffer(gl.RENDERBUFFER,null);validate()
       }
       gl.activeTexture(gl.TEXTURE0);return a
    }
    function begin(w,h,s){
       const ms=s.aa===2?maxSamples:0;
       if(disabled)return null;
       try{
          if(!effect)effect=program(vs,composite);
          if(!threshold)threshold=program(vs,bright);
          if(!occlude)occlude=program(vs,occlusion);
          return resize(w,h,ms,s.bloom>0||s.sunbeams===2&&s.shadows>0,s.ao>0)
       }catch(e){
          release();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);
          if(ms){s.aa=1;return begin(w,h,s)}
          disabled=true;return null
       }
    }
    function apply(v,c,t,stage,target,s,stats,light,sun,edge){
       const shafts=c.street&&!c.room&&s.sunbeams===2&&s.shadows&&sun.strength>.001;
       stats.airSamples=shafts?24:0;
       const {w,h,ms,plate,scene}=v;
       if(ms){
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER,scene);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,plate);
          gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
       }
       gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);
       // Camera k is in pixels of the view the caller requested. Convert to
       // the actual render scale when the frame pacer lowers internal resolution.
       const lens=[1/w,1/h,c.w/(w*c.k),c.street?1:0];
       gl.activeTexture(gl.TEXTURE0+2);gl.bindTexture(gl.TEXTURE_2D,v.color);
       gl.activeTexture(gl.TEXTURE0+3);gl.bindTexture(gl.TEXTURE_2D,v.depth);
       if(s.ao){
          gl.bindFramebuffer(gl.FRAMEBUFFER,v.ambient);gl.viewport(0,0,w,h);gl.useProgram(occlude.p);
          gl.uniform1i(occlude.depthField,3);gl.uniform4fv(occlude.lens,lens);
          gl.uniform4fv(occlude.frameFX,[s.ao,0,0,0]);gl.uniform4fv(occlude.airFX,[0,0,c.room?1:0,0]);
          gl.drawArrays(gl.TRIANGLES,0,3);stats.drawCalls++
       }
       gl.activeTexture(gl.TEXTURE0+5);gl.bindTexture(gl.TEXTURE_2D,v.mask);
       if(s.bloom||shafts){
          gl.bindFramebuffer(gl.FRAMEBUFFER,v.glow);gl.viewport(0,0,v.bw,v.bh);
          gl.useProgram(threshold.p);gl.uniform1i(threshold.plate,2);
          gl.uniform1i(threshold.shadowMap,0);gl.uniform1i(threshold.depthField,3);
          gl.uniform1f(threshold.lightScale,shafts?edge:0);
          if(shafts){
             gl.uniform3fv(threshold.eye,c.eye);
             gl.uniform3fv(threshold.face,c.f);gl.uniform3fv(threshold.blue,sun.lamp);
             gl.uniform3fv(threshold.skyRight,c.x.map(k=>k*c.sx));gl.uniform3fv(threshold.skyUp,c.y.map(k=>-k*c.sy));
             gl.uniform4fv(threshold.lightX,light[0]);gl.uniform4fv(threshold.lightY,light[1]);gl.uniform4fv(threshold.lightZ,light[2])
          }
          gl.uniform4fv(threshold.lens,lens);gl.drawArrays(gl.TRIANGLES,0,3);stats.drawCalls++
       }
       gl.activeTexture(gl.TEXTURE0+4);gl.bindTexture(gl.TEXTURE_2D,v.halo);
       gl.bindFramebuffer(gl.FRAMEBUFFER,target?.frame||null);gl.viewport(0,0,w,h);
       gl.useProgram(effect.p);
       gl.uniform1i(effect.plate,2);gl.uniform1i(effect.depthField,3);gl.uniform1i(effect.halation,4);gl.uniform1i(effect.ambientField,5);
       gl.uniform4fv(effect.lens,lens);
       const blue=Math.max(0,1-Math.abs(stage-2)),amber=Math.max(0,1-Math.abs(stage-1));
       const strength=shafts?sun.strength*(.29+.17*amber):0;
       gl.uniform4fv(effect.sunlight,[1-.489*blue,.897-.21*amber-.113*blue,.722-.25*amber+.28*blue,strength]);
       gl.uniform4fv(effect.frameFX,[s.ao,s.bloom,s.aa===1?1:0,s.sharp]);
       // An off-centre rider shouldn't go soft when a window or a lamp
       // crosses the middle of the frame. A deliberate pull can override it.
       const subject=c.avatar||c.mates?.[0];
       let depth=c.focusDistance;
       if(s.focus===1&&c.street&&!depth&&subject&&c.proj){
          const z=c.proj([subject.x,subject.y+1.32*subject.scale,subject.z])[2];
          if(z>.066)depth=z
       }
       gl.uniform4fv(effect.film,[s.grade,s.focus===1&&depth>0?3+depth:s.focus,s.vignette,s.grain]);
       gl.uniform4fv(effect.airFX,[c.room?0:s.weather,stage,c.room?1:0,s.season]);
       gl.uniform1f(effect.tick,t);
       gl.drawArrays(gl.TRIANGLES,0,3);stats.drawCalls++;
       gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DEPTH_TEST)
    }
    return {begin,apply,dispose,get available(){return !disabled}}
 }
 return {create,presets,normal,active,bounded,initial,limits,phase,solar,cycle,programs:vs=>[[vs,composite],[vs,bright],[vs,occlusion]]}
})();

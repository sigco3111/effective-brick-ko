'use strict';
// Native WebGL 2. Soft shadows and world-space reflection rays for water and glass.
// The same packed triangles are sent to the JS rasterizer on devices without WebGL.
Sky.gpu=(()=>{
 const scene=Sky.scene;
 const canopy=`
 uniform float season;
 vec3 annual(vec3 col,int kind,vec3 p){
    if(kind==0||season<.5)return col;
    float strength=clamp(.51*col.g+.32*col.r+.09*col.b,.098,.84);
    float variegation=.5+.25*sin(p.z*2.3+p.x*.93)+.25*sin(p.x*4.63-p.z*.77);
    if(season>2.5){
       vec3 cold=mix(vec3(.045,.18,.157),vec3(.42,.675,.745),strength);
       return cold+vec3(.023,.062,.09)*variegation;
    }
    if(kind==2)return col*vec3(.833,.984,1.138);
    if(season>1.5){
       vec3 fire=mix(vec3(1.44,.35,.143),vec3(1.903,1.317,.167),variegation);
       return fire*(strength+.145);
    }
    float petal=smoothstep(.325,.715,variegation);
    vec3 pink=vec3(1.12,.582,.761)*(.41+strength*1.03);
    return mix(col*vec3(1.047,1.117,.872),pink,petal);
 }`;
 const vertex=`#version 300 es
 precision highp float;
 precision highp int;
 layout(location=0) in vec4 vertex;
 uniform vec4 rightV;
 uniform vec4 downV;
 uniform vec4 frontV;
 uniform vec4 lightX;
 uniform vec4 lightY;
 uniform vec4 lightZ;
 uniform float grow;
 uniform bool walk;
 uniform float tick;
 ${canopy}
 flat out vec3 tint;
 out vec3 shadow;
 out vec3 world;
 out float distanceTo;
 flat out int surface;
 void main(){
    vec4 pos=vec4(vertex.xyz,1.0);
    // Translate whole lots. The new streets act as a cut plane for the facades.
    pos.y+=grow-1.0;
    int kind=max(0,int(vertex.w))>>24;
    if(kind>0){
      float breeze=.0091*sin(tick*1.407+dot(pos.xyz,vec3(.838,2.07,.96)));
      pos.xz+=vec2(breeze,.456*breeze);
    }
    gl_Position=vec4(dot(rightV,pos),dot(downV,pos),dot(frontV,pos),1.);
    if(walk){
      gl_Position.w=gl_Position.z;
      gl_Position.z=gl_Position.z*1.0002337936-.0360042083;
    }
    world=pos.xyz;
    shadow=vec3(dot(lightX,pos),dot(lightY,pos),dot(lightZ,pos))*.5+.5;
    distanceTo=walk?gl_Position.w:gl_Position.z*188.;
    int col=int(vertex.w);surface=col<0?1:0;
    if(col<0)col= -col-1;
    if(col==98288)surface=2;
    if(kind>0)surface=3;
    tint=annual(vec3(float((col>>16)&255),float((col>>8)&255),float(col&255))/255.,kind,world);
 }`;
 const probeV=`#version 300 es
 precision highp float;
 precision highp int;
 layout(location=0) in vec4 vertex;
 uniform float skew;
 ${canopy}
 flat out vec3 rgb;
 out float altitude;
 void main(){
    // Two sheared, downward-facing views. The shear preserves the color and
    // the edges of the facades on both sides of the bay, as well as roofs.
    gl_Position=vec4(vertex.x/42.,(vertex.z+skew*vertex.y)/42.,-vertex.y/24.,1.);
    altitude=(vertex.y+.625)/18.;
    int c=int(vertex.w);if(c<0)c= -c-1;
    rgb=annual(vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.,c>>24,vertex.xyz);
 }`;
 const probeF=`#version 300 es
 precision highp float;
 flat in vec3 rgb;
 in float altitude;
 out vec4 outputColor;
 void main(){outputColor=vec4(rgb,altitude);}`;
 // Closest approach of the eye ray to the two lobes of Wick Light.
 // A single finite segment ends on the closest surface or in the sky.
 // The same uniform and geometry are used for both sides of the horizon.
 const wick=`
 uniform vec3 beacon;
 uniform vec3 wickSource;
 vec3 fresnelSweep(vec3 ray,float farT){
    vec3 offset=eye-wickSource;
    vec3 axis=vec3(beacon.x,0.,beacon.y);
    float eyeAlong=dot(offset,axis),speed=dot(ray,axis);
    float nearest=dot(offset,-ray);
    float t=clamp((nearest+speed*eyeAlong)/max(.00003,1.-speed*speed),0.,farT);
    vec3 p=offset+ray*t;
    float along=dot(p,axis),dist=abs(along);
    vec3 delta=p-axis*along;
    delta.y+=max(0.,dist-.35)*.046;
    float radius=.13+dist*.088;
    float r=dot(delta,delta)/(radius*radius);
    float shape=.62*(1.-smoothstep(.23,1.,r))+.38/(1.+r*2.5);
    float intensity=shape*(1.-smoothstep(9.,18.,dist))/(1.+dist*.104);
    intensity*=smoothstep(.22,.49,dist)*(.86+.38*speed*speed);
    vec3 cap=offset+ray*clamp(nearest,0.,farT);
    float glow=1./(1.+dot(cap,cap)*4.25);
    return vec3(1.,.854,.55)*beacon.z*(intensity+.62*glow*glow);
 }
 `;
 const fragment=`#version 300 es
 precision highp float;
 precision highp int;
 flat in vec3 tint;
 in vec3 shadow;
 in vec3 world;
 in float distanceTo;
 flat in int surface;
 uniform highp sampler2DShadow shadowMap;
 uniform highp sampler2D atlas;
 uniform float tick;
 uniform float stage;
 uniform vec3 haze;
 uniform float amount;
 uniform float wave;
 uniform float preview;
 uniform bool walk;
 uniform bool indoor;
 uniform bool lounge;
 uniform bool passing;
 uniform int quality;
 uniform int reflectLevel;
 uniform int shadeLevel;
 uniform float wet;
 uniform float season;
 uniform vec3 eye;
 uniform vec3 face;
 uniform vec3 blue;
 uniform float lightScale;
 uniform vec4 venue;
 uniform vec4 orbit;
 uniform vec4 salute;
 uniform vec4 burstRGB;
 uniform vec4 sunlight;
 uniform vec4 carLight;
 uniform vec4 coach;
 uniform vec3 lampOrigin;
 ${wick}
 out vec4 outputColor;

 float shadowFactor(){
    if(shadeLevel==0||min(shadow.x,shadow.y)<.002||max(shadow.x,shadow.y)>.998)return 0.;
    vec3 p=shadow;
    p.xy*=lightScale;
    p.z-=(walk?.000050:.000114)/lightScale;
    float lit=texture(shadowMap,p);
    if(shadeLevel==3){
       vec3 ofs=vec3(.000332,.000173,0.);
       lit=lit*.43+.19*(texture(shadowMap,p+ofs)
                    +texture(shadowMap,p+vec3(-.000312,.000217,0.))
                    +texture(shadowMap,p-vec3(.000021,.000388,0.)));
    }
    return max(0.,1.-lit)*sunlight.w;
 }
 vec3 environment(vec3 dir,float dusk,float sunset){
    vec3 c=mix(haze,blue,sqrt(clamp(dir.y*1.37,0.,1.)));
    float mu=dot(orbit.xyz,dir);
    float d=max(0.,mix(mu,-mu,dusk));
    c+=mix(vec3(1.,.879,.7),vec3(.446,.62,.87),dusk)
       *(.19*pow(d,15.)+.5*pow(d,138.)+.65*smoothstep(.998,.9996,d));
    return c;
 }
 float occupancy(vec3 pos){
    vec2 panes=vec2(pos.x+pos.z,pos.y)*vec2(4.11,4.67);
    vec3 seed=fract(floor(panes).xyx*vec3(.1031,.1030,.0973));
    seed+=dot(seed,seed.yzx+33.33);
    float light=fract((seed.x+seed.y)*seed.z);
    vec2 edge=abs(fract(panes)-.5);
    return step(.695,light)*(.665+.335*fract(light*17.))
           *(1.-smoothstep(.348,.47,max(edge.x,edge.y)));
 }
 float glow(vec3 point,vec3 ray,float radius){
    // The nearest point on the visible segment stops at the wall. A lamp
    // around a corner cannot cast a halo across an unrelated foreground.
    vec3 v=point-eye;
    float t=clamp(dot(v,ray),0.,max(0.,dot(world-eye,ray)));
    vec3 d=v-ray*t;
    float q=1./(1.+radius*dot(d,d));
    return q*q;
 }
 // A brass reading lamp on the grand piano. Its pool stops at the
 // keyboard. Reflections change with the view along the polished rim.
 vec3 loungeLight(vec3 col,vec3 n,vec3 view,float dusk){
    vec3 lamp=vec3(-1.387,1.973,-.874);
    vec3 light=lamp-world;
    float d=dot(light,light);
    vec3 h=normalize(light);
    vec3 k=vec3(1.,.641,.267);
    float diffuse=.26+.74*max(0.,dot(h,n));
    float mask=mix(.12,1.,smoothstep(-.09,.45,h.y));
    float pool=mask*diffuse/(1.+d*1.498);
    float gloss=pow(max(0.,dot(reflect(view,n),h)),30.);
    vec3 foot=world-vec3(.08,.093,-1.13);
    float contact=smoothstep(.17,.84,world.y+.17*length(foot.xz));
    float rim=smoothstep(.863,.997,1.-max(0.,dot(n,-view)));
    col*=mix(.643,1.,contact);
    col*=1.-dusk*(.201+.28*smoothstep(1.43,4.37,length(foot.xz)));
    col+=k*(gloss*.56+.518*pool)*(col+.106);
    col+=k*.086*rim/(1.+.269*d);
    if(quality>0)col+=k*.101*glow(lamp,view,13.7);
    return col;
 }
 // Local lighting follows the four pendant lights and the active exhibit.
 // All distances here are in the room's metre-scale coordinates.
 vec3 interior(vec3 col,vec3 n,vec3 view){
    if(max(abs(world.x),abs(world.z))>6.66)return col;
    vec3 p=vec3(world.x<0.?-3.55:3.55,3.57,world.z<-.975?-3.9:1.95)-world;
    float d=max(.004,dot(p,p));
    float falloff=(.22+.78*max(0.,dot(p,n)*inversesqrt(d)))/(1.+d*.65);
    vec3 bulb=mix(vec3(.986,1.,.858),vec3(1.,.565,.22),venue.y);
    float flicker=1.+venue.z*(.091*sin(tick*7.8)+.045*sin(tick*15.68));
    vec3 focus=mix(vec3(0.,2.32,-1.94),vec3(0.,.94,-3.5),venue.z);
    vec3 key=mix(focus,vec3(0.,2.91,-1.275),venue.w)-world;
    float r=max(.02,dot(key,key));
    float energy=(.124+flicker*venue.x*(.73+.452*venue.z))/(1.+r*.311);
    float diffuse=.333+.667*max(0.,dot(key,n)*inversesqrt(r));
    vec3 color=mix(vec3(.157,.838,1.),vec3(1.,.566,.222),venue.y);
    color=mix(color,vec3(1.,.305,.061),venue.z);
    vec3 light=bulb*falloff*.91+color*energy*diffuse;
    // A broad highlight on stone or varnished timber below a lamp.
    float lobe=max(0.,dot(reflect(view,n),p)*inversesqrt(d));
    float spec=pow(lobe,36.)/(1.+d*.13);
    vec3 neutral=vec3(1.,.983,.966)+venue.y*vec3(.063,.009,-.061);
    vec3 result=col*neutral+light*(.223+col*.857)+bulb*.169*spec;
    if(quality>0){
       float shine=glow(world+p,view,3.98);
       result+=bulb*.232*shine;
       if(venue.x>.002){
          float halo=glow(world+key,view,mix(.825,.57,venue.w));
          result+=color*venue.x*(.127+.172*venue.z)*halo*flicker;
       }
    }
    return result;
 }
 ${Sky.sunroom}
 // March the reflected ray in world units. Each atlas texel carries RGB
 // and the first surface's height in the corresponding oblique projection.
 // Solve the crossing between the last clear point and the occluder, then
 // sample the actual facade at that crossing. Off-camera blocks still reflect.
 vec4 traceCity(vec3 origin,vec3 dir,int steps,float reach){
    float side=step(0.,dir.z);
    float skew=mix(-.694,.694,side);
    vec2 bias=vec2(.25+.5*side,.5);
    vec2 uv=bias+vec2(origin.x/168.,(origin.z+skew*origin.y)/84.);
    vec2 delta=vec2(dir.x/168.,(dir.z+skew*dir.y)/84.);
    float previous=0.,gap=.175;
    float inv=1./float(steps);
    bool ready=false;
    for(int i=1;i<=15;i++){
       if(i>steps)break;
       float k=float(i)*inv;
       float t=.072+reach*k*(.315+.685*k);
       vec2 p=uv+delta*t;
       if(abs(p.x-bias.x)>.248||abs(p.y-.5)>.496)break;
       vec4 hit=textureLod(atlas,p,0.);
       float h=hit.a*18.-.625;
       float d=origin.y+dir.y*t-h;
       if(d<0.&&ready){
          float at=mix(previous,t,gap/max(.00001,gap-d));
          vec4 sampleColor=textureLod(atlas,uv+delta*at,0.);
          if(quality==2){
             // Refine only at large depth discontinuities, such as the edge
             // of a tower in front of the opposite riverbank.
             float residual=origin.y+dir.y*at-(sampleColor.a*18.-.625);
             if(abs(residual)>.135){
                at=residual>0.?mix(at,t,residual/(residual-d)):mix(previous,at,gap/(gap-residual));
                sampleColor=textureLod(atlas,uv+delta*at,0.);
             }
          }
          float confidence=1.-smoothstep(.63*reach,reach,at);
          vec3 c=mix(sampleColor.rgb,hit.rgb,.16);
          if(stage>1.&&stage<=2.&&c.b>c.r*1.29&&c.b>c.g*.98&&h>.4){
             c=mix(c,vec3(2.36,1.467,.424),occupancy(origin+dir*at)*(stage-1.));
          }
          return vec4(c,confidence);
       }
       if(d>.017)ready=true;
       previous=t;gap=d;
    }
    return vec4(0.);
 }
 vec3 reflection(vec3 origin,vec3 dir,int steps,float reach,float dusk,float sunset){
    vec3 sky=environment(dir,dusk,sunset);
    if(indoor||reflectLevel==0||steps==0)return sky;
    vec4 hit=traceCity(origin,dir,steps,reach);
    vec3 bounce=hit.rgb*mix(vec3(.893,.953,1.),vec3(.572,.685,.896),dusk);
    bounce+=vec3(.081,.017,-.066)*sunset;
    return mix(sky,bounce,hit.a);
 }
 vec3 tide(vec3 v,vec3 incident,float dusk,float sunset,float footprint){
    float x=v.x,z=v.z;
    float a=sin(z*32.+x*2.5+tick*1.289+sin(x*4.+tick*.69));
    float b=sin(z*47.-x*6.4+tick*1.67)*sin(x*7.+z*11.+tick*.873);
    float c=sin(x*5.73-z*8.12-tick*.893);
    float small=1.-smoothstep(.041,.22,footprint);
    vec3 n=normalize(vec3(.012*c+.014*small*b,1.,.012*c+.019*a+.024*small*b));
    vec3 ray=reflect(incident,n);
    int steps=reflectLevel==3?15:reflectLevel==2?9:5;
    vec3 radiance=reflection(v,ray,steps,18.6,dusk,sunset);
    if(salute.w>0.){
       float u=max(0.,dot(ray,normalize(salute.xyz-v)));
       float d=1.-u;
       float spread=.004+burstRGB.w*burstRGB.w*.52;
       float flicker=.6+.4*cos(z*86.+x*3.1+tick*3.82);
       radiance+=salute.w*burstRGB.rgb*flicker*(.94*exp(-d/spread)+.131*exp(-d*19.));
    }
    float e=smoothstep(2.32,4.21,abs(z-10.));
    vec3 bed=mix(vec3(.035,.455,.603),vec3(.087,.72,.755),e);
    if(stage>2.5)bed+=vec3(.018,.107,.061);
    bed*=mix(vec3(1.),vec3(.742,.483,.652),dusk);
    // Fresnel and the widening reflection at a shallow viewing angle.
    float shallow=1.-clamp(-dot(incident,n),0.,1.);
    float strength=.253+shallow*(.12+.52*shallow*shallow);
    float shimmer=smoothstep(1.364,1.91,a+b)*(.21+.15*c)*small;
    vec3 surfaceColor=mix(bed,radiance*vec3(.87,.974,1.),strength);
    return surfaceColor+(.017*a+.017*b*small+shimmer)*(1.-dusk*.5);
 }
 // Coordinates use the same stationing, offset and missing curb lamp as
 // world.street(). Only pavement and nearby facades need the local lights.
 float pool(float side,float along){
    float slot=clamp(floor((along+3.83)/2.441+.5),0.,3.);
    float u=along-(-3.83+slot*2.441);
    float a=side+.332,b=side-.332;
    float dy=world.y-.49;
    float radius=2.9*u*u+3.15*dy*dy;
    float A=1./(1.+radius+4.34*a*a),B=1./(1.+radius+4.34*b*b);
    return A*A+(slot==1.?0.:B*B);
 }
 vec3 streetGlow(vec3 n,float wetness){
    vec2 block=floor(world.xz*.1),axis=fract(world.xz*.1)*10.-5.;
    float sum=0.;
    if(abs(axis.x)<1.4&&block.x>=-3.&&block.x<=2.){
       float row=floor((world.z-5.)/10.);
       if(row!=0.&&row>=-4.&&row<=2.&&(abs(block.x)<2.||row==-1.))
         sum+=pool(axis.x,world.z-(row+1.)*10.);
    }
    if(abs(axis.y)<1.4&&block.y>=-2.&&block.y<=1.&&abs(world.x)<25.)
       sum+=pool(-axis.y,world.x-floor((world.x+5.)/10.)*10.);
    float ground=1.-smoothstep(.14,.75,world.y);
    return sum*vec3(1.,.632,.216)*(.252+.38*ground+.16*wetness)*(.63+.37*abs(n.y));
 }
 // Detail measured in model units, with a pixel footprint to fade the
 // smallest joints before they can flicker or break up in motion.
 float fleck(vec2 cell){
    vec3 h=fract(cell.xyx*vec3(.1031,.11369,.13787));
    h+=dot(h,h.yzx+19.19);
    return fract((h.x+h.y)*h.z)-.5;
 }
 vec3 finishStreet(vec3 c,vec3 n,float px,float glass){
    float near=1.-smoothstep(2.2,6.8,distanceTo);
    if(n.y>.935&&world.y>-.006&&world.y<.076){
       float shade=0.;
       if(tint.r>.467&&tint.g>.47&&tint.b>.4&&tint.r<.98&&world.y>.015){
          vec2 uv=world.xz*vec2(8.,10.);
          uv.x+=.5*mod(floor(uv.y),2.);
          vec2 seam=abs(fract(uv)-.5);
          float d=max(seam.x,seam.y);
          float edge=smoothstep(.474-px*4.,.498+px*4.,d);
          float glint=smoothstep(.44,.478,d)*(1.-edge);
          shade=(glint*.048-edge*.142+fleck(floor(uv))*.054)*(1.-smoothstep(.0028,.013,px));
       }else if(tint.g>.24&&tint.g<.52&&tint.b>tint.r&&tint.r<.456&&world.y<.036){
          // Polished wheel tracks and fine exposed aggregate in the asphalt.
          vec2 roads=abs(mod(world.xz+2.5,5.)-2.5);
          float across=min(roads.x,roads.y);
          float shoulder=smoothstep(.178,.275,across)*(1.-smoothstep(.29,.41,across));
          float track=1.-smoothstep(.016,.054,abs(across-.12));
          shade=.021-track*.079-shoulder*.09;
          if(px<.007)shade+=fleck(floor(world.xz*269.))*.107*(1.-smoothstep(.0019,.007,px));
       }
       return c*(1.+shade*near);
    }
    if(abs(n.y)>.035||world.y<.071||world.y>2.8)return c;
    float u=dot(world.xz,vec2(-n.z,n.x));
    if(glass>.63&&world.y>.354){
       // Some offices draw their blinds and some leave the windows clear.
       vec2 pane=vec2(u*3.84,world.y*4.82);
       float blinds=fleck(floor(pane));
       float slat=1.-smoothstep(.168,.28,abs(fract(world.y*39.)-.5));
       float gap=smoothstep(.19,.26,blinds)*(1.-smoothstep(.172,.38,abs(fract(pane.y)-.49)));
       return c+near*gap*(vec3(.029,.025,.024)+slat*vec3(.047,.038,.021)*(1.-smoothstep(.003,.012,px)));
    }
    if(tint.r>.455&&tint.g>.205&&tint.r>tint.b*1.145&&tint.r>tint.g*1.1){
       // Offset courses in the masonry, with a light bevel above each bed.
       vec2 uv=vec2(u*8.,world.y*21.);
       uv.x+=.5*mod(floor(uv.y),2.);
       vec2 seam=abs(fract(uv)-.5);
       float joint=max(smoothstep(.469,.498,seam.x),smoothstep(.428,.496,seam.y));
       float rim=1.-smoothstep(.025,.078,abs(fract(uv.y)-.122));
       float weight=near*(1.-smoothstep(.0012,.008,px));
       c*=1.+weight*(fleck(floor(uv))*.065-joint*.117+rim*.045);
    }
    return c;
 }
 vec3 headlight(vec3 n){
    vec3 d=world-lampOrigin;
    float t=dot(d.xz,carLight.xy);
    float off=abs(dot(d.xz,vec2(carLight.y,-carLight.x)));
    float ahead=dot(d.xz,d.xz);
    if(t<.031||ahead>11.)return vec3(0.);
    float y=d.y+.054-t*(carLight.z-.045);
    float width=.066+.374*t;
    float arc=1.-smoothstep(.178,1.,length(vec2((off-.044)/width,y/(.067+t*.168))));
    float gain=arc/(1.+ahead*.756)*smoothstep(.045,.19,t);
    return gain*(.77+.23*abs(n.y))*vec3(.524,.493,.354);
 }
 void main(){
    float dusk=max(0.,1.-abs(stage-2.));
    float sunset=max(0.,1.-abs(stage-1.));
    vec3 col=tint;
    vec3 dx=dFdx(world),dy=dFdy(world);
    vec3 view=walk?normalize(world-eye):face;
    // In a moving coach light falls in pools underneath the ceiling
    // panels. The upholstery, in particular, isn't a mirrored skyscraper.
    vec3 cabin=vec3(1.);
    if(walk&&distanceTo<1.27&&dot(coach.zw,coach.zw)>.5&&surface==0){
       vec2 q=world.xz-coach.xy;
       cabin=vec3(dot(q,vec2(coach.z,-coach.w)),world.y-(eye.y>3.?4.532:1.179),dot(q,coach.wz));
    }
    if(abs(cabin.x)<.185&&abs(cabin.z)<.54&&cabin.y>.055&&cabin.y<.317){
       float side=cabin.x,along=cabin.z,deck=cabin.y;
       vec3 n=normalize(cross(dx,dy));
       if(dot(n,view)>0.)n=-n;
       vec3 L=vec3(-side,.29-deck,.067-mod(along+.067,.134));
       float lamps=(.209+.51*max(0.,dot(n,normalize(vec3(L.x*coach.z+L.z*coach.w,L.y,L.z*coach.z-L.x*coach.w)))))/(1.+33.*dot(L,L));
       float occlusion=.664+.336*smoothstep(.081,.171,deck);
       // Ambient shade under the bench, upholstery grain, and contact
       // shadows for the seated passenger. All are fixed in train space.
       float floorMask=1.-smoothstep(.083,.096,deck);
       occlusion*=1.-floorMask*.46*smoothstep(.023,.096,abs(side));
       vec3 d=(cabin-vec3(.072,.133,.131))*vec3(19.,25.,18.);
       occlusion*=1.-.727*(1.-smoothstep(.35,1.34,dot(d,d)));
       float ply=smoothstep(.07,.074,abs(side))*(1.-smoothstep(.144,.146,abs(side)));
       if(quality>0&&ply>.0&&deck>.111&&deck<.177){
          vec2 st=vec2(along,side+deck)*261.;
          float weave=sin(st.x+st.y)*sin(st.x-st.y);
          float thread=1.-smoothstep(.018,.07,abs(fract(st.x*.109)-.5));
          occlusion*=1.+ply*(.045*weave+.062*thread);
       }
       float band=.5+.5*sin(2.21*world.x-1.393*world.z+along*6.);
       col=tint*occlusion*(vec3(.824,.822,.803)+vec3(1.,.774,.481)*lamps);
       col+=vec3(.065,.048,.033)*lamps;
       col+=vec3(.12,.073,.05)*band*(1.-dusk*.62)*smoothstep(.026,.14,abs(side));
    }else if(surface==2){
       col=tide(world,view,dusk,sunset,max(length(dx),length(dy)))*(1.-.273*shadowFactor());
    }else if(surface==0||surface==3){
       float sh=shadowFactor();
       if(indoor)sh*=.689;
       float base=smoothstep(.046,.53,world.y);
       float hi=smoothstep(1.,6.58,world.y);
       vec3 n=normalize(cross(dx,dy));
       if(dot(view,n)>0.)n=-n;
       float vertical=1.-abs(n.y);
       float glass=surface==3?0.:step(col.r*1.29,col.b)*step(col.g*.98,col.b)*smoothstep(.167,.34,world.y);
       float shine=sin(world.y*1.2+world.x*1.14+world.z*.56)*.021;
       if(!indoor){
          vec3 reference=normalize(vec3(-.585,.87,.38));
          float direct=max(0.,dot(n,sunlight.xyz)),noon=max(0.,dot(n,reference));
          col*=1.+.357*(direct-noon)*sunlight.w;
       }
       if(!indoor&&surface==3&&walk&&quality>0&&distanceTo<5.2){
          // Dapple clusters are anchored to geometry, without a texture.
          vec3 q=world*95.;
          float leaf=sin(q.x+sin(q.z*1.63))*cos(q.y-q.z*.64);
          float gloss=smoothstep(.342,.907,leaf);
          col+=vec3(.12,.117,.043)*gloss*(1.-smoothstep(1.,5.,distanceTo));
       }
       if(season>2.5&&!indoor){
          // Upward faces collect powder. Track beds, very dark pavement
          // and the water itself stay clear enough for navigation.
          float greenery=smoothstep(.003,.093,col.g-max(col.r,col.b));
          float roof=world.y>.227?1.:greenery;
          float accumulation=surface==3?smoothstep(-.064,.594,n.y):smoothstep(.364,.94,n.y)*roof;
          float frost=.54*col.g+.31*col.b+.15;
          vec3 snow=vec3(.617,.737,.863)+vec3(.34,.279,.194)*frost;
          col=mix(col,snow,accumulation*(surface==3?.94:.837));
          glass*=1.-accumulation;
       }
       col*=1.-vec3(.348,.258,.135)*sh;
       col+=vec3(.013,.015,.046)*sh;
       col*=1.-vertical*.206*(1.-base);
       col+=glass*(vec3(.039,.074,.093)*hi+shine);
       if(glass>.02&&vertical>.35&&!indoor){
          float f=1.-clamp(-dot(view,n),0.,1.);
          vec3 ray=reflect(view,n);
          float fresnel=f*f*f;
          int steps=walk&&distanceTo<21.&&reflectLevel>1?(reflectLevel==3?9:5):0;
          vec3 reflected=reflection(world+n*.069,ray,steps,13.,dusk,sunset);
          float weight=glass*vertical*(walk?.146+.333*fresnel+.13*max(0.,ray.y):.045+.192*fresnel);
          col=mix(col,reflected,weight);
          if(!passing&&dusk>.001&&world.y>.23){
             // Stable occupancy per office and per storey, anchored in world space.
             col=mix(col,vec3(1.868,1.245,.477),occupancy(world)*.743*dusk);
          }
       }
       if(walk&&!indoor&&!passing&&quality>0&&surface==0&&distanceTo<6.8){
          col=finishStreet(col,n,max(length(dx),length(dy)),glass);
       }
       // Thin sheets of rain collect on upward-facing road surfaces. Reflection
       // rays use the same oblique city atlas as the river, including offscreen towers.
       if(wet>.5&&n.y>.89&&world.y<.139&&world.y>-.03&&col.g<col.b*1.24){
          float grain=sin(29.*world.x+world.z*3.)*sin(35.*world.z+tick*.87);
          vec3 N=normalize(vec3(.023*grain,1.,.032*grain));
          float f=1.-clamp(-dot(view,N),0.,1.);
          vec3 mirror=reflection(world+N*.045,reflect(view,N),walk&&distanceTo<12.&&reflectLevel>1?6:0,12.,dusk,sunset);
          float puddle=smoothstep(-.52,.8,sin(world.x*2.3+world.z)*cos(world.z*4.21-.6*world.x)+grain*.23);
          col=mix(.739*col,mirror,(.105+.39*f*f)*(.43+puddle*.69));
       }
       col*=mix(vec3(1.),vec3(1.077,.974,.91),sunset);
       col+=sunset*vec3(.027,.012,0.);
       col=mix(col,col*vec3(.577,.719,.9)+vec3(.014,.014,.087),indoor?.72*dusk:dusk);
       if(!indoor&&dusk>.001){
          col*=1.-orbit.w*vec3(.31,.24,.123)*(1.-glass*.68);
          if(world.y<.75&&world.y>-.08)col+=streetGlow(n,wet)*dusk;
          if(carLight.w>.5&&distanceTo<3.41)col+=headlight(n)*dusk;
       }
       if(indoor){if(!abbey)col=interior(col,n,view);if(lounge)col=loungeLight(col,n,view,dusk);}
       else if(stage>2.5&&col.g>col.r&&col.g>col.b)col+=vec3(0.,.035,.058);
    }else{
       col*=1.+.147*dusk;
    }
    if(salute.w>0.&&surface!=2){
       vec3 toFire=salute.xyz-world;
       float d=dot(toFire,toFire);
       float k=salute.w/(1.+d*.024);
       col+=burstRGB.rgb*k*(.193*col+.085);
    }
    if(abbey){
       vec3 n=normalize(cross(dx,dy));
       if(dot(n,view)>0.)n=-n;
       col=lightNave(col,n,view,dusk,sunset);
    }
    float distance=max(0.,distanceTo-world.y*.8);
    float fog=walk?min(.96,1.-1./(1.+distanceTo*distanceTo*.000762)):min(.82,distance*distance*.00049);
    col=mix(col,haze,indoor?.048*fog:fog);
    if(beacon.z>.0)col+=fresnelSweep(view,max(0.,dot(world-eye,view)));
    if(wave>=0.){
       float e=abs(length(world.xz)-wave);
       col+=vec3(.18,.377,.414)*(1.-smoothstep(0.,3.7,e));
    }
    if(amount>0.)col+=amount*(vec3(.045,.143,.118)+vec3(.17,.26,.21)*smoothstep(.052,.094,world.y)*(1.-smoothstep(.12,.31,world.y)));
    if(preview!=0.){
       // A negative preview encodes the height reached by the print line.
       // The existing structure stays put while the colour dries from the
       // road to the aerials. An ordinary ghost always uses +1.
       float d=world.y+preview;
       float wetInk=preview>0.?1.:smoothstep(-.093,.127,d);
       float lum=dot(col,vec3(.26,.62,.12));
       float stripe=smoothstep(.85,.98,sin(world.y*12.23-tick*2.42));
       vec3 printColor=mix(vec3(.044,.26,.29),vec3(.72,1.,.88),lum);
       vec3 ghost=mix(col,printColor,.87)+vec3(.036,.093,.057)+stripe*vec3(.058,.132,.14);
       col=mix(col,ghost,wetInk);
       if(preview<0.)col+=vec3(.56,.38,.14)*(1.-smoothstep(.013,.187,abs(d)));
    }
    outputColor=vec4(col,1.);
 }`;
 const depthV=`#version 300 es
 precision highp float;
 layout(location=0) in vec4 vertex;
 uniform vec4 lightX;
 uniform vec4 lightY;
 uniform vec4 lightZ;
 uniform float grow;
 void main(){vec4 p=vec4(vertex.xyz,1.);p.y+=grow-1.;gl_Position=vec4(dot(lightX,p),dot(lightY,p),dot(lightZ,p),1.);}`;
 const depthF=`#version 300 es
 precision highp float;
 void main(){}`;
 const skyV=`#version 300 es
 precision highp float;
 out vec2 pix;
 void main(){
   pix=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
   gl_Position=vec4(pix,1.,1.);
 }`;
 const skyF=`#version 300 es
 precision highp float;
 in vec2 pix;
 out vec4 outputColor;
 uniform vec3 face;
 uniform vec3 skyRight;
 uniform vec3 skyUp;
 uniform vec3 eye;
 uniform vec3 haze;
 uniform vec3 blue;
 uniform float stage;
 uniform float tick;
 uniform vec4 orbit;
 uniform vec4 salute;
 uniform vec4 burstRGB;
 ${wick}
 float cellHash(vec2 p){
   vec3 t=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
   t+=dot(t,t.yzx+19.19);
   return fract((t.x+t.y)*t.z);
 }
 float noiseAt(vec2 v){
   vec2 a=floor(v),d=fract(v);
   d=d*d*(3.-2.*d);
   vec4 corners=vec4(cellHash(a),cellHash(a+vec2(1.,0.)),cellHash(a+vec2(0.,1.)),cellHash(a+vec2(1.)));
   return mix(mix(corners.x,corners.y,d.x),mix(corners.z,corners.w,d.x),d.y);
 }
 void main(){
    vec3 v=normalize(face+pix.x*skyRight+pix.y*skyUp);
    float q=sqrt(max(0.,v.y));
    float dusk=max(0.,1.-abs(stage-2.)),sunset=max(0.,1.-abs(stage-1.));
    vec3 sun=orbit.xyz;
    vec3 col=mix(haze,blue,min(1.,q*1.23));
    float mu=dot(v,sun);
    float solar=max(0.,mu),lunar=max(0.,-mu);
    float eclipse=1.-dusk;
    vec3 ray=mix(vec3(1.,.884,.648),vec3(1.,.524,.248),sunset*.57);
    float glow=pow(solar,12.)*.179+.428*pow(solar,111.);
    col+=eclipse*ray*(glow+.828*smoothstep(.9991,.99924,mu));
    col+=sunset*vec3(.29,.081,.018)*pow(solar,3.)*(1.-smoothstep(.01,.64,v.y));
    vec3 moon=vec3(.501,.715,.98)*(pow(lunar,29.)*.149+.319*pow(lunar,302.));
    // A pearly, lightly stippled crescent on a midnight blue sky.
    if(lunar>.9987){
       float disc=smoothstep(.99893,.99916,lunar);
       float light=1.-smoothstep(.999,.99916,dot(normalize(-sun+vec3(.031,.024,.015)),v));
       float grain=noiseAt(v.xz*148.+v.y*32.);
       moon+=vec3(.729,.873,1.)*disc*(.217+.783*light)*(.883+grain*.19);
    }
    col+=moon*dusk;
    if(salute.w>0.){
       vec3 off=salute.xyz-eye;
       float theta=max(0.,1.-dot(v,normalize(off)));
       float radius=burstRGB.w*burstRGB.w;
       float hazeGlow=.178*exp(-theta/(.006+.683*radius));
       float ember=.118*exp(-theta/(.00042+.061*radius));
       col+=salute.w*burstRGB.rgb*(hazeGlow+ember)*min(1.,17./length(off));
    }
    if(v.y>.009){
      vec2 c=v.xz/(v.y+.066)*2.98+vec2(tick*.009,-tick*.006);
      float detail=noiseAt(c)*.58+noiseAt(c*2.47)*.27+noiseAt(c*5.86)*.11+noiseAt(c*11.23)*.04;
      float cloud=.68*smoothstep(.51,.719,detail)*smoothstep(.04,.184,v.y);
      vec3 light=mix(vec3(.989,.998,1.),vec3(1.,.82,.647),sunset);
      light=mix(light,mix(vec3(.39,.49,.68),vec3(.17,.22,.405),orbit.w),dusk);
      col=mix(col,light,mix(cloud,cloud*.31,dusk));
      if(dusk>.001){
        // Stereographic sky coordinates keep stars round near both the zenith
        // and the horizon. Hash each cell once so the star never crawls with the view.
        vec2 uv=v.xz*(178./(1.+v.y));
        float star=1.-smoothstep(.011,.147,length(fract(uv)-.5));
        col+=dusk*star*step(.927,noiseAt(floor(uv)))*(.414+.197*sin(tick*.6+floor(uv.x)))*(1.-cloud)*(1.-smoothstep(.9985,.999,lunar));
      }
    }
    if(beacon.z>.0)col+=fresnelSweep(v,160.);
    outputColor=vec4(col,1.);
 }`;
 function columns(c){
    const axis=(v,k,t)=>[v[0]*k,v[1]*k,v[2]*k,t];
    return [
     axis(c.x,2*c.k/c.w,2*c.a/c.w-1),
     axis(c.y,-2*c.k/c.h,1-2*c.b/c.h),
     axis(c.f,-1/188,-c.d/c.k/188)
    ]
 }
 const context=canvas=>canvas.getContext('webgl2',{desynchronized:true,antialias:false,depth:true,alpha:false,stencil:false,powerPreference:'low-power'});
 // Issue every compile and link before asking for status. KHR_parallel_shader_compile
 // can then overlap driver work with card art, font decoding and the loading screen.
 async function ready(canvas){
    const gl=context(canvas);
    if(!gl)return null;
    const ext=gl.getExtension?.('KHR_parallel_shader_compile');
    const pending=new Map(),shaders=new Map();
    const shader=(kind,src)=>{
       if(shaders.has(src))return shaders.get(src);
       const q=gl.createShader(kind);gl.shaderSource(q,src);gl.compileShader(q);
       shaders.set(src,q);return q
    };
    for(const [v,f] of [[vertex,fragment],[depthV,depthF],[skyV,skyF],[probeV,probeF],...Sky.dotGL.programs(),...Sky.optics.programs(skyV)]){
       const p=gl.createProgram();
       gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));
       gl.linkProgram(p);pending.set(f,p)
    }
    for(const shader of shaders.values())gl.deleteShader(shader);
    if(ext){
       const start=performance.now();
       gl.flush();
       // Defer the blocking queries until linking finishes, with a finite
       // fallback for older drivers which never signal completion.
       while(performance.now()-start<3100&&!gl.isContextLost()){
          let done=true;
          for(const p of pending.values())if(!gl.getProgramParameter(p,ext.COMPLETION_STATUS_KHR)){done=false;break}
          if(done)break;
          await new Promise(resolve=>setTimeout(resolve,14))
       }
    }
    if(gl.isContextLost())return null;
    return create(canvas,pending,gl)
 }
 function create(canvas,pending=null,gl=context(canvas)){
    if(!gl)return null;
    function shader(kind,code){
       const q=gl.createShader(kind);gl.shaderSource(q,code);gl.compileShader(q);
       if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));
       return q
    }
    function program(v,f){
       let p=pending?.get(f);
       if(p)pending.delete(f);
       else{
          p=gl.createProgram();
          const vs=shader(gl.VERTEX_SHADER,v),fs=shader(gl.FRAGMENT_SHADER,f);
          gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);
          gl.deleteShader(vs);gl.deleteShader(fs)
       }
       if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
       const fields={};for(const k of ['rightV','downV','frontV','lightX','lightY','lightZ','stage','tick','grow','wave','amount','haze','shadowMap','preview','walk','eye','face','skyRight','skyUp','blue','skew','quality','indoor','lounge','passing','lightScale','atlas','venue','abbey','sunbeams','reflectLevel','shadeLevel','wet','plate','depthField','halation','ambientField','lens','frameFX','film','airFX','orbit','sunlight','carLight','coach','lampOrigin','wickSource','beacon','season','salute','burstRGB'])fields[k]=gl.getUniformLocation(p,k);
       return {p,...fields}
    }
    const draw=program(vertex,fragment),depth=program(depthV,depthF),sky=program(skyV,skyF),probe=program(probeV,probeF);
    const dots=Sky.dotGL.create(gl,program),optics=Sky.optics.create(gl,program,skyV);
    let options=Sky.optics.normal();
    function configure(s){options=Sky.optics.normal(s)}
    const res=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));
    const frame=gl.createFramebuffer(),tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,res,res,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    const set=(k,v)=>gl.texParameteri(gl.TEXTURE_2D,k,v);
    set(gl.TEXTURE_MAG_FILTER,gl.LINEAR);set(gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    set(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);set(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    set(gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);set(gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Depth map unavailable');
    gl.activeTexture(gl.TEXTURE1);
    const size=768,atlas=gl.createTexture(),capture=gl.createFramebuffer(),zBuffer=gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D,atlas);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,size*2,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    set(gl.TEXTURE_MIN_FILTER,gl.LINEAR);set(gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    set(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);set(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER,zBuffer);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size*2,size);
    gl.bindFramebuffer(gl.FRAMEBUFFER,capture);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,atlas,0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,zBuffer);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Reflection map unavailable');
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
    const stats={drawCalls:0,triangles:0,msCpu:0,staticBytes:0,shadowDraws:0,traceDraws:0,quality:2,traceSteps:15};
    const bank=new Map();
    let scratch=new Float32Array(120000),shadowKey,probeKey,light,sequence=0,quality=2,disposed=false;
    function setQuality(level){
       quality=Math.max(0,Math.min(2,Math.round(level)||0));
       stats.quality=quality;stats.traceSteps=quality===2?15:quality===1?9:5
    }
    function reserve(floats){
       if(floats>scratch.length)scratch=new Float32Array(Math.ceil(floats*1.08))
    }
    function makeBuffer(){
       const b=gl.createBuffer(),vao=gl.createVertexArray();
       gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);
       gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
       return {b,vao,num:0}
    }
    function release(entry){
       gl.deleteVertexArray(entry.vao);gl.deleteBuffer(entry.b)
    }
    // Pack once into immutable buffers. Coarse spatial bins let a narrow street
    // camera reject whole neighborhoods of the much larger terrain mesh.
    // Tagged leaf faces use the spare high bits of the floating-point
    // colour word on GPU. No additional vertex stream or draw call.
    const tags=new WeakMap();
    function mat(part){
       if(!part.leaves?.length)return null;
       let a=tags.get(part);
       if(!a){
          a=new Uint8Array(part.data.length/10);
          for(let [s,e,k] of part.leaves)a.fill(k,s/10,e/10);
          tags.set(part,a)
       }
       return a
    }
    function prepare(part){
       const entry=makeBuffer(),t=part.data,n=t.length,leaves=mat(part),cell=part.key==='ground'?10:n>130000?5:0;
       reserve(n*1.2);
       const bins=new Map();
       const add=key=>{
          const g={key,start:0,count:0,loX:Infinity,loY:Infinity,loZ:Infinity,hiX:-Infinity,hiY:-Infinity,hiZ:-Infinity};
          bins.set(key,g);return g
       };
       let order;
       if(cell){
          order=new Array(n/10);
          for(let i=0;i<n;i+=10){
             const x=t[i]+t[i+3]+t[i+6],z=t[i+2]+t[i+5]+t[i+8];
             const key=Math.floor(z/(3*cell))*4096+Math.floor(x/(3*cell));
             const g=bins.get(key)||add(key);g.count+=3;order[i/10]=g
          }
       }else add(0).count=n*.3;
       const groups=[...bins.values()].sort((a,b)=>a.key-b.key);
       let num=0;
       for(let g of groups){g.start=num;g.offset=num*4;num+=g.count}
       for(let i=0;i<n;i+=10){
          const g=cell?order[i/10]:groups[0],c=t[i+9]+(leaves?leaves[i/10]*16777216:0);
          let ptr=g.offset;
          for(let j=i;j<i+9;j+=3){
             const x=t[j],y=t[j+1],z=t[j+2];
             scratch[ptr++]=x;scratch[ptr++]=y;scratch[ptr++]=z;scratch[ptr++]=c;
             g.loX=Math.min(g.loX,x);g.hiX=Math.max(g.hiX,x);
             g.loY=Math.min(g.loY,y);g.hiY=Math.max(g.hiY,y);
             g.loZ=Math.min(g.loZ,z);g.hiZ=Math.max(g.hiZ,z)
          }
          g.offset=ptr
       }
       for(let g of groups){
          g.x=(g.loX+g.hiX)*.5;g.y=(g.loY+g.hiY)*.5;g.z=(g.loZ+g.hiZ)*.5;
          g.dx=g.hiX-g.x+.002;g.dy=g.hiY-g.y+.002;g.dz=g.hiZ-g.z+.002
       }
       entry.groups=groups;entry.num=num;entry.high=groups.reduce((a,b)=>Math.max(a,b.hiY),0);
       gl.bufferData(gl.ARRAY_BUFFER,scratch.subarray(0,num*4),gl.STATIC_DRAW);
       stats.staticBytes+=num*16;
       return entry
    }
    function resource(part,prefix=''){
       const key=prefix+part.key;
       let entry=bank.get(key);
       if(!entry){entry=prepare(part);entry.interior=!!prefix;bank.set(key,entry)}
       entry.last=sequence;return entry
    }
    function collect(){
       for(let [key,entry] of bank){
          const age=sequence-entry.last;
          if(age>0&&(age>120||stats.staticBytes>52*1024*1024||entry.ghost||entry.interior)){
             release(entry);stats.staticBytes-=entry.num*16;bank.delete(key)
          }
       }
    }
    // Each plane is expressed in world coordinates, so the same conservative
    // box test works for both projections and for the directional shadow map.
    function clipper(cols,walk=false){
       const [x,y,z]=cols,w=walk?z:[0,0,0,1];
       const planes=[];
       for(let row of [x,y])for(let s of [-1,1]){
          planes.push([w[0]+s*row[0],w[1]+s*row[1],w[2]+s*row[2],w[3]+s*row[3]])
       }
       if(walk)planes.push([z[0],z[1],z[2],z[3]-.018],[-z[0],-z[1],-z[2],154-z[3]]);
       return g=>{
          for(let j=0;j<planes.length;j++){
             const p=planes[j];
             if(p[0]*(g.x+(p[0]<0?-g.dx:g.dx))+p[1]*(g.y+(p[1]<0?-g.dy:g.dy))+
                p[2]*(g.z+(p[2]<0?-g.dz:g.dz))+p[3]<0)return false
          }
          return true
       }
    }
    function submit(start,count){
       gl.drawArrays(gl.TRIANGLES,start,count);stats.drawCalls++;stats.triangles+=count/3
    }
    function issue(entry,visible){
       if(!entry.num)return;
       if(!visible){gl.bindVertexArray(entry.vao);submit(0,entry.num);return}
       let start=-1,end=0;
       for(let g of entry.groups)if(visible(g)){
          if(start<0){gl.bindVertexArray(entry.vao);start=g.start}
          else if(g.start>end){submit(start,end-start);start=g.start}
          end=g.start+g.count
       }
       if(start>=0)submit(start,end-start)
    }
    // The extra buffer only holds the one district under construction.
    // Sort whole buildings by height and position. This avoids stretching
    // the windows and lets the rest of town keep its spatial culling bins.
    const crane=makeBuffer();
    function lift(p,v,shader){
       if(!p.spans||v>=1){issue(resource(p));return}
       if(crane.key!==p.key){
          const t=p.data,groups=[],fixed=[],leaves=mat(p);
          let cursor=0;
          for(const [begin,end,x,z] of p.spans){
             let high=0,low=1e4;
             for(let i=begin;i<end;i+=10){
                high=Math.max(high,t[i+1],t[i+4],t[i+7]);
                low=Math.min(low,t[i+1],t[i+4],t[i+7])
             }
             if(high<.311)continue;
             if(begin>cursor)fixed.push([cursor,begin]);
             cursor=end;
             const delay=low>.33?.63:Math.max(0,Math.min(.495,.268-.036*z-.023*x-.015*high));
             const span=Math.min(1-delay,.387+.053*high);
             groups.push({start:begin*.3,count:(end-begin)*.3,high,delay,span})
          }
          if(cursor<t.length)fixed.push([cursor,t.length]);
          crane.key=p.key;crane.groups=groups;crane.fixed=fixed;
          gl.bindVertexArray(crane.vao);gl.bindBuffer(gl.ARRAY_BUFFER,crane.b);
          reserve(t.length*1.2);
          let ptr=0;
          for(let i=0;i<t.length;i+=10)for(let j=i;j<i+9;j+=3){
             scratch[ptr++]=t[j];scratch[ptr++]=t[j+1];scratch[ptr++]=t[j+2];scratch[ptr++]=t[i+9]+(leaves?leaves[i/10]*16777216:0)
          }
          gl.bufferData(gl.ARRAY_BUFFER,scratch.subarray(0,ptr),gl.STATIC_DRAW)
       }else gl.bindVertexArray(crane.vao);
       for(const [a,b] of crane.fixed)submit(a*.3,(b-a)*.3);
       for(const g of crane.groups){
          const u=Math.max(0,Math.min(1,(v-g.delay)/g.span));
          if(!u)continue;
          const k=1-u*u*(3-2*u);
          gl.uniform1f(shader.grow,1-g.high*k);
          submit(g.start,g.count)
       }
       gl.uniform1f(shader.grow,1)
    }
    function source(row){
       gl.uniform4fv(row.lightX,light[0]);gl.uniform4fv(row.lightY,light[1]);gl.uniform4fv(row.lightZ,light[2])
    }
    // Reuse the last two streaming buffers. Animated traffic can update at
    // its own cadence, independent of the camera and the water simulation.
    const streams=[makeBuffer(),makeBuffer()];
    let activeStream=0,lastT=-1,lastKey='',lastCam;
    function motionPass(s,cam,city,t,omit,roomKey,visible){
       const key=city.key+'@'+roomKey+'#'+omit,walk=cam.street;
       const dt=t-lastT;
       let reuse=lastKey===key&&dt>=0&&dt<1/(quality===2?42:quality===1?32:23)
         &&!cam.avatar?.board&&!lastCam.avatar?.board&&!cam.avatar?.bike&&!lastCam.avatar?.bike&&!cam.recording&&!!cam.festival===!!lastCam.festival&&cam.hedge===lastCam.hedge&&!cam.lyre&&!lastCam.lyre&&!cam.room&&!cam.air&&!lastCam.air&&!cam.craft&&!lastCam.craft&&!cam.pier?.kind&&!lastCam.pier?.kind&&cam.pier?.shows===lastCam.pier?.shows&&!cam.finch&&!lastCam.finch&&!cam.directions&&!lastCam.directions&&cam.garland===lastCam.garland&&cam.gates?.path[0]?.i===lastCam.gates?.path[0]?.i&&!cam.pilot&&!lastCam.pilot&&!cam.vehicle?.driving&&cam.tram==null&&lastCam.tram==null&&cam.midnight===lastCam.midnight&&cam.rail==null&&lastCam.rail==null&&cam.vehicle===lastCam.vehicle;
       if(reuse){
          const a=cam.f,b=lastCam.f;
          reuse=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]>.999;
          if(walk){
             reuse=reuse&&Math.abs(cam.sx-lastCam.sx)<.025&&Math.abs(cam.sy-lastCam.sy)<.025&&
                Math.abs(cam.eye[0]-lastCam.eye[0])+Math.abs(cam.eye[1]-lastCam.eye[1])+Math.abs(cam.eye[2]-lastCam.eye[2])<.22;
             // A rider and the wheel must always advance in the same frame.
             for(let ev of city.fx)if(ev.type==='wheel'&&Math.abs(cam.eye[0]-ev.v[0])<2.1&&Math.abs(cam.eye[2]-ev.v[2])<2.1){reuse=false;break}
          }
          else reuse=reuse&&Math.abs(cam.a-lastCam.a)+Math.abs(cam.b-lastCam.b)<cam.k*.74&&Math.abs(cam.k-lastCam.k)<cam.k*.035
       }
       if(!reuse){
          const fx=cam.room?[]:city.fx.filter(ev=>{
             if(!ev.v||ev.type!=='wheel'&&ev.type!=='rotor')return true;
             const [x,y,z]=ev.v,r=2.18*(ev.size||1);
             return visible({x,y,z,dx:r,dy:r,dz:r})
          });
          const arrays=walk?Sky.street.moving(s,t,cam,fx,true):scene.transient(s,fx,t,cam,omit);
          let length=0;for(let a of arrays)length+=a.length;
          reserve(length*1.2);
          let ptr=0;
          for(let a of arrays)for(let i=0;i<a.length;i+=10){
             const color=a[i+9];
             for(let j=i;j<i+9;j+=3){
                scratch[ptr++]=a[j];scratch[ptr++]=a[j+1];scratch[ptr++]=a[j+2];scratch[ptr++]=color
             }
          }
          activeStream^=1;
          const entry=streams[activeStream];entry.num=ptr/4;
          if(ptr){
             gl.bindBuffer(gl.ARRAY_BUFFER,entry.b);gl.bufferData(gl.ARRAY_BUFFER,scratch.subarray(0,ptr),gl.STREAM_DRAW)
          }
          lastCam=cam;lastT=t;lastKey=key
       }
       stats.dynamicReused=reuse;
       // Office windows and facade details are fixed in world space. A train
       // must never pick up an apartment's lights as it passes through a block.
       gl.uniform1i(draw.passing,1);
       issue(streams[activeStream]);
       gl.uniform1i(draw.passing,0)
    }
    function paint(s,cam,t,motion={},target){
       if(disposed||gl.isContextLost())return false;
       const start=performance.now();
       stats.drawCalls=stats.triangles=stats.shadowDraws=stats.traceDraws=0;sequence++;
       const walk=!!cam.street,room=cam.room,city=scene.blocks(s);
       const roomKey=room?'room/'+(room.key??(room.id+','+room.n+','+room.stage))+'/':walk?'street':'map';
       const prefix=room?roomKey:'';
       const parts=walk?Sky.street.sceneParts(s,cam).parts:city.parts;
       // A long visit should not force a cold rebuild of the whole city
       // when stepping through the door. No new outdoor meshes are created.
       if(room&&sequence%64===0)for(let p of city.parts){
          const mesh=bank.get(p.key);if(mesh)mesh.last=sequence
       }
       const cx=walk&&!room?5*Math.round(cam.eye[0]/5):0,cz=walk&&!room?5*Math.round(cam.eye[2]/5):0;
       const cfg=Sky.optics.bounded(options,quality);
       const sunState=Sky.optics.solar(s,cam,cfg,t,quality);
       const {stage,haze,blue}=sunState;stats.daylight=stage;
       const newSite=motion.n??-1,growth=motion.grow??1;
       const stages=quality===2?6:3;
       const print=motion.print&&growth<1&&newSite>=0;
       // The printed geometry is stationary. Its finished shadow is valid
       // through the whole reveal, including the following idle frames.
       const shStep=print?1:Math.min(1,Math.round(growth*stages)/stages);
       const shadeKey=city.key+'@'+roomKey+cx+','+cz+':'+cfg.shadows+'@'+sunState.key+(shStep<1?'+'+newSite+'/'+shStep:'');
       stats.traceSteps=[0,5,9,15][cfg.rays];stats.shadowEdge=cfg.shadows?[0,1024,1536,2048][cfg.shadows]:0;
       const w=target?.width||canvas.width,h=target?.height||canvas.height;
       const edge=cfg.shadows===3?res:cfg.shadows===2?res*.75:res*.5;
       if(shadowKey!==shadeKey){
          const sun=sunState.lamp;
          // The indoor shadow camera sits below the ceiling. Its shear
          // projects furniture shadows across the floor and nearby walls.
          light=room?[[.113,.035,0,0],[0,-.021,.113,0],[0,-1/188,0,-1+5.57/188]]:
             columns(Sky.raster.view(edge,edge,walk?38:85,Math.atan2(sun[0],sun[2]),Math.asin(sun[1]),[cx,0,cz]));
          if(cfg.shadows){
          const inLight=clipper(light);
          gl.useProgram(depth.p);
          gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.viewport(0,0,edge,edge);gl.clear(gl.DEPTH_BUFFER_BIT);
          gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.32,1.8);source(depth);
          gl.uniform1f(depth.grow,1);
          for(let p of parts)if(shStep<1&&p.n===newSite)lift(p,shStep,depth);else issue(resource(p,prefix),inLight);
          gl.disable(gl.POLYGON_OFFSET_FILL);
          stats.shadowDraws=stats.drawCalls
          }
          shadowKey=shadeKey
       }
       const atlasKey=city.key+'#'+cfg.season;
       if(cfg.rays&&!room&&probeKey!==atlasKey){
          // Only buildings and terrain contribute. Both projections stay
          // valid as the player walks, rides a train or rotates the tabletop.
          gl.useProgram(probe.p);gl.uniform1f(probe.season,cfg.season);
          gl.bindFramebuffer(gl.FRAMEBUFFER,capture);
          gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
          for(let side=0;side<2;side++){
             gl.viewport(side*size,0,size,size);gl.uniform1f(probe.skew,side?.694:-.694);
             for(let p of city.parts)issue(resource(p))
          }
          stats.traceDraws=stats.drawCalls-stats.shadowDraws;probeKey=atlasKey
       }
       const post=optics.begin(w,h,cfg);
       stats.post=!!post;stats.msaa=post?.ms||0;stats.ao=post?cfg.ao:0;
       gl.bindFramebuffer(gl.FRAMEBUFFER,post?.scene||target?.frame||null);
       const cols=walk?[
         [...cam.x.map(q=>q/cam.sx),cam.a/cam.sx],
         [...cam.y.map(q=>-q/cam.sy),-cam.b/cam.sy],
         [...cam.f,cam.d]
       ]:columns(cam);
       const visible=clipper(cols,walk);
       gl.viewport(0,0,w,h);gl.clearColor(...haze,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
       const glow=cam.festival?Sky.lanterns.glow(cam):null;
       const flare=walk&&!room&&cfg.sunbeams&&Sky.bay&&(quality>0||!cfg.adaptive)&&stage>.65&&stage<2.92&&cam.test(...Sky.bay.lamp,19)
          ?Math.max(0,1-Math.abs(2-stage))*.41+Math.max(0,1-Math.abs(1-stage))*.107:0;
       const angle=flare?Sky.bay.sweep(t):0;
       const axis=flare?[Math.sin(angle),Math.cos(angle),flare]:[0,0,0];
       gl.useProgram(draw.p);
       gl.uniform3fv(draw.beacon,axis);
       if(flare)gl.uniform3fv(draw.wickSource,Sky.bay.lamp);
       gl.uniform4fv(draw.salute,glow?.center||[0,0,0,0]);
       if(glow)gl.uniform4fv(draw.burstRGB,glow.color);
       gl.uniform1i(draw.walk,walk?1:0);gl.uniform3fv(draw.eye,cam.eye||[0,0,0]);
       gl.uniform1i(draw.lounge,room?.id===12?1:0);
       gl.uniform1i(draw.indoor,room?1:0);gl.uniform1i(draw.quality,quality);
       gl.uniform1i(draw.abbey,room?.id===11?1:0);gl.uniform1f(draw.sunbeams,Math.min(1,cfg.sunbeams));
       gl.uniform1i(draw.reflectLevel,cfg.rays);gl.uniform1i(draw.shadeLevel,cfg.shadows);
       gl.uniform1f(draw.wet,!room&&cfg.weather===2&&cfg.season!==3?1:0);
       gl.uniform1f(draw.season,room?0:cfg.season);
       if(room){
          const warm=room.id<=3||room.id===7||room.id===11||room.id===12;
          const fire=room.id===1||room.id===3;
          const core=room.id===7||room.id===9;
          const t0=room.count&&t>0?Math.min(1,Math.max(0,(t-room.at)*1.92)):1;
          gl.uniform4fv(draw.venue,[room.duet?.116:room.active?t0:1-t0,warm?1:0,fire?1:0,core?1:0])
       }
       gl.uniform3fv(draw.face,cam.f.map(q=>-q));gl.uniform3fv(draw.blue,blue);
       gl.uniform4fv(draw.rightV,cols[0]);gl.uniform4fv(draw.downV,cols[1]);gl.uniform4fv(draw.frontV,cols[2]);
       gl.uniform1i(draw.shadowMap,0);gl.uniform1i(draw.atlas,1);gl.uniform1f(draw.lightScale,edge/res);
       gl.uniform3fv(draw.haze,haze);source(draw);
       gl.uniform1f(draw.tick,t);gl.uniform1f(draw.stage,stage);
       gl.uniform4fv(draw.orbit,sunState.source);
       gl.uniform4fv(draw.sunlight,[...sunState.lamp,sunState.strength]);
       gl.uniform4fv(draw.coach,cam.coach||[0,0,0,0]);
       gl.uniform4fv(draw.carLight,cam.headlamps||[0,0,0,0]);
       if(cam.headlamps)gl.uniform3fv(draw.lampOrigin,cam.lampOrigin||cam.eye);
       gl.uniform1f(draw.wave,motion.wave??-1);
       gl.uniform1f(draw.grow,1);gl.uniform1f(draw.amount,0);gl.uniform1f(draw.preview,0);
       const showing=motion.preview>.018;
       // Nearest city blocks first. Opaque facades reject most of the
       // expensive water and sky fragments before their shaders run.
       let terrain;
       const sorted=walk&&!room?parts.slice().sort((a,b)=>{
          const x=a.x-cam.eye[0],z=a.z-cam.eye[2],u=b.x-cam.eye[0],v=b.z-cam.eye[2];
          return (x*x+z*z||0)-(u*u+v*v||0)
       }):parts;
       for(const p of sorted){
          const entry=resource(p,prefix);
          if(p.key==='ground'){terrain=entry;continue}
          if(showing&&p.n===motion.site)continue;
          if(print&&p.n===newSite){
             gl.uniform1f(draw.preview,-(.006+(entry.high+.22)*growth));
             issue(entry,visible);
             gl.uniform1f(draw.preview,0)
          }else if(p.n>=0&&p.n===newSite&&growth<1){
             gl.uniform1f(draw.amount,Math.sin(growth*Math.PI));lift(p,growth,draw);
             gl.uniform1f(draw.amount,0)
          }else issue(entry,visible);
       }
       if(showing){
          const patch=Sky.world.district(s.deck[0],motion.site,Sky.rules.openCity(s));
          const entry=resource(patch);entry.ghost=true;
          gl.uniform1f(draw.preview,1);
          if(motion.preview>=1)issue(entry,visible);else lift(patch,motion.preview,draw);
          gl.uniform1f(draw.preview,0);gl.uniform1f(draw.grow,1)
       }
       const omit=showing?motion.site:growth<.94?newSite:-99;
       motionPass(s,cam,city,t,omit,roomKey,visible);
       if(terrain)issue(terrain,visible);
       dots.render(s,cam,t,cols,light,haze,cfg.shadows?edge/res:0,stats,omit,cfg.detail,null,stage);
       if(walk){
          gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(null);gl.useProgram(sky.p);
          gl.uniform4fv(sky.salute,glow?.center||[0,0,0,0]);
          gl.uniform3fv(sky.beacon,axis);
          if(flare)gl.uniform3fv(sky.wickSource,Sky.bay.lamp);
          if(glow)gl.uniform4fv(sky.burstRGB,glow.color);
          if(glow||flare)gl.uniform3fv(sky.eye,cam.eye);
          gl.uniform3fv(sky.face,cam.f);gl.uniform3fv(sky.skyRight,cam.x.map(q=>q*cam.sx));
          gl.uniform3fv(sky.skyUp,cam.y.map(q=>-q*cam.sy));
          gl.uniform3fv(sky.haze,haze);gl.uniform3fv(sky.blue,blue);
          gl.uniform4fv(sky.orbit,sunState.source);
          gl.uniform1f(sky.stage,stage);gl.uniform1f(sky.tick,t);submit(0,3);gl.depthFunc(gl.LESS)
       }
       if(post)optics.apply(post,cam,t,stage,target,cfg,stats,light,sunState,edge/res);
       collect();
       stats.msCpu=performance.now()-start;
       return true
    }
    // Render a requested photograph at the output resolution. The live
    // canvas is untouched, even when its aspect ratio or quality differs.
    function photo(s,cam,t,output){
       if(disposed||gl.isContextLost()||!output)return false;
       const {width,height}=output,ctx=output.getContext('2d');
       if(!ctx||!width||!height||Math.max(width,height)>gl.getParameter(gl.MAX_RENDERBUFFER_SIZE))return false;
       const frames=[],attachments=[],saved=quality;
       function makeTarget(samples,withDepth){
          const handle=gl.createFramebuffer();frames.push(handle);
          gl.bindFramebuffer(gl.FRAMEBUFFER,handle);
          function attach(format,where){
             const b=gl.createRenderbuffer();attachments.push(b);
             gl.bindRenderbuffer(gl.RENDERBUFFER,b);
             if(samples)gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,format,width,height);
             else gl.renderbufferStorage(gl.RENDERBUFFER,format,width,height);
             gl.framebufferRenderbuffer(gl.FRAMEBUFFER,where,gl.RENDERBUFFER,b)
          }
          attach(gl.RGBA8,gl.COLOR_ATTACHMENT0);
          if(withDepth)attach(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);
          return gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE?handle:null
       }
       try{
          // The post pass resolves its own MSAA and writes a single color
          // image. Avoid a second multisampled color/depth pair for an export.
          const samples=optics.available?0:Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
          const frame=makeTarget(samples,true);if(!frame)return false;
          setQuality(2);
          if(!paint(s,cam,t,{},{width,height,frame}))return false;
          if(samples){
             const result=makeTarget(0,false);if(!result)return false;
             gl.bindFramebuffer(gl.READ_FRAMEBUFFER,frame);
             gl.blitFramebuffer(0,0,width,height,0,0,width,height,gl.COLOR_BUFFER_BIT,gl.NEAREST);
             gl.bindFramebuffer(gl.FRAMEBUFFER,result)
          }
          const image=ctx.createImageData(width,height),row=width*4,raw=new Uint8Array(row*height);
          gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,raw);
          if(gl.isContextLost()||!raw[3])return false;
          for(let y=0;y<height;y++)image.data.set(raw.subarray(y*row,(y+1)*row),(height-1-y)*row);
          ctx.putImageData(image,0,0);return true
       }catch{return false}
       finally{
          gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null);
          for(let item of frames)gl.deleteFramebuffer(item);
          for(let item of attachments)gl.deleteRenderbuffer(item);
          setQuality(saved)
       }
    }
    function dispose(){
       if(disposed)return;
       disposed=true;
       gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);gl.useProgram(null);
       for(let v of bank.values())release(v);
       bank.clear();release(crane);for(let v of streams)release(v);
       gl.deleteTexture(tex);gl.deleteTexture(atlas);gl.deleteRenderbuffer(zBuffer);
       gl.deleteFramebuffer(frame);gl.deleteFramebuffer(capture);
       dots.dispose();optics.dispose();
       for(let v of [draw,depth,sky,probe])gl.deleteProgram(v.p);
       if(pending){for(const p of pending.values())gl.deleteProgram(p);pending.clear()}
       scratch=null;lastCam=null;stats.staticBytes=0
    }
    // Isolate a posed character against transparent black for the cover.
    // This shares meshes, rig and shaders with an ordinary street encounter.
    function portrait(actors,cam,t,target){
       const {width:w,height:h}=target;
       gl.bindFramebuffer(gl.FRAMEBUFFER,target.frame);
       gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
       const cols=[
         [...cam.x.map(q=>q/cam.sx),cam.a/cam.sx],
         [...cam.y.map(q=>-q/cam.sy),-cam.b/cam.sy],
         [...cam.f,cam.d]
       ];
       const empty=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];
       dots.render(null,cam,t,cols,empty,[0,0,0],1,stats,-99,2,actors)
    }
    return {paint,gl,stats,setQuality,configure,photo,portrait,dispose}
 }
 return {create,ready}
})();

'use strict';
Sky.sunroom=`
 uniform bool abbey;
 uniform float sunbeams;
 float paneEdge(float d){
    return smoothstep(.002,.015,d);
 }
 vec3 filterGlass(vec2 uv,float change){
    // The projected rosette uses the same twelve-fold construction as the leadwork.
    float rr=length(uv);
    if(rr>1.013)return vec3(0.);
    float turns=atan(uv.x,uv.y+.00001)*1.909859317+change+12.5;
    float a=fract(turns)-.5;
    vec2 p=vec2(abs(sin(a*.52359878)),cos(a*.52359878))*rr;
    vec3 amber=vec3(1.51,.726,.126),blue=vec3(.141,.576,1.55);
    vec3 cyan=vec3(.243,1.22,1.48),red=vec3(1.47,.18,.144);
    vec3 base=vec3(1.5,1.217,.787),ink=vec3(.012,.006,.003);
    bool odd=mod(floor(turns),2.)>.5;
    vec3 c=ink;
    if(rr<.155){
       c=rr<.079?base*1.32:mix(red,amber,step(.5,fract(a*4.)))*paneEdge(.152-rr);
    }else if(p.y<.534){
       float cut=.093-abs(.363-p.y)*.487-p.x;
       c=mix(c,odd?amber:cyan,paneEdge(cut));
    }
    float side=.14-abs(p.y-.584)*.671;
    if(p.y>.41&&p.y<.781){
       float gap=min(min(p.x-.004,side-p.x),p.y-.53+p.x*1.13);
       c=mix(c,(a>0.)==odd?blue:red,paneEdge(gap));
    }
    float r1=length(p-vec2(0.,.838));
    float r2=length(p-vec2(.174,.651));
    float r3=length(p-vec2(.23,.855));
    if(r1<.111)c=(r1<.06?(odd?cyan:amber):blue)*paneEdge(min(.112-r1,abs(.069-r1)));
    if(r2<.084)c=(odd?blue:red)*paneEdge(.081-r2);
    if(r3<.08)c=(odd?amber:cyan)*paneEdge(.08-r3);
    if(rr>.941)c=mix(red,blue,step(.5,fract(2.*a)))*paneEdge(.986-rr)*paneEdge(rr-.94);
    return (c*.814+base*length(c)*.142)*(1.-smoothstep(.98,1.01,rr));
 }
 vec3 lightNave(vec3 coated,vec3 n,vec3 ray,float night,float sunset){
    float run=world.z+15.685;
    float swing=sin(tick*.061)*.024;
    vec2 slope=vec2(.008+.086*sunset+swing,-.718+.153*sunset);
    vec2 rose=vec2(0.,9.18);
    vec2 endpoint=(world.xy-rose-run*slope)/3.09;
    vec3 lighting=mix(vec3(1.1,.857,.589),vec3(.415,.696,1.114),night);
    vec3 value=coated;
    float x=abs(world.x),height=max(0.,world.y);
    float nearPillar=length(vec2(abs(x-4.28),mod(world.z,4.5)-2.25));
    float ambient=(.68+.27*smoothstep(.14,2.96,height))*(.73+.27*smoothstep(.41,1.36,nearPillar));
    float aisle=1.-smoothstep(3.62,6.416,x);
    float side=sin(world.z*1.3963+height*.091);
    if(surface==0){
       // Limestone reflects diffuse skylight; polished brass and inlaid marble take
       // narrower reflections from the clerestory than the masonry.
       vec3 sky=mix(vec3(.436,.537,.708),vec3(.769,.708,.627),aisle);
       sky=mix(sky,vec3(.32,.393,.638),night*.8);
       float bounce=.81+.19*clamp(dot(n,vec3(.506,.46,-.714)),0.,1.);
       float grain=fract(sin(dot(floor(world*32.),vec3(.16,.46,.012)))*4762.533);
       value=mix(value,vec3(dot(value,vec3(.262,.603,.135))),.127);
       value*=sky*ambient*bounce*(.963+.034*grain);
       value+=vec3(.016,.023,.053)*(.41+height*.071);
       float strip=pow(abs(side),7.)*smoothstep(.712,4.,x);
       float gleam=pow(max(0.,reflect(ray,n).y),23.);
       value+=vec3(.217,.287,.37)*(.15+.31*strip+.154*gleam)*ambient;
       if(world.y<1.9&&x>2.8&&x<6.9){
          float sun=pow(abs(sin(world.z*1.396+world.y*.46)),5.)*max(0.,abs(n.y));
          value+=lighting*sun*.243;
       }
       if(run>1.){
          vec3 window=filterGlass(endpoint,0.);
          float angle=max(.03,dot(n,-normalize(vec3(slope,1.))));
          vec3 caustic=window*(.524+.653*angle);
          value+=caustic*(.756-.482*night)*(.491+.59*coated);
          float local=length(endpoint);
          value+=lighting*exp(-1.5*local*local)*(.189-.101*night);
       }
    }else{
       float luminance=dot(value,vec3(.212,.71,.078));
       value=value*(1.005+.095*luminance)+lighting*.149*luminance;
    }
    if(sunbeams>.001){
       // Clip the eye ray to a finite oblique light cylinder. Integrate only the part
       // of the shaft in front of the nearest solid, including occlusion by the seats.
       vec2 o=(eye.xy-rose-(eye.z+15.685)*slope)/3.09;
       vec2 v=endpoint-o;
       float d=max(.00001,dot(v,v)),h=-dot(o,v)/d;
       float q=dot(o+h*v,o+h*v);
       if(q<1.12){
          float spread=sqrt(max(0.,(1.105-q)/d));
          float lo=clamp(h-spread,0.,1.),hi=clamp(h+spread,0.,1.);
          float reach=hi-lo;
          if(reach>.00002){
             vec2 m=o+v*(lo+hi)*.5;
             float a=atan(m.y,m.x+.0001);
             float radial=length(m);
             float stripes=.936+.037*sin(24.*a+radial*2.)+.026*sin(83.*a);
             float falloff=1.-smoothstep(.71,1.055,radial);
             float travel=reach*length(world-eye);
             float shaft=(1.-exp(-.108*travel))*falloff*stripes;
             vec3 glass=filterGlass(m,0.);
             vec3 light=lighting*(.502+.052*radial)+.072*glass;
             value+=sunbeams*shaft*(1.-.60*night)*(1.-.31*float(surface==1))*light;
          }
       }
       // Secondary fan of light through the high right windows.
       float fan=abs(world.x+.494*world.y-1.31);
       value+=sunbeams*vec3(.079,.07,.055)*smoothstep(.8,5.4,height)*(1.-smoothstep(0.,2.3,fan))*(.5+.5*side);
    }
    vec3 firelight=vec3(1.,.534,.176);
    vec3 d=world-vec3(world.x>0.?2.628:-2.628,6.112,clamp(floor(world.z/9.+.5),-1.,1.)*9.);
    float ring=length(vec2(length(d.xz)-1.12,d.y));
    value+=firelight*(.317+.254*night)/(.75+ring*ring*3.);
    return value;
 }
`;

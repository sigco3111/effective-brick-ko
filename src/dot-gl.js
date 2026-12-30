'use strict';
// Small GPU skinning pass. The outfit is a static mesh. Each animated Dot
// uploads 30 vec4 rows, even with the full groom and polished accessories.
Sky.dotGL=(()=>{
 const vertex=`#version 300 es
 precision highp float;
 precision highp int;
 layout(location=0) in vec4 point;
 layout(location=1) in vec4 norm;
 layout(location=2) in vec2 swatch;
 uniform vec4 rig[45];
 uniform vec3 dyes;
 uniform vec4 rightV,downV,frontV;
 uniform vec4 lightX,lightY,lightZ;
 uniform bool walk;
 out vec3 world;
 out vec3 normalV;
 out vec3 local;
 out vec3 shadeV;
 out float occlusion;
 flat out int material;
 flat out vec3 dye;
 void main(){
   int k=3*int(point.w);
   vec4 a=rig[k],b=rig[k+1],c=rig[k+2],loc=vec4(point.xyz,1.);
   vec4 v=vec4(dot(a,loc),dot(b,loc),dot(c,loc),1.);
   gl_Position=vec4(dot(rightV,v),dot(downV,v),dot(frontV,v),1.);
   if(walk){
      gl_Position.w=gl_Position.z;
      gl_Position.z=gl_Position.z*1.0002337936-.0360042083;
   }
   normalV=normalize(vec3(dot(norm.xyz,a.xyz),dot(norm.xyz,b.xyz),dot(norm.xyz,c.xyz)));
   world=v.xyz;
   local=point.xyz;
   occlusion=norm.w;
   shadeV=vec3(dot(lightX,v),dot(lightY,v),dot(lightZ,v))*.5+.5;
   int index=int(swatch.x);
   material=int(swatch.y);
   int c0=index<0?int(dyes[clamp(-index-1,0,2)]):index;
   dye=vec3(float((c0>>16)&255),float((c0>>8)&255),float(c0&255))/255.;
 }`;
 const fragment=`#version 300 es
 precision highp float;
 precision highp int;
 in vec3 world,normalV,local,shadeV;
 in float occlusion;
 flat in int material;
 flat in vec3 dye;
 uniform vec3 eye,haze;
 uniform highp sampler2DShadow shadowMap;
 uniform float stage,lightScale;
 uniform bool indoor;
 uniform bool lounge;
 out vec4 outputColor;
 float hash(vec3 x){
    vec3 p=fract(x*vec3(.1043,.1167,.1031));
    p+=dot(p,p.yzx+33.67);return fract((p.x+p.y)*p.z);
 }
 float fiber(vec3 p){
    vec3 a=floor(p),b=fract(p);
    vec3 f=b*b*(3.-2.*b);
    vec4 h=vec4(hash(a),hash(a+vec3(1,0,0)),hash(a+vec3(0,1,0)),hash(a+vec3(1,1,0)));
    vec4 u=vec4(hash(a+vec3(0,0,1)),hash(a+vec3(1,0,1)),hash(a+vec3(0,1,1)),hash(a+vec3(1)));
    h=mix(h,u,f.z);
    return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
 }
 void main(){
   if(material==7){
      float d=length(local.xz*vec2(1.3,1.99));
      float a=.28*(1.-smoothstep(.05,1.,d))+.27*(1.-smoothstep(.17,.41,d));
      if(a<.008)discard;
      outputColor=vec4(.027,.033,.088,a);return;
   }
   vec3 n=normalize(normalV);
   vec3 v=normalize(eye-world);
   float dusk=max(0.,1.-abs(stage-2.)),sunset=max(0.,1.-abs(stage-1.));
   vec3 light=normalize(vec3(-.48,.79,.453)+.43*v);
   vec3 H=normalize(light+v);
   float wrap=clamp((dot(n,light)+.35)/1.35,0.,1.);
   float nh=max(0.,dot(n,H));
   float nv=clamp(dot(n,v),0.,1.);
   float rim=pow(1.-nv,2.67);
   float shadow=1.;
   if(lightScale>0.&&!indoor&&min(shadeV.x,shadeV.y)>.0&&max(shadeV.x,shadeV.y)<1.)
     shadow=.77+.23*texture(shadowMap,vec3(shadeV.xy*lightScale,shadeV.z-.00005));
   vec3 key=mix(vec3(1.04,1.,.94),vec3(1.18,.93,.744),sunset);
   vec3 skylight=mix(vec3(.48,.564,.718),vec3(.42,.5,.713),dusk);
   float occ=occlusion;
   vec3 kd=dye;
   if(material==1){
      // Curled fibres stick to the surface in object space. Remove the
      // fine layers before they get smaller than a pixel.
      float footprint=length(fwidth(local));
      float near=1.-smoothstep(.009,.046,footprint);
      if(near>.001){
         vec3 tex=local*vec3(168.,117.,167.);
         tex.y+=3.*sin(local.x*19.+local.z*22.)+.2*tex.x;
         float grain=fiber(tex)-.5;
         grain+=.47*(fiber(tex*.353)-.5);
         grain+=.42*(hash(floor(local*371.))-.5);
         kd*=1.+.279*grain*near;
         occ+=.036*grain;
      }
      float cheek=length((vec2(abs(local.x),local.y)-vec2(.317,1.303))*vec2(9.,16.8));
      kd=mix(kd,vec3(1.,.292,.325),.121*(1.-smoothstep(0.,1.,cheek))*step(.493,local.z));
   }
   float ambient=.92+.243*n.y;
   vec3 col=kd*(skylight*ambient+key*(.208+.452*wrap)*shadow)*occ;
   col+=vec3(.008,.011,.034)*(1.-wrap)*occ;
   if(material==1){
      vec3 sheen=mix(vec3(.689,.877,1.),vec3(1.,.81,.72),sunset);
      col+=sheen*(.025*pow(nh,5.)+rim*(.172+.13*n.y))*(.6+.4*kd)*occ;
      col+=rim*.169*kd;
   }else if(material==3){
      vec3 reflected=reflect(-v,n);
      float gleam=pow(max(0.,dot(reflected,normalize(vec3(-.54,.68,.27)))),82.);
      col=dye*(.48+.79*wrap)+vec3(.106,.18,.275)*smoothstep(.08,.96,reflected.y);
      col+=vec3(.08,.14,.23)*smoothstep(.62,1.,-reflected.y)+vec3(.869,.967,1.)*gleam;
      col+=.32*rim*vec3(.5,.61,.92);
   }else if(material==4){
      col=dye;
   }else if(material==2||material==5){
      float gloss=material==5?.64:.35;
      vec3 tint=material==5?mix(vec3(1.),dye,.58):vec3(1.);
      col+=tint*(gloss*pow(nh,48.)+.098*pow(nh,9.)+rim*.154);
      if(material==5)col+=dye*(.151+.09*sin(dot(reflect(-v,n),vec3(11.,7.,9.))));
   }else col+=.058*rim+.024*pow(nh,8.);
   if(material!=4){
      col*=mix(vec3(1.),vec3(.79,.867,1.02),dusk);
      col+=vec3(.094,.202,.32)*dusk*rim;
       if(lounge){
          vec3 lamp=vec3(-1.387,1.973,-.874)-world;
          float k=(.31+max(0.,dot(n,normalize(lamp))))/(1.+.446*dot(lamp,lamp));
          col*=vec3(.888,.792,.777);
          col+=vec3(.971,.459,.142)*k*(.037+.77*col);
          col+=vec3(.069,.127,.261)*dusk*rim;
       }
   }
   float dist=length(eye-world);
   col=mix(col,haze,indoor?0.:min(.69,1.-1./(1.+dist*dist*.00076)));
   outputColor=vec4(col,1.);
 }`;
 // One instanced mesh for all the tiny residents, including people behind
 // the buildings. The regular depth test handles all the actual occlusion.
 const crowdV=`#version 300 es
 precision highp float;
 precision highp int;
 layout(location=0) in vec4 pt;
 layout(location=1) in vec4 base;
 layout(location=2) in vec4 axes;
 layout(location=3) in vec4 phase;
 uniform vec4 rightV,downV,frontV;
 uniform bool walk;
 out vec3 rgb;
 out float depthV;
 void main(){
    int k=int(pt.w);
    float shoe=k==2?-1.:k==4?1.:0.;
    float x=pt.x,z=pt.z+phase.x*shoe;
    float y=pt.y+phase.y*float(shoe==0.)+phase.z*z+max(shoe*phase.w,0.);
    vec3 pos=base.xyz+base.w*vec3(axes.y*x+axes.x*z,y,axes.y*z-axes.x*x);
    vec4 v=vec4(pos,1.);
    gl_Position=vec4(dot(rightV,v),dot(downV,v),dot(frontV,v),1.);
    depthV=0.;
    if(walk){
       gl_Position.w=depthV=gl_Position.z;
       gl_Position.z=gl_Position.z*1.0002337936-.0360042083;
    }
    int c=k==0?int(axes.z):k==1?int(axes.w):1055533;
    vec3 dye=vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;
    float diffuse=.642+.287*pt.y-.076*(pos.x-base.x)/base.w;
    rgb=dye*diffuse+vec3(.008,.021,.046)+smoothstep(1.483,2.083,pt.y)*.169;
 }`;
 const crowdF=`#version 300 es
 precision highp float;
 in vec3 rgb;
 in float depthV;
 uniform vec3 haze;
 uniform float stage;
 out vec4 color;
 void main(){
   vec3 col=rgb;
   col*=mix(vec3(1.),vec3(.813,.89,1.069),max(0.,1.-abs(stage-2.)));
   col*=mix(vec3(1.),vec3(1.12,.93,.879),max(0.,1.-abs(stage-1.)));
   color=vec4(mix(col,haze,min(.57,.00075*depthV*depthV)),1.);
 }`;
 function miniatures(gl,program){
    const p=program(crowdV,crowdF),mesh=Sky.dots.tiny,vao=gl.createVertexArray();
    const rest=gl.createBuffer(),motion=gl.createBuffer();
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,rest);
    gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,motion);
    for(let i=1;i<4;i++){
       gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,(i-1)*16);gl.vertexAttribDivisor(i,1)
    }
    gl.bindVertexArray(null);
    let data=new Float32Array(12*640);
    function paint(people,cam,cols,haze,stage,stats){
       const count=people.length;stats.distantDots=count;
       if(!count)return;
       if(data.length<count*12)data=new Float32Array(Math.ceil(count*12*1.21));
       let j=0;
       for(const a of people){
          const k=a.phase*Sky.mesh.tau,cast=Sky.dotModel.cast[a.id];
          data[j++]=a.x;data[j++]=a.y;data[j++]=a.z;data[j++]=a.scale;
          data[j++]=Math.sin(a.yaw);data[j++]=Math.cos(a.yaw);
          data[j++]=a.color||cast.plush;data[j++]=a.coat||cast.coat;
          data[j++]=a.walk*.228*Math.cos(k);data[j++]=.034-.034*Math.cos(2*k);data[j++]=a.slope;
          data[j++]=a.walk*.106*Math.sin(k)
       }
       gl.useProgram(p.p);
       gl.uniform4fv(p.rightV,cols[0]);gl.uniform4fv(p.downV,cols[1]);gl.uniform4fv(p.frontV,cols[2]);
       gl.uniform1i(p.walk,cam.street?1:0);gl.uniform3fv(p.haze,haze);gl.uniform1f(p.stage,stage);
       gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,motion);
       gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,j),gl.STREAM_DRAW);
       gl.drawArraysInstanced(gl.TRIANGLES,0,mesh.length/4,count);
       stats.drawCalls++;stats.triangles+=count*mesh.length/12
    }
    function dispose(){gl.deleteBuffer(motion);gl.deleteBuffer(rest);gl.deleteVertexArray(vao);gl.deleteProgram(p.p)}
    return {paint,dispose}
 }
 function create(gl,program){
    const crowd=miniatures(gl,program);
    const shader=program(vertex,fragment);
    const rig=gl.getUniformLocation(shader.p,'rig[0]'),dyes=gl.getUniformLocation(shader.p,'dyes');
    const data=new Float32Array(180),bank=new Map();
    function buffer(key,vertices){
       if(bank.has(key))return bank.get(key);
       const b=gl.createBuffer(),vao=gl.createVertexArray();
       gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);
       for(const i of [0,1,2]){
          gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:4,gl.FLOAT,false,40,i*16)
       }
       gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
       const item={b,vao,count:vertices.length/10};bank.set(key,item);return item
    }
    const plane=new Float32Array([[-.79,-.51],[.79,-.51],[.79,.51],[.79,.51],[-.79,.51],[-.79,-.51]].flatMap(([x,z])=>[x,.012,z,0,0,1,0,1,0,7]));
    function render(s,cam,t,cols,light,haze,ratio,stats,omit,quality,cast=null,lightStage=cam.street?cam.light:s?.stage||0){
       const {near:actors,far}=cast?{near:cast,far:[]}:Sky.dots.visible(s,cam,t,omit,quality);
       crowd.paint(far,cam,cols,haze,lightStage,stats);
       stats.closeDots=actors.length;stats.dotTriangles=0;
       if(!actors.length)return;
       const p=shader;
       gl.useProgram(p.p);
       for(const [name,i] of [['rightV',0],['downV',1],['frontV',2]])gl.uniform4fv(p[name],cols[i]);
       gl.uniform4fv(p.lightX,light[0]);gl.uniform4fv(p.lightY,light[1]);gl.uniform4fv(p.lightZ,light[2]);
       gl.uniform1i(p.walk,1);gl.uniform1i(p.indoor,cam.room?1:0);gl.uniform1i(p.lounge,cam.room?.id===12?1:0);
       gl.uniform1i(p.shadowMap,0);gl.uniform1f(p.lightScale,ratio);
       gl.uniform3fv(p.eye,cam.eye);gl.uniform3fv(p.haze,haze);gl.uniform1f(p.stage,lightStage);
       const shadow=buffer(-1,plane);
       const show=item=>{
          gl.bindVertexArray(item.vao);gl.drawArrays(gl.TRIANGLES,0,item.count);
          stats.triangles+=item.count/3;stats.dotTriangles+=item.count/3;stats.drawCalls++
       };
       gl.enable(gl.BLEND);
       // The contact darkens the pavement without reducing its opacity.
       // This also keeps an exported postcard opaque at the feet.
       gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
       for(const o of actors){
          // A previously unseen coat can be promoted a frame or two later.
          // Keep showing the cached moving model while the worker sews it.
          if(o.level===3&&!Sky.dotModel.has(o.id,3)&&Sky.dotModel.has(o.id,2)&&Sky.dotModel.request?.(o.id,3,0))o.level=2;
          const m=Sky.dotModel.bones(o,t);let pos=0;
          for(const b of m)for(let j=0;j<3;j++){
             data[pos++]=b[j];data[pos++]=b[j+3];data[pos++]=b[j+6];data[pos++]=b[j+9]
          }
          gl.uniform4fv(rig,data);gl.uniform3fv(dyes,Sky.dotModel.palette(o));
          if(!cast&&!o.sit&&(o.level>1||cam.room))show(shadow);
          show(buffer(o.id*4+o.level,Sky.dotModel.build(o.id,o.level)))
       }
       gl.disable(gl.BLEND);
    }
    function dispose(){
       for(const {b,vao} of bank.values()){gl.deleteVertexArray(vao);gl.deleteBuffer(b)}
       bank.clear();crowd.dispose();gl.deleteProgram(shader.p)
    }
    return {render,dispose}
 }
 return {create,programs:()=>[[vertex,fragment],[crowdV,crowdF]]}
})();

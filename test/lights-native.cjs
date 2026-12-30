'use strict';
// Offline capture helper for Node 26 on Windows with gcc on PATH. Never
// bundled. One small WGL adapter makes the game's WebGL2 calls directly
// on hardware and returns a canvas for compositing in render/film.cjs.
//
// const native=require('../test/lights-native.cjs')(w,h);
// c.drawImage(native.draw(g.s,cam,g.now,motion),0,0);
// native.dispose();
const E=require('../render/env.cjs'),fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const native11='glEnable glDisable glClear glClearColor glDepthFunc glGenTextures glBindTexture glTexImage2D glTexParameteri glDeleteTextures glReadBuffer glDrawArrays glViewport glPolygonOffset glReadPixels glGetError glGetIntegerv glFinish'.split(' ');
const calls={
  getParameter:'glGetIntegerv(a[0],&out)',
  getError:'out=glGetError()',
  finish:'glFinish()',
  createShader:'out=glCreateShader(a[0])',
  createProgram:'out=glCreateProgram()',
  compileShader:'glCompileShader(a[0])',
  linkProgram:'glLinkProgram(a[0])',
  attachShader:'glAttachShader(a[0],a[1])',
  shaderSource:'{const char *s=(const char*)data;glShaderSource(a[0],1,&s,NULL);}',
  getShaderParameter:'glGetShaderiv(a[0],a[1],&out)',
  getProgramParameter:'glGetProgramiv(a[0],a[1],&out)',
  getShaderInfoLog:'glGetShaderInfoLog(a[0],16000,NULL,data)',
  getProgramInfoLog:'glGetProgramInfoLog(a[0],16000,NULL,data)',
  getUniformLocation:'out=glGetUniformLocation(a[0],data)',
  deleteShader:'glDeleteShader(a[0])',
  deleteProgram:'glDeleteProgram(a[0])',
  useProgram:'glUseProgram(a[0])',
  activeTexture:'glActiveTexture(a[0])',
  bindTexture:'glBindTexture(a[0],a[1])',
  bindFramebuffer:'glBindFramebuffer(a[0],a[1])',
  bindRenderbuffer:'glBindRenderbuffer(a[0],a[1])',
  bindVertexArray:'glBindVertexArray(a[0])',
  bindBuffer:'glBindBuffer(a[0],a[1])',
  bufferData:'glBufferData(a[0],a[1],data,a[2])',
  texImage2D:'glTexImage2D(a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7],NULL)',
  texParameteri:'glTexParameteri(a[0],a[1],a[2])',
  framebufferTexture2D:'glFramebufferTexture2D(a[0],a[1],a[2],a[3],a[4])',
  framebufferRenderbuffer:'glFramebufferRenderbuffer(a[0],a[1],a[2],a[3])',
  renderbufferStorage:'glRenderbufferStorage(a[0],a[1],a[2],a[3])',
  renderbufferStorageMultisample:'glRenderbufferStorageMultisample(a[0],a[1],a[2],a[3],a[4])',
  checkFramebufferStatus:'out=glCheckFramebufferStatus(a[0])',
  viewport:'glViewport(a[0],a[1],a[2],a[3])',
  clear:'glClear(a[0])',
  clearColor:'glClearColor(a[0],a[1],a[2],a[3])',
  drawBuffers:'{GLenum value=a[0];glDrawBuffers(1,&value);}',
  readBuffer:'glReadBuffer(a[0])',
  enable:'glEnable(a[0])',
  disable:'glDisable(a[0])',
  depthFunc:'glDepthFunc(a[0])',
  polygonOffset:'glPolygonOffset(a[0],a[1])',
  enableVertexAttribArray:'glEnableVertexAttribArray(a[0])',
  vertexAttribPointer:'glVertexAttribPointer(a[0],a[1],a[2],a[3],a[4],(const void*)(size_t)a[5])',
  uniform1f:'glUniform1f(a[0],a[1])',
  uniform1i:'glUniform1i(a[0],a[1])',
  uniform3fv:'glUniform3fv(a[0],1,data)',
  uniform4fv:'glUniform4fv(a[0],(GLsizei)a[1],data)',
  blendFuncSeparate:'glBlendFuncSeparate(a[0],a[1],a[2],a[3])',
  drawArrays:'glDrawArrays(a[0],a[1],a[2])',
  vertexAttribDivisor:'glVertexAttribDivisor(a[0],a[1])',
  drawArraysInstanced:'glDrawArraysInstanced(a[0],a[1],a[2],a[3])',
  blitFramebuffer:'glBlitFramebuffer(a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7],a[8],a[9])',
  readPixels:'glReadPixels(a[0],a[1],a[2],a[3],a[4],a[5],data)',
  capture:'{int w=a[0],h=a[1]; glReadPixels(0,0,w,h,GL_RGBA,GL_UNSIGNED_BYTE,buffer);for(int i=0;i<h;i++)memcpy((unsigned char*)data+4*i*w,buffer+4*(h-1-i)*w,4*w);}',
  focus:'out=wglMakeCurrent(dc,rc)'
};
for(const [obj,suffix] of Object.entries({Buffer:'Buffers',Framebuffer:'Framebuffers',Renderbuffer:'Renderbuffers',Texture:'Textures',VertexArray:'VertexArrays'})){
 calls['create'+obj]='{GLuint q;glGen'+suffix+'(1,&q);out=q;}';
 calls['delete'+obj]='{GLuint q=a[0];glDelete'+suffix+'(1,&q);}';
}
const names=Object.keys(calls);
const enums=Array.from(new Set([...['gl','optics'].map(f=>fs.readFileSync(path.resolve(__dirname,'../src/'+f+'.js'),'utf8')).join('\n').matchAll(/\bgl\.([A-Z][A-Z0-9_]*)/g)].map(v=>v[1]).concat(['DRAW_FRAMEBUFFER','ONE','BLEND','SRC_ALPHA','ONE_MINUS_SRC_ALPHA'])));
const ptrs=Array.from(new Set(Object.values(calls).join('\n').match(/\bgl[A-Z][a-zA-Z0-9_]*/g))).filter(n=>!native11.includes(n));
const code=[
 '#define WIN32_LEAN_AND_MEAN',
 '#include <windows.h>',
 '#include <GL/gl.h>',
 '#include <GL/glext.h>',
 '#include <stdlib.h>',
 '#include <string.h>',
 '#define API __declspec(dllexport)',
 'static HWND win;static HDC dc;static HGLRC rc;static unsigned char *buffer;',
 ...ptrs.map(n=>'static PFN'+n.toUpperCase()+'PROC '+n+';'),
 'API int init(int w,int h,GLuint *k){',
 ' win=CreateWindowExA(0,"STATIC","Local GL",WS_POPUP,0,0,32,32,0,0,GetModuleHandle(0),0);',
 ' dc=GetDC(win);PIXELFORMATDESCRIPTOR p={0};',
 ' p.nSize=sizeof(p);p.nVersion=1;p.dwFlags=PFD_DRAW_TO_WINDOW|PFD_SUPPORT_OPENGL|PFD_DOUBLEBUFFER;',
 ' p.iPixelType=PFD_TYPE_RGBA;p.cColorBits=32;p.cDepthBits=24;',
 ' if(!SetPixelFormat(dc,ChoosePixelFormat(dc,&p),&p))return 11;',
 ' rc=wglCreateContext(dc);if(!wglMakeCurrent(dc,rc))return 12;',
 ...ptrs.map((n,i)=>' '+n+'=(void*)wglGetProcAddress("'+n+'");if(!'+n+')return '+(100+i)+';'),
 ...enums.map((n,i)=>' k['+i+']=GL_'+n+';'),
 ' buffer=malloc(4*w*h);return buffer?0:13;}',
 'API int submit(int op,double *a,void *data){GLint out=0;switch(op){',
 ...Object.values(calls).map((s,i)=>' case '+i+': '+s+';break;'),
 ' default:return -1;}return out;}',
 'API void shut(){wglMakeCurrent(NULL,NULL);if(rc)wglDeleteContext(rc);if(dc)ReleaseDC(win,dc);if(win)DestroyWindow(win);free(buffer);}'
].join('\n');
let instance=0;
function adapter(w,h){
 const file=path.join(__dirname,'lights-wgl-'+process.pid+'-'+(++instance)+'.dll');
 execFileSync('gcc',['-shared','-O2','-x','c','-','-o',file,'-lopengl32','-lgdi32'],{input:code,windowsHide:true});
 const ffi=require('node:ffi').dlopen(file,{
   init:{return:'int32',arguments:['int32','int32','buffer']},
   submit:{return:'int32',arguments:['int32','buffer','buffer']},
   shut:{return:'void',arguments:[]}
 });
 const f=ffi.functions;
 function close(){
   f.shut();ffi.lib.close();
   try{fs.unlinkSync(file)}catch{}
 }
 const k=new Uint32Array(enums.length),err=f.init(w,h,k);
 if(err){close();throw Error('WGL '+(ptrs[err-100]||err))}
 const gl={close,isContextLost:()=>false},a=new Float64Array(12);
 const empty=new Uint8Array(8),v=new Float32Array(4);
 enums.forEach((n,i)=>gl[n]=k[i]);
 for(const [i,n] of names.entries()){
    gl[n]=(...args)=>{
        let data=empty;
        if(n==='uniform3fv'||n==='uniform4fv'){
           a[0]=args[0];a[1]=args[1].length/4;
           if(args[1].length>4)data=args[1];else{v.set(args[1]);data=v}
        }else if(n==='bufferData'){
           a[0]=args[0];a[1]=args[1].byteLength;a[2]=args[2];data=args[1]
        }else if(n==='shaderSource'||n==='getUniformLocation'){
           a[0]=args[0];data=Buffer.from(args[1]+'\0')
        }else if(n==='readPixels'||n==='capture'){
           data=args.pop();a.set(args)
        }else if(n==='getProgramInfoLog'||n==='getShaderInfoLog'){
           a[0]=args[0];data=Buffer.alloc(16000);f.submit(i,a,data);return data.toString().split('\0')[0]
        }else a.set(args);
        return f.submit(i,a,data)
    }
 }
 return gl
}
module.exports=function create(w,h,opt={}){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>8192||h>8192)throw Error('Invalid capture size');
 const gl=adapter(w,h),{img,c}=E.init(w,h),frame=c.createImageData(w,h);
 const samples=opt.samples??4;
 const check=()=>{const e=gl.getError();if(e)throw Error('Native GL error 0x'+e.toString(16))};
 const target=(count,depth)=>{
    const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    const attach=(where,format)=>{
       const handle=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,handle);
       if(count)gl.renderbufferStorageMultisample(gl.RENDERBUFFER,count,format,w,h);
       else gl.renderbufferStorage(gl.RENDERBUFFER,format,w,h);
       gl.framebufferRenderbuffer(gl.FRAMEBUFFER,where,gl.RENDERBUFFER,handle)
    };
    attach(gl.COLOR_ATTACHMENT0,gl.RGBA8);
    if(depth)attach(gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Invalid target');
    return fb;
 };
 let gpu,dst,fb,disposed=false;
 try{
    gpu=E.Sky.gpu.create({width:w,height:h,getContext(){return gl}});
    gpu.setQuality(opt.quality??2);
    fb=target(samples,true);dst=samples?target(0,false):fb;check()
 }catch(e){gl.close();throw e}
 const output={frame:fb,width:w,height:h};
 function render(s,cam,t,motion={}){
    if(disposed)throw Error('Closed renderer');
    gl.focus();
    if(cam.studio)gpu.portrait(cam.studio,cam,t,output);
    else gpu.paint(s,cam,t,motion,output);
 }
 function draw(s,cam,t,motion={}){
    render(s,cam,t,motion);
    if(samples){
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,dst);
        gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER,dst)
    }
    gl.capture(w,h,frame.data);check();c.putImageData(frame,0,0);return img;
 }
 function dispose(){
    if(disposed)return;
    disposed=true;process.removeListener('exit',dispose);gl.focus();gpu.dispose();gl.close()
 }
 process.once('exit',dispose);
 return {draw,render,dispose,gpu,check,width:w,height:h};
};
if(require.main===module){
 const w=1200,h=748,native=module.exports(w,h);
 const S=E.Sky,s=S.rules.showcase();
 for(let i=0;i<3;i++){
   const cam=S.street.camera(w,h,[.92,.21,11.97],Math.PI-.247,.107,i);
   E.png(native.draw(s,cam,18.5+i),'lights-native-'+i);
 }
 const cam=S.scene.camera({x:1,z:3,span:44,yaw:.594,pitch:.622},w,h),shot=E.createCanvas(w,h);
 if(!native.gpu.photo(s,cam,12.5,shot))throw Error('Photo failed');
 native.check();E.png(shot,'lights-native-photo');
 console.log(native.gpu.stats);native.dispose()
}


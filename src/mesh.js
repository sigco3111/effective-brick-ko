'use strict';
// Right-handed world. X east, Y up, Z toward the front of a plan.
Sky.mesh = (()=>{
const tau=2*Math.PI, sin=Math.sin, cos=Math.cos,abs=Math.abs, sqrt=Math.sqrt;
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(v,s)=>[v[0]*s,v[1]*s,v[2]*s],mix=(a,b,k)=>plus(mul(a,1-k),mul(b,k));
const cross=(a,b)=>[a[1]*b[2]-b[1]*a[2],a[2]*b[0]-b[2]*a[0],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=v=>mul(v,1/(sqrt(dot(v,v))||1));
function rng(seed) {let n=seed;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
const rgb=(r,g,b)=>(r<0?0:r>255?255:r)<<16|(g<0?0:g>255?255:g)<<8|(b<0?0:b>255?255:b)|0;
const tint=(c,k=1)=>rgb((c>>16&255)*k,(c>>8&255)*k,(c&255)*k)|(c&0x1000000);
const shine=c=>c|0x1000000;
const sun=unit([-.585,.87,.38]);
const I=[1,0,0, 0,1,0, 0,0,1, 0,0,0];
function pos(m,x,y,z){return [m[0]*x+m[3]*y+m[6]*z+m[9],m[1]*x+m[4]*y+m[7]*z+m[10],m[2]*x+m[5]*y+m[8]*z+m[11]]}
function compose(a,b){
  const m=[];
  for(let j=0;j<12;j+=3)for(let i=0;i<3;i++)m.push(a[i]*b[j]+a[i+3]*b[j+1]+a[i+6]*b[j+2]+(j===9?a[i+9]:0));
  return m;
}
function matrix(x,y,z,ry=0,s=1,rz=0,rx=0){
  const c=cos(ry)*s,d=sin(ry)*s;
  let m=[c,0,-d,0,s,0,d,0,c,x,y,z];
  if(rz){const a=cos(rz),b=sin(rz);m=compose(m,[a,b,0,-b,a,0,0,0,1,0,0,0])}
  if(rx){const a=cos(rx),b=sin(rx);m=compose(m,[1,0,0,0,a,b,0,-b,a,0,0,0])}
  return m;
}
function shade(col,n){
  if(col&0x1000000)return col;
  const d=dot(n,sun), u=n[1];
  const direct=Math.max(0,d),ambient=.715+.13*u;
  const k=ambient+.39*direct,co=.5-.5*d;
  return rgb(((col>>16)&255)*(k+.03*direct)+4,((col>>8)&255)*k+3+2*co,(col&255)*(ambient+.28*direct)+14*co+4)
}
class Mesh {
  constructor(){this.data=[];this.m=I}
  point(x,y,z){return pos(this.m,x,y,z)}
  at(x,y,z,ry,s,fn,rz=0,rx=0){
    const last=this.m,begin=this.data.length;
    this.m=compose(last,matrix(x,y,z,ry,s,rz,rx));fn(this);this.m=last;
    if(last===this.slab&&this.data.length>begin)this.spans.push([begin,this.data.length,x,z]);
  }
  orbit(r,fn,n,phase=0){
    for(let i=0;i<n;i++){const a=phase+i*tau/n;this.at(sin(a)*r,0,cos(a)*r,a,1,()=>fn(i,a))}
  }
  raw(a,b,c,color){
    this.data.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],color>0xffffff?-(color&0xffffff)-1:color);
  }
  poly(v,color,inside=null){
    const m=this.m,pts=v.map(p=>pos(m,...p));
    const a=pts[0],b=pts[1],c=pts[2];
    let n=unit(cross(sub(b,a),sub(c,a)));
    if(inside&&dot(n,sub(a,pos(m,...inside)))<0)n=mul(n,-1);
    const col=shade(color,n);
    for(let i=2;i<pts.length;i++)this.raw(a,pts[i-1],pts[i],col);
  }
  // A rectangular truncated pyramid. Boxes and pitched roofs share this primitive.
  block(x,y,z,w,h,d,col,wt=w,dt=d,dx=0,dz=0){
    const a=w*.5,b=d*.5,t=wt*.5,u=dt*.5,l=y-h*.5,j=y+h*.5;
    const p=[[x-a,l,z-b],[x+a,l,z-b],[x+a,l,z+b],[x-a,l,z+b]];
    const q=[[x+dx-t,j,z+dz-u],[x+dx+t,j,z+dz-u],[x+dx+t,j,z+dz+u],[x+dx-t,j,z+dz+u]];
    const mid=[x+dx/2,y,z+dz/2];
    for(let i=0;i<4;i++){const k=(i+1)%4;this.poly([p[i],p[k],q[k],q[i]],col,mid)}
    this.poly(p,col,mid);if(t*u>1e-7)this.poly(q,col,mid);
  }
  box(x,y,z,w,h,d,col){this.block(x,y,z,w,h,d,col)}
  tube(a,b,r,t,col,n=8,phase=0,caps=true){
    const dir=unit(sub(b,a)),mid=mix(a,b,.5);
    const right=unit(cross(dir,abs(dir[2])<.98?[0,0,1]:[0,1,0])),front=cross(right,dir);
    const bot=[],top=[];
    for(let i=0;i<n;i++){
      const angle=phase+tau*i/n, delta=plus(mul(right,cos(angle)),mul(front,sin(angle)));
      bot.push(plus(a,mul(delta,r)));top.push(plus(b,mul(delta,t)));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      if(t<.00001)this.poly([bot[i],bot[j],b],col,mid);
      else if(r<.00001)this.poly([a,top[j],top[i]],col,mid);
      else this.poly([bot[i],bot[j],top[j],top[i]],col,mid);
    }
    if(caps&&r>0)this.poly(bot,col,mid);
    if(caps&&t>0)this.poly(top,col,mid);
  }
  beam(a,b,r,c,n=5){this.tube(a,b,r,r,c,n,.7854)}
  cyl(x,y,z,r,h,c,n=10,t=r,phase=0){
    this.tube([x,y-h*.5,z],[x,y+h*.5,z],r,t,c,n,phase);
  }
  ball(x,y,z,w,h,d,c,n=7,rings=4,phase=0){
    const mid=[x,y,z];let prev;
    for(let j=0;j<=rings;j++){
      const lat=(j/rings-.5)*Math.PI;let row=[];
      for(let i=0;i<n;i++){
        const a=(i+.35*(j%2))*tau/n+phase;
        row.push([x+w*sin(a)*cos(lat),y+h*sin(lat),z+d*cos(a)*cos(lat)]);
      }
      if(prev)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        if(j>1)this.poly([prev[i],prev[k],row[k]],c,mid);
        if(j<rings)this.poly([prev[i],row[k],row[i]],c,mid);
      }
      prev=row;
    }
  }
  // Vertical ring whose face looks in the local +Z direction.
  ring(x,y,z,r,width,depth,c,n=24,start=0,end=tau){
    const p=(i,s,d)=>[x+s*sin(start+(end-start)*i/n),y+s*cos(start+(end-start)*i/n),z+d];
    const a=r-width*.5,b=r+width*.5,l=-depth*.5,u=depth*.5;
    for(let i=0;i<n;i++){
      const j=i+1,k=p(i+.5,r,0);
      this.poly([p(i,a,u),p(i,b,u),p(j,b,u),p(j,a,u)],c,k);
      this.poly([p(i,a,l),p(i,b,l),p(j,b,l),p(j,a,l)],c,k);
      this.poly([p(i,b,u),p(i,b,l),p(j,b,l),p(j,b,u)],c,k);
      this.poly([p(i,a,u),p(i,a,l),p(j,a,l),p(j,a,u)],c,k);
    }
  }
  finish(){return new Float32Array(this.data)}
}
return {Mesh,tau,sin,cos,rng,tint,rgb,shine,matrix,pos,unit,cross,dot,mix,sun};
})();

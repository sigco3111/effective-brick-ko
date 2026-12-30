'use strict';
// Motion anchors in the local coordinate system of each district.
Sky.models=(()=>{
const {Mesh,tau}=Sky.mesh,wood=0x784431,oak=0xb8743f,roof=0xd14829,gold=0xffb428;
function marker(m,fx,type,x,y,z,size=1){if(fx)fx.push({type,v:m.point(x,y,z),m:m.m,local:[x,y,z],size})}
// Articulated landmarks use a baked mesh for each rigid part. Transform its
// vertices directly so an animation never has to retessellate the model.
function pose(e,a,rz,out,offset=0,x=0,y=0){
 const p=e.m,[i,j,k]=e.local,s=Math.sin(rz),c=Math.cos(rz);
 const A=p[0]*c+p[3]*s,B=p[1]*c+p[4]*s,C=p[2]*c+p[5]*s;
 const D=p[3]*c-p[0]*s,E=p[4]*c-p[1]*s,F=p[5]*c-p[2]*s;
 const [X,Y,Z]=Sky.mesh.pos(p,i+x,j+y,k);
 for(let r=0;r<a.length;r+=10){
    for(let q=r;q<r+9;q+=3){
      const u=a[q],v=a[q+1],w=a[q+2];
      out[q+offset]=X+A*u+D*v+p[6]*w;
      out[q+offset+1]=Y+B*u+E*v+p[7]*w;
      out[q+offset+2]=Z+C*u+F*v+p[8]*w
    }
    out[r+offset+9]=a[r+9]
 }
 return out
}
let rotor;
function makeSails(){
 const m=new Mesh();
   for(let j=0;j<4;j++)m.at(0,0,0,0,1,()=>{
     m.box(0,.603,0,.05,1.195,.054,wood);
     m.poly([[.025,.29,.01],[.176,.29,.01],[.281,1.17,.01],[.025,1.17,.01]],0xffedbc);
     m.tube([.176,.29,.012],[.281,1.175,.012],.019,.019,oak,4,.785,false);
     for(let i=0;i<=5;i++){
       const y=.295+.174*i,r=.19+i*.021;
       m.poly([[-.016,y-.01,.025],[r,y-.01,.025],[r,y+.01,.025],[-.016,y+.01,.025]],i===5?roof:oak)
     }
     m.poly([[.023,1.062,.025],[.26,1.062,.025],[.266,1.117,.025],[.023,1.117,.025]],0xe55231);
     m.poly([[.177,.31,.021],[.198,.341,.021],[.042,1.151,.021],[.028,1.149,.021]],oak)
   },j*tau/4);
   m.tube([0,0,-.04],[0,0,.1],.16,.137,wood,12);
   m.tube([0,0,.101],[0,0,.148],.111,.077,gold,10);
 return m.finish()
}
function sails(f,t){
 rotor??=makeSails();
 return pose(f,rotor,(t*.89+.72)%tau,new Float32Array(rotor.length))
}
return {marker,sails,pose}
})();

'use strict';
// Small, deterministic street puzzles. A solution always exists by construction.
// No clock on either puzzle. Medals reward shorter solutions and can be retried.
Sky.activities=(()=>{
 const mod=(n,b)=>(n%b+b)%b;
 const distance=n=>mod(n+6,12)-6;
 function rose(seed){
    const random=Sky.mesh.rng(seed^97913);
    const turns=[0,1,2].map((v,i)=>(random()<.5?-1:1)*(1+Math.floor(random()*(3+i))));
    const rings=[turns[0],turns[0]+turns[1],turns[1]+turns[2]];
    const par=turns.reduce((s,n)=>s+Math.abs(n),0);
    return {id:0,seed,par,rings,original:rings.slice(),selected:0,history:[],moves:0,solved:false,tip:null,spin:null}
 }
 function roseHint(p){
    for(let i=0;i<3;i++){
       const d=distance(p.rings[i]);
       if(d)return {index:i,dir:d>0?-1:1,count:Math.abs(d)}
    }
    return null
 }
 function ring(p,index,dir=1,t=0,undo=false){
    if(p.solved||!Number.isInteger(index)||index<0||index>2||![-1,1].includes(dir))return false;
    p.spin={at:t,index,dir};p.tip=null;p.selected=index;
    p.rings[index]+=dir;if(index<2)p.rings[index+1]+=dir;
    if(!undo)p.history.push([index,dir]);
    p.moves=p.history.length;p.solved=p.rings.every(n=>n%12===0);return true
 }
 const dx=[0,1,0,-1],dy=[-1,0,1,0];
 function near(size,i,d){
    const x=i%size+dx[d],y=Math.floor(i/size)+dy[d];
    if(x<0||y<0||x>=size||y>=size)return -1;
    return y*size+x
 }
 function rotate(mask,d=1){
    const v=mod(d,4);
    return ((mask<<v)|(mask>>(4-v)))&15
 }
 function light(p){
    const reached=new Set([p.source]),order=[p.source],depth={[p.source]:0};
    for(let i of order){
       for(let j=0;j<4;j++){
          if(!(p.wires[i]&(1<<j)))continue;
          const n=near(p.size,i,j);
          if(n<0||reached.has(n)||!(p.wires[n]&(1<<((j+2)%4))))continue;
          depth[n]=depth[i]+1;reached.add(n);order.push(n)
       }
    }
    p.power=reached;p.distance=depth;p.solved=reached.size===p.wires.length
 }
 function grid(seed,size=4){
    const random=Sky.mesh.rng(seed^31271);
    const source=Math.floor(size/2)*size+Math.floor((size-1)/2),n=size*size;
    const target=Array(n).fill(0),queue=[source],order=[source];
    // A randomized tree grown from the substation has exactly N-1 edges.
    while(queue.length){
       const pick=Math.floor(random()*queue.length),x=queue[pick],edges=[];
       for(let d=0;d<4;d++){
          const v=near(size,x,d);if(v>=0&&!target[v])edges.push([v,d])
       }
       if(!edges.length){queue.splice(pick,1);continue}
       const [v,d]=edges[Math.floor(random()*edges.length)];
       target[x]|=1<<d;target[v]|=1<<((d+2)%4);queue.push(v);order.push(v)
    }
    let par=0,wires;
    do{
       par=0;
       wires=target.map((m,i)=>{
          if(i===source)return m;
          const q=rotate(m,Math.floor(random()*4));
          par+=q===m?0:rotate(q)===m||rotate(q,-1)===m?1:2;
          return q
       })
    }while(par<Math.ceil(n*.51));
    const p={id:1,seed,size,source,wires,order,target,par,original:[...wires],selected:0,history:[],moves:0,tip:null,spin:null};
    light(p);return p
 }
 function gridHint(p){
    if(p.solved)return null;
    for(const i of p.order){
       const s=p.wires[i],t=p.target[i];if(s===t)continue;
       return {index:i,dir:rotate(s,-1)===t?-1:1,count:rotate(s,2)===t?2:1}
    }
    return null
 }
 function tile(p,i,dir=1,t=0,undo=false){
    if(p.solved||!Number.isInteger(i)||i<0||i>=p.wires.length||i===p.source||p.wires[i]===15||![-1,1].includes(dir))return false;
    p.selected=i;p.tip=null;p.spin={at:t,index:i,dir};
    p.wires[i]=rotate(p.wires[i],dir);
    if(!undo)p.history.push([i,dir]);
    p.moves=p.history.length;light(p);return true
 }
 function hint(p){
    p.tip=p.id===0?roseHint(p):gridHint(p);
    if(p.tip)p.selected=p.tip.index;
    return p.tip
 }
 function undo(p,t){
    if(!p.history.length||p.solved)return false;
    const [i,d]=p.history.pop();return (p.id===0?ring:tile)(p,i,-d,t,true)
 }
 function reset(p){
    if(p.id===0)p.rings=p.original.slice();
    else{p.wires=p.original.slice();light(p)}
    p.history=[];p.moves=p.selected=0;p.solved=false;p.tip=p.spin=null
 }
 return {rose,ring,grid,tile,near,hint,undo,reset,rotate,distance}
})();

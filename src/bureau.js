'use strict';
// A two-line transit editor over the live Charter map. Changes are calculated
// on a copy until the player commits a service, then they replay as one order.
Sky.bureau=(()=>{
 const R=Sky.rules,C=Sky.charter,L=Sky.layout,B=Sky.chamber,I=Sky.ink,K=Sky.gondola;
 const {button,small,hit,hover}=L,{text,line,grad,icon,rect,para,disk,raise,flat,colors:P}=I;
 const hues=['#80ffe5','#ff986e'],ink='#071c30',white='#eef8ff',pale='#b6cfe2';
 function start(g,i=0){
    const c=g.charter,u=g.council;
    if(C.terminal(c)||i<0||i>1)return false;
    const layer=u.routes?.prior??u.layer;
    u.routes={i,a:c.lines[i].slice(),prior:layer};u.layer=1;
    B.pane(g);update(g);return true
 }
 function end(g){
    const u=g.council;
    if(u?.routes){u.layer=u.routes.prior;u.routes=null}
 }
 function update(g){
    const c=g.charter,u=g.council,q=u.routes,{i,a}=q;
    q.id=C.encodeLine(a);q.cost=C.fare(c,i,a);q.block=C.check(c,'line',i,q.id);
    q.changed=q.id!==C.encodeLine(c.lines[i]);q.locked=!!(c.amended&(1<<i))&&!C.free(c);
    const lines=c.lines.slice();lines[i]=a;
    q.stats=a.length===1?u.a:C.audit({...c,lines});q.serving=c.lines[i].length>1;
    q.stops=a.map(n=>R.spots[n].name).join(' → ')||'No stops yet';
    q.options=R.spots.filter(p=>c.owner[p.n]===0&&!a.includes(p.n)&&a.length<6&&(!a.length||p.neighbors.includes(a.at(-1)))).map(p=>p.n);
    q.advice=q.locked?'This line can change again next round.':!q.changed&&q.serving?'Ride your line or edit the stops below.':
      !a.length?'Pick one of your districts as the first stop.':a.length===6?'Six stops. Open this route or undo the last stop.':
      !q.options.length?'End of the line. Confirm the route or undo.':'Tap a neighboring + to extend. Up to six stops.';
    g.wire.change?.(g)
 }
 function click(g,id){
    const u=g.council,c=g.charter,q=u.routes;
    if(!q)return false;
    const {a,i}=q;
    const tell=msg=>{Sky.game.note(g,msg,'lock');Sky.game.cue(g,'disabled');return true};
    if(id==='back'||id==='cc.finish'||id==='cc.routesDone'||id==='cc.back'||id==='cc.layer'){
       end(g);B.pane(g);return true
    }
    if(id==='cc.jade'||id==='cc.coral')return start(g,id==='cc.coral'?1:0);
    if(id==='cc.board'){
       if(!q.serving)return tell('Open the line first');
       return K.board(g,i)
    }
    if(id==='cc.commit'){
       if(q.block)return tell(q.block);
       B.operation(g,'line',i,q.id);
       start(g,i);Sky.game.note(g,K.label(i)+(a.length?' opened':' closed'),'rail');return true
    }
    if(id==='cc.undo'||id==='cc.clear'||id.startsWith('cc.lot.')){
       if(q.locked)return tell(q.advice);
       if(id==='cc.undo')a.pop();
       else if(id==='cc.clear')a.length=0;
       else{
          const n=+id.split('.')[2];
          if(a.includes(n))a.length=a.indexOf(n)+1;
          else if(q.options.includes(n)){a.push(n);B.select(g,n)}
          else return tell(c.owner[n]!==0?'Connect your own districts':a.length>=6?'Six stops per line':'Choose a neighboring +')
       }
       Sky.game.cue(g,'pick');g.toast=null;update(g);return true
    }
    return false
 }
 function map(c,g,l,anchors,k,h){
    const q=g.council.routes,m=l.mobile,{a,i}=q;
    const routes=g.charter.lines.slice();routes[i]=a;
    const radius=Math.min(m?14:17,h*.292);
    for(const n of [...q.options,...a]){
       const [x,y]=anchors[n],chosen=a.includes(n);
       rect(c,x-k*.455,y-h*.436,k*.91,h*.872,7,chosen?hues[i]+'20':'#071d3f46',chosen?hues[i]:'#effdff77',chosen?2.3:1.6)
    }
    for(const e of q.stats.edges){
       if(C.serves(a,e.a,e.b))continue;
       const [x,y]=anchors[e.a],[x2,y2]=anchors[e.b],hot=e.used>e.cap;
       const col=hot?'#ff674f':e.used===e.cap?'#ffbf55':'#88a4c1';
       line(c,[[x,y],[x2,y2]],ink,8);line(c,[[x,y],[x2,y2]],col,5);
       const v=(x+x2)/2,r=(y+y2)/2,wid=m?25:38;
       rect(c,v-wid/2,r-(m?8:11),wid,m?16:22,5,ink,col,1.3);
       text(c,e.used+'/'+e.cap,v,r,m?11.4:14.1,col,'number','center',wid-3)
    }
    for(let j of [1-i,i]){
       const r=routes[j],pts=r.map(n=>anchors[n].slice(0,2));
       if(!r.length)continue;
       c.save();if(j!==i)c.setLineDash([5,6]);
       if(r.length>1){line(c,pts,ink,j===i?12:8);line(c,pts,hues[j],j===i?7:4)}
       c.restore();
       for(let v=1;v<r.length;v++){
          const p=pts[v-1],b=pts[v],u=(p[0]+b[0])/2,w=(p[1]+b[1])/2;
          if(j===i){
             const e=q.stats.edges.find(e=>e.a===r[v]&&e.b===r[v-1]||e.b===r[v]&&e.a===r[v-1]);
             if(e){
                const wid=m?29:39;
                rect(c,u-wid/2,w-(m?8:10),wid,m?16:20,6,ink,e.used>e.cap?'#ff9c76':hues[i],1.3);
                text(c,e.used+'/'+e.cap,u,w,m?12:15,white,'number','center',wid-3)
             }else disk(c,u,w,4,hues[j],ink,1)
          }
       }
       for(let k=0;k<pts.length;k++){
          const [x,y]=pts[k];
          disk(c,x,y,j===i?radius:radius*.52,hues[j],ink,2.5);
          if(j===i)text(c,k+1,x,y,radius*1.25,ink,'number','center')
       }
    }
    if(!q.locked)for(let n of q.options){
       const [x,y]=anchors[n],hot=hover(g,'cc.lot.'+n);
       disk(c,x,y,radius,hot?P.lime:ink,hues[i],2);
       icon(c,'plus',x,y,radius*1.29,hot?ink:'#fff')
    }
 }
 function panel(c,g,l,b){
    const u=g.council,X=g.charter,m=l.mobile,q=u.routes,{i,a,stats}=q;
    const x=b.bx,y=b.by,w=b.bw,h=b.sheet,margin=m?13:20,span=w-margin*2,left=x+margin,right=left+span;
    const bright=hues[i],xx=x+w/2;
    raise(c,.35,6,18);rect(c,x,y,w,h,m?17:21,grad(c,x,y,x+w,y+h,['#19364d','#0a1f35','#09182a']),'#e0f0ff69',1.3);flat(c);
    const titleY=y+(m?25:36);
    icon(c,'rail',left+14,titleY,26,bright);
    text(c,'Cable cars',left+36,titleY,m?23:28,white,'italic','left',span-(m?214:98),-.46);
    if(!m)small(c,g,'cc.routesDone', 'close',right-17,titleY,36,'Finish planning',true);
    const tabW=m?80:(span-10)/2,tabY=m?y+8:y+71,tabH=m?34:45;
    for(let j=0;j<2;j++){
       const at=m?right-166+j*86:left+j*(tabW+10),id=j?'cc.coral':'cc.jade';
       rect(c,at,tabY,tabW,tabH,10,i===j?hues[j]:hover(g,id)?'#284b61':'#0e2238',hues[j],1);
       text(c,m?K.names[j]:K.label(j),at+tabW/2,tabY+tabH/2,m?16:18,j===i?ink:hues[j],'number','center',tabW-12);
       hit(g,id,at,tabY,tabW,tabH,'Edit '+K.label(j))
    }
    text(c,q.advice,xx,y+(m?59:147),m?15.4:17,white,'bold','center',span);
    const sy=y+(m?93:202),step=span/6;
    for(let k=1;k<6;k++){
       const u=left+step*(k+.5);
       line(c,[[u-step,sy],[u,sy]],k<a.length?bright:'#41576c',m?4:6)
    }
    for(let k=0;k<6;k++){
       const u=left+step*(k+.5),on=k<a.length;
       disk(c,u,sy,m?17:22,on?bright:'#142f48',on?ink:'#466279',1.8);
       text(c,on?R.spots[a[k]].name:k+1,u,sy,m?14.9:17.2,on?ink:'#88a5bc','number','center')
    }
    const cost=C.free(X)?0:C.has(X,1)?1:2;
    if(!m){
       text(c,'SERVICE FORECAST',left,y+265,14,bright,'number','left',span,1.2);
       line(c,[[left,y+288],[right,y+288]],'#406075',1)
    }
    const yy=y+(m?140:334);
    const fmt=(v)=>v===0?'$0M':v>0?'+$'+v+'M':'−$'+(-v)+'M';
    const statsList=[['Riders',stats.riders[i]],['Excess',stats.jams],['Income',fmt(stats.cash)],['Trust',C.sign(stats.trust)]];
    for(let k=0;k<4;k++){
       const [label,val]=statsList[k],tx=left+(k+.5)*span/4;
       text(c,label,tx,yy-(m?12:15),m?14.6:15.9,pale,'bold','center',span/4-6);
       text(c,val,tx,yy+(m?8:14),m?18:21,k===1&&val?'#ffaf80':white,'number','center',span/4-5)
    }
    const note=cost?'$'+cost+'M per new link':'New links are free';
    if(!m){
       rect(c,left,y+393,span,117,16,'#173449');
       text(c,note+'   /   No round spent',left+16,y+418,17.1,bright,'bold','left',span-32);
       para(c,'Each link adds 2 lanes. A line costs $1M per round and earns $1M per 3 riders. Carry 3 or more to gain 1 trust.',left+16,y+446,span-32,16.7,pale,'regular',20.3,4);
       text(c,q.serving?'Service   /   '+X.lines[i].map(n=>R.spots[n].name).join(' – '):'No active service on this line',left,y+548,16.6,pale,'bold','left',span);
       text(c,q.changed&&q.block?q.block:q.changed?'Excess trips   '+u.a.jams+' → '+stats.jams:C.free(X)?'You can change routes for free.':'Each line can change once per round.',left,y+h-103,16.9,bright,'bold','left',span)
    }
    const height=m?42:55,baseline=y+h-height-(m?10:19);
    const width=(span-10)*.444;
    const label=!q.changed?q.serving?'In service':'Pick stops':q.locked?'In service':!a.length?'Close line':q.block||'Open  '+R.money(q.cost);
    button(c,g,'cc.board',left,baseline,width,height,'Ride','navy','rail',m?17.2:19,!q.serving,'Ride '+K.label(i));
    button(c,g,'cc.commit',left+width+10,baseline,span-width-10,height,label,q.changed&&!a.length?'red':'lime',a.length?'check':'',m?16.1:18.8,!!q.block);
    if(m)text(c,note+'   ·   +2 lanes   ·   $1M upkeep',xx,(baseline+yy+14)/2,13.42,bright,'number','center',span);
    const dw=m?l.W-16:Math.min(b.mw-21,843),dx=m?8:b.mx+(b.mw-dw)/2,by=l.H-b.dock+8,bh=b.dock-(m?16:22);
    const width3=(dw-16)/3;
    const controls=[['undo','Undo','left',q.locked||!a.length],['clear','Clear','loop',q.locked||!a.length],['finish','Done','check',false]];
    controls.forEach(([id,title,ic,off],j)=>button(c,g,'cc.'+id,dx+(width3+8)*j,by,width3,bh,title,j===2?'lime':'navy',ic,m?16.8:18.3,off))
 }
 return {start,end,update,click,panel,map}
})();

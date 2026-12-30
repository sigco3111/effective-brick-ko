'use strict';
// The growth curve has lost a brick. No bitmaps or system fonts are used.
// Letter outlines from the bundled Instrument Sans Bold, SIL OFL 1.1.
((root)=>{
 const glyphs={
 "E":[ 626, 50, 586, "M50 720L50 0L204 0L204 720ZM122 720L122 602L586 602L586 720ZM122 410L122 294L551 294L551 410ZM122 118L122 0L574 0L574 118Z"],
 "f":[ 378, 14, 364, "M99 720L99 176Q99 84 149 37Q199 -10 297 -10Q318 -10 333.5 -8Q349 -6 364 -1L364 114Q357 111 347 109.5Q337 108 323 108Q285 108 267 126Q249 144 249 178L249 720ZM14 324L14 210L353 210L353 324Z"],
 "e":[ 574, 20, 554, "M300 730Q215 730 152 696.5Q89 663 54.5 603Q20 543 20 465Q20 386 54.5 326.5Q89 267 151 233.5Q213 200 295 200Q374 200 432 232Q490 264 522 321Q554 378 554 455Q554 471 553 484.5Q552 498 550 510L108 510L108 411L429 411L403 429Q403 367 373.5 337.5Q344 308 293 308Q234 308 201.5 348Q169 388 169 468Q169 546 201.5 584Q234 622 299 622Q335 622 361 610Q387 598 400 571L541 571Q516 645 455.5 687.5Q395 730 300 730Z"],
 "c":[ 562, 20, 544, "M291 730Q211 730 150 696Q89 662 54.5 602Q20 542 20 465Q20 388 54.5 328Q89 268 150 234Q211 200 291 200Q358 200 411.5 224.5Q465 249 499.5 292Q534 335 544 393L399 393Q388 356 359.5 337Q331 318 293 318Q257 318 230.5 336Q204 354 190 387Q176 420 176 465Q176 510 190 543Q204 576 230.5 594Q257 612 293 612Q331 612 359.5 593Q388 574 399 537L544 537Q534 595 499.5 638Q465 681 411.5 705.5Q358 730 291 730Z"],
 "t":[ 421, 14, 391, "M302 731Q204 731 156.5 683.5Q109 636 109 539L109 96L259 40L259 544Q259 578 278 595Q297 612 337 612Q352 612 365 609Q378 606 391 602L391 716Q378 723 354.5 727Q331 731 302 731ZM14 324L14 210L391 210L391 324Z"],
 "i":[ 270, 55, 215, "M60 720L60 210L210 210L210 720ZM55 142L55 -20L215 -20L215 142Z"],
 "v":[ 543, -2, 545, "M199 720L-2 210L159 210L316 686L232 686L388 210L545 210L344 720Z"],
 "B":[ 649, 50, 619, "M176 720L176 610L362 610Q412 610 437.5 582.5Q463 555 463 506Q463 456 435.5 427Q408 398 357 398L176 398L176 288L349 288Q396 288 420.5 265.5Q445 243 445 199Q445 155 421.5 132.5Q398 110 352 110L176 110L176 0L385 0Q481 0 540 49Q599 98 599 182Q599 235 574 273Q549 311 507 331Q465 351 413 351L418 330Q474 330 519.5 354Q565 378 592 421.5Q619 465 619 524Q619 583 591.5 627.5Q564 672 514.5 696Q465 720 398 720ZM50 720L50 0L204 0L204 720Z"],
 "r":[ 398, 60, 386, "M60 720L60 210L207 210L207 330L210 330L210 720ZM210 454L197 333Q215 268 256 234Q297 200 358 200Q377 200 386 204L386 344Q381 342 372 341.5Q363 341 350 341Q278 341 244 366.5Q210 392 210 454Z"],
 "k":[ 569, 60, 565, "M60 720L60 0L210 0L210 720ZM387 720L175 455L382 210L555 210L312 478L319 431L565 720Z"],
 "b":[ 628, 60, 604, "M371 730Q298 730 252.5 696Q207 662 199 603L207 602L207 720L60 720L60 0L210 0L210 323L201 321Q212 265 259.5 232.5Q307 200 379 200Q448 200 498.5 232.5Q549 265 576.5 324Q604 383 604 463Q604 544 575 604Q546 664 494 697Q442 730 371 730ZM329 610Q382 610 415 572Q448 534 448 464Q448 394 414.5 357Q381 320 327 320Q275 320 241.5 357.5Q208 395 208 465Q208 535 241.5 572.5Q275 610 329 610Z"],
 "/":[ 445, 25, 420, "M25 800L290 -50L420 -50L155 800Z"]
};
 const ink='#090a0c',white='#ffffff',grey='#d5dae0',red='#ff5634',top='#ffab65',edge='#bf3020';
 const op={M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo',Z:'closePath'};
 const parse=d=>d.match(/[MLCQZ][^MLCQZ]*/g).map(s=>[s[0],...s.slice(1).trim().split(/ +/).filter(Boolean).map(Number)]);
 const round=n=>Math.round(n*1000)/1000;
 const box=(x,y,w,h)=>'M'+[x,y].join(' ')+'L'+[x+w,y].join(' ')+'L'+[x+w,y+h].join(' ')+'L'+[x,y+h].join(' ')+'Z';
 function oval(x,y,u,v){
    const a=.552285*u,b=.552285*v;
    return 'M'+[x-u,y].join(' ')+'C'+[x-u,y-b,x-a,y-v,x,y-v].join(' ')+'C'+[x+a,y-v,x+u,y-b,x+u,y].join(' ')+'C'+[x+u,y+b,x+a,y+v,x,y+v].join(' ')+'C'+[x-a,y+v,x-u,y+b,x-u,y].join(' ')+'Z'
 }
 function piece(dst,d,col,transform){
    const points=parse(d);
    for(const item of points){
       for(let k=1;k<item.length;k+=2){
          const a=transform(item[k],item[k+1]);item[k]=round(a[0]);item[k+1]=round(a[1])
       }
    }
    dst.push({points,col})
 }
 // Slice a single cubic at the mortar lines, so the courses meet the growth
 // curve exactly. Both the face and the gaps work on a transparent canvas.
 function course(lo,hi,xmax){
    const x=[2,67,114,114],y=[139,139,114,29];
    const f=(p,t,u=1-t)=>u*u*u*p[0]+3*u*u*t*p[1]+3*u*t*t*p[2]+t*t*t*p[3];
    const tangent=(p,t,u=1-t)=>u*u*(p[1]-p[0])+2*u*t*(p[2]-p[1])+t*t*(p[3]-p[2]);
    function cut(n){
       let a=0,b=1;
       for(let j=0;j<20;j++){const m=(a+b)*.5;if(f(y,m)>n)a=m;else b=m}
       return (a+b)*.5
    }
    const a=cut(lo),b=cut(hi),p=f(x,a),q=f(x,b);
    if(q>=xmax)return '';
    return 'M'+[xmax,lo].join(' ')+'L'+[p,lo].join(' ')+'C'+[
       p+tangent(x,a)*(b-a),lo+tangent(y,a)*(b-a),
       q-tangent(x,b)*(b-a),hi-tangent(y,b)*(b-a),q,hi].join(' ')+'L'+[xmax,hi].join(' ')+'Z'
 }
 function symbol(dst,x,y,s,mini=false){
    const scale=s/144;
    const base=(u,v)=>[x+u*scale,y+v*scale];
    const paint=(d,col=white)=>piece(dst,d,col,base);
    // A square graph accelerates into a masonry ramp, then breaks its frame.
    const w=mini?8.75:5.2;
    paint(box(2,29,w,113)+box(2,29,62,w)+box(2,142-w,113,w)+box(115-w,52,w,90));
    if(mini)paint(course(139,53,114.9));
    if(!mini){
       paint(course(137.7,126,84)+box(87,126,23.9,11.7)+
          course(123,113,97.5)+box(100.5,113,9.8,10)+
          course(110,100,110.3)+course(97,87,110.3)+course(84,52,114.9));
       paint('M66 84L74 61L77.5 60L70 81ZM83 77L90 56L93.5 55L87 74ZM96 66L100.6 52L103.6 51L100.2 63Z');
       paint('M51 51L58.5 47L62.5 54L55 58ZM76 89L81 86.5L83.5 91.5L78.5 94ZM119 51L124.6 48.4L127.2 54L121.6 56.6Z',red)
    }
    const first=dst.length;
    const add=(d,col)=>piece(dst,d,col,(u,v)=>{
       const k=mini?1.093:1,cs=Math.cos(-.37)*k,sn=Math.sin(-.37)*k;
       return base(99+cs*u-sn*v,(mini?34:31)+sn*u+cs*v)
    });
    add('M-27 -10L-16 -19L33 -19L23 -9L-26 -8Z',top);
    add('M22 -10L33 -19L33 5L23 15L21 14Z',edge);
    add('M-27 -10L23 -10L23 15L-27 15Z',red);
    if(!mini)for(const u of [-13,2.8,18.6])add(oval(u,-14.46,5.4,2.31),'#8f2b20');
    if(!mini){
       for(const u of [-12,7]){
          add(oval(u,.05,5.4,6.2),white);
          add(oval(u+1.18,-1.43,2.85,3.68),ink)
       }
       add(oval(-2.2,8.8,2.82,3.31),ink)
    }else add(oval(-12,2,4.2,6.4)+oval(7,2,4.2,6.4),ink);
    return {first,last:dst.length,u:x+99*scale,v:y+31*scale}
 }
 function word(dst,str,x,y,h,mode){
    const k=h/720,start=x,tracking=-11;
    for(let i=0;i<str.length;i++){
       const ch=str[i];
       if(ch===' '){x+=h*.263;continue}
       const [width,left,right,d]=glyphs[ch];
       if(!i)x-=left*k;
       const active=ch==='E'||ch==='B',col=mode==='short'?(ch==='/'?red:white):active?white:grey;
       piece(dst,d,col,(u,v)=>[x+u*k,y+v*k]);
       if(active)piece(dst,box(left,775,right-left,53),col,(u,v)=>[x+u*k,y+v*k]);
       if(i===str.length-1)return x+k*right-start;
       const kern={Ef:-7,ff:2,fe:4,ec:3,ct:6,ti:6,iv:-3,ve:-4,Br:0,ri:4,ic:0,ck:0,'e/':53,'/b':26};
       x+=k*(width+tracking+(kern[ch+str[i+1]]||0))
    }
 }
 function lockup(kind){
    const parts=[];
    if(kind==='icon'||kind==='tiny'){symbol(parts,6,0,144,kind==='tiny');return {w:144,h:144,parts}}
    if(kind==='stack'){
       const brick=symbol(parts,0,0,144);
       const w=word(parts,'Effective',154,27.5,47);
       word(parts,'Brick',154,87.5,47);
       return {w:round(w+154),h:144,parts,brick}
    }
    const brick=symbol(parts,0,0,144);
    const short=kind==='short';
    const width=word(parts,short?'e/brick':'Effective Brick',153,short?29:31,short?99:87,kind);
    return {w:round(153+width),h:144,parts,brick}
 }
 const variants=Object.fromEntries(['wide','stack','short','icon','tiny'].map(name=>[name,lockup(name)]));
 // A brief hop for each successful build. Displacement is in design units.
 function launch(time){
    const arc=t=>t>0&&t<1?4*t*(1-t):0;
    return arc(time/.39)+.19*arc((time-.39)/.16)
 }
 function paint(c,a,x,y,k,jump=0){
    c.save();c.translate(x,y);c.scale(k,k);
    c.shadowColor='transparent';c.shadowBlur=0;
    const b=jump&&a.brick;
    for(let i=0;i<a.parts.length;i++){
       const {points,col}=a.parts[i];
       if(b&&i===b.first){
          c.save();c.translate(b.u+jump*7,b.v-jump*12);
          c.rotate(-jump*.21);c.translate(-b.u,-b.v)
       }
       c.beginPath();
       for(const [f,...p] of points)c[op[f]](...p);
       c.fillStyle=col;c.fill();
       if(b&&i+1===b.last)c.restore()
    }
    c.restore()
 }
 function mark(c,x,y,size){paint(c,variants[size<28?'tiny':'icon'],x,y,size/144)}
 function logo(c,x,y,size=1,kind='wide',jump=0){
    const a=variants[kind],k=232*size/a.w;
    paint(c,a,x,y-a.h*k*.5,k,jump)
 }
 function svg(kind='wide',pad=0,bg='',rounding=0){
    const {w,h,parts}=variants[kind],W=round(w+pad*2),H=round(h+pad*2);
    const base=bg?'<rect x="'+(-pad)+'" y="'+(-pad)+'" width="'+W+'" height="'+H+'" rx="'+rounding+'" fill="'+bg+'"/>':'';
    const paths=parts.map(({points,col})=>'<path fill="'+col+'" d="'+points.map(([f,...p])=>f+p.join(' ')).join('')+'"/>').join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[-pad,-pad,W,H].join(' ')+'" width="'+Math.round(W*3)+'" height="'+Math.round(H*3)+'" role="img" aria-label="Effective Brick"><title>Effective Brick</title>'+base+paths+'</svg>'
 }
 const brand={mark,logo,svg,variants,paint,launch,ink};
 if(typeof module==='object'&&module.exports)module.exports=brand;
 if(root.Sky)root.Sky.brand=brand;
})(globalThis);


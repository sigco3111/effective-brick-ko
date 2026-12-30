'use strict';
// Validate the master paths, public SVGs and the in-game logo at phone size.
const strict=require('node:assert/strict'),E=require('../render/env.cjs');
const {loadImage}=require('@napi-rs/canvas'),S=E.Sky,G=S.game,B=S.brand;
const fs=E.fs,names={wide:['Logo',3],stack:['Stacked',5],short:['Short',5],icon:['Mark',2]};
const file=name=>E.path.join(E.root,'dist','Effective-Brick-'+name);
function render(kind,scale=1,jump=0){
 const a=B.variants[kind],w=Math.ceil(a.w*scale),h=Math.ceil(a.h*scale);
 const {c,img}=E.init(w,h);
 B.paint(c,a,0,0,scale,jump);
 return Buffer.from(img.data());
}
function pixelDiff(a,b){
 strict.equal(a.length,b.length);
 let n=0;
 for(let i=0;i<a.length;i++)n+=Math.abs(a[i]-b[i]);
 return n/a.length
}
async function test(){
 const paths={M:2,L:2,C:6,Q:4,Z:0};
 for(const [kind,a] of Object.entries(B.variants)){
    for(const {points,col} of a.parts){
       strict.match(col,/^#[a-f0-9]{6}$/);
       for(const [op,...p] of points){
          strict.equal(p.length,paths[op]);
          for(let i=0;i<p.length;i++)strict.ok(p[i]>=0&&p[i]<=(i%2?a.h:a.w)+.001,kind+' coordinate '+p[i])
       }
    }
    const [name,pad]=names[kind]||['tiny',6];
    const svg=B.svg(kind,pad);
    if(kind!=='tiny')strict.equal(fs.readFileSync(file(name+'.svg'),'utf8').trim(),svg);
    strict.doesNotMatch(svg,/<(?:text|script|image)\b|(?:href|url)\s*[=(]/i);
    // Rasterize the paths two ways, allowing antialiasing at fractional edges.
    const logo=await loadImage(Buffer.from(svg)),w=logo.width,h=logo.height;
    const source=E.init(w,h),dest=E.init(w,h);
    source.c.fillStyle=dest.c.fillStyle=B.ink;
    source.c.fillRect(0,0,w,h);dest.c.fillRect(0,0,w,h);
    source.c.drawImage(logo,0,0);
    const k=Math.min(w/(a.w+2*pad),h/(a.h+2*pad));
    B.paint(dest.c,a,(w-a.w*k)/2,(h-a.h*k)/2,k);
    const diff=pixelDiff(source.img.data(),dest.img.data());
    strict.ok(diff<2.5,kind+' diverged from its public SVG, mean channel error '+diff);
    console.log(kind+' matches. Mean channel error '+diff.toFixed(3));
    if(a.brick){
       const still=render(kind);
       strict.ok(pixelDiff(still,render(kind,1,B.launch(.195)))>0);
       strict.equal(pixelDiff(still,render(kind,1,B.launch(.56))),0)
    }
 }
 const html=fs.readFileSync(E.path.join(E.root,'dist','Effective-Brick.html'),'utf8');
 // Compare both embedded PNGs pixel for pixel with the matching HUD art.
 for(const [w,h,regex] of [
    [64,64,/<link rel="icon" href="data:image\/png;base64,([^"]+)"/],
    [237,66,/<img width="237" height="66" alt="Effective Brick" src="data:image\/png;base64,([^"]+)"/]
 ]){
    const match=html.match(regex);strict.ok(match,'Embedded logo '+w);
    const png=await loadImage(Buffer.from(match[1],'base64'));
    strict.equal(png.width,w);strict.equal(png.height,h);
    const source=E.init(w,h),dest=E.init(w,h);
    source.c.drawImage(png,0,0);
    if(w===64)dest.c.drawImage(S.badge.icon(),2,0);
    else S.badge.logotype(dest.c,0,0,w);
    strict.equal(pixelDiff(source.img.data(),dest.img.data()),0,'Pixel art mismatch '+w)
 }
 for(const [w,h] of [[320,568],[390,844],[430,932],[750,790],[812,375],[1280,720],[1920,1080]]){
    const {c}=E.init(w,h),g=G.make();
    const update=t=>{
       c.clearRect(0,0,w,h);
       G.draw(c,g,w,h,t);
       const l=g.l,k=l.k;
       const end=(l.mobile?g.hits.find(q=>q.id==='meetDots').x-8:l.pad+271)*k;
       const a=c.getImageData(Math.ceil((l.pad+1)*k),0,Math.floor(end-l.pad*k-2),Math.floor((l.mobile?59:74)*k)).data;
       return Buffer.from(a)
    };
    const start=update(1);
    strict.ok(G.perform(g,'build'));
    const active=update(1.195);
    strict.ok(pixelDiff(start,active)>.01,'Build hop at '+w);
    g.still=true;
    const reduced=update(1.22);
    strict.ok(pixelDiff(start,reduced)<.025,'Reduced motion at '+w+', diff '+pixelDiff(start,reduced));
 }
 console.log('Seven HUD sizes passed. The brick rests in reduced motion.')
}
test().catch(err=>{console.error(err);process.exitCode=1});


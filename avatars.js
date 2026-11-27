/* AvatarArt: cartoon riders Miles, Jack, Isaiah. Plain ES2020, no deps. */
(()=>{
'use strict';
const TAU=Math.PI*2,PK=2.4,cache=new Map();
const SP={
Isaiah:{skin:['#fde9dc','#f4cdb4','#d39a80'],line:'#9a604c',hair:['#6e4a33','#3b2519','#22140c'],eye:'#4b2c1a',brow:'#2c190f',
rx:10.7,ry:13,ey:0,es:4.3,er:2.8,my:6.6,mw:5.2,open:.74,teeth:1.9,cheek:.12,ph:0},
Jack:{skin:['#ffe8d9','#f7d0b7','#d99b82'],line:'#a0634e',hair:['#d6ae7a','#a8784a','#6c4b2c'],eye:'#6a8ba8',brow:'#94704c',
rx:12,ry:11.8,ey:.7,es:4.4,er:2.6,my:5.8,mw:4.3,open:.42,teeth:1.3,cheek:.45,ph:1.3},
Miles:{skin:['#fff2e9','#fcdccb','#e3aa94'],line:'#b07662',hair:['#f8dcab','#e3ad74','#b77a45'],eye:'#7b98b0',brow:'#cf9f72',
rx:12.4,ry:11.4,ey:1.7,es:4.6,er:2.85,my:6.5,mw:3,open:0,teeth:1,cheek:.55,ph:2.6}
};
const BY_STYLE={curly:'Miles',spiky:'Jack',short:'Isaiah'};
const el=(g,x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);};
const circ=(g,l)=>{for(const[x,y,r]of l){g.moveTo(x+r,y);g.arc(x,y,r,0,TAU);}};
const stops=(q,cs)=>{cs.forEach((c,i)=>q.addColorStop(i/(cs.length-1),c));return q;};
const lin=(g,x0,y0,x1,y1,cs)=>stops(g.createLinearGradient(x0,y0,x1,y1),cs);
const rad=(g,x,y,r,cs)=>stops(g.createRadialGradient(x,y,r*.05,x,y,r),cs);
// Outline only on the outside: wide stroke first, then the fill covers its inner half.
const fo=(g,fill,line,w)=>{g.lineJoin=g.lineCap='round';if(line){g.strokeStyle=line;g.lineWidth=w*2;g.stroke();}g.fillStyle=fill;g.fill();};
const st=(g,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke();};
const shade=(g,x,y,r)=>{g.fillStyle=rad(g,x,y,r,['rgba(255,250,235,.28)','rgba(255,250,235,0)','rgba(30,10,20,.22)']);g.fillRect(-40,-40,80,80);};
// Soft contact shadow under the fringe (shadow units are device pixels, so scale by the sprite resolution).
let RES=1;
const sh=(g,on)=>{g.shadowColor=on?'rgba(70,25,15,.3)':'transparent';g.shadowBlur=on?RES*1.2:0;g.shadowOffsetY=on?RES*.9:0;};
const tips=(g,T,dx,up)=>{for(const[x,y]of T){g.quadraticCurveTo(x+dx,y-.4,x,y);g.lineTo(x+dx*.9,y-up);}};
function torsoPath(g,hw,D){
g.beginPath();g.moveTo(-5,2.5);g.lineTo(5,2.5);g.bezierCurveTo(hw*.75,2.6,hw,5,hw,12);
if(D){g.lineTo(hw+1,22);g.lineTo(-hw-1,22);}
else{g.lineTo(hw,19);g.bezierCurveTo(hw,26.5,8,29,0,29);g.bezierCurveTo(-8,29,-hw,26.5,-hw,19);}
g.lineTo(-hw,12);g.bezierCurveTo(-hw,5,-hw*.75,2.6,-5,2.5);g.closePath();
}
const motif=(g,l,c)=>{g.beginPath();for(const[x,y,r]of l)circ(g,[[x,y,r],[x-r*.9,y-r*.9,r*.55],[x+r*.9,y-r*.9,r*.55]]);g.fillStyle=c;g.fill();};
const MOT=[[-9.5,9,1],[6.5,7.5,1],[-3,15,1.1],[10,15.5,1],[-11,21,1],[3,22,1.1],[-5,27,1],[12,24,1],[9,29,.9]];
const OUT={
Isaiah(g,D,hw,p){
if(!p){
fo(g,lin(g,-10,0,10,26,['#f1e6cc','#e3d3b0','#c9b48c']),'#8d7a5a',D?.45:.7);
g.save();g.clip();g.beginPath();
for(const x of D?[-14,-8.6,-3,3,8.6,14]:[-9,-3.2,3.2,9])for(let y=7;y<31;y+=2.6){g.moveTo(x-1.3,y);g.quadraticCurveTo(x+1.5,y+1.3,x-1.3,y+2.6);g.moveTo(x+1.3,y+1.3);g.quadraticCurveTo(x-1.5,y+2.6,x+1.3,y+3.9);}
st(g,'rgba(120,96,60,.5)',D?.4:.55);
if(D){g.beginPath();for(let x=-17;x<=17;x+=2.85){g.moveTo(x,6);g.lineTo(x,22);}st(g,'rgba(150,125,85,.18)',.35);}
shade(g,-8,2,30);g.restore();return;
}
g.beginPath();g.moveTo(-4.6,2.6);g.lineTo(4.6,2.6);g.lineTo(0,11.5);g.closePath();fo(g,'#f8f6ef',null);
for(const s of[-1,1]){g.beginPath();g.moveTo(s*4.6,2.2);g.lineTo(s*.3,4.4);g.lineTo(s*3.4,7);g.closePath();fo(g,'#ffffff','#9a9890',.35);}
for(const s of[1,-1]){
g.beginPath();g.moveTo(s*8,2.6);g.quadraticCurveTo(s*7.6,9.4,-s*.9,13.4);g.lineTo(-s*1.6,10.6);g.quadraticCurveTo(s*3.8,7.6,s*4.3,2.9);g.closePath();
fo(g,lin(g,s*8,2,0,13,['#f6ecd6','#e0cfab']),'#8d7a5a',D?.4:.55);
if(D){g.beginPath();for(let k=1;k<4;k++){g.moveTo(s*(8-k*1),3.5);g.quadraticCurveTo(s*(7.6-k*1.2),9,-s*(.9-k*.5),12.6-k*.7);}st(g,'rgba(130,105,70,.35)',.3);}
}
el(g,-3.3,9.3,1.25,1.25);fo(g,rad(g,-3.7,8.9,1.4,['#7a5a44','#3b281c']),'#21150e',.3);
},
Jack(g,D,hw,p){
const lw=D?.45:.7;
if(!p){
fo(g,lin(g,-8,2,6,18,['#9a3446','#7a2335','#5e1828']),'#3b0f1a',lw);
g.save();g.clip();g.fillStyle='#2b2a30';g.fillRect(-30,16.5,60,20);
for(const s of[-1,1]){g.beginPath();g.moveTo(s*(hw+2),7.5);g.quadraticCurveTo(s*(hw-4.4),9.5,s*(hw-4.8),31);g.lineTo(s*(hw+3),31);g.closePath();g.fill();}
g.beginPath();g.moveTo(-6.6,15.6);g.lineTo(6.6,15.6);g.lineTo(7.6,24.8);g.lineTo(-7.6,24.8);g.closePath();fo(g,lin(g,0,15,0,25,['#b9b9bd','#9c9ca2']),'#5c5c62',lw*.7);
if(!D){g.fillStyle='#2b2a30';g.fillRect(-30,26.6,60,4);}
g.fillStyle='#a5a5ab';g.fillRect(-1.25,3,2.5,10.5);g.fillStyle='#7a7a80';g.fillRect(-.25,3,.5,10.5);
shade(g,-8,2,30);g.restore();return;
}
for(const s of[-1,1]){g.beginPath();g.moveTo(s*9.4,3);g.quadraticCurveTo(s*6.5,7.6,s*1.3,6.6);g.lineTo(s*1.3,3.6);g.quadraticCurveTo(s*5,4.2,s*6,1.2);g.closePath();fo(g,lin(g,0,1,0,8,['#45444b','#26252b']),'#151418',lw*.8);}
g.fillStyle='#c9c9cf';g.fillRect(-.8,3.4,1.6,2.6);
},
Miles(g,D,hw,p){
const lw=D?.45:.7;
if(!p){
fo(g,lin(g,-8,2,6,26,['#a06c48','#87573a','#6a422a']),'#3a2318',lw);
g.save();g.clip();motif(g,MOT,'#2c1c14');g.beginPath();g.moveTo(0,5);g.lineTo(0,30);st(g,'#3a2519',.6);
shade(g,-8,2,30);g.restore();return;
}
for(const s of[-1,1]){g.beginPath();g.moveTo(s*10,3);g.quadraticCurveTo(s*6.4,8,s*.6,6.4);g.lineTo(s*.6,3.8);g.quadraticCurveTo(s*5,4.4,s*6.4,1);g.closePath();fo(g,'#8f5d3d','#3a2318',lw*.8);}
}
};
const MC=[[-9.2,-9.4,4.3],[-4.8,-12.6,4.6],[0,-13.6,4.7],[4.8,-12.6,4.6],[9.2,-9.4,4.3],[-12.4,-4,4],[-13.4,1.4,3.8],[-12.4,6.2,3],[-11.2,9.6,2.3],[12.4,-4,4],[13.4,1.4,3.8],[12.4,6.2,3],[11.2,9.6,2.3]];
const MF=[[-8.4,-7.4,2.7],[-4.6,-10.2,2.7],[-.6,-11.2,2.6],[3.8,-10.6,2.7],[8,-8.2,2.6]];
const curls=(g,l,c,D)=>{
g.beginPath();circ(g,l);fo(g,lin(g,-10,-16,8,8,c.hair),c.hair[2],D?.4:.6);sh(g,0);
g.beginPath();for(const[x,y,r]of l){g.moveTo(x+r*.55,y+r*.1);g.arc(x,y,r*.5,0,Math.PI*(D?1.3:1.1));}st(g,c.hair[2],D?.32:.5);
if(D){g.beginPath();for(const[x,y,r]of l){g.moveTo(x-r*.7,y-r*.3);g.arc(x,y,r*.75,Math.PI*1.1,Math.PI*1.45);}st(g,'rgba(255,240,205,.8)',.45);}
};
const HAIR={
Isaiah:[(g,c,D)=>{
g.beginPath();g.moveTo(-11.4,0);g.bezierCurveTo(-13.5,-12,-7,-18,1,-17.6);g.bezierCurveTo(9.5,-17.4,14,-11,11.6,0);g.closePath();
circ(g,[[-8.4,-13.4,3.4],[-3.4,-16,3.4],[2.6,-16.6,3.3],[7.8,-14.4,3.2],[10.6,-9.6,2.8]]);
fo(g,lin(g,-8,-20,6,0,c.hair),c.hair[2],D?.4:.6);
},(g,c,D)=>{
g.beginPath();g.moveTo(11.9,-1.5);g.lineTo(11.7,-9);g.quadraticCurveTo(8,-16,0,-15.6);g.quadraticCurveTo(-8,-15,-11.7,-8);g.lineTo(-11.4,-2);
tips(g,[[-10,-3.4],[-6.8,-5.8],[-3.4,-6.8],[0,-8.2],[3.4,-7.6],[6.8,-9.2],[9.8,-6.6],[11.9,-1.5]],1.9,2.6);
g.closePath();sh(g,1);fo(g,lin(g,-6,-17,4,-3,c.hair),c.hair[2],D?.4:.6);sh(g,0);
g.beginPath();for(const[x0,x1,y1]of D?[[6,-1,-9],[4,-5,-7.5],[8,3,-9.5],[2,-8.5,-5],[9.5,7,-8],[0,-2.2,-10]]:[[6,-3,-8.5],[9,3,-9.5]]){g.moveTo(x0,-15.4);g.quadraticCurveTo(x1+3,-12.6,x1,y1);}
st(g,'rgba(150,105,75,.7)',D?.3:.55);
if(D){g.beginPath();for(const[x0,x1]of[[3,-4],[7,1],[-2,-9]]){g.moveTo(x0,-14);g.quadraticCurveTo(x1+2.5,-11,x1,-7.6);}st(g,c.hair[2],.35);}
}],
Jack:[(g,c,D)=>{
g.beginPath();g.moveTo(-12.4,-1);g.bezierCurveTo(-13.2,-9,-9,-13.8,0,-13.8);g.bezierCurveTo(9,-13.8,13.2,-9,12.4,-1);g.closePath();
fo(g,lin(g,-8,-16,6,0,c.hair),c.hair[2],D?.4:.6);
},(g,c,D)=>{
const T=[[-11.6,-13.4],[-8.8,-17.4],[-5.2,-19.8],[-1.4,-21.2],[2.6,-20.6],[6.2,-18.8],[9.6,-15.8],[12.6,-10.8]];
g.beginPath();g.moveTo(-11.6,-7);
for(const[x,y]of T){g.quadraticCurveTo(x-2.4,y+3.4,x,y);g.quadraticCurveTo(x+.2,y+2.6,x+1.5,-14.4+Math.abs(x)*.22);}
g.lineTo(12.4,-5);g.lineTo(12.3,-2);g.lineTo(11.8,-6);
tips(g,[[10.2,-7.4],[7,-9.4],[3.4,-10.4],[-.4,-10.8],[-4.2,-10.3],[-7.6,-9.2],[-10.6,-6.8],[-12.3,-2]],-1.6,1.6);
g.closePath();sh(g,1);fo(g,lin(g,-6,-25,4,-4,c.hair),c.hair[2],D?.4:.6);sh(g,0);
g.beginPath();for(const[x,y]of D?T.slice(1,7):T.slice(2,6)){g.moveTo(x*.7,-11.5);g.quadraticCurveTo(x*.95-.4,(y-12)/2,x-.2,y+2.2);}
st(g,c.hair[0],D?.3:.55);
if(D){g.beginPath();for(const[x,y]of T.slice(1,7)){g.moveTo(x*.7+1.1,-11.8);g.quadraticCurveTo(x+.4,(y-12)/2,x+.7,y+3.4);}st(g,c.hair[2],.35);}
}],
Miles:[(g,c,D)=>curls(g,MC,c,D),(g,c,D)=>{sh(g,1);curls(g,MF,c,D);sh(g,0);}]
};
function face(g,n,c,D,bq,mq){
const lw=D?.42:.7,L=c.line,S=c.skin;
for(const s of[-1,1]){el(g,s*(c.rx-.2),c.ey+1.4,2.3,3.1,s*.2);fo(g,S[1],L,lw);if(D){g.beginPath();g.arc(s*(c.rx-.1),c.ey+1.4,1.2,s<0?-1.2:Math.PI*.35,s<0?1.8:Math.PI*1.3);st(g,S[2],.5);}}
el(g,0,0,c.rx,c.ry);fo(g,rad(g,-c.rx*.35,-c.ry*.4,c.ry*1.55,[S[0],S[1],S[1],S[2]]),L,lw);
if(c.cheek)for(const s of[-1,1]){el(g,s*6.9,c.my-2.4,3.3,2.5);g.fillStyle=rad(g,s*6.9,c.my-2.4,3.4,[`rgba(250,110,115,${c.cheek})`,'rgba(250,110,115,0)']);g.fill();}
for(const s of[-1,1]){
const x=s*c.es,y=c.ey,r=c.er;
g.beginPath();g.moveTo(x-s*2.2*(n==='Isaiah'?1:.9),y-r-1.4);g.quadraticCurveTo(x+s*.4,y-r-(n==='Isaiah'?3.2:2.5),x+s*2.8,y-r-1);
st(g,c.brow,n==='Isaiah'?(D?1.15:1.35):D?.7:.75);
if(bq>1){g.beginPath();g.moveTo(x-r*.85,y);g.quadraticCurveTo(x,y+r*.7,x+r*.85,y);st(g,'#3a2420',D?.55:.75);continue;}
const o=bq?.45:1,ry=r*o;
el(g,x,y,r*.84,ry);g.fillStyle='#fff';g.fill();g.save();g.clip();
el(g,x+s*.15,y+.25,r*.6,r*.62);g.fillStyle=rad(g,x,y+.8,r*.7,[c.eye,c.eye,'#1f2a36']);g.fill();
el(g,x+s*.15,y+.3,r*.3,r*.3);g.fillStyle='#16100e';g.fill();
el(g,x-r*.22,y-r*.3,r*.22,r*.22);g.fillStyle='#fff';g.fill();
if(D){el(g,x+r*.3,y+r*.3,r*.1,r*.1);g.fill();}
g.restore();
g.beginPath();g.ellipse(x,y,r*.84,ry,0,Math.PI*1.02,Math.PI*1.98);st(g,'#2e1c18',D?.55:.75);
if(D){el(g,x,y,r*.84,ry);st(g,'rgba(120,70,60,.35)',.25);}
}
const ny=(c.ey+c.my)/2+.4;
g.beginPath();g.arc(0,ny,D?1.3:1.1,.2*Math.PI,.8*Math.PI);st(g,S[2],D?.55:.7);
if(D){el(g,-.4,ny-.6,.6,.45);g.fillStyle='rgba(255,255,255,.5)';g.fill();}
const m=c.open+(1-c.open)*mq/3,top=c.my-1,w=c.mw*(1+.25*m)+mq*.25,h=.5+m*3.6;
if(m<.05){g.beginPath();g.moveTo(-w,top);g.quadraticCurveTo(0,top+2.6,w,top);st(g,'#93453f',D?.6:.85);return;}
g.beginPath();g.moveTo(-w,top);g.quadraticCurveTo(0,top+1.3,w,top);g.bezierCurveTo(w*.8,top+h*1.3,-w*.8,top+h*1.3,-w,top);g.closePath();
g.fillStyle='#6a1f28';g.fill();g.save();g.clip();
el(g,0,top+h*1.05,w*.55,h*.45);g.fillStyle='#e06c76';g.fill();
const tb=top+.6+c.teeth*Math.min(1,.5+m);g.fillStyle='#fffaf2';g.fillRect(-w,top-1,w*2,tb-top+1);
if(n==='Isaiah'){g.fillRect(-w*.6,top+h*1.1-.9,w*1.2,2);g.beginPath();g.moveTo(.35,top);g.lineTo(.35,top+2.6);st(g,'#7a3a38',D?.4:.5);}
if(D){g.beginPath();for(const x of[-2.6,-1.3,1.6,3]){g.moveTo(x*w/4.5,top+.4);g.lineTo(x*w/4.5,tb-.2);}st(g,'rgba(170,140,130,.6)',.22);}
g.restore();g.beginPath();g.moveTo(-w,top);g.quadraticCurveTo(0,top+1.3,w,top);g.bezierCurveTo(w*.8,top+h*1.3,-w*.8,top+h*1.3,-w,top);st(g,'#8a3a36',D?.45:.6);
}
function paint(g,n,D,bq,mq){
const c=SP[n],hw=D?18:14,lw=D?.45:.7,H=HAIR[n];
if(n==='Miles'){
g.save();g.translate(0,-5);
for(const s of[-1,1]){el(g,s*11.2,-14.4,5.2,5.2);fo(g,rad(g,s*11.2-1.5,-16,6,['#4a3a32','#211611']),'#120b08',lw);}
el(g,0,-1.4,15.6,15.2);fo(g,lin(g,-10,-16,8,10,['#a06c48','#87573a','#6a422a']),'#3a2318',lw);
g.save();g.clip();motif(g,[[-12.5,-8,1],[12.8,-5,1],[-7,-14.6,.9],[7.5,-14.2,.9]],'#2c1c14');g.restore();
el(g,0,.4,13.7,13.2);g.fillStyle='#4a2e22';g.fill();g.restore();
}
torsoPath(g,hw,D);OUT[n](g,D,hw,0);
g.beginPath();g.moveTo(-3.4,-2);g.lineTo(3.4,-2);g.lineTo(3.4,4.2);g.quadraticCurveTo(0,6,-3.4,4.2);g.closePath();fo(g,lin(g,0,-1,0,5,[c.skin[2],c.skin[1]]),c.line,lw*.7);
OUT[n](g,D,hw,1);
g.save();g.translate(0,-5);H[0](g,c,D);face(g,n,c,D,bq,mq);H[1](g,c,D);g.restore();
}
const BOX=[-22,-32,44,63],PBOX=[-22,-32,44,55];
const mk=(w,h)=>{if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}return typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):null;};
const resolve=n=>typeof n==='string'?(SP[n]?n:null):n?(SP[n.name]?n.name:BY_STYLE[n.style]||null):null;
function render(ctx,x,y,name,scale,opts,D){
const n=resolve(name);if(!n||!ctx)return false;
const o=opts||{},c=SP[n],k=(scale||1)*(D?PK:1),B=D?PBOX:BOX;
const T=ctx.getTransform?ctx.getTransform():null,dev=T?Math.hypot(T.a,T.b)||1:1;
const res=Math.max(.5,Math.min(16,Math.round(k*dev*4)/4));
let blink=o.blink;if(blink==null&&o.t !=null)blink=(o.t+c.ph)% 3.7<.13?1:0;
const bq=blink>.75?2:blink>.3?1:0,mq=Math.round(Math.max(0,Math.min(1,o.mouth||0))*3);
const key=`${n}|${D ? 1 : 0}|${res}|${bq}|${mq}`;
let cv=cache.get(key);
if(!cv){
cv=mk(Math.ceil(B[2]*res),Math.ceil(B[3]*res));if(!cv)return false;
const g=cv.getContext('2d');RES=res;g.setTransform(res,0,0,res,-B[0]*res,-B[1]*res);paint(g,n,D,bq,mq);
if(cache.size>240)cache.clear();cache.set(key,cv);
}
ctx.save();ctx.drawImage(cv,x+B[0]*k,y+(B[1]+(D?5:0))*k,cv.width/res*k,cv.height/res*k);ctx.restore();
return true;
}
const api={
names:Object.keys(SP),
draw:(ctx,x,y,name,scale=1,opts)=>render(ctx,x,y,name,scale,opts,false),
portrait:(ctx,x,y,name,scale=1,opts)=>render(ctx,x,y,name,scale,opts,true),
clearCache:()=>cache.clear()
};
(typeof window!=='undefined'?window:globalThis).AvatarArt=api;
})();

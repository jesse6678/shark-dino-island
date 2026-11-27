/* BuddyArt: goofy cartoon people and silly zombies for Shark & Dino Island. Plain ES2020, no deps.
parts()returns dino-style{sp,body,still,legs}sprites so the game's own bruises, stars and poof work. */
(()=>{
'use strict';
const TAU=Math.PI*2,OL='#3b2347',cache=new Map();
let g=null;// context of the sprite being painted
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>'#'+hex(a).map((v,i)=>Math.round(v+(hex(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
const el=(x,y,rx,ry,r=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,r,0,TAU);};
const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);};
const poly=(pts)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();};
// Fill the current path (or SVG path string d) with a soft top-light gradient plus a cartoon outline.
const fill=(c,y0=-50,y1=20,w=1.3,p)=>{
const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,mix(c,'#ffffff',.3));q.addColorStop(1,mix(c,'#2a1840',.18));
g.fillStyle=q;p?g.fill(p):g.fill();if(w){g.strokeStyle=OL;g.lineWidth=w;p?g.stroke(p):g.stroke();}
};
const sv=d=>new Path2D(d);
const dot=(x,y,r,c)=>{el(x,y,r,r);g.fillStyle=c;g.fill();};
const line=(c,w,pts)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke();};
function sprite(key,[x0,y0,w,h],res,draw){
const k=key+'@'+res;
let s=cache.get(k);
if(!s){
if(cache.size>900)cache.clear();
const c=document.createElement('canvas');
c.width=Math.max(1,Math.ceil(w*res));c.height=Math.max(1,Math.ceil(h*res));
g=c.getContext('2d');
g.setTransform(res,0,0,res,-x0*res,-y0*res);g.lineJoin=g.lineCap='round';
draw();g=null;s={c,x0,y0,w,h};cache.set(k,s);
}
return s;
}
// ---------- faces ----------
function spiral(x,y,r){g.beginPath();for(let a=0;a<12.6;a+=.45){const k=r*a/12.6;g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}g.strokeStyle=OL;g.lineWidth=.9;g.stroke();}
function eye(x,y,r,mood,px=.3,py=-.15){
el(x,y,r,r*1.12);g.fillStyle='#fff';g.fill();g.strokeStyle=OL;g.lineWidth=1;g.stroke();
if(mood===2)return spiral(x,y,r*.85);
const p=mood?r*.32:r*.52;
dot(x+px*r,y+py*r,p,'#2b1f33');dot(x+(px-.2)*r,y+(py-.25)*r,p*.38,'#fff');
}
function mouth(x,y,w,mood,lop=0){
g.strokeStyle=OL;g.lineWidth=1.1;
if(mood===1){el(x,y+1,w*.38,w*.46);g.fillStyle='#6a2340';g.fill();g.stroke();return;}
g.beginPath();g.moveTo(x-w,y-lop);g.quadraticCurveTo(x,y+w*1.25,x+w,y+lop);g.closePath();
g.fillStyle='#6a2340';g.fill();g.stroke();
el(x+(mood?w*.45:0),y+w*.55,w*.45,w*.3);g.fillStyle='#ff8fa8';g.fill();
}
function cheeks(pts){g.globalAlpha=.35;for(const[x,y]of pts)dot(x,y,2.6,'#ff6f91');g.globalAlpha=1;}
// ---------- people (front facing) ----------
function hat(S){
const h=S.hat,c=S.hatColor;
if(h==='chef'){for(const[x,y,r]of[[-7,-56,6],[0,-60,7],[7,-56,6]])el(x,y,r,r),fill('#ffffff',-66,-48);rr(-9,-55,18,7,2);fill('#f4f4f8',-55,-48);}
if(h==='pirate'){fill(c,-62,-46,1.3,sv('M-17-46Q-8-64 0-56Q8-64 17-46Q0-51-17-46Z'));line('#ffd55a',1.2,[[-15,-47],[0,-51.5],[15,-47]]);dot(0,-54,2.2,'#ffffff');}
if(h==='fire'){el(0,-47,17,4);fill(mix(c,'#000000',.1));el(0,-50,12,9);fill(c,-60,-44);rr(-3.5,-57,7,8,2);fill('#ffd55a',-57,-49,.9);}
if(h==='hard'){el(0,-46.5,16,3.2);fill(c);g.beginPath();g.arc(0,-47,12.5,Math.PI,0);g.closePath();fill(c,-60,-46);line(mix(c,'#ffffff',.5),1.6,[[0,-58],[0,-48]]);}
if(h==='cap'){g.beginPath();g.arc(0,-46,12.5,Math.PI,0);g.closePath();fill(c,-60,-46);el(6,-46,10,2.8,-.1);fill('#ffffff');}
if(h==='party'){poly([[-6,-49],[6,-49],[1,-66]]);fill(c,-66,-49);dot(1,-66,2.6,'#ffe45c');}
if(h==='night'){fill(c,-64,-44,1.3,sv('M-13-45Q-4-66 12-60Q19-56 18-46Q14-48 13-45Z'));
line('#ffffff',2,[[-9,-53],[-2,-50]]);line('#ffffff',2,[[0,-60],[6,-57]]);el(0,-45,14,3.4);fill('#ffffff');dot(19,-45,3.5,'#ffe45c');}
if(h==='bubble'){
el(0,-38,17,17);g.fillStyle='rgba(190,235,255,.22)';g.fill();g.strokeStyle='#e8f1ff';g.lineWidth=2.4;g.stroke();g.strokeStyle=OL;g.lineWidth=.8;g.stroke();
g.globalAlpha=.75;line('#ffffff',2.4,[[-11,-46],[-7,-51]]);g.globalAlpha=1;rr(-12,-24,24,5,2.5);fill('#d8dff0');
}
}
function hair(S,back){
const c=S.hair,st=S.style;
if(!c)return;
if(back){
if(st==='long'){rr(-15,-46,30,24,10);fill(c);}
if(st==='bun'){dot(0,-52,6.5,c);el(0,-52,6.5,6.5);fill(c);}
if(st==='puffs')for(const[x,y,col]of[[-14,-44,'#ff7fbf'],[-16,-36,'#ffd23f'],[14,-44,'#6fd3ff'],[16,-36,'#8ee07a']]){el(x,y,6,6);fill(col);}
return;
}
if(st==='short'||st==='long'||st==='bun'){fill(c,-52,-38,1.3,sv('M-13-37Q-14-52 0-52Q14-52 13-37Q10-45 2-45Q-6-48-13-37Z'));}
if(st==='tuft'){fill(c,-50,20,1.3,sv('M-12-39Q-8-47 0-46Q8-47 12-39Q0-43-12-39Z'));}
}
function torso(S){
if(S.dress){fill(S.dress,-25,7,1.3,sv('M-10-25H10Q13-10 16 7H-16Q-13-10-10-25Z'));}
rr(-11,-25,22,S.dress?17:30,8);fill(S.shirt,-25,5);
const d=S.deco;
if(d==='buttons'){for(const y of[-19,-12,-5])dot(-3,y,1.3,'#c7c7d6'),dot(3,y,1.3,'#c7c7d6');poly([[-6,-25],[6,-25],[0,-19]]);fill('#ff5d6c',-25,-19,.9);}
if(d==='astro'){rr(-6,-17,12,9,2);fill('#cfd8ea',-17,-8,.9);for(const[x,c]of[[-3,'#ff6f6f'],[0,'#ffd23f'],[3,'#5ed1ff']])dot(x,-12.5,1.3,c);line('#ff9a3c',3,[[-11,-1],[11,-1]]);}
if(d==='pirate'){for(let y=-21;y<4;y+=5)line('#ff6b6b',2.2,[[-10,y],[10,y]]);rr(-11,-25,6,30,3);fill('#3a3f7a',-25,5,1);rr(5,-25,6,30,3);fill('#3a3f7a',-25,5,1);rr(-11,-4,22,5,2);fill('#e8483f',-4,1,1);}
if(d==='fire'){for(const y of[-13,-3])line('#e6f2f7',3,[[-10,y],[10,y]]);line(OL,1,[[0,-25],[0,4]]);}
if(d==='dots'){for(const[x,y]of[[-6,-18],[5,-20],[0,-10],[-6,-3],[6,-5]])dot(x,y,2,S.dot);poly([[-12,-27],[12,-27],[8,-21],[4,-24],[0,-20],[-4,-24],[-8,-21]]);fill('#ffffff',-27,-20,.9);}
if(d==='vest'){poly([[-11,-24],[-4,-24],[-2,4],[-11,4]]);fill('#ff8a2b',-24,4,1);poly([[11,-24],[4,-24],[2,4],[11,4]]);fill('#ff8a2b',-24,4,1);for(const y of[-12,-4])line('#fff35c',2.4,[[-10.5,y],[-3,y]]),line('#fff35c',2.4,[[3,y],[10.5,y]]);}
if(d==='cardigan'){line(OL,1,[[0,-24],[0,-8]]);for(const y of[-19,-13])dot
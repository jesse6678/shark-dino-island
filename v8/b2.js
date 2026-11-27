(2,y,1.2,'#ffe9a8');for(let x=-5;x<=5;x+=2.5)dot(x,-24+Math.abs(x)*.3,1.3,'#fffaf0');}
if(d==='suit'){poly([[-5,-25],[5,-25],[0,-12]]);g.fillStyle='#ffffff';g.fill();poly([[-1.5,-23],[1.5,-23],[2.4,-12],[0,-9],[-2.4,-12]]);fill('#e8483f',-23,-9,.8);line(OL,1,[[-5,-25],[0,-9],[5,-25]]);dot(0,-4,1.2,'#1f2340');}
if(d==='stars'){for(const[x,y]of[[-6,-17],[5,-19],[-1,-9],[6,-6],[-6,-2]])dot(x,y,1.6,'#fff07a');}
if(d==='polo'){poly([[-6,-25],[6,-25],[3,-20],[0,-23],[-3,-20]]);fill('#ffffff',-25,-20,.9);dot(-6,-12,2.6,'#ffd23f');line('#e8483f',1,[[-7.5,-13],[-4.5,-11]]);}
}
function personBody(S,mood){
return()=>{
hair(S,true);
torso(S);
for(const x of[-13,13])el(x,-37,3,3.6),fill(S.skin);
el(0,-37,13,12.5);fill(S.skin,-50,-25);
hair(S,false);
eye(-4.6,-39,3.5,mood);eye(4.6,-39,3.5,mood,.35);
line(mix(S.hair||'#5a3a26',OL,.2),1.2,mood===1?[[-7,-47],[-3,-48]]:[[-7,-45.5],[-3,-46]]);
line(mix(S.hair||'#5a3a26',OL,.2),1.2,mood===1?[[3,-48],[7,-47]]:[[3,-46],[7,-45.5]]);
if(S.glasses){g.strokeStyle='#6a4a8a';g.lineWidth=1;for(const x of[-4.6,4.6])el(x,-39,4.6,4.6),g.stroke();line('#6a4a8a',1,[[-.4,-39],[.4,-39]]);}
el(0,-34.5,S.nose?2.6:1.8,S.nose?2.6:1.4);fill(S.nose||mix(S.skin,'#b0603a',.3),-37,-32,S.nose?.8:0);
cheeks([[-8.5,-33],[8.5,-33]]);
mouth(0,-30.5,4.6,mood);
if(S.mus){fill(S.mus,-34,-31,.8,sv('M0-32.6Q-5-34.5-8-31Q-4-31.2 0-31.8Q4-31.2 8-31Q5-34.5 0-32.6Z'));}
if(S.pearls)for(let x=-6;x<=6;x+=2)dot(x,-24.5+Math.abs(x)*.2,1.1,'#fffaf0');
hat(S);
};
}
function item(it){
if(it==='purse'){g.beginPath();g.arc(2,17,5,Math.PI,0);g.strokeStyle=OL;g.lineWidth=1.4;g.stroke();rr(-5,19,14,10,3);fill('#d94f7a',19,29);dot(2,22,1.2,'#ffd55a');}
if(it==='case'){rr(-1,16,6,3,1);g.strokeStyle=OL;g.lineWidth=1.2;g.stroke();rr(-7,18,18,12,2);fill('#9a6233',18,30);line('#ffd55a',1.4,[[1,23],[3,23]]);}
if(it==='pizza'){rr(-12,12,24,8,1.5);fill('#f2d29b',12,20,1.1);line('#c99a5a',.8,[[-12,14.5],[12,14.5]]);dot(0,17,2.4,'#e8483f');dot(-.8,16.4,.7,'#ffe45c');}
if(it==='spatula'){line('#8a5a33',2,[[1,15],[1,25]]);rr(-2.5,24,7,7,1.5);fill('#c7cfe0',24,31,1);}
if(it==='teddy'){for(const x of[-3,5])el(x,15,2.2,2.2),fill('#c9894f');el(1,19,5,5);fill('#c9894f',14,24);dot(-1,18.5,.8,OL);dot(3,18.5,.8,OL);dot(1,20.5,1,'#5a2f1a');}
}
function arm(S,side){
return()=>{
g.rotate(-side*.14);
rr(-3.6,-3,7.2,13,3.5);fill(S.sleeve||S.shirt,-3,10);
if(!S.glove){rr(-2.6,8,5.2,7,2.5);fill(S.skin,8,15,1);}
el(0,15.5,3.8,3.6);fill(S.glove||S.skin,12,19);
if(side>0&&S.item)item(S.item);
};
}
function leg(S){
return()=>{
const top=S.dress?4:-1;
rr(-3.7,top,7.4,14-top,3);fill(S.dress?S.tights||S.skin:S.pants,top,14);
el(0,15,5.4,3);fill(S.shoes,12,18);
if(S.bunny)for(const x of[-2.6,1.6])el(x,11,1.2,3.2,-.2),fill('#ffd1e3',8,14,.8);
};
}
// ---------- zombies (3/4 view, shuffling left with arms out) ----------
function zombieBody(S,mood){
return()=>{
const wd=S.wide||11,sk=S.skin;
if(S.dress){poly([[-wd,-6],[wd,-6],[wd+4,6],[wd-2,4],[wd-6,7],[wd-10,4],[-2,7],[-6,4],[-10,7],[-wd-4,6]]);fill(S.dress,-6,7);}
rr(-wd,-25,wd*2,S.dress?20:27,8);fill(S.shirt,-25,3);
if(!S.dress){for(let x=-wd+1;x<wd-2;x+=5)poly([[x,1],[x+5,1],[x+2.5,4.5]]),fill(S.shirt,0,5,.9);rr(-wd+1.5,-2,wd*2-3,4,2);g.fillStyle=S.shirt;g.fill();}
if(S.patch){rr(2,-15,6,6,1);fill(S.patch,-15,-9,.9);line('#ffffff',.8,[[3,-14],[7,-10]]);}
if(S.tie){poly([[-3,-24],[1,-24],[3,-12],[-1,-9],[-2,-13]]);fill('#e8483f',-24,-9,.8);line(OL,1,[[-6,-25],[-1,-14],[4,-25]]);}
if(S.apron){rr(-7,-18,14,21,3);fill('#ffffff',-18,3,1);line('#ff8fa8',1.2,[[-7,-13],[7,-13]]);}
if(S.straps){for(const x of[-6,6])line(S.straps,3,[[x,-24],[x,-8]]);rr(-8,-10,16,13,3);fill(S.straps,-10,3,1);dot(-6,-9,1.3,'#ffd55a');dot(6,-9,1.3,'#ffd55a');}
if(S.letter){g.fillStyle='#ffffff';g.font='900 9px system-ui';g.textAlign='center';g.fillText(S.letter,2,-10);}
if(S.pig)for(const x of[-15,11]){el(x,-43,4.5,6,x<0?-.4:.4);fill(S.hair);}
el(10,-36,2.8,3.4);fill(sk);
el(-3,-37,13,12.5);fill(sk,-50,-25);
if(S.hair&&!S.pig)for(const[x,r]of[[-9,-.5],[-3,-.1],[3,.3],[8,.6]]){g.save();g.translate(x,-48);g.rotate(r);poly([[-2.2,2],[0,-5],[2.2,2]]);fill(S.hair,-53,-46,.9);g.restore();}
eye(-10,-39,5.2,mood,-.25,.2);eye(1.6,-41,3.6,mood,.4,-.35);
cheeks([[-13,-32],[5,-32]]);
mouth(-6,-30.5,5.6,mood,2.2);
if(mood!==1)for(const x of[-9.5,-4.5]){rr(x,-32.6+(x>-6?.9:0),2.6,3,.6);g.fillStyle='#fffbe8';g.fill();g.strokeStyle=OL;g.lineWidth=.6;g.stroke();}
if(S.hat==='chef'){g.save();g.translate(-3,-50);g.rotate(-.25);for(const[x,y,r]of[[-6,-6,5.5],[1,-9,6.5],[7,-6,5.5]])el(x,y,r,r),fill('#ffffff',-16,0);rr(-8,-5,16,6,2);fill('#f4f4f8',-5,1);g.restore();}
if(S.hat==='beanie'){g.beginPath();g.arc(-3,-46,11,Math.PI,0);g.closePath();fill(S.hatColor,-58,-46);dot(-3,-57.5,3,'#ffe45c');}
if(S.bow){for(const s of[-1,1])poly([[-3,-50],[-3+s*6,-54],[-3+s*6,-46]]),fill(S.bow,-54,-46,.9);dot(-3,-50,1.8,S.bow);}
};
}
function zArm(S,back){
return()=>{
g.rotate(back?-.12:.04);
const sl=back?mix(S.sleeve||S.shirt,OL,.14):S.sleeve||S.shirt,sk=back?mix(S.skin,OL,.12):S.skin;
rr(-21,-2.6,18,5.2,2.6);fill(sk,-3,3);
rr(-11,-3.8,13.5,7.6,3.5);fill(sl,-4,4);
poly([[-10,-3.8],[-13,-1.9],[-10,0],[-13,1.9],[-10,3.8]]);fill(sl,-4,4,.9);
el(-23.5,.2,4.6,3.9);fill(sk,-4,4);el(-21.6,-3.3,1.9,1.6);fill(sk,-5,-2,.9);
if(S.pompom)for(let i=0;i<7;i++)dot(-24+Math.cos(i)*4,Math.sin(i*1.7)*4,2.6,i%2?S.pompom:'#ffffff');
if(S.spoon&&!back){line('#b0743c',2,[[-22,1],[-22,13]]);el(-22,15,2.6,3.4);fill('#d39a5a',12,18,.8);}
};
}
// ---------- roster ----------
const P=(kind,name,emoji,S,size=1,speed=1.2)=>({kind,name,emoji,group:'people',tag:'BUDDY',S,size,speed});
const Z=(kind,name,emoji,S,size=1,big=false)=>({kind,name,emoji,group:'zombie',tag:'ZOMBIE',S:{skin:'#aee6a2',...S},size,speed:.8,big});
const kinds=[
P('b_chef','CHEF','👨‍🍳',{skin:'#f2c7a5',hair:'#4a3426',style:'tuft',shirt:'#ffffff',pants:'#5c6378',shoes:'#2f2a3a',hat:'chef',deco:'buttons',mus:'#4a3426',item:'spatula'},1.02,1.1),
P('b_astro','AST
RONAUT','🧑‍🚀',{skin:'#8d5a3b',hair:'#2a1c14',style:'short',shirt:'#f4f6fb',pants:'#e6ebf5',shoes:'#9aa6c2',glove:'#ffffff',hat:'bubble',deco:'astro'},1,1),
P('b_pirate','PIRATE','🏴‍☠️',{skin:'#e8b48a',hair:'#b8572f',style:'long',shirt:'#ffffff',sleeve:'#ffffff',pants:'#3a3f7a',shoes:'#4a2f22',hat:'pirate',hatColor:'#3b2d4f',deco:'pirate',mus:'#b8572f'},1.04,1.25),
P('b_fire','FIREFIGHTER','🧑‍🚒',{skin:'#c68a5c',hair:'#2a1c14',style:'tuft',shirt:'#f0b13a',pants:'#e0a332',shoes:'#2f2a3a',glove:'#5a4636',hat:'fire',hatColor:'#e8483f',deco:'fire'},1.06,1.3),
P('b_clown','CLOWN','🤡',{skin:'#f9d3b4',hair:'#ff7fbf',style:'puffs',shirt:'#7fd3ff',dot:'#ffe45c',pants:'#7fd3ff',shoes:'#ff5d6c',glove:'#ffffff',hat:'party',hatColor:'#be7cff',deco:'dots',nose:'#ff4d5e'},.98,1.4),
P('b_builder','BUILDER','👷',{skin:'#5e3a26',hair:'#1f140e',style:'tuft',shirt:'#4f86d9',pants:'#3d5fa8',shoes:'#7a4a2a',glove:'#ffd23f',hat:'hard',hatColor:'#ffd23f',deco:'vest'},1.06,1.1),
P('b_grandma','GRANDMA','👵',{skin:'#f7d9c4',hair:'#e7e3ef',style:'bun',shirt:'#b18be0',dress:'#e57fa3',tights:'#f0d8c8',shoes:'#6a4a6a',glasses:true,pearls:true,deco:'cardigan',item:'purse'},.92,.9),
P('b_boss','SUIT GUY','💼',{skin:'#d9a27a',hair:'#1f1a2a',style:'short',shirt:'#3f4f7a',pants:'#34416a',shoes:'#1f1a2a',deco:'suit',item:'case'},1.04,1.15),
P('b_pajama','PAJAMA KID','🧸',{skin:'#a8714f',hair:'#2a1c14',style:'tuft',shirt:'#8fb8ff',pants:'#8fb8ff',shoes:'#ffb3cf',bunny:true,hat:'night',hatColor:'#5aa0f0',deco:'stars',item:'teddy'},.8,1.5),
P('b_pizza','PIZZA PAL','🍕',{skin:'#f0c09a',hair:'#6b3f22',style:'short',shirt:'#e8483f',pants:'#3d5fa8',shoes:'#f4f4f8',hat:'cap',hatColor:'#e8483f',deco:'polo',item:'pizza'},1,1.3),
Z('z_plain','ZOMBIE','🧟',{hair:'#5c8f4f',shirt:'#7ec8ff',pants:'#a77bd6',shoes:'#6a4a3a',patch:'#ffd23f'}),
Z('z_suit','SUIT ZOMBIE','👔',{hair:'#3d3550',shirt:'#7d86b8',pants:'#5d6694',shoes:'#2f2a3a',tie:true},1.02),
Z('z_cheer','CHEER ZOMBIE','📣',{hair:'#ff8fc8',pig:true,bow:'#ffe45c',shirt:'#45d6c8',dress:'#ff8fc8',tights:'#aee6a2',pants:'#ff8fc8',shoes:'#ffffff',pompom:'#ff6fb5',letter:'Z'},.94),
Z('z_chef','CHEF ZOMBIE','🍳',{shirt:'#ffffff',pants:'#5c6378',shoes:'#2f2a3a',hat:'chef',apron:true,spoon:true}),
Z('z_tank','TANK ZOMBIE','💪',{skin:'#b8e8a0',wide:15,shirt:'#ffb46b',sleeve:'#ffb46b',pants:'#5f8fd6',shoes:'#6a4a3a',straps:'#5f8fd6',hat:'beanie',hatColor:'#ff6f91'},1.3,true)
];
const PEOPLE_ANAT={body:[0,-12,10,12],head:[0,-37,13],eye:[4.6,-39,3.6],cheek:[-8.5,-33],hit:[0,-18,38],top:-58,ground:20};
const ZOMBIE_ANAT={body:[0,-12,10,12],head:[-3,-37,13],eye:[-10,-39,5],cheek:[5,-32],hit:[-5,-18,40],top:-58,ground:20};
const SAY=['BRAINS?!','DERP!','BRAAAINS?','HUGS?','DERP DERP!','SNACKS?'];
function zombieStep(e,dt,st){
if(e.popTimer||!st||!st.players)return;
let best=null,bd=Infinity;
for(const p of st.players){const d=Math.abs(p.x+st.camera-e.x);if(d<bd){bd=d;best=p;}}
const want=best&&best.x+st.camera<e.x-30?-12*e.speed:2;
e.vx+=(want+Math.sin(st.time*2.4+e.phase)*9-e.vx)*Math.min(1,dt*3);
if(best)e.y+=Math.max(-1,Math.min(1,Math.max(345,Math.min(400,best.y))-e.y))*5*dt;
const sx=e.x-st.camera;
if(!e.talkAt)e.talkAt=st.time+1+Math.random()*5;
if(sx>60&&sx<900&&st.time>e.talkAt&&st.texts.length<8){
e.talkAt=st.time+6+Math.random()*6;
st.texts.push({x:e.x-8*e.size,y:e.y-64*e.size,text:SAY[Math.floor(Math.random()*SAY.length)],color:'#d9ffbf',t:0,life:1.8,rot:-.06,size:.6});
}
}
function makeParts(K,res,mood){
const S=K.S,z=K.group==='zombie',id=K.kind,BOX=[-24,-72,48,82];
const body=sprite(`${id}:b${mood}`,BOX,res,z?zombieBody(S,mood):personBody(S,mood));
const lb=[-9,-3,18,22],ab=z?[-34,-9,40,26]:[-13,-5,26,37];
const legs=[
{x:-5,y:3,i:0,sprite:sprite(id+':l',lb,res,leg(S))},
{x:5,y:3,i:1,sprite:sprite(id+':l',lb,res,leg(S))},
z?{x:-8,y:-22,i:2,sprite:sprite(id+':ab',ab,res,zArm(S,true))}:{x:-12,y:-21,i:3,sprite:sprite(id+':al',ab,res,arm(S,-1))},
z?{x:-3,y:-19,i:3,sprite:sprite(id+':af',ab,res,zArm(S,false))}:{x:12,y:-21,i:2,sprite:sprite(id+':ar',ab,res,arm(S,1))}
];
if(z&&S.wide){legs[0].x=legs[2].x=-8;legs[1].x=8;}
return{
sp:{box:[-22,-72,44,82],quad:z},body,legs,wings:null,frill:null,
get still(){return sprite(`${id}:s${mood}`,BOX,res,()=>{g.drawImage(body.c,body.x0,body.y0,body.w,body.h);for(const l of legs){const s=l.sprite;g.drawImage(s.c,l.x+s.x0,l.y+s.y0,s.w,s.h);}});}
};
}
for(const K of kinds){
K.color=K.S.skin;K.light=mix(K.S.skin,'#ffffff',.4);
K.anat=K.group==='zombie'?ZOMBIE_ANAT:PEOPLE_ANAT;
if(K.group==='zombie')K.step=zombieStep;
// e is the creature (or its species during prewarm); its health picks the comic face.
K.parts=function(res,e){
try{
const r=e&&e.maxHealth?(e.maxHealth-e.health)/e.maxHealth:0,mood=!r&&!(e&&e.popTimer)?0:r<.5&&!e.popTimer?1:2;
return makeParts(K,res,mood);
}catch(err){return null;}
};
}
const PEOPLE=kinds.filter(k=>k.group==='people').map(k=>k.kind);
const ZOMBIES=kinds.filter(k=>k.group==='zombie').map(k=>k.kind).concat(['z_plain','z_suit','z_cheer','z_chef']);
const any=a=>a[Math.floor(Math.random()*a.length)];
const inMode=(k,mode)=>mode===3||(mode===1?k.group==='people':mode===2?k.group==='zombie':!k.group);
window.BuddyArt={
kinds,
modes:['DINOS','PEOPLE','ZOMBIES','EVERYONE'],
// Adds the new kinds to the game roster and hitbox table (once).
merge(roster,table){
try{for(const k of kinds){if(!roster.some(r=>r.kind===k.kind))roster.push(k);table[k.kind]=k.anat;}}catch(err){/* game keeps its dinos */ }
},
// What the endless world spawns: dinoKind is the biome's own pick.
pick(mode,dinoKind){
mode|=0;
if(mode===1)return any(PEOPLE);
if(mode===2)return any(ZOMBIES);
if(mode===3){const r=Math.random();return r<.4?dinoKind:r<.75?any(PEOPLE):any(ZOMBIES);}
return dinoKind;
},
// Next roster index for the DINO drop tool, limited to the current mode.
next(roster,i,mode){
const n=roster.length;
for(let k=1;k<=n;k++){const j=(i+k+n)%n;if(inMode(roster[j],mode|0))return j;}
return(i+1)%n;
}
};
})();

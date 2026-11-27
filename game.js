(() => {
  'use strict';

  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d', { alpha: false });
  const W = 960, H = 540;
  const riders = {
    Miles: { color: '#ffbd43', hoodie: '#8b583c', hair: '#d6a867', style: 'curly', eyes: '#523b2b', assist: true },
    Jack: { color: '#4ac9f2', hoodie: '#722b47', hair: '#a66d43', style: 'spiky', eyes: '#4d92d4' },
    Isaiah: { color: '#be74ff', hoodie: '#eee0bd', hair: '#38281f', style: 'short', eyes: '#4a7856', fancy: true }
  };
  const state = {
    screen: 'picker', selected: [], players: [], objects: [], dinos: [], shots: [], particles: [], pointers: new Map(), theme: 'night', tool: 'none', time: 0, shake: 0, message: 'Pick your rider(s)!', messageTime: 4, audio: null, lastFrame: 0, scale: 1, ox: 0, oy: 0,
  };
  const tools = [
    { key: 'block', label: 'BLOCKS', emoji: '🧱', color: '#f39b42' },
    { key: 'dino', label: 'DINO', emoji: '🦕', color: '#66d783' },
    { key: 'shark', label: 'SHARK', emoji: '🦈', color: '#69c9f3' },
    { key: 'none', label: 'PLAY!', emoji: '✨', color: '#be7cff' }
  ];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);
  const rounded = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const setMessage = text => { state.message = text; state.messageTime = 2.6; };
  const startAudio = () => {
    if (!state.audio) {
      try { state.audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    }
    if (state.audio.state === 'suspended') state.audio.resume();
  };
  const sound = (kind = 'pop') => {
    startAudio();
    if (!state.audio) return;
    const ac = state.audio, now = ac.currentTime;
    const osc = ac.createOscillator(), gain = ac.createGain();
    const values = { pop: [440, 720], chomp: [180, 320], splat: [640, 260], join: [520, 880], plop: [300, 460], sparkle: [780, 1040], theme: [420, 620] };
    const [from, to] = values[kind] || values.pop;
    osc.type = kind === 'chomp' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(to, now + (kind === 'chomp' ? .17 : .11));
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(.09, now + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, now + .22);
    osc.connect(gain); gain.connect(ac.destination); osc.start(now); osc.stop(now + .23);
  };
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
    state.scale = Math.min(canvas.width / W, canvas.height / H);
    state.ox = (canvas.width - W * state.scale) / 2; state.oy = (canvas.height - H * state.scale) / 2;
  };
  window.addEventListener('resize', resize); resize();

  function makePlayer(name, index) {
    const avatar = riders[name];
    return { name, avatar, x: 235 + index * 130, y: 348 + (index % 2) * 18, tx: 235 + index * 130, ty: 348 + (index % 2) * 18, angle: 0, color: avatar.color, fireAt: 0, smashAt: 0, wobble: 0, pointerId: null };
  }
  function enterIsland() {
    if (!state.selected.length) return;
    state.players = state.selected.map(makePlayer);
    state.dinos = [makeDino(550, 365), makeDino(702, 328), makeDino(424, 388)];
    state.objects = [
      { type: 'tree', x: 335, y: 302, size: 1, health: 2 }, { type: 'house', x: 780, y: 365, size: 1, health: 3 },
      { type: 'rock', x: 628, y: 395, size: 1, health: 2 }, { type: 'tree', x: 852, y: 295, size: .8, health: 2 },
      { type: 'pumpkin', x: 490, y: 320, size: .8, health: 1 }, { type: 'rock', x: 368, y: 409, size: .7, health: 2 },
    ];
    state.screen = 'game'; state.tool = 'none'; sound('join'); setMessage('Ready, set, SPLASH! Drag to swim!');
  }
  function makeDino(x, y) { return { x, y, vx: rand(-14, 14), vy: 0, wobble: rand(0, 6), spin: 0, color: ['#8cdb8a', '#ff9cc3', '#8de1e6'][Math.floor(rand(0, 3))], ghost: Math.random() > .45, size: rand(.8, 1.12) }; }
  function toWorld(event) {
    const rect = canvas.getBoundingClientRect(), dpr = canvas.width / rect.width;
    return { x: (event.clientX - rect.left) * dpr, y: (event.clientY - rect.top) * dpr };
  }
  function logical(event) {
    const p = toWorld(event);
    return { x: (p.x - state.ox) / state.scale, y: (p.y - state.oy) / state.scale };
  }
  function toolbarHit(x, y) {
    if (y < 454 || y > 535) return null;
    const start = 285;
    for (let i = 0; i < tools.length; i++) if (x >= start + i * 104 && x <= start + i * 104 + 86) return tools[i].key;
    return null;
  }
  function pickerHit(x, y) {
    if (y > 185 && y < 390) {
      const start = 132;
      for (let i = 0; i < 3; i++) if (x >= start + i * 235 && x < start + i * 235 + 205) return Object.keys(riders)[i];
    }
    if (y >= 415 && y < 500) return 'start';
    return null;
  }
  function spawnAt(x, y, kind) {
    if (kind === 'block') state.objects.push({ type: 'block', x, y, size: rand(.75, 1.1), health: 2, vx: rand(-25, 25), vy: -30 });
    if (kind === 'dino') state.dinos.push(makeDino(x, y));
    if (kind === 'shark') state.players.push({ ...makePlayer(state.selected[Math.min(state.players.length, state.selected.length - 1)] || 'Jack', state.players.length), x, y, tx: x, ty: y, name: 'Shark buddy', avatar: null });
    sound('plop'); puff(x, y, 12, '#f8cf68'); setMessage(kind === 'block' ? 'A wobbly block!' : kind === 'dino' ? 'A new dino pal!' : 'Shark buddy joins the splash!');
  }
  function handleDown(event) {
    event.preventDefault(); startAudio(); canvas.setPointerCapture(event.pointerId);
    const p = logical(event); state.pointers.set(event.pointerId, { x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false, player: null, shooter: null, fired: false, repeat: 0 });
    if (state.screen === 'picker') {
      const hit = pickerHit(p.x, p.y);
      if (hit === 'start') { enterIsland(); return; }
      if (hit) {
        const i = state.selected.indexOf(hit);
        if (i >= 0) state.selected.splice(i, 1); else state.selected.push(hit);
        sound(i >= 0 ? 'pop' : 'join');
        if (state.selected.length >= 3) setMessage('Everybody is coming! Tap LET’S PLAY!');
        else setMessage(state.selected.includes(hit) ? `${hit} is riding! Pick another or play!` : `${hit} will wave from the island!`);
      }
      return;
    }
    if (p.x > 820 && p.y < 105) { state.theme = state.theme === 'night' ? 'day' : 'night'; sound('theme'); setMessage(state.theme === 'day' ? 'Sunny island time!' : 'Pumpkin moon time!'); return; }
    const tool = toolbarHit(p.x, p.y);
    if (tool) { state.tool = state.tool === tool ? 'none' : tool; sound('pop'); return; }
    if (p.y > 462) return;
    if (state.tool !== 'none') { spawnAt(clamp(p.x, 80, 890), clamp(p.y, 230, 425), state.tool); return; }
    let chosen = null, dist = Infinity;
    for (const player of state.players) {
      if (player.pointerId !== null) continue;
      const d = Math.hypot(player.x - p.x, player.y - p.y);
      if (d < dist) { chosen = player; dist = d; }
    }
    if (chosen && dist < 180) { chosen.pointerId = event.pointerId; state.pointers.get(event.pointerId).player = chosen; chosen.tx = p.x; chosen.ty = p.y; }
    else {
      const pointer = state.pointers.get(event.pointerId);
      pointer.shooter = state.players[0];
      fire(p.x, p.y, pointer.shooter);
      pointer.fired = true;
    }
  }
  function handleMove(event) {
    const pointer = state.pointers.get(event.pointerId); if (!pointer) return;
    const p = logical(event); if (Math.hypot(p.x - pointer.startX, p.y - pointer.startY) > 14) pointer.moved = true;
    pointer.x = p.x; pointer.y = p.y;
    if (pointer.player) { pointer.player.tx = clamp(p.x, 80, 890); pointer.player.ty = clamp(p.y, 245, 425); }
  }
  function handleUp(event) {
    const pointer = state.pointers.get(event.pointerId); if (!pointer) return;
    if (state.screen === 'game' && !pointer.moved && state.tool === 'none') {
      if (pointer.player) fire(pointer.x, pointer.y, pointer.player);
      else if (pointer.shooter && !pointer.fired) fire(pointer.x, pointer.y, pointer.shooter);
    }
    if (pointer.player) pointer.player.pointerId = null;
    state.pointers.delete(event.pointerId);
  }
  canvas.addEventListener('pointerdown', handleDown);
  canvas.addEventListener('pointermove', handleMove);
  canvas.addEventListener('pointerup', handleUp);
  canvas.addEventListener('pointercancel', handleUp);

  function targetFor(x, y, shooter) {
    let target = null, best = Infinity;
    const candidates = [...state.dinos, ...state.players.filter(player => player !== shooter), ...state.objects];
    for (const item of candidates) {
      const d = Math.hypot((item.x || 0) - x, (item.y || 0) - y);
      const range = item.type ? (shooter?.avatar?.assist ? 125 : 84) : (shooter?.avatar?.assist ? 180 : 130);
      if (d < range && d < best) { target = item; best = d; }
    }
    return target;
  }
  function fire(x, y, shooter) {
    if (!shooter) return;
    const fancy = shooter.avatar?.fancy, assist = shooter.avatar?.assist;
    let target = targetFor(x, y, shooter);
    if ((assist || fancy) && !target) {
      const candidates = [...state.dinos, ...state.players.filter(player => player !== shooter)];
      target = candidates.reduce((best, item) => Math.hypot(item.x - shooter.x, item.y - shooter.y) < (best ? Math.hypot(best.x - shooter.x, best.y - shooter.y) : 250) ? item : best, null);
    }
    if (assist && target && Math.hypot(target.x - x, target.y - y) > 110) return fire(target.x, target.y, { ...shooter, avatar: null });
    const aimedX = target ? target.x : x, aimedY = target ? target.y : y;
    const count = fancy ? 3 : 1;
    for (let i = 0; i < count; i++) state.shots.push({ x: shooter.x, y: shooter.y - 20, tx: aimedX + (i - 1) * (fancy ? 24 : 0), ty: aimedY, t: 0, target, fancy, color: fancy ? '#ffbcf0' : '#8cf5ff' });
    sound('splat');
  }
  function puff(x, y, count, color, fancy = false) {
    const n = fancy ? count * 2 : count;
    for (let i = 0; i < n; i++) state.particles.push({ x, y, vx: rand(-145, 145), vy: rand(-180, 30), t: 0, life: rand(.6, 1.35), color: Math.random() > .5 && fancy ? ['#ff85d3', '#ffe77c', '#8ef6ff'][Math.floor(rand(0, 3))] : color, size: rand(3, fancy ? 9 : 7), star: fancy && Math.random() > .55 });
  }
  function hit(target, fancy = false) {
    if (!target) return;
    target.wobble = 1.1; target.spin = (target.spin || 0) + (Math.random() > .5 ? 8 : -8);
    if (target.type) {
      if (!state.objects.includes(target)) return;
      target.health--;
      puff(target.x, target.y - 15, 14, target.type === 'tree' ? '#9bde64' : '#ffcb73', fancy);
      if (target.health <= 0) {
        state.objects.splice(state.objects.indexOf(target), 1);
        puff(target.x, target.y - 15, 24, '#ffe88a', fancy); setMessage('BOING! Silly smash!'); state.shake = Math.max(state.shake, 5);
      } else setMessage('Wobble wobble!');
    } else if (state.dinos.includes(target) || state.players.includes(target)) {
      if (target.popTimer) return;
      target.popTimer = .48;
      puff(target.x, target.y - 10, 20, '#fff08b', fancy || target.avatar?.fancy);
      setMessage('Dino confetti! Everyone is okay!'); state.shake = Math.max(state.shake, 3);
    }
    sound('pop');
  }

  function drawAvatar(x, y, avatar, scale = 1) {
    if (!avatar) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.fillStyle = avatar.hoodie; ctx.beginPath(); ctx.ellipse(0, 12, 15, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4c69a'; ctx.beginPath(); ctx.arc(0, -5, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = avatar.hair;
    if (avatar.style === 'curly') {
      for (const [dx, dy, r] of [[-9,-13,6],[-4,-18,7],[4,-17,7],[10,-11,5]]) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = avatar.hoodie; ctx.beginPath(); ctx.arc(-13, 0, 7, 0, Math.PI*2); ctx.arc(13, 0, 7, 0, Math.PI*2); ctx.fill();
    } else if (avatar.style === 'spiky') {
      ctx.beginPath(); ctx.moveTo(-12,-6); ctx.lineTo(-12,-14); ctx.lineTo(-4,-12); ctx.lineTo(-1,-22); ctx.lineTo(4,-13); ctx.lineTo(12,-18); ctx.lineTo(12,-5); ctx.closePath(); ctx.fill();
    } else { ctx.beginPath(); ctx.ellipse(0,-10,12,8,0,Math.PI,Math.PI*2); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-4,-5,3.1,0,Math.PI*2); ctx.arc(5,-5,3.1,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = avatar.eyes; ctx.beginPath(); ctx.arc(-3,-5,1.5,0,Math.PI*2); ctx.arc(6,-5,1.5,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#905d50'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(1,1,4,0.15,Math.PI-.15); ctx.stroke(); ctx.restore();
  }
  function drawShark(x, y, color, angle, avatar, wobble = 0, scale = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle + Math.sin(state.time * 10 + x) * wobble * .15); ctx.scale(scale, scale);
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 0, 46, 25, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-30,-3); ctx.lineTo(-53,-20); ctx.lineTo(-48,3); ctx.lineTo(-61,18); ctx.lineTo(-28,12); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-3,-19); ctx.lineTo(11,-37); ctx.lineTo(20,-17); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e9fded'; ctx.beginPath(); ctx.ellipse(13, 12, 25, 12, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(24,-8,7,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#26354f'; ctx.beginPath(); ctx.arc(26,-8,3.5,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#65364d'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(22,12); ctx.lineTo(27,18); ctx.lineTo(32,12); ctx.lineTo(37,18); ctx.stroke();
    drawAvatar(-5, -27, avatar, .78); ctx.restore();
  }
  function drawDino(d) {
    ctx.save(); ctx.translate(d.x, d.y + Math.sin(state.time*3+d.wobble)*3*d.wobble); ctx.rotate(d.spin * Math.min(1, d.wobble) + Math.sin(state.time*2+d.wobble)*.035); ctx.scale(d.size,d.size);
    ctx.globalAlpha = d.ghost ? .83 : 1; ctx.fillStyle = d.color;
    ctx.beginPath(); ctx.ellipse(0,0,27,19,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-18,5); ctx.quadraticCurveTo(-43,25,-55,17); ctx.quadraticCurveTo(-39,10,-28,-6); ctx.fill();
    ctx.beginPath(); ctx.ellipse(19,-17,14,21,-.3,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10,-29); ctx.lineTo(8,-38); ctx.lineTo(18,-31); ctx.moveTo(22,-31); ctx.lineTo(29,-38); ctx.lineTo(30,-27); ctx.fill();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(23,-23,6,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#333753'; ctx.beginPath(); ctx.arc(25,-23,2.6,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#795469'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(28,-10,5,.2,2.7); ctx.stroke();
    ctx.fillStyle='#fff4da'; for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-5+i*8,-16);ctx.lineTo(-1+i*8,-24);ctx.lineTo(3+i*8,-16);ctx.fill();}
    if(d.ghost){ctx.globalAlpha=.48;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-9,-24,7,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  }
  function drawObject(o) {
    ctx.save(); ctx.translate(o.x,o.y); ctx.rotate(o.spin*Math.min(1,o.wobble||0)); ctx.scale(o.size,o.size);
    if(o.type==='tree'){
      ctx.fillStyle='#986242';ctx.fillRect(-7,-22,14,38);ctx.fillStyle=state.theme==='night'?'#547c69':'#48a865';
      for(const [x,y,r] of [[-14,-30,22],[12,-36,25],[0,-53,24]]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
      ctx.fillStyle='#ffdc78';ctx.beginPath();ctx.arc(9,-38,3,0,Math.PI*2);ctx.fill();
    } else if(o.type==='house'){
      ctx.fillStyle='#83578a';ctx.fillRect(-35,-44,70,48);ctx.fillStyle='#f09153';ctx.beginPath();ctx.moveTo(-43,-43);ctx.lineTo(0,-77);ctx.lineTo(43,-43);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffe88a';ctx.fillRect(-24,-31,13,14);ctx.fillRect(11,-31,13,14);ctx.fillStyle='#674569';ctx.fillRect(-8,-20,17,24);
    } else if(o.type==='rock'){
      ctx.fillStyle='#8c8ca8';ctx.beginPath();ctx.moveTo(-29,5);ctx.lineTo(-25,-15);ctx.lineTo(-10,-31);ctx.lineTo(8,-27);ctx.lineTo(28,-10);ctx.lineTo(32,6);ctx.closePath();ctx.fill();ctx.fillStyle='#b9b4cc';ctx.beginPath();ctx.ellipse(-8,-13,9,5,-.5,0,Math.PI*2);ctx.fill();
    } else if(o.type==='pumpkin'){
      ctx.fillStyle='#ff9b43';ctx.beginPath();ctx.ellipse(0,-8,23,18,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#72964e';ctx.fillRect(-3,-30,7,9);ctx.fillStyle='#513558';ctx.beginPath();ctx.moveTo(-13,-13);ctx.lineTo(-7,-4);ctx.lineTo(-2,-14);ctx.fill();ctx.moveTo(3,-14);ctx.lineTo(8,-4);ctx.lineTo(14,-13);ctx.fill();ctx.fillRect(-9,3,18,3);
    } else {
      ctx.fillStyle='#e8b66d';rounded(-23,-23,46,45,7);ctx.fill();ctx.strokeStyle='#ffd995';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#f2d6a0';ctx.fillRect(-15,-15,10,9);ctx.fillRect(3,-15,10,9);
    }
    ctx.restore();
  }
  function drawBackdrop() {
    const night = state.theme === 'night';
    const sky = ctx.createLinearGradient(0,0,0,H); sky.addColorStop(0,night?'#38205f':'#84dafa'); sky.addColorStop(.62,night?'#a25686':'#d6f5cb'); sky.addColorStop(1,night?'#372750':'#71c9d4'); ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    if(night){ctx.fillStyle='#fff1ae';ctx.beginPath();ctx.arc(825,77,39,0,Math.PI*2);ctx.fill();ctx.fillStyle='#38205f';ctx.beginPath();ctx.arc(842,62,37,0,Math.PI*2);ctx.fill();
      for(let i=0;i<24;i++){const x=(i*173+51)%W,y=(i*71+24)%220;ctx.globalAlpha=.5+Math.sin(state.time*2+i)*.2;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,1.6,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
    }else{ctx.fillStyle='#ffe76a';ctx.beginPath();ctx.arc(825,77,40,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle=night?'#4a4175':'#a4cf9b';ctx.beginPath();ctx.ellipse(505,392,525,150,0,Math.PI,Math.PI*2);ctx.fill();
    ctx.fillStyle=night?'#63bc77':'#74d777';ctx.beginPath();ctx.ellipse(504,390,430,122,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=night?'#64d1d2':'#75e1e5';ctx.fillRect(0,425,W,115);ctx.fillStyle=night?'#48b6c4':'#55c7d2';
    for(let i=0;i<9;i++){const x=(i*139+((state.time*17)%139))%W;ctx.beginPath();ctx.ellipse(x,459+(i%3)*22,24,3,0,0,Math.PI*2);ctx.fill();}
    for(let i=0;i<10;i++){const x=(i*101+45)%W, y=340+(i%3)*27; ctx.fillStyle=night?'#60c56e':'#58bc6b';ctx.beginPath();ctx.ellipse(x,y,11,4,-.4,0,Math.PI*2);ctx.fill();}
  }
  function drawButton(x,y,w,h,color,label,selected=false) {
    ctx.save();ctx.shadowColor='#1b153c88';ctx.shadowBlur=8;ctx.shadowOffsetY=4;rounded(x,y,w,h,19);ctx.fillStyle=color;ctx.fill();ctx.shadowColor='transparent';
    if(selected){ctx.strokeStyle='#fff4a0';ctx.lineWidth=4;ctx.stroke();}
    ctx.fillStyle='#fff';ctx.font='900 16px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x+w/2,y+h/2);ctx.restore();
  }
  function drawPicker() {
    drawBackdrop();ctx.fillStyle='#291544d9';rounded(62,32,836,469,32);ctx.fill();
    ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='900 34px system-ui';ctx.fillText('SHARK & DINO ISLAND!',480,82);
    ctx.font='600 16px system-ui';ctx.fillStyle='#ffe9b4';ctx.fillText('Pick a picture to hop on a shark — friends can join too!',480,112);
    const names=Object.keys(riders);
    names.forEach((name,i)=>{
      const x=132+i*235,y=145, selected=state.selected.includes(name), avatar=riders[name];
      rounded(x,y,205,216,23);ctx.fillStyle=selected?avatar.color:'#554274';ctx.fill();ctx.strokeStyle=selected?'#fff2a3':'#ffffff55';ctx.lineWidth=selected?5:2;ctx.stroke();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x+102,y+102,68,51,0,0,Math.PI*2);ctx.fill();
      drawShark(x+101,y+113,avatar.color,0,avatar,0,1.18);
      ctx.fillStyle=avatar.hoodie;ctx.beginPath();ctx.arc(x+102,y+50,25,0,Math.PI*2);ctx.fill();drawAvatar(x+102,y+50,avatar,1.1);
      ctx.fillStyle='#fff';ctx.font='900 23px system-ui';ctx.fillText(name,x+102,y+174);
      ctx.font='700 13px system-ui';ctx.fillStyle='#fff2d8';ctx.fillText(selected?'ON THE TEAM!':'TAP TO JOIN',x+102,y+198);
    });
    drawButton(360,415,240,61,state.selected.length?'#f58b50':'#66557e',state.selected.length?'LET’S PLAY!':'PICK A RIDER',false);
    ctx.fillStyle='#ffe9b4';ctx.font='600 13px system-ui';ctx.fillText('Each rider gets a different color shark · up to 3 can play',480,492);
  }
  function drawGame() {
    drawBackdrop();
    for(const object of state.objects) drawObject(object);
    for(const dino of state.dinos) drawDino(dino);
    for(const player of state.players)drawShark(player.x,player.y,player.color,player.angle,player.avatar,player.wobble,1);
    for(const shot of state.shots){ctx.globalAlpha=Math.max(0,1-shot.t/.42);ctx.fillStyle=shot.color;ctx.beginPath();ctx.arc(shot.x,shot.y,shot.fancy?13:10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(shot.x-3,shot.y-3,3,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
    for(const particle of state.particles){ctx.globalAlpha=Math.max(0,1-particle.t/particle.life);ctx.fillStyle=particle.color;
      if(particle.star){ctx.save();ctx.translate(particle.x,particle.y);ctx.rotate(particle.t*6);ctx.font=`bold ${particle.size*2}px system-ui`;ctx.textAlign='center';ctx.fillText('✦',0,0);ctx.restore();}
      else {ctx.beginPath();ctx.arc(particle.x,particle.y,particle.size*(1-particle.t/particle.life*.4),0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
    // Rider labels make shared play easy to follow.
    for(const player of state.players){if(player.avatar){ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.shadowColor='#302048';ctx.shadowBlur=4;ctx.fillText(player.name,player.x,player.y+48);ctx.shadowBlur=0;}}
    rounded(15,12,176,48,18);ctx.fillStyle='#302047cc';ctx.fill();ctx.fillStyle='#fff';ctx.font='900 19px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('🦖  ISLAND PARTY',29,37);
    drawButton(820,16,124,49,state.theme==='night'?'#f6ac52':'#574c80',state.theme==='night'?'☀️ DAY':'🌙 NIGHT');
    if(state.messageTime>0){rounded(315,14,327,40,18);ctx.fillStyle='#36214ddd';ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.fillText(state.message,478,35);}
    rounded(8,462,944,69,22);ctx.fillStyle='#32204ed9';ctx.fill();
    tools.forEach((tool,i)=>{
      const x=285+i*104;rounded(x,469,86,55,17);ctx.fillStyle=state.tool===tool.key?tool.color:'#5d4a7d';ctx.fill();if(state.tool===tool.key){ctx.strokeStyle='#fff6ac';ctx.lineWidth=3;ctx.stroke();}
      ctx.font='23px system-ui';ctx.textAlign='center';ctx.fillText(tool.emoji,x+43,493);ctx.font='bold 9px system-ui';ctx.fillStyle='#fff';ctx.fillText(tool.label,x+43,517);
    });
    ctx.font='600 12px system-ui';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText(state.tool==='none'?'DRAG A SHARK · TAP TO SPLAT':'PICK A TOY, THEN TAP THE ISLAND',23,496);
  }
  function update(dt) {
    for (const pointer of state.pointers.values()) {
      if (!pointer.shooter?.avatar?.fancy) continue;
      pointer.repeat += dt;
      if (pointer.repeat >= .2) { pointer.repeat %= .2; fire(pointer.x, pointer.y, pointer.shooter); pointer.fired = true; }
    }
    state.time+=dt; if(state.messageTime>0)state.messageTime-=dt; state.shake=Math.max(0,state.shake-dt*14);
    for(const player of state.players){
      const dx=player.tx-player.x,dy=player.ty-player.y,d=Math.hypot(dx,dy);
      player.x+=dx*Math.min(1,dt*4.5);player.y+=dy*Math.min(1,dt*4.5);player.angle=Math.atan2(dy,dx)*.25;
      player.wobble=Math.max(0,player.wobble-dt*1.8);
      if(d>20&&state.time>player.smashAt){const close=state.objects.find(o=>Math.hypot(o.x-player.x,o.y-player.y)<62);if(close){hit(close,player.avatar?.fancy);player.smashAt=state.time+1.15;sound('chomp');}}
      if(player.popTimer){player.popTimer-=dt;if(player.popTimer<=0){player.popTimer=0;player.x=rand(170,800);player.y=rand(285,410);player.tx=player.x;player.ty=player.y;}}
    }
    for(const dino of state.dinos){dino.x+=dino.vx*dt;dino.y+=Math.sin(state.time*2+dino.wobble)*2.5*dt;if(dino.x<130||dino.x>860)dino.vx*=-1;dino.wobble=Math.max(0,dino.wobble-dt);if(dino.popTimer){dino.popTimer-=dt;if(dino.popTimer<=0){state.dinos.splice(state.dinos.indexOf(dino),1);state.dinos.push(makeDino(rand(260,790),rand(320,400)));}}}
    for(const object of state.objects){object.wobble=Math.max(0,(object.wobble||0)-dt);if(object.vy){object.vy+=155*dt;object.y+=object.vy*dt;if(object.y>415){object.y=415;object.vy*=-.3;}}}
    for(const shot of state.shots){shot.t+=dt;const f=Math.min(1,shot.t/.32);shot.x+=(shot.tx-shot.x)*f;shot.y+=(shot.ty-shot.y)*f;if(shot.t>.32&&!shot.hit){shot.hit=true;const target=shot.target||targetFor(shot.tx,shot.ty,null);if(target)hit(target,shot.fancy);else puff(shot.tx,shot.ty,7,'#8cf5ff',shot.fancy);}}
    state.shots=state.shots.filter(s=>s.t<.45);
    for(const particle of state.particles){particle.t+=dt;particle.x+=particle.vx*dt;particle.y+=particle.vy*dt;particle.vy+=170*dt;particle.vx*=.99;}
    state.particles=state.particles.filter(p=>p.t<p.life);
  }
  function frame(timestamp) {
    const dt=Math.min(.04,(timestamp-state.lastFrame)/1000||0);state.lastFrame=timestamp;update(dt);
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#1b1033';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(state.scale,0,0,state.scale,state.ox+rand(-state.shake,state.shake)*state.scale,state.oy+rand(-state.shake,state.shake)*state.scale);
    if(state.screen==='picker')drawPicker();else drawGame();requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
})();

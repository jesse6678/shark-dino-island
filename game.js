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
  const roster = [
    { kind: 'trex', name: 'T-REX', emoji: '🦖', color: '#79c48b', light: '#bce5ac', size: 1.38, speed: 1.3, big: true },
    { kind: 'triceratops', name: 'TRICERATOPS', emoji: '🦕', color: '#ed977f', light: '#ffd2a5', size: 1.04, speed: 1.2 },
    { kind: 'stegosaurus', name: 'STEGOSAURUS', emoji: '🦕', color: '#88bc82', light: '#c6e2a2', size: 1.03, speed: 1.1 },
    { kind: 'raptor', name: 'VELOCIRAPTOR', emoji: '🏃', color: '#e5ad6d', light: '#ffe0a3', size: .8, speed: 4 },
    { kind: 'brachiosaurus', name: 'BRACHIOSAURUS', emoji: '🦕', color: '#80c9ba', light: '#b8ebd4', size: 1.13, speed: .8, big: true },
    { kind: 'spinosaurus', name: 'SPINOSAURUS', emoji: '⛵', color: '#b57ba7', light: '#e9b7c9', size: 1.27, speed: 1, big: true },
    { kind: 'ankylosaurus', name: 'ANKYLOSAURUS', emoji: '🛡️', color: '#9ca777', light: '#cbd3a0', size: 1.02, speed: .9 },
    { kind: 'pachycephalosaurus', name: 'PACHYCEPHALOSAURUS', emoji: '🥚', color: '#deaf67', light: '#ffe09b', size: .9, speed: 2 },
    { kind: 'parasaurolophus', name: 'PARASAUROLOPHUS', emoji: '🎺', color: '#b88fc6', light: '#e4c1ed', size: 1.05, speed: 1.4 },
    { kind: 'dilophosaurus', name: 'DILOPHOSAURUS', emoji: '🌼', color: '#84c49a', light: '#bfe9b6', size: .9, speed: 1.9 },
    { kind: 'ptero', name: 'PTERODACTYL', emoji: '🪽', color: '#b18cdb', light: '#e6bbec', size: 1.1, speed: 2.6, zone: 'sky' },
    { kind: 'mosasaurus', name: 'MOSASAURUS', emoji: '🌊', color: '#669bc5', light: '#c6e6eb', size: 1.05, speed: 1.2, zone: 'water' },
    { kind: 'plesiosaurus', name: 'PLESIOSAURUS', emoji: '🫧', color: '#81c4b4', light: '#caede1', size: 1.05, speed: .8, zone: 'water' },
    { kind: 'megalodon', name: 'MEGALODON', emoji: '🦈', color: '#679ac1', light: '#d7edf4', size: 1.42, speed: .85, big: true, zone: 'water' },
    { kind: 'ghost', name: 'GHOST DINO', emoji: '👻', color: '#b8edf0', light: '#e3fbfa', size: .92, speed: 1.1 }
  ];
  const collectionKinds = roster.filter(d => d.kind !== 'ptero' && d.kind !== 'ghost');
  const biomeWeights = [
    ['ghost','ghost','dilophosaurus','ptero','parasaurolophus','triceratops','mosasaurus'],
    ['trex','trex','triceratops','triceratops','raptor','raptor','brachiosaurus','stegosaurus','parasaurolophus','ptero','dilophosaurus'],
    ['ankylosaurus','ankylosaurus','pachycephalosaurus','stegosaurus','trex','spinosaurus','ptero','mosasaurus'],
    ['spinosaurus','spinosaurus','mosasaurus','megalodon','megalodon','parasaurolophus','ptero','raptor'],
    ['plesiosaurus','plesiosaurus','mosasaurus','megalodon','pachycephalosaurus','brachiosaurus','ptero']
  ];
  const pickDino = biome => { const choices=biomeWeights[biome]; return choices[Math.floor(rand(0,choices.length))]; };
  const isWater = kind => roster.find(d => d.kind === kind)?.zone === 'water';
  const dinoY = kind => isWater(kind) ? rand(439,452) : kind === 'ptero' ? rand(205,285) : rand(345,400);
  const state = {
    screen: 'picker', selected: [], players: [], objects: [], dinos: [], shots: [], particles: [], pointers: new Map(), theme: 'night', tool: 'none', time: 0, shake: 0, message: 'Pick your rider(s)!', messageTime: 4, audio: null, lastFrame: 0, scale: 1, ox: 0, oy: 0, camera: 0, speed: 50, nextSpawn: 920, biome: 0, previousBiome: 0, biomeTime: 0, biomeLength: 48, transition: 1, bannerTime: 0, banner: '', stars: [], coins: 0, smashes: 0, power: null, powerTime: 0, powerIndex: 0, dinoIndex: -1, discovered: new Set(), met: new Set(),
  };
  const tools = [
    { key: 'block', label: 'BLOCKS', emoji: '🧱', color: '#f39b42' },
    { key: 'dino', label: 'DINO', emoji: '🦕', color: '#66d783' },
    { key: 'shark', label: 'SHARK', emoji: '🦈', color: '#69c9f3' },
    { key: 'none', label: 'PLAY!', emoji: '✨', color: '#be7cff' }
  ];
  const biomes = [
    { name: 'HAUNTED PUMPKIN ISLAND', sky: ['#38205f','#a25686'], day: ['#83c8ea','#f5ceab'], hill: '#71638b', land: '#63bc77', water: '#64d1d2', tree: '#638e70' },
    { name: 'SUNNY DINO JUNGLE', sky: ['#444f91','#9f82b6'], day: ['#77d8fa','#eaf4a5'], hill: '#78aa82', land: '#56c77b', water: '#55cfce', tree: '#359c6b' },
    { name: 'VOLCANO ISLAND', sky: ['#573669','#a36a83'], day: ['#87c9ee','#ffd69a'], hill: '#a47786', land: '#84ba73', water: '#68bcd0', tree: '#6a9666' },
    { name: 'CANDY REEF', sky: ['#60438d','#d481bb'], day: ['#94d7fa','#ffdbec'], hill: '#cf9dd0', land: '#8cdbb2', water: '#75ddec', tree: '#d78cbb' },
    { name: 'ICE CAVE GLACIER', sky: ['#233f78','#7899c2'], day: ['#9ad8fa','#ebfaff'], hill: '#91bad1', land: '#b6e6e4', water: '#80c9e9', tree: '#8bc6d4' }
  ];
  const rgb = hex => [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
  const blend = (a,b,t) => '#'+rgb(a).map((v,i) => Math.round(v+(rgb(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
  const palette = () => {
    const a=biomes[state.previousBiome], b=biomes[state.biome], t=state.transition;
    return { skyTop: blend(a[state.theme==='night'?'sky':'day'][0],b[state.theme==='night'?'sky':'day'][0],t), skyBottom: blend(a[state.theme==='night'?'sky':'day'][1],b[state.theme==='night'?'sky':'day'][1],t), hill:blend(a.hill,b.hill,t), land:blend(a.land,b.land,t), water:blend(a.water,b.water,t), tree:blend(a.tree,b.tree,t) };
  };
  const screenX = x => x-state.camera;
  const worldX = x => x+state.camera;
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
    const values = { roar: [210, 520], pop: [440, 720], chomp: [180, 320], splat: [640, 260], join: [520, 880], plop: [300, 460], sparkle: [780, 1040], theme: [420, 620] };
    const [from, to] = values[kind] || values.pop;
    osc.type = kind === 'chomp' || kind === 'roar' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(to, now + (kind === 'roar' ? .3 : kind === 'chomp' ? .17 : .11));
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(.09, now + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, now + (kind === 'roar' ? .36 : .22));
    osc.connect(gain); gain.connect(ac.destination); osc.start(now); osc.stop(now + (kind === 'roar' ? .37 : .23));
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
    state.dinos = [makeDino(550, 365, 'ghost'), makeDino(702, 328, 'parasaurolophus'), makeDino(424, 388, 'triceratops')];
    state.objects = [
      { type: 'tree', x: 335, y: 302, size: 1, health: 2 }, { type: 'house', x: 780, y: 365, size: 1, health: 3 },
      { type: 'rock', x: 628, y: 395, size: 1, health: 2 }, { type: 'tree', x: 852, y: 295, size: .8, health: 2 },
      { type: 'pumpkin', x: 490, y: 320, size: .8, health: 1 }, { type: 'rock', x: 368, y: 409, size: .7, health: 2 },
    ];
    state.camera=0; state.nextSpawn=920; state.biome=0; state.previousBiome=0; state.biomeTime=0; state.transition=1; state.biomeLength=48; state.bannerTime=3; state.banner=biomes[0].name; state.stars=[]; state.coins=0; state.smashes=0; state.power=null; state.powerTime=0; state.discovered.clear(); state.met.clear(); state.dinoIndex=-1;
    state.screen = 'game'; state.tool = 'none'; sound('join'); setMessage('Ready, set, SPLASH! Drag to swim!');
  }
  function makeDino(x, y, kind = 'trex') {
    const species = roster.find(d => d.kind === kind) || roster[0];
    return { x, y, vx: species.kind === 'raptor' ? rand(28, 50) : rand(-8, 8), wobble: 0, spin: 0, phase: rand(0, 6), ...species, health: species.big ? 3 : 1, maxHealth: species.big ? 3 : 1, invulnerable: 0 };
  }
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
    const wx=worldX(x);
    if (kind === 'block' && state.objects.length < 85) state.objects.push({ type: 'block', x: wx, y, size: rand(.75, 1.1), health: 2, vx: rand(-25, 25), vy: -30 });
    if (kind === 'dino') { const selected=roster[state.dinoIndex < 0 ? 0 : state.dinoIndex]; if (state.dinos.length < 27) state.dinos.push(makeDino(wx, selected.zone ? dinoY(selected.kind) : y, selected.kind)); }
    if (kind === 'shark' && state.players.length < 6) state.players.push({ ...makePlayer(state.selected[Math.min(state.players.length, state.selected.length - 1)] || 'Jack', state.players.length), x, y, tx: x, ty: y, name: 'Shark buddy', avatar: null });
    sound('plop'); puff(wx, y, 12, '#f8cf68'); setMessage(kind === 'block' ? 'A wobbly block!' : kind === 'dino' ? `${roster[Math.max(0,state.dinoIndex)].name} joins the party!` : 'Shark buddy joins the splash!');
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
    if (p.x >= 198 && p.x <= 316 && p.y < 70) { state.speed = state.speed === 50 ? 85 : 50; sound('pop'); setMessage(state.speed === 85 ? 'ZOOM ZOOM!' : 'Easy cruising!'); return; }
    if (p.x > 820 && p.y < 105) { state.theme = state.theme === 'night' ? 'day' : 'night'; sound('theme'); setMessage(state.theme === 'day' ? 'Sunny island time!' : 'Pumpkin moon time!'); return; }
    const tool = toolbarHit(p.x, p.y);
    if (tool) { if (tool === 'dino') { state.dinoIndex = (state.dinoIndex + 1) % roster.length; state.tool = 'dino'; setMessage(`${roster[state.dinoIndex].name}! Tap the island to add one!`); } else state.tool = state.tool === tool ? 'none' : tool; sound('pop'); return; }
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
    if (pointer.player) { pointer.player.tx = clamp(p.x, 80, 890); pointer.player.ty = clamp(p.y, 115, 425); }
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
      const ix=state.players.includes(item)?worldX(item.x):item.x;
      const d = Math.hypot(ix - x, item.y - y);
      const range = item.type ? (shooter?.avatar?.assist ? 125 : 84) : (shooter?.avatar?.assist ? 180 : 130);
      if (d < range && d < best) { target = item; best = d; }
    }
    return target;
  }
  function fire(x, y, shooter) {
    if (!shooter) return;
    const fancy = shooter.avatar?.fancy, assist = shooter.avatar?.assist;
    const wx=worldX(x);
    let target = targetFor(wx, y, shooter);
    if ((assist || fancy) && !target) {
      const candidates = [...state.dinos, ...state.players.filter(player => player !== shooter)];
      target = candidates.reduce((best, item) => Math.hypot((state.players.includes(item)?worldX(item.x):item.x) - worldX(shooter.x), item.y - shooter.y) < (best ? Math.hypot((state.players.includes(best)?worldX(best.x):best.x) - worldX(shooter.x), best.y - shooter.y) : 250) ? item : best, null);
    }
    if (assist && target && Math.hypot((state.players.includes(target)?worldX(target.x):target.x) - wx, target.y - y) > 110) return fire(state.players.includes(target)?target.x:screenX(target.x), target.y, { ...shooter, avatar: null });
    const aimedX = target ? (state.players.includes(target)?worldX(target.x):target.x) : wx, aimedY = target ? target.y : y;
    const count = state.power === 'RAINBOW BLASTER' ? 5 : fancy ? 3 : 1;
    for (let i = 0; i < count; i++) state.shots.push({ x: worldX(shooter.x), y: shooter.y - 20, tx: aimedX + (i - (count-1)/2) * (count>1 ? 18 : 0), ty: aimedY, t: 0, target, fancy: fancy || !!state.power, color: state.power === 'RAINBOW BLASTER' ? ['#ff80bb','#ffdb70','#8efba1','#7bdfff','#bc92ff'][i] : fancy ? '#ffbcf0' : '#8cf5ff' });
    sound('splat');
  }
  function puff(x, y, count, color, fancy = false) {
    const n = fancy ? count * 2 : count;
    if (state.particles.length > 200) state.particles.splice(0, state.particles.length-180);
    for (let i = 0; i < Math.min(n, 230-state.particles.length); i++) state.particles.push({ x, y, vx: rand(-145, 145), vy: rand(-180, 30), t: 0, life: rand(.6, 1.35), color: Math.random() > .5 && fancy ? ['#ff85d3', '#ffe77c', '#8ef6ff'][Math.floor(rand(0, 3))] : color, size: rand(3, fancy ? 9 : 7), star: fancy && Math.random() > .55 });
  }
  function hit(target, fancy = false) {
    if (!target) return;
    target.wobble = 1.1; target.spin = (target.spin || 0) + (Math.random() > .5 ? 8 : -8);
    if (target.type) {
      if (!state.objects.includes(target)) return;
      target.health -= state.power === 'GIANT SHARK' ? 5 : 1;
      puff(target.x, target.y - 15, 14, target.type === 'tree' ? '#9bde64' : '#ffcb73', fancy);
      if (target.health <= 0) {
        state.objects.splice(state.objects.indexOf(target), 1);
        puff(target.x, target.y - 15, 24, '#ffe88a', fancy); celebrateSmash(); state.shake = Math.max(state.shake, 5);
      } else setMessage('Wobble wobble!');
    } else if (state.dinos.includes(target)) {
      if (target.popTimer || target.invulnerable > 0) return;
      const first = !state.met.has(target.kind);
      if (first) { state.met.add(target.kind); if (collectionKinds.some(d => d.kind === target.kind)) state.discovered.add(target.kind); }
      target.health -= 1; target.invulnerable = .13;
      puff(target.x, target.y - 10, target.health ? 10 : target.big ? 34 : 20, '#fff08b', fancy || target.big);
      if (target.health <= 0) {
        target.popTimer = .48;
        celebrateSmash(target.big ? 3 : 1);
        state.shake = Math.max(state.shake, target.big ? 8 : 3);
        if(target.big) sound('roar');
      } else { setMessage(`${target.name} wiggles! ${target.health} more!`); sound('plop'); }
      if (first) { state.banner = `NEW DINO! ${target.name}!`; state.bannerTime = 3; setMessage(state.banner); }
    } else if (state.players.includes(target)) {
      if (target.popTimer) return;
      target.popTimer = .48;
      puff(worldX(target.x), target.y - 10, 20, '#fff08b', fancy || target.avatar?.fancy);
      celebrateSmash(); state.shake = Math.max(state.shake, 3);
    }
    sound('pop');
  }

  function celebrateSmash(points = 1) {
    const before = state.smashes; state.smashes += points;
    if(Math.floor(state.smashes/20)>Math.floor(before/20)) {
      state.power=['RAINBOW BLASTER','GIANT SHARK','RAPID CONFETTI'][state.powerIndex++%3];
      state.powerTime=10; state.bannerTime=3; state.banner=`POWER-UP! ${state.power}!`; setMessage(state.banner); sound('sparkle');
    } else setMessage('BOING! Silly smash!');
    if(Math.floor(state.smashes/100)>Math.floor(before/100)) {state.banner=`${state.smashes} SMASHES! WOW!`;state.bannerTime=3;setMessage(state.banner);}
  }
  function generateAhead() {
    while(state.nextSpawn < state.camera+W+500) {
      const x=state.nextSpawn, biome=state.biome;
      if(state.objects.length<85) {
        const kinds=biome===0?['pumpkin','tree','rock','house','block','fish']:biome===1?['tree','tree','rock','house','block','fish']:biome===2?['rock','tree','block','house','pumpkin','fish']:biome===3?['block','house','tree','pumpkin','rock','fish']:['rock','block','tree','house','rock','fish'];
        const type=kinds[Math.floor(rand(0,kinds.length))];
        state.objects.push({type,x:x+rand(-45,45),y:type==='tree'?rand(325,385):type==='block'?rand(350,410):type==='fish'?rand(380,425):rand(365,415),size:rand(.75,1.25),health:type==='house'?3:type==='pumpkin'?1:2,spin:0,wobble:0});
      }
      if(state.dinos.length<27 && Math.random()<.8) {const kind=pickDino(biome);state.dinos.push(makeDino(x+rand(55,130),dinoY(kind),kind));}
      if(state.stars.length<32) state.stars.push({x:x+rand(50,190),y:rand(345,420),phase:rand(0,6),kind:Math.random()<.5?'star':'coin'});
      if(Math.floor(x/1050)!==Math.floor((x+245)/1050) && state.objects.length<85) {
        const type=['tower','parade','volcano','octopus'][Math.floor(x/1050)%4];
        state.objects.push({type,x:x+125,y:407,size:1,health:5,wobble:0,spin:0});
        if(type==='parade' && state.dinos.length<24) for(let i=0;i<4;i++) state.dinos.push(makeDino(x+30+i*65,365+i%2*25,i%2?'brachiosaurus':'raptor'));
      }
      state.nextSpawn+=rand(195,265);
    }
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
    const t = state.time * d.speed + d.phase;
    const sea = d.zone === 'water';
    const flap = Math.sin(t * 2) * 10;
    const bounce = sea ? Math.sin(t) * 4 : d.kind === 'ptero' ? Math.sin(t) * 8 : Math.sin(t * 2) * (d.kind === 'raptor' ? 5 : d.kind === 'pachycephalosaurus' ? 4 : 2);
    ctx.save(); ctx.translate(d.x, d.y + bounce);
    ctx.rotate(Math.sin(t) * (sea ? .035 : .025) + d.spin * Math.min(1, d.wobble));
    ctx.scale(d.size, d.size);
    ctx.globalAlpha = d.kind === 'ghost' ? .78 : 1;
    const body = d.color, light = d.light;
    const oval = (x,y,rx,ry,color=body) => { ctx.fillStyle=color; ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill(); };
    const poly = (points,color=body) => {ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill();};
    const curve = (points,color=body,width=10) => {ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i+1<points.length;i+=2)ctx.quadraticCurveTo(...points[i],...points[i+1]);if(points.length%2===0)ctx.lineTo(...points[points.length-1]);ctx.stroke();};
    const eye = (x,y,r=5) => {oval(x,y,r,r,'#fff');oval(x+1.5,y+.5,r*.39,r*.49,'#31324e');oval(x-.9,y-1.7,1.3,1.3,'#fff');};
    const smile = (x,y,w=13) => {ctx.strokeStyle='#764765';ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-w/2,y);ctx.quadraticCurveTo(x,y+9,x+w/2,y);ctx.stroke();};
    const feet = (x1,x2,y=15) => {for(const x of [x1,x2]){curve([[x,-1],[x+Math.sin(t*3+x)*2,12],[x+2,y]],body,8);oval(x+5,y,9,4,light);}};
    if (d.kind === 'ptero') {
      poly([[-7,-3],[-39,-25+flap],[-48,5+flap],[-13,12]],light);
      poly([[3,-4],[27,-29-flap],[49,5-flap],[11,13]],body);
      oval(0,0,18,11);poly([[10,-4],[41,2],[12,10]],light);
      poly([[-1,-8],[10,-26],[17,-5]],body);eye(10,-5);smile(23,6,10);
    } else if (sea) {
      if(d.kind === 'plesiosaurus') {
        curve([[7,2],[13,-18],[18,-34],[25,-39]],body,13);
        oval(0,7,36,13);oval(27,-39,14,9);oval(-1,12,25,6,light);
        poly([[-29,6],[-52,16],[-48,3]],body);
        for(const x of [-14,20])poly([[x,11],[x-13,27],[x+9,18]],light);
        eye(34,-42,4);smile(34,-35,11);
      } else {
        poly([[-34,-2],[-64,-18],[-53,0],[-66,21],[-30,12]],body);
        oval(0,0,d.kind==='megalodon'?46:40,d.kind==='megalodon'?23:18);
        poly([[-7,-13],[8,-34],[19,-13]],light);
        poly([[0,11],[-19,29],[23,16]],body);
        oval(15,10,26,9,light);
        if(d.kind==='mosasaurus') {oval(37,2,19,12,body);oval(45,9,13,4,light);}
        eye(d.kind==='mosasaurus'?39:27,-7,5.5);smile(d.kind==='mosasaurus'?46:35,8,19);
        if(d.kind==='megalodon') {for(let i=0;i<3;i++)curve([[8+i*7,8],[10+i*7,13]],'#668eac',1.5);}
      }
    } else {
      // Silhouette details live behind the body so every species reads at toy scale.
      if(d.kind==='brachiosaurus') {
        curve([[14,1],[18,-38],[22+Math.sin(t)*3,-65],[30+Math.sin(t)*4,-75]],body,16);
        oval(32+Math.sin(t)*4,-75,17,10);
      }
      if(d.kind==='spinosaurus') {
        poly([[-29,-3],[-26,-20],[-18+Math.sin(t)*2,-46],[-7,-34],[4+Math.sin(t)*3,-52],[17,-35],[29,-5]],'#f6a66b');
        for(let i=0;i<4;i++)curve([[-19+i*11,-18],[-17+i*11,-34]],'#ffe5aa',1.5);
      }
      if(d.kind==='stegosaurus') {
        for(let i=0;i<5;i++)poly([[-29+i*13,-9],[-22+i*13,-29-(i%2)*7+Math.sin(t+i)*2],[-15+i*13,-10]],'#ffc474');
      }
      if(d.kind==='ankylosaurus') {
        for(let i=0;i<6;i++)poly([[-31+i*11,-9],[-26+i*11,-18],[-20+i*11,-10]],'#d3b78f');
      }
      if(d.kind==='triceratops') {
        poly([[14,-4],[12,-42],[28,-48],[49,-26],[42,3]],'#edb5a0');
        poly([[20,-32],[17,-54],[29,-35]],'#fff0d5');
        poly([[37,-29],[43,-49],[46,-24]],'#fff0d5');
      }
      if(d.kind==='parasaurolophus')curve([[19,-22],[10,-43],[-4,-49]],'#d98fba',11);
      if(d.kind==='dilophosaurus') {for(let i=0;i<7;i++){const a=i*Math.PI/3, pulse=1+Math.sin(t*2)*.08;poly([[25,-17],[25+Math.cos(a)*28*pulse,-17+Math.sin(a)*27*pulse],[29+Math.cos(a+.3)*26*pulse,-17+Math.sin(a+.3)*25*pulse]],i%2?'#ffcd78':'#f39a9a');}}
      if(d.kind==='ghost') {poly([[-24,4],[-33,18],[-22,13],[-10,19],[2,13],[16,19],[31,6]],'#d8f7f8');}
      else {
        const tail = d.kind==='stegosaurus'||d.kind==='ankylosaurus' ? -61 : -53;
        poly([[-20,-6],[tail,3],[-40,14],[-23,11]],body);
        if(d.kind==='stegosaurus')for(const [x,y] of [[-48,0],[-55,7],[-54,-8],[-62,3]])poly([[x,y],[x-12,y-4],[x-2,y+3]],'#ffe5aa');
        if(d.kind==='ankylosaurus')oval(-59,5+Math.sin(t*2)*4,12,10,'#ad8459');
      }
      const long = d.kind==='brachiosaurus', runner = d.kind==='raptor';
      feet(-16,15,runner?19:16);
      oval(0,0,runner?25:31,runner?13:19);
      oval(2,6,19,8,light);
      if(d.kind==='ankylosaurus') {for(let x=-22;x<=22;x+=10)oval(x,-13,6,4,'#c7ad82');}
      if(!long) {
        const big = d.kind==='trex';
        oval(big?23:27,-19,big?24:runner?14:19,big?21:runner?13:16);
        oval(big?38:37,-11,big?19:14,8,light);
        if(d.kind==='triceratops')poly([[43,-12],[60,-20],[49,-7]],'#fff0d5');
        if(d.kind==='pachycephalosaurus')oval(25,-32+Math.sin(t*2)*2,17,11,'#ffe49f');
        if(d.kind==='parasaurolophus')oval(25,-25,10,5,'#efc4d8');
        if(d.kind==='dilophosaurus') {poly([[16,-32],[13,-46],[26,-35]],'#f5a986');poly([[29,-31],[34,-45],[37,-28]],'#f5a986');}
        if(big || runner || d.kind==='spinosaurus' || d.kind==='dilophosaurus') {
          curve([[13,-10],[25,-1],[29,0]],body,big?5:4);oval(28,1,4,3,light);
        }
        eye(big?30:33,-26,big?7:5);smile(big?43:41,-10,big?18:13);
      } else {eye(36+Math.sin(t)*4,-79,5);smile(40+Math.sin(t)*4,-68,13);}
      if(d.kind==='ghost') {oval(-9,-21,7,7,'#fff');eye(32,-26,5);smile(41,-9);}
    }
    if(d.health < d.maxHealth){ctx.fillStyle='#fff';for(let i=0;i<d.health;i++)oval(-8+i*11,27,3,3,'#ffe484');}
    ctx.restore();
  }
  function drawObject(o) {
    ctx.save(); ctx.translate(o.x,o.y); ctx.rotate(o.spin*Math.min(1,o.wobble||0)); ctx.scale(o.size,o.size);
    if(o.type==='tower') {
      for(let i=0;i<8;i++){ctx.save();ctx.translate(Math.sin(state.time*2+i)*5,-i*25);ctx.rotate(Math.sin(state.time*2+i)*.05);ctx.fillStyle=['#ff96bb','#ffe079','#79dcc6','#b99aff'][i%4];rounded(-32,-20,64,24,5);ctx.fill();ctx.restore();}
    } else if(o.type==='parade') {
      ctx.fillStyle='#f5b3d8';rounded(-55,-80,110,65,20);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.fillText('PARADE!',0,-45);
    } else if(o.type==='volcano') {
      ctx.fillStyle='#8c789f';ctx.beginPath();ctx.moveTo(-75,6);ctx.lineTo(-25,-105);ctx.lineTo(29,-105);ctx.lineTo(80,6);ctx.fill();ctx.fillStyle='#ffb5d0';ctx.beginPath();ctx.ellipse(2,-105,29,8,0,0,Math.PI*2);ctx.fill();
      for(let i=0;i<8;i++){ctx.fillStyle=['#ffe47b','#90efdf','#ff9ecc'][i%3];ctx.beginPath();ctx.arc(Math.sin(state.time*1.7+i*3)*30,-125-(state.time*38+i*20)%75,4,0,Math.PI*2);ctx.fill();}
    } else if(o.type==='octopus') {
      ctx.strokeStyle='#ed82be';ctx.lineWidth=12;ctx.lineCap='round';for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo((i-2)*10,-25);ctx.quadraticCurveTo((i-2)*35,28+Math.sin(state.time*3+i)*10,(i-2)*36,3);ctx.stroke();}
      ctx.fillStyle='#f299cf';ctx.beginPath();ctx.ellipse(0,-55,48,54,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';for(let i of [-17,17]){ctx.beginPath();ctx.arc(i,-64,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#45364e';ctx.beginPath();ctx.arc(i+2,-62,4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';}ctx.strokeStyle='#753960';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-47,13,0,Math.PI);ctx.stroke();
    } else if(o.type==='fish') {
      ctx.fillStyle='#f7bb70';ctx.beginPath();ctx.ellipse(0,-10,22,12,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-17,-10);ctx.lineTo(-33,-21);ctx.lineTo(-33,0);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(10,-13,4,0,Math.PI*2);ctx.fill();
    } else if(o.type==='tree'){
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
    const colors=palette(), night=state.theme==='night';
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,colors.skyTop);sky.addColorStop(.75,colors.skyBottom);sky.addColorStop(1,colors.water);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    if(night){ctx.fillStyle='#fff1ae';ctx.beginPath();ctx.arc(825,77,39,0,Math.PI*2);ctx.fill();ctx.fillStyle=colors.skyTop;ctx.beginPath();ctx.arc(842,62,37,0,Math.PI*2);ctx.fill();
      for(let i=0;i<24;i++){const x=((i*173+51-state.camera*.06)%W+W)%W,y=(i*71+24)%220;ctx.globalAlpha=.5+Math.sin(state.time*2+i)*.2;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,1.6,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
    }else{ctx.fillStyle='#ffe76a';ctx.beginPath();ctx.arc(825,77,40,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle=colors.hill;
    for(let i=-1;i<5;i++){const x=i*360-((state.camera*.18)%360);ctx.beginPath();ctx.ellipse(x+145,360,240,110,0,Math.PI,Math.PI*2);ctx.fill();}
    ctx.fillStyle=colors.land;
    for(let i=-1;i<8;i++){const x=i*190-((state.camera*.42)%190);ctx.beginPath();ctx.ellipse(x+95,407,130,89,0,Math.PI,Math.PI*2);ctx.fill();}
    // Foreground trunks move faster than the distant hills.
    for(let i=-1;i<10;i++){const x=i*150+45-((state.camera*.72)%150);ctx.fillStyle='#725d73';ctx.fillRect(x-5,333+(i%3)*10,10,80);ctx.fillStyle=colors.tree;for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(x+(j-1)*12,330+(i%3)*10-j%2*10,20,0,Math.PI*2);ctx.fill();}}
    ctx.fillStyle=colors.water;ctx.fillRect(0,425,W,115);ctx.fillStyle=night?'#a9eff2':'#e8ffff';
    for(let i=-1;i<13;i++){const x=i*95-((state.camera*.92+state.time*10)%95);ctx.globalAlpha=.4;ctx.beginPath();ctx.ellipse(x,455+(i%3)*22,25,3,0,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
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
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();ctx.translate(-state.camera,0);
    for(const object of state.objects) drawObject(object);
    for(const dino of state.dinos) drawDino(dino);
    for(const star of state.stars){ctx.save();ctx.translate(star.x,star.y+Math.sin(state.time*3+star.phase)*5);ctx.rotate(Math.sin(state.time*2+star.phase)*.12);ctx.fillStyle=star.kind==='coin'?'#ffca58':'#fff38c';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold 22px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(star.kind==='coin'?'★':'✦',0,0);ctx.restore();}
    for(const shot of state.shots){ctx.globalAlpha=Math.max(0,1-shot.t/.42);ctx.fillStyle=shot.color;ctx.beginPath();ctx.arc(shot.x,shot.y,shot.fancy?13:10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(shot.x-3,shot.y-3,3,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
    for(const particle of state.particles){ctx.globalAlpha=Math.max(0,1-particle.t/particle.life);ctx.fillStyle=particle.color;
      if(particle.star){ctx.save();ctx.translate(particle.x,particle.y);ctx.rotate(particle.t*6);ctx.font=`bold ${particle.size*2}px system-ui`;ctx.textAlign='center';ctx.fillText('✦',0,0);ctx.restore();}
      else {ctx.beginPath();ctx.arc(particle.x,particle.y,particle.size*(1-particle.t/particle.life*.4),0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
    ctx.restore();
    for(const player of state.players){drawShark(player.x,player.y,player.color,player.angle,player.avatar,player.wobble,state.power==='GIANT SHARK'?1.45:1);
      if(player.avatar){ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.shadowColor='#302048';ctx.shadowBlur=4;ctx.fillText(player.name,player.x,player.y+(state.power==='GIANT SHARK'?60:48));ctx.shadowBlur=0;}}
    rounded(12,10,174,55,18);ctx.fillStyle='#302047dd';ctx.fill();ctx.fillStyle='#fff';ctx.font='900 17px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('★ '+state.coins+'  💥 '+state.smashes,25,29);ctx.font='bold 10px system-ui';ctx.fillText(`DINOS: ${state.discovered.size}/${collectionKinds.length}`,27,51);
    drawButton(195,16,120,49,'#ef9b53',state.speed===50?'FASTER »':'« SLOWER');
    drawButton(820,16,124,49,state.theme==='night'?'#f6ac52':'#574c80',state.theme==='night'?'☀️ DAY':'🌙 NIGHT');
    if(state.messageTime>0){rounded(329,14,317,40,18);ctx.fillStyle='#36214ddd';ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText(state.message,487,35,305);}
    if(state.bannerTime>0){ctx.globalAlpha=Math.min(1,state.bannerTime);rounded(220,95,520,75,24);ctx.fillStyle='#40335cdd';ctx.fill();ctx.strokeStyle='#fff4a4';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='900 24px system-ui';ctx.fillText(state.banner,480,139,490);ctx.globalAlpha=1;}
    if(state.powerTime>0){ctx.fillStyle='#fff';ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.fillText(`✨ ${state.power} ${Math.ceil(state.powerTime)}s`,480,87);}
    rounded(8,462,944,69,22);ctx.fillStyle='#32204ed9';ctx.fill();
    tools.forEach((tool,i)=>{const x=285+i*104;rounded(x,469,86,55,17);ctx.fillStyle=state.tool===tool.key?tool.color:'#5d4a7d';ctx.fill();if(state.tool===tool.key){ctx.strokeStyle='#fff6ac';ctx.lineWidth=3;ctx.stroke();}ctx.font='23px system-ui';ctx.textAlign='center';ctx.fillText(tool.key==='dino' && state.dinoIndex>=0?roster[state.dinoIndex].emoji:tool.emoji,x+43,493);ctx.font='bold 9px system-ui';ctx.fillStyle='#fff';ctx.fillText(tool.key==='dino' && state.dinoIndex>=0?roster[state.dinoIndex].name:tool.label,x+43,517,82);});
    ctx.font='600 12px system-ui';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText(state.tool==='none'?'DRAG A SHARK · TAP TO SPLAT':'PICK A TOY, THEN TAP THE ISLAND',23,496);
  }
  function update(dt) {
    if(state.screen!=='game') {state.time+=dt;return;}
    state.time+=dt;state.camera+=state.speed*dt;state.biomeTime+=dt;
    if(state.biomeTime>=state.biomeLength){state.biomeTime=0;state.biomeLength=rand(44,56);state.previousBiome=state.biome;state.biome=(state.biome+1)%biomes.length;state.transition=0;state.bannerTime=3.5;state.banner=biomes[state.biome].name;setMessage('A new island to explore!');sound('sparkle');}
    state.transition=Math.min(1,state.transition+dt/4);state.bannerTime=Math.max(0,state.bannerTime-dt);
    if(state.powerTime>0){state.powerTime=Math.max(0,state.powerTime-dt);if(state.powerTime===0)state.power=null;}
    generateAhead();
    state.objects=state.objects.filter(o=>o.x>state.camera-150);
    state.dinos=state.dinos.filter(d=>d.x>state.camera-150);
    state.stars=state.stars.filter(star=>star.x>state.camera-50);
    for(const pointer of state.pointers.values()) {
      const rapid=state.power==='RAPID CONFETTI';
      if(!pointer.shooter?.avatar?.fancy && !rapid) continue;
      pointer.repeat+=dt;const interval=rapid?.12:.2;
      if(pointer.repeat>=interval){pointer.repeat%=interval;fire(pointer.x,pointer.y,pointer.shooter||pointer.player||state.players[0]);pointer.fired=true;}
    }
    if(state.messageTime>0)state.messageTime-=dt;state.shake=Math.max(0,state.shake-dt*14);
    for(const player of state.players){
      const dx=player.tx-player.x,dy=player.ty-player.y,d=Math.hypot(dx,dy);
      player.x+=dx*Math.min(1,dt*4.5);player.y+=dy*Math.min(1,dt*4.5);player.angle=Math.atan2(dy,dx)*.25;
      player.wobble=Math.max(0,player.wobble-dt*1.8);
      if(state.power==='GIANT SHARK') {
        for(const object of state.objects.filter(o=>Math.hypot(o.x-worldX(player.x),o.y-player.y)<105)) hit(object,true);
        for(const dino of state.dinos.filter(o=>!o.popTimer&&Math.hypot(o.x-worldX(player.x),o.y-player.y)<110)) hit(dino,true);
      } else if(d>20&&state.time>player.smashAt){
        const close=state.objects.find(o=>Math.hypot(o.x-worldX(player.x),o.y-player.y)<55);
        if(close){hit(close,player.avatar?.fancy);player.smashAt=state.time+1.15;sound('chomp');}
      }
      if(player.popTimer){player.popTimer-=dt;if(player.popTimer<=0){player.popTimer=0;player.x=rand(170,800);player.y=rand(285,410);player.tx=player.x;player.ty=player.y;}}
      for(let i=state.stars.length-1;i>=0;i--){const star=state.stars[i];if(Math.hypot(star.x-worldX(player.x),star.y-player.y)<(player.avatar?.assist?76:state.power==='GIANT SHARK'?85:50)){state.stars.splice(i,1);state.coins++;puff(star.x,star.y,9,'#fff49b',true);sound('sparkle');if(state.coins%25===0)setMessage(`${state.coins} STARS! SUPER SWIMMER!`);}}
    }
    for(let i=state.dinos.length-1;i>=0;i--){const dino=state.dinos[i];dino.x+=dino.vx*dt*(dino.kind==='raptor' ? 1.2+Math.sin(state.time*5+dino.phase)*.8 : 1);dino.wobble=Math.max(0,dino.wobble-dt);dino.invulnerable=Math.max(0,dino.invulnerable-dt);if(dino.kind==='trex' && Math.sin(state.time*dino.speed*2+dino.phase)>.985 && dino.x>state.camera && dino.x<state.camera+W)state.shake=Math.max(state.shake,.7);if(dino.popTimer){dino.popTimer-=dt;if(dino.popTimer<=0)state.dinos.splice(i,1);}}
    for(const object of state.objects){object.wobble=Math.max(0,(object.wobble||0)-dt);if(object.type==='fish')object.y+=Math.sin(state.time*4+object.x)*26*dt;if(object.type==='block'&&!object.vy)object.y+=Math.sin(state.time*3+object.x)*8*dt;if(object.vy){object.vy+=155*dt;object.y+=object.vy*dt;if(object.y>415){object.y=415;object.vy*=-.3;}}}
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

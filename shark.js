// Great white shark art for Shark & Dino Island. Pre-rendered sprites; per frame only transforms.
(() => {
  'use strict';
  const HX = 25, HY = 8, MAX = 0.62, STEPS = 11, CURVE = 1.35;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; };
  let cacheRes = 0;
  const cache = new Map();

  function sprite(x0, y0, w, h, res, paint) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w * res)); c.height = Math.max(1, Math.ceil(h * res));
    const g = c.getContext('2d');
    g.setTransform(res, 0, 0, res, -x0 * res, -y0 * res); g.lineJoin = 'round'; g.lineCap = 'round';
    paint(g);
    return { c, x0, y0, w, h };
  }
  const blit = (ctx, e) => ctx.drawImage(e.c, e.x0, e.y0, e.w, e.h);

  function bodyPath(g) {
    g.beginPath(); g.moveTo(-48, -2);
    g.bezierCurveTo(-34, -10, -18, -21, 2, -21);
    g.bezierCurveTo(20, -21, 36, -15, 44, -8);
    g.quadraticCurveTo(50, -4.5, 53.5, 0);
    g.quadraticCurveTo(53, 4, 47, 5);
    g.quadraticCurveTo(36, 8.5, HX, HY);
    g.quadraticCurveTo(28, 13, 21, 16);
    g.bezierCurveTo(6, 19, -14, 16, -30, 9);
    g.quadraticCurveTo(-40, 5, -48, 2);
    g.closePath();
  }
  const finPath = (g, pts) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); g.closePath(); };
  const ink = 'rgba(22,32,48,.55)';
  function fill(g, f, outline = true) { g.fillStyle = f; g.fill(); if (outline) { g.strokeStyle = ink; g.lineWidth = 1.1; g.stroke(); } }
  // Wavy countershading edge: grey back above, white belly below.
  const bellyLine = x => x < 18 ? 1.5 + Math.sin(x * .33) * 1.4 + Math.sin(x * .9) * .5 : 1.5 - (x - 18) * .22 + Math.sin(x * .7) * 1.1;
  function teeth(g, x0, y0, x1, y1, n, len, dir) {
    g.fillStyle = '#ffffff'; g.strokeStyle = 'rgba(60,40,60,.35)'; g.lineWidth = .35;
    for (let i = 0; i < n; i++) {
      const f = (i + .5) / n, x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f, w = 1.15 - f * .3, l = len * (1 - Math.abs(f - .45) * .5);
      g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + .15, y + l * dir); g.lineTo(x + w, y); g.closePath(); g.fill(); g.stroke();
    }
  }

  function make(color, res) {
    res = Math.round((res || 2) * 100) / 100;
    if (res !== cacheRes) { cache.clear(); cacheRes = res; }
    const key = color;
    let s = cache.get(key);
    if (s) return s;
    const back = mix('#647585', color, .44), top = mix(back, '#18212e', .38), fin = mix(mix(back, color, .22), '#1a2230', .2), belly = '#f7fbfd';
    const body = sprite(-52, -48, 110, 82, res, g => {
      // Dorsal fin: convex leading edge, concave trailing edge.
      finPath(g, [20, -18, 13, -36, 2, -45, 4, -30, -7, -17]); fill(g, lin(g, 0, -45, 0, -16, [top, fin]));
      finPath(g, [-33, -7, -36, -10, -39, -13, -36, -9, -40, -4]); fill(g, top);
      finPath(g, [-31, 7, -35, 11, -39, 13, -36, 9, -38, 4]); fill(g, fin);
      finPath(g, [-16, 14, -21, 18, -27, 21, -23, 16, -24, 11]); fill(g, fin);
      bodyPath(g); fill(g, lin(g, 0, -21, 0, 6, [top, back, mix(back, '#c9d3dc', .25)]), false);
      g.save(); bodyPath(g); g.clip();
      g.beginPath(); g.moveTo(-52, 30); for (let x = -52; x <= 56; x += 2) g.lineTo(x, bellyLine(x)); g.lineTo(56, 30); g.closePath();
      g.fillStyle = belly; g.fill();
      g.strokeStyle = 'rgba(40,55,75,.28)'; g.lineWidth = .9; g.beginPath(); for (let x = -52; x <= 56; x += 2) g.lineTo(x, bellyLine(x) - .3); g.stroke();
      g.fillStyle = lin(g, 0, -22, 0, 18, ['rgba(255,255,255,.22)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)', 'rgba(40,55,80,.2)']); g.fillRect(-52, -24, 108, 44);
      g.fillStyle = lin(g, -48, 0, 54, 0, ['rgba(20,30,50,.22)', 'rgba(20,30,50,0)', 'rgba(255,255,255,.08)']); g.fillRect(-52, -24, 108, 44);
      g.restore();
      bodyPath(g); g.strokeStyle = ink; g.lineWidth = 1.2; g.stroke();
      // Five gill slits, curving toward the head.
      for (let i = 0; i < 5; i++) {
        const x = 8.5 + i * 3.3, h = 6.5 - Math.abs(i - 2) * .4;
        g.strokeStyle = 'rgba(25,35,52,.42)'; g.lineWidth = .8; g.beginPath(); g.moveTo(x + .6, -h); g.quadraticCurveTo(x + 2.4, 0, x - .4, h); g.stroke();
      }
      // Pectoral fin.
      finPath(g, [3, 8, 1, 22, -10, 31, 6, 25, 17, 10]); fill(g, lin(g, 0, 8, -6, 30, [fin, mix(fin, '#18212e', .3)]));
      g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = .7; g.beginPath(); g.moveTo(14, 11); g.quadraticCurveTo(6, 22, -7, 29.5); g.stroke();
      // Big black eye with a tiny glint.
      g.fillStyle = 'rgba(20,30,45,.25)'; g.beginPath(); g.ellipse(36.5, -4.6, 4.6, 4.1, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0b0d14'; g.beginPath(); g.ellipse(36.5, -5, 3.6, 3.3, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(37.6, -6.3, 1, 0, Math.PI * 2); g.fill();
      g.globalAlpha = .6; g.beginPath(); g.arc(35.3, -3.8, .45, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      g.fillStyle = 'rgba(15,20,30,.7)'; g.beginPath(); g.ellipse(47.5, -.8, 1.3, .6, -.3, 0, Math.PI * 2); g.fill();
      // Upper jaw: teeth hang below the lip line.
      teeth(g, 28, 7.6, 46, 5.4, 7, 2.6, 1);
      g.strokeStyle = 'rgba(30,25,40,.75)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(47, 5); g.quadraticCurveTo(36, 8.5, HX, HY); g.quadraticCurveTo(23.5, 9, 22.5, 11); g.stroke();
    });
    // Lower jaw and mouth are painted hinge-relative so they can rotate about the jaw joint.
    const jaw = sprite(-6, -6, 30, 20, res * 2, g => {
      g.translate(-HX, -HY);
      g.beginPath(); g.moveTo(47, 5); g.quadraticCurveTo(36, 8.5, HX, HY); g.quadraticCurveTo(23, 11, 24.5, 14); g.quadraticCurveTo(32, 16.5, 40.5, 13.5); g.quadraticCurveTo(46.5, 10.5, 47, 5); g.closePath();
      fill(g, lin(g, 0, 6, 0, 16, [belly, belly, '#d5dee6']));
      g.strokeStyle = '#c45470'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(46.3, 5.6); g.quadraticCurveTo(36, 8.9, 26, 8.6); g.stroke();
      teeth(g, 28.5, 8.3, 45.5, 6, 7, 2.3, -1);
    });
    const mouth = sprite(-4, -16, 28, 20, res * 2, g => {
      const lo = [[0, 0], [11, .6], [22, -3]], up = lo.map(([x, y]) => [(x * Math.cos(MAX) + y * Math.sin(MAX)) * .88, (-x * Math.sin(MAX) + y * Math.cos(MAX)) * .88]);
      g.beginPath(); g.moveTo(-1.5, 0); g.quadraticCurveTo(lo[1][0], lo[1][1], lo[2][0], lo[2][1]); g.quadraticCurveTo(15, -7.5, up[2][0], up[2][1]); g.quadraticCurveTo(up[1][0], up[1][1], -1.5, 0); g.closePath();
      const gr = g.createRadialGradient(0, -1, .5, 4, -2, 22); gr.addColorStop(0, '#5a1428'); gr.addColorStop(.35, '#a8344e'); gr.addColorStop(1, '#ec7a90');
      g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(70,20,40,.6)'; g.lineWidth = .8; g.stroke();
      g.fillStyle = '#f59aa8'; g.beginPath(); g.ellipse(10, -1.3, 7.5, 1.9, -.05, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(160,50,75,.6)'; g.lineWidth = .5; g.beginPath(); g.moveTo(5, -1.2); g.lineTo(15, -1.6); g.stroke();
    });
    const tail = sprite(-26, -35, 32, 66, res, g => {
      finPath(g, [3, -3.5, -4, -18, -21, -32, -11, -14, -10, 0, -11, 12, -19, 27, -6, 13, 3, 3.5]);
      fill(g, lin(g, 0, -32, 0, 27, [top, fin, mix(fin, '#d4dde5', .2)]));
      g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = .7; g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(-6, -16, -18, -29); g.stroke();
    });
    s = { body, jaw, mouth, tail, frames: [], res, hinge: [HX, HY], maxOpen: MAX };
    cache.set(key, s);
    return s;
  }

  // Whole-shark poses (jaw + mouth + body) baked lazily per quantized jaw angle, so a frame costs one body blit like the old shark.
  const angleOf = i => MAX * Math.pow(i / STEPS, CURVE);
  function pose(s, open) {
    const i = Math.max(0, Math.min(STEPS, Math.round(STEPS * Math.pow(Math.max(0, open) / MAX, 1 / CURVE))));
    let f = s.frames[i];
    if (f) return f;
    const b = s.body, res = s.res, a = angleOf(i);
    f = sprite(b.x0, b.y0, b.w, b.h, res, g => {
      g.translate(HX, HY); g.rotate(a);
      if (a > .02) blit(g, s.mouth);
      blit(g, s.jaw);
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(b.c, 0, 0);
    });
    s.frames[i] = f;
    return f;
  }

  const phaseOf = c => (parseInt(c.slice(1, 7), 16) % 997) / 997 * 6.283;
  const ease = q => q * q * (3 - 2 * q);
  // Jaw angle in radians: idle chew, wider when racing to the target, wide chomp right after a bite.
  function mouthOpen(time, ent, color) {
    const s = .5 + .5 * Math.sin(time * 6.283 / (ent ? 1.2 : 1.1) + phaseOf(color));
    if (!ent) return .05 + .26 * ease(s);
    let o = .03 + .12 * ease(s);
    if (ent.tx !== undefined) o += .16 * Math.min(1, Math.hypot(ent.tx - ent.x, ent.ty - ent.y) / 140);
    const left = (ent.chompAt || 0) - time;
    if (left > 0 && left <= .55) { const q = 1 - left / .55, w = q < .14 ? ease(q / .14) : q < .62 ? 1 : 1 - ease(Math.min(1, (q - .62) / .3)); o = Math.max(o, MAX * w); }
    return Math.min(MAX, o);
  }

  // Draws in the shark's local space (the caller already translated/rotated/scaled). Returns false on failure so the game can fall back.
  function draw(ctx, color, x, time, ent, res) {
    let s, f;
    try { s = make(color, res); f = pose(s, mouthOpen(time, ent, color)); } catch (err) { return false; }
    ctx.save(); ctx.translate(-45, 0); ctx.rotate(.22 * Math.sin(7 * time + .01 * x)); blit(ctx, s.tail); ctx.restore();
    ctx.save(); ctx.scale(1, 1 + .012 * Math.sin(2.2 * time + x)); blit(ctx, f); ctx.restore();
    return true;
  }

  window.SharkArt = { make, draw, mouthOpen, pose };
})();

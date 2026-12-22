(() => {
  // The hero is a small plowing toy: clear the snow and see what is under it.
  const canvas = document.getElementById('snow');
  const eyes = document.getElementById('eyes');
  const pct = document.getElementById('pct');
  const line = document.getElementById('radio-line');
  const looks = [...document.querySelectorAll('.look')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas?.getContext('2d');

  if (ctx) {
    const field = document.createElement('canvas');
    const f = field.getContext('2d');
    const COLS = 50, ROWS = 40;
    let W = 0, H = 0, dpr = 1, blade = 70, cells = new Uint8Array(COLS * ROWS);
    let truck, goal = null, auto = [], puffs = [], running = false, last = 0, stage = 0, seen = true;

    function layField() {
      const g = f.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#c3c9f2'); g.addColorStop(1, '#eceefe');
      f.globalCompositeOperation = 'source-over';
      f.fillStyle = g; f.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) {
        const x = Math.random() * W, y = Math.random() * H, r = W * (.05 + Math.random() * .1);
        f.save(); f.translate(x, y); f.scale(1, .5);
        const d = f.createRadialGradient(0, 0, 0, 0, 0, r);
        d.addColorStop(0, 'rgba(255,255,255,.7)'); d.addColorStop(1, 'rgba(255,255,255,0)');
        f.fillStyle = d; f.fillRect(-r, -r, r * 2, r * 2); f.restore();
      }
      f.fillStyle = 'rgba(118,128,196,.5)';
      for (let i = 0; i < 90; i++) f.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }

    function clear(x0, y0, x1, y1) {
      f.lineCap = 'round'; f.lineJoin = 'round';
      const stroke = (w, style, op) => {
        f.globalCompositeOperation = op; f.strokeStyle = style; f.lineWidth = w;
        f.beginPath(); f.moveTo(x0, y0); f.lineTo(x1 + .01, y1); f.stroke();
      };
      stroke(blade * 1.22, '#ffffff', 'source-atop');
      stroke(blade * 1.07, '#8f98d6', 'source-atop');
      stroke(blade, '#000', 'destination-out');
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8) || 1, r = blade / 2;
      for (let s = 0; s <= steps; s++) {
        const x = x0 + (x1 - x0) * s / steps, y = y0 + (y1 - y0) * s / steps;
        const c0 = Math.max(0, Math.floor((x - r) / W * COLS)), c1 = Math.min(COLS - 1, Math.floor((x + r) / W * COLS));
        const r0 = Math.max(0, Math.floor((y - r) / H * ROWS)), r1 = Math.min(ROWS - 1, Math.floor((y + r) / H * ROWS));
        for (let j = r0; j <= r1; j++) for (let i = c0; i <= c1; i++) {
          if (Math.hypot((i + .5) / COLS * W - x, (j + .5) / ROWS * H - y) <= r) cells[j * COLS + i] = 1;
        }
      }
    }

    function report() {
      const done = Math.round(cells.reduce((a, b) => a + b, 0) / cells.length * 100);
      pct.textContent = `${done}%`;
      if (stage < 1 && done >= 22) { stage = 1; eyes.classList.remove('shut'); line.textContent = 'Did something just blink out there?'; }
      if (stage < 2 && done >= 50) { stage = 2; line.textContent = 'Halfway. Do not look it in the eye.'; }
      if (stage < 3 && done >= 85) { stage = 3; line.textContent = 'That’s 85%. You’re hired. 100 levels to go.'; }
    }

    function look() {
      const nx = (truck.x / W - .5) * 2, ny = (truck.y / H - .52) * 2;
      looks.forEach(g => { g.style.transform = `translate(${(nx * 46).toFixed(1)}px, ${(ny * 40).toFixed(1)}px)`; });
    }

    function drawTruck() {
      const u = blade / 62;
      ctx.save();
      ctx.translate(truck.x, truck.y); ctx.rotate(truck.a); ctx.scale(u, u);
      const beam = ctx.createRadialGradient(40, 0, 4, 70, 0, 92);
      beam.addColorStop(0, 'rgba(255,240,180,.75)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(30, -12); ctx.lineTo(150, -52); ctx.lineTo(150, 52); ctx.lineTo(30, 12); ctx.fill();
      ctx.fillStyle = 'rgba(20,22,58,.3)'; ctx.fillRect(-46, -14, 78, 40);
      const box = (x, y, w, h, c) => { ctx.fillStyle = '#05061a'; ctx.fillRect(x - 2.5, y - 2.5, w + 5, h + 5); ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
      box(-40, -21, 14, 42, '#05061a'); box(6, -21, 14, 42, '#05061a');
      box(-46, -16, 42, 32, '#f5f6ff'); box(-4, -17, 30, 34, '#ff6a1a');
      box(13, -13, 8, 26, '#5f8fd6'); box(1, -5, 8, 10, '#ffc629');
      box(31, -31, 9, 62, '#ffc629');
      ctx.save(); ctx.beginPath(); ctx.rect(31, -31, 9, 62); ctx.clip(); ctx.fillStyle = '#05061a';
      for (let y = -34; y < 34; y += 17) { ctx.beginPath(); ctx.moveTo(31, y); ctx.lineTo(40, y + 6); ctx.lineTo(40, y + 14); ctx.lineTo(31, y + 8); ctx.fill(); }
      ctx.restore(); ctx.restore();
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(field, 0, 0, W, H);
      ctx.fillStyle = '#fff';
      puffs.forEach(p => { ctx.globalAlpha = p.t; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
      drawTruck();
    }

    function step(now) {
      const dt = Math.min(.04, (now - last) / 1000 || .016); last = now;
      const to = goal || auto[0];
      let moving = false;
      if (to) {
        const dx = to.x - truck.x, dy = to.y - truck.y, d = Math.hypot(dx, dy);
        if (d < 6) { if (goal) goal = null; else auto.shift(); moving = auto.length > 0; }
        else {
          moving = true;
          let turn = Math.atan2(dy, dx) - truck.a;
          turn = Math.atan2(Math.sin(turn), Math.cos(turn));
          truck.a += turn * Math.min(1, dt * 11);
          const go = Math.min(d, W * (goal ? 1.25 : .85) * dt), px = truck.x, py = truck.y;
          truck.x += dx / d * go; truck.y += dy / d * go;
          clear(px, py, truck.x, truck.y);
          for (let i = 0; i < 2 && puffs.length < 90; i++) {
            const side = Math.random() < .5 ? -1 : 1, n = truck.a + side * Math.PI / 2;
            puffs.push({ x: truck.x + Math.cos(truck.a) * blade * .5 + Math.cos(n) * blade * .45, y: truck.y + Math.sin(truck.a) * blade * .5 + Math.sin(n) * blade * .45, vx: Math.cos(n) * 70, vy: Math.sin(n) * 70, r: blade * (.05 + Math.random() * .1), t: .95 });
          }
          report(); look();
        }
      }
      puffs = puffs.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt * 1.9; return p.t > 0; });
      draw();
      if ((moving || puffs.length) && seen) requestAnimationFrame(step); else running = false;
    }
    function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); } }

    function setup() {
      const box = canvas.getBoundingClientRect();
      if (!box.width || (Math.abs(box.width - W) < 2 && Math.abs(box.height - H) < 2)) return;
      W = box.width; H = box.height; dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = field.width = Math.round(W * dpr); canvas.height = field.height = Math.round(H * dpr);
      f.setTransform(dpr, 0, 0, dpr, 0, 0);
      blade = Math.max(50, Math.min(100, W * .14));
      cells.fill(0); stage = 0; puffs = []; goal = null; eyes.classList.add('shut');
      layField();
      const gap = blade * .84, top = H * .515 - gap;
      truck = { x: -blade, y: top, a: 0 };
      const route = [[.93, 0], [.93, 1], [.07, 1], [.07, 2], [.9, 2]].map(([x, n]) => ({ x: W * x, y: top + gap * n }));
      if (still) {
        let p = truck; route.forEach(q => { clear(p.x, p.y, q.x, q.y); p = q; });
        truck = { ...p, a: 0 }; report(); look(); draw();
      } else { auto = route; look(); draw(); wake(); }
    }

    const at = e => { const b = canvas.getBoundingClientRect(); return { x: Math.max(0, Math.min(W, e.clientX - b.left)), y: Math.max(0, Math.min(H, e.clientY - b.top)) }; };
    let down = false;
    canvas.addEventListener('pointerdown', e => { down = true; auto = []; goal = at(e); wake(); });
    canvas.addEventListener('pointermove', e => { if (down || (e.pointerType === 'mouse' && !auto.length)) { goal = at(e); wake(); } });
    ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { down = false; }));
    canvas.addEventListener('keydown', e => {
      const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (!d) return;
      e.preventDefault(); auto = [];
      goal = { x: Math.max(0, Math.min(W, truck.x + d[0] * blade)), y: Math.max(0, Math.min(H, truck.y + d[1] * blade)) };
      wake();
    });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && (auto.length || goal)) wake(); }).observe(canvas);
    new ResizeObserver(setup).observe(canvas);
    setup();
  }

  const trucks = document.getElementById('trucks');
  document.querySelectorAll('.garage-nav button').forEach(b => b.addEventListener('click', () => {
    trucks.scrollBy({ left: b.dataset.step * trucks.clientWidth * .8, behavior: still ? 'auto' : 'smooth' });
  }));
})();

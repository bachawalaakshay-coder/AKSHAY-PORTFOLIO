(() => {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    canvas.remove();
    return;
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const PALETTES = {
    amber: { primary: '245, 166, 35', secondary: '56, 232, 212' },
    cyan: { primary: '56, 232, 212', secondary: '126, 166, 255' },
    emerald: { primary: '52, 211, 153', secondary: '245, 166, 35' }
  };

  let width = 0, height = 0, dpr = 1;
  let cols = 30, rows = 18;
  let rafId = null, isPaused = false;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  // Sparse floating signal beacons for foreground depth
  const beacons = Array.from({ length: 14 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 62) / 100,
    speed: 0.00018 + (i % 4) * 0.00007,
    phase: i * 1.3,
    isPrimary: i % 2 === 0
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (width < 640) { cols = 18; rows = 13; }
    else if (width < 1024) { cols = 24; rows = 15; }
    else { cols = 32; rows = 18; }
  }

  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / Math.max(width, 1) - 0.5) * 2;
    pointer.ty = (e.clientY / Math.max(height, 1) - 0.5) * 2;
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isPaused = true;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    } else {
      isPaused = false;
      if (!rafId) rafId = requestAnimationFrame(render);
    }
  });

  window.addEventListener('resize', resize, { passive: true });
  resize();

  function render(now) {
    if (isPaused) return;
    const t = now * 0.00075;
    const accentName = document.documentElement.dataset.accent || 'amber';
    const pal = PALETTES[accentName] || PALETTES.amber;

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    ctx.clearRect(0, 0, width, height);

    // 1. Subtle upper-sky signal beacons
    for (const b of beacons) {
      const bx = ((b.x + now * b.speed * 0.25) % 1) * width + pointer.x * -14;
      const by = b.y * height + Math.sin(t + b.phase) * 10 + pointer.y * -8;
      const pulse = 0.28 + 0.22 * Math.sin(t * 2 + b.phase);
      ctx.fillStyle = `rgba(${b.isPrimary ? pal.primary : pal.secondary}, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(bx, by, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. 3D Perspective Topographic Wireframe Horizon
    const fov = width < 640 ? 340 : 480;
    const horizonY = height * (0.46 + pointer.y * 0.03);
    const camX = pointer.x * 55;
    const camY = 125 + pointer.y * 18;
    const spacingX = width < 640 ? 64 : 74;
    const spacingZ = 58;

    const projected = new Array(rows);
    for (let r = 0; r < rows; r++) {
      projected[r] = new Array(cols);
      const z = 140 + r * spacingZ;
      const scale = fov / z;

      for (let c = 0; c < cols; c++) {
        const wx = (c - (cols - 1) * 0.5) * spacingX - camX;
        const wave1 = Math.sin(c * 0.42 + t * 1.15) * Math.cos(r * 0.36 - t * 0.85) * 24;
        const wave2 = Math.sin((c + r) * 0.28 - t * 0.6) * 12;
        const wy = camY + wave1 + wave2;

        projected[r][c] = {
          sx: width * 0.5 + wx * scale,
          sy: horizonY + wy * scale,
          depthFade: Math.max(0, 1 - r / (rows - 1)),
          elev: wave1 + wave2
        };
      }
    }

    ctx.lineWidth = 1;
    for (let r = 0; r < rows - 1; r++) {
      const alpha = 0.035 + (1 - r / rows) * 0.11;
      ctx.strokeStyle = `rgba(148, 175, 210, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      for (let c = 0; c < cols; c++) {
        const p = projected[r][c];
        if (c === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();

      ctx.strokeStyle = `rgba(${pal.secondary}, ${(alpha * 0.65).toFixed(3)})`;
      ctx.beginPath();
      for (let c = 0; c < cols; c += 2) {
        const p1 = projected[r][c];
        const p2 = projected[r + 1][c];
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
      }
      ctx.stroke();
    }

    for (let r = 1; r < rows - 2; r += 2) {
      for (let c = 1; c < cols - 1; c += 3) {
        const p = projected[r][c];
        if (p.elev > 14 && p.depthFade > 0.2) {
          const isPrimary = (c + r) % 4 === 0;
          ctx.fillStyle = `rgba(${isPrimary ? pal.primary : pal.secondary}, ${(p.depthFade * 0.68).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, isPrimary ? 2.2 : 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    rafId = requestAnimationFrame(render);
  }

  rafId = requestAnimationFrame(render);
})();

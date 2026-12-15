(() => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Toast
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  // Theme Accent Switcher
  const accentBtns = [...document.querySelectorAll('[data-set-accent]')];
  function applyAccent(name) {
    const valid = ['amber', 'cyan', 'emerald'].includes(name) ? name : 'amber';
    document.documentElement.dataset.accent = valid;
    accentBtns.forEach((b) => b.classList.toggle('active', b.dataset.setAccent === valid));
    try { localStorage.setItem('akshay_accent', valid); } catch {}
  }
  try {
    const saved = localStorage.getItem('akshay_accent');
    if (saved) applyAccent(saved);
  } catch {}
  accentBtns.forEach((b) => b.addEventListener('click', () => applyAccent(b.dataset.setAccent)));

  // Mobile Menu
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const navAnchors = [...document.querySelectorAll('.nav-links a')];
  const dockAnchors = [...document.querySelectorAll('.mobile-dock a')];

  function closeMenu() {
    if (!navLinks || !menuToggle) return;
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    navAnchors.forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) closeMenu();
    });
  }

  // Scroll Progress + Active Nav Spy
  const progressBar = document.getElementById('scrollProgress');
  const sections = [...document.querySelectorAll('main section[id]')];
  function updateScrollState() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }
    let currentId = 'home';
    for (const sec of sections) {
      if (scrollTop >= sec.offsetTop - 135) currentId = sec.id;
    }
    navAnchors.forEach((a) => a.classList.toggle('active', a.dataset.nav === currentId));
    dockAnchors.forEach((a) => a.classList.toggle('active', a.dataset.dock === currentId));
  }
  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  // Scroll Reveal
  const revealEls = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  // Hero Console Tabs + Live Run + Desktop Tilt
  const consoleTabs = [...document.querySelectorAll('.console-tab')];
  const consolePanes = [...document.querySelectorAll('.console-pane')];
  consoleTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      consoleTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      consolePanes.forEach((p) => p.classList.toggle('active', p.dataset.pane === target));
    });
  });

  const runBtn = document.getElementById('runConsoleBtn');
  const consoleOut = document.getElementById('consoleOutput');
  const consoleOutText = document.getElementById('consoleOutputText');
  if (runBtn && consoleOut && consoleOutText) {
    runBtn.addEventListener('click', () => {
      consoleOut.hidden = false;
      consoleOutText.textContent = '$ gcc akshay_core.c -o akshay && ./akshay\nB. Akshay :: Think -> Build -> Repeat\n[50+ C programs | 5+ projects | 3+ hackathons] -> exit 0';
    });
  }

  const heroConsole = document.getElementById('heroConsole');
  if (heroConsole && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroConsole.addEventListener('pointermove', (e) => {
      const r = heroConsole.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      heroConsole.style.transform = `rotateX(${(-ny * 5).toFixed(2)}deg) rotateY(${(nx * 6).toFixed(2)}deg)`;
    });
    heroConsole.addEventListener('pointerleave', () => { heroConsole.style.transform = ''; });
  }

  // Skills Filter
  const filterBtns = [...document.querySelectorAll('.filter-btn')];
  const skillCards = [...document.querySelectorAll('.skill-card')];
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      skillCards.forEach((c) => c.classList.toggle('hidden-card', filter !== 'all' && c.dataset.cat !== filter));
    });
  });

  // Interactive Lab Tabs
  const labTabs = [...document.querySelectorAll('.lab-tab')];
  const labPanes = [...document.querySelectorAll('.lab-pane')];
  const logicLab = document.getElementById('logicLab');
  function activateLab(name) {
    labTabs.forEach((t) => {
      const active = t.dataset.lab === name;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    labPanes.forEach((p) => p.classList.toggle('active', p.dataset.labPane === name));
  }
  labTabs.forEach((t) => t.addEventListener('click', () => activateLab(t.dataset.lab)));
  document.querySelectorAll('[data-open-lab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activateLab(btn.dataset.openLab);
      if (logicLab) logicLab.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  // Number Guessing Game with History & Optimal Bound
  const guessRange = document.getElementById('guessRange');
  const guessReset = document.getElementById('guessReset');
  const guessForm = document.getElementById('guessForm');
  const guessInput = document.getElementById('guessInput');
  const guessFeedback = document.getElementById('guessFeedback');
  const guessAttemptsEl = document.getElementById('guessAttempts');
  const guessOptimalEl = document.getElementById('guessOptimal');
  const guessCondEl = document.getElementById('guessCondition');
  const guessHistoryEl = document.getElementById('guessHistory');

  let maxVal = 100;
  let targetNum = Math.floor(Math.random() * maxVal) + 1;
  let attempts = 0;

  function resetGuessGame() {
    maxVal = Number(guessRange ? guessRange.value : 100);
    targetNum = Math.floor(Math.random() * maxVal) + 1;
    attempts = 0;
    const optimal = Math.ceil(Math.log2(maxVal));
    if (guessInput) { guessInput.max = String(maxVal); guessInput.value = ''; }
    if (guessAttemptsEl) guessAttemptsEl.textContent = '0';
    if (guessOptimalEl) guessOptimalEl.textContent = String(optimal);
    if (guessCondEl) guessCondEl.textContent = '—';
    if (guessHistoryEl) guessHistoryEl.innerHTML = '';
    if (guessFeedback) guessFeedback.textContent = `New target (1–${maxVal}). Binary search optimal bound: ≤ ${optimal} moves.`;
  }

  if (guessRange) guessRange.addEventListener('change', resetGuessGame);
  if (guessReset) guessReset.addEventListener('click', resetGuessGame);
  if (guessForm) {
    guessForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = Number(guessInput.value);
      if (!Number.isFinite(val) || val < 1 || val > maxVal) {
        guessFeedback.textContent = `Enter an integer between 1 and ${maxVal}.`;
        return;
      }
      attempts += 1;
      guessAttemptsEl.textContent = String(attempts);
      const pill = document.createElement('span');
      pill.className = 'hist-pill';

      if (val < targetNum) {
        guessCondEl.textContent = 'guess < target';
        guessFeedback.textContent = `${val} is TOO LOW — aim higher.`;
        pill.textContent = `${val} ↑`;
      } else if (val > targetNum) {
        guessCondEl.textContent = 'guess > target';
        guessFeedback.textContent = `${val} is TOO HIGH — aim lower.`;
        pill.textContent = `${val} ↓`;
      } else {
        guessCondEl.textContent = 'guess == target';
        guessFeedback.textContent = `Matched ${targetNum} in ${attempts} attempt${attempts === 1 ? '' : 's'}!`;
        pill.textContent = `${val} ✓`;
        pill.classList.add('win');
      }
      if (guessHistoryEl) guessHistoryEl.appendChild(pill);
      guessInput.select();
    });
  }

  // Matrix Calculator (2x2 & 3x3 + det(A))
  const matrixAContainer = document.getElementById('matrixA');
  const matrixBContainer = document.getElementById('matrixB');
  const matrixResultContainer = document.getElementById('matrixResult');
  const matrixBWrap = document.getElementById('matrixBWrap');
  const matrixALabel = document.getElementById('matrixALabel');
  const matrixBLabel = document.getElementById('matrixBLabel');
  const matrixSymbol = document.getElementById('matrixSymbol');
  const matrixResultLabel = document.getElementById('matrixResultLabel');
  const sizeBtns = [...document.querySelectorAll('.size-btn')];
  const opBtns = [...document.querySelectorAll('.op-btn')];
  const matrixRandomBtn = document.getElementById('matrixRandom');

  let matSize = 2;
  let currentOp = 'add';

  function buildMatrices() {
    const count = matSize * matSize;
    const defA = matSize === 2 ? [2, 4, 1, 3] : [2, 1, 0, 1, 3, 2, 4, 0, 1];
    const defB = matSize === 2 ? [5, 1, 2, 6] : [1, 2, 1, 0, 1, 3, 2, 1, 0];

    [matrixAContainer, matrixBContainer, matrixResultContainer].forEach((el) => {
      if (el) el.classList.toggle('size-3', matSize === 3);
    });
    if (matrixALabel) matrixALabel.textContent = `Matrix A (${matSize}×${matSize})`;
    if (matrixBLabel) matrixBLabel.textContent = `Matrix B (${matSize}×${matSize})`;

    if (matrixAContainer) {
      matrixAContainer.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const inp = document.createElement('input');
        inp.type = 'number';
        inp.value = String(defA[i] ?? 1);
        inp.setAttribute('aria-label', `A cell ${i + 1}`);
        inp.addEventListener('input', computeMatrix);
        matrixAContainer.appendChild(inp);
      }
    }
    if (matrixBContainer) {
      matrixBContainer.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const inp = document.createElement('input');
        inp.type = 'number';
        inp.value = String(defB[i] ?? 1);
        inp.setAttribute('aria-label', `B cell ${i + 1}`);
        inp.addEventListener('input', computeMatrix);
        matrixBContainer.appendChild(inp);
      }
    }
    computeMatrix();
  }

  function readVals(container) {
    return [...container.querySelectorAll('input')].map((i) => Number(i.value) || 0);
  }

  function computeMatrix() {
    if (!matrixAContainer || !matrixBContainer || !matrixResultContainer) return;
    const a = readVals(matrixAContainer);
    const b = readVals(matrixBContainer);
    const n = matSize;
    matrixResultContainer.classList.remove('scalar');

    if (currentOp === 'det') {
      matrixBWrap.style.display = 'none';
      matrixSymbol.textContent = '|A|';
      matrixResultLabel.textContent = 'Determinant det(A)';
      let det = 0;
      if (n === 2) {
        det = a[0] * a[3] - a[1] * a[2];
      } else {
        det =
          a[0] * (a[4] * a[8] - a[5] * a[7]) -
          a[1] * (a[3] * a[8] - a[5] * a[6]) +
          a[2] * (a[3] * a[7] - a[4] * a[6]);
      }
      matrixResultContainer.classList.add('scalar');
      matrixResultContainer.innerHTML = `<span>${det}</span>`;
      return;
    }

    const res = new Array(n * n).fill(0);
    if (currentOp === 'add') {
      matrixBWrap.style.display = '';
      matrixSymbol.textContent = '+';
      matrixResultLabel.textContent = 'Result (A + B)';
      for (let i = 0; i < n * n; i++) res[i] = a[i] + b[i];
    } else if (currentOp === 'sub') {
      matrixBWrap.style.display = '';
      matrixSymbol.textContent = '−';
      matrixResultLabel.textContent = 'Result (A − B)';
      for (let i = 0; i < n * n; i++) res[i] = a[i] - b[i];
    } else if (currentOp === 'mul') {
      matrixBWrap.style.display = '';
      matrixSymbol.textContent = '×';
      matrixResultLabel.textContent = 'Result (A × B)';
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          let sum = 0;
          for (let k = 0; k < n; k++) sum += a[r * n + k] * b[k * n + c];
          res[r * n + c] = sum;
        }
      }
    } else if (currentOp === 'trans') {
      matrixBWrap.style.display = 'none';
      matrixSymbol.textContent = 'ᵀ';
      matrixResultLabel.textContent = 'Result (Aᵀ)';
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) res[c * n + r] = a[r * n + c];
      }
    }

    matrixResultContainer.innerHTML = res.map((v) => `<span>${v}</span>`).join('');
  }

  sizeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      matSize = Number(btn.dataset.size);
      sizeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      buildMatrices();
    });
  });

  opBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentOp = btn.dataset.op;
      opBtns.forEach((b) => b.classList.toggle('active', b === btn));
      computeMatrix();
    });
  });

  if (matrixRandomBtn) {
    matrixRandomBtn.addEventListener('click', () => {
      document.querySelectorAll('#matrixA input, #matrixB input').forEach((inp) => {
        inp.value = String(Math.floor(Math.random() * 11) - 2);
      });
      computeMatrix();
    });
  }
  buildMatrices();

  // Command Palette
  const cmdModal = document.getElementById('cmdModal');
  const cmdTrigger = document.getElementById('cmdTrigger');
  const cmdBackdrop = document.getElementById('cmdBackdrop');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');
  const COMMANDS = [
    { label: 'Overview / Hero', tag: '#home', action: () => location.hash = '#home' },
    { label: 'About B. Akshay', tag: '#about', action: () => location.hash = '#about' },
    { label: 'Learning Toolkit', tag: '#skills', action: () => location.hash = '#skills' },
    { label: 'Selected Projects', tag: '#work', action: () => location.hash = '#work' },
    { label: 'Lab: Number Guessing Game', tag: 'Simulator', action: () => { activateLab('guess'); logicLab?.scrollIntoView({ behavior: 'smooth' }); } },
    { label: 'Lab: Matrix Calculator (2×2 / 3×3)', tag: 'Simulator', action: () => { activateLab('matrix'); logicLab?.scrollIntoView({ behavior: 'smooth' }); } },
    { label: 'Journey & Milestones', tag: '#journey', action: () => location.hash = '#journey' },
    { label: 'Certificates Gallery', tag: '#awards', action: () => location.hash = '#awards' },
    { label: 'Contact & Phone', tag: '#contact', action: () => location.hash = '#contact' }
  ];

  function renderCommands(q = '') {
    if (!cmdList) return;
    const term = q.trim().toLowerCase();
    const filtered = COMMANDS.filter((c) => c.label.toLowerCase().includes(term) || c.tag.toLowerCase().includes(term));
    cmdList.innerHTML = '';
    filtered.forEach((c) => {
      const btn = document.createElement('button');
      btn.className = 'cmd-item';
      btn.type = 'button';
      btn.innerHTML = `${c.label}<span>${c.tag}</span>`;
      btn.addEventListener('click', () => { closeCmd(); c.action(); });
      cmdList.appendChild(btn);
    });
  }

  function openCmd() {
    if (!cmdModal) return;
    cmdModal.hidden = false;
    cmdInput.value = '';
    renderCommands('');
    setTimeout(() => cmdInput.focus(), 20);
  }
  function closeCmd() {
    if (cmdModal) cmdModal.hidden = true;
  }
  if (cmdTrigger) cmdTrigger.addEventListener('click', openCmd);
  if (cmdBackdrop) cmdBackdrop.addEventListener('click', closeCmd);
  if (cmdInput) cmdInput.addEventListener('input', () => renderCommands(cmdInput.value));

  // Pro Certificate Lightbox
  const certCards = [...document.querySelectorAll('.cert-card')];
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbSub = document.getElementById('lbSub');
  const lbCounter = document.getElementById('lbCounter');
  const lbDownload = document.getElementById('lbDownload');
  const lbClose = document.getElementById('lbClose');
  const lbBackdrop = document.getElementById('lbBackdrop');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const lbZoom = document.getElementById('lbZoom');
  const lbStage = document.getElementById('lbStage');
  let activeCertIdx = 0;

  function renderCert(idx) {
    activeCertIdx = (idx + certCards.length) % certCards.length;
    const card = certCards[activeCertIdx];
    if (!card) return;
    lbImg.classList.remove('zoomed');
    lbImg.src = card.dataset.full;
    lbImg.alt = card.dataset.title || 'Certificate';
    if (lbDownload) lbDownload.href = card.dataset.full;
    lbTitle.textContent = card.dataset.title || 'Certificate';
    lbSub.textContent = card.dataset.sub || '';
    lbCounter.textContent = `${activeCertIdx + 1} / ${certCards.length}`;
  }

  function openLightbox(idx) {
    if (!lightbox) return;
    renderCert(idx);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lbImg.src = '';
    lbImg.classList.remove('zoomed');
    document.body.style.overflow = '';
  }

  certCards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(idx); }
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbBackdrop) lbBackdrop.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => renderCert(activeCertIdx - 1));
  if (lbNext) lbNext.addEventListener('click', () => renderCert(activeCertIdx + 1));
  if (lbZoom) {
    lbZoom.addEventListener('click', () => lbImg.classList.toggle('zoomed'));
    lbImg.addEventListener('click', () => lbImg.classList.toggle('zoomed'));
  }

  let touchStartX = 0;
  if (lbStage) {
    lbStage.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    lbStage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) renderCert(dx < 0 ? activeCertIdx + 1 : activeCertIdx - 1);
    }, { passive: true });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal && cmdModal.hidden) openCmd(); else closeCmd();
    } else if (e.key === 'Escape') {
      closeMenu(); closeCmd(); closeLightbox();
    } else if (lightbox && !lightbox.hidden) {
      if (e.key === 'ArrowLeft') renderCert(activeCertIdx - 1);
      if (e.key === 'ArrowRight') renderCert(activeCertIdx + 1);
    }
  });

  // Contact Copy Helpers

  const copyIntroBtn = document.getElementById('copyIntroBtn');
  if (copyIntroBtn) {
    copyIntroBtn.addEventListener('click', async () => {
      const msg = "Hi Akshay, I saw your AI & ML portfolio and would like to connect regarding a project/opportunity.";
      try { await navigator.clipboard.writeText(msg); showToast('Quick intro message copied'); }
      catch { showToast('Copy unavailable in this browser'); }
    });
  }
})();

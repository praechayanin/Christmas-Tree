(() => {
  const canvas = document.getElementById('treeCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const canvasFrame = document.getElementById('canvasFrame');
  const statusBar = document.getElementById('statusBar');
  const greetingCard = document.getElementById('greetingCard');
  const themeSelect = document.getElementById('themeSelect');
  const lightModeSelect = document.getElementById('lightModeSelect');
  const btnSnow = document.getElementById('btnSnow');
  const btnMusic = document.getElementById('btnMusic');
  const btnFirework = document.getElementById('btnFirework');
  const btnOpenAll = document.getElementById('btnOpenAll');
  const btnPause = document.getElementById('btnPause');
  const btnReplay = document.getElementById('btnReplay');
  const btnFullscreen = document.getElementById('btnFullscreen');
  const ambientHud = document.getElementById('ambientHud');
  const btnAmbientMusic = document.getElementById('btnAmbientMusic');
  const btnAmbientLights = document.getElementById('btnAmbientLights');
  const btnAmbientFw = document.getElementById('btnAmbientFw');
  const btnExitFs = document.getElementById('btnExitFs');
  const toInput = document.getElementById('toInput');
  const greetingInput = document.getElementById('greetingInput');
  const btnShare = document.getElementById('btnShare');

  const ornamentPalette = document.getElementById('ornamentPalette');
  const ornChips = Array.from(ornamentPalette.querySelectorAll('.orn-chip'));
  const btnUndoOrn = document.getElementById('btnUndoOrn');
  const btnClearOrn = document.getElementById('btnClearOrn');
  const ornCountEl = document.getElementById('ornCount');

  const countdownBar = document.querySelector('.countdown-bar');
  const countdownTitle = document.getElementById('countdownTitle');
  const btnTestCelebrate = document.getElementById('btnTestCelebrate');
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMins = document.getElementById('cdMins');
  const cdSecs = document.getElementById('cdSecs');

  const CW = 5, CH = 7;
  let W = canvas.width, H = canvas.height;
  let COLS = Math.floor(W / CW), ROWS = Math.floor(H / CH);

  const TREE_H = 2.5, TREE_R = 1.15, BASE_Y = -1.2, TIERS = 5;
  const CAM_DIST = 9.0, TILT = 0.22;
  let FOCAL = (2250.0 / 900) * Math.min(W, H);
  const COS_TILT = Math.cos(TILT), SIN_TILT = Math.sin(TILT);
  const GOLD = [255, 205, 70], RED = [230, 45, 50];

  const THEMES = {
    classic: {
      treeLow: [15, 105, 25], treeHi: [50, 230, 65],
      garland: [230, 45, 50],
      ground: [0.85, 0.93, 1.0],
      baubles: [RED, GOLD, [70, 130, 255], [255, 125, 190], [255, 150, 40], [170, 90, 230]],
      lights: [[255, 235, 130], [110, 215, 255], [255, 130, 195], [140, 255, 160]],
      aurora1: [20, 210, 135], aurora2: [135, 65, 225],
      bannerBg: 'rgba(185, 28, 28, 0.9)', bannerBorder: '#fbbf24', bannerText: '#fef9c3',
    },
    ice: {
      treeLow: [25, 95, 155], treeHi: [145, 225, 255],
      garland: [225, 245, 255],
      ground: [0.78, 0.92, 1.0],
      baubles: [[210, 240, 255], [90, 175, 255], [170, 140, 255], [255, 255, 255], [60, 220, 235], [130, 190, 255]],
      lights: [[220, 248, 255], [80, 200, 255], [190, 165, 255], [255, 255, 255]],
      aurora1: [35, 205, 255], aurora2: [95, 90, 245],
      bannerBg: 'rgba(12, 74, 110, 0.9)', bannerBorder: '#7dd3fc', bannerText: '#f0f9ff',
    },
    pastel: {
      treeLow: [185, 95, 140], treeHi: [255, 185, 215],
      garland: [255, 230, 165],
      ground: [1.0, 0.92, 0.96],
      baubles: [[255, 155, 195], [255, 225, 150], [165, 225, 255], [185, 245, 200], [215, 175, 255], [255, 190, 155]],
      lights: [[255, 240, 190], [255, 175, 225], [175, 240, 255], [215, 190, 255]],
      aurora1: [110, 225, 195], aurora2: [240, 120, 200],
      bannerBg: 'rgba(157, 23, 77, 0.88)', bannerBorder: '#fbcfe8', bannerText: '#fdf2f8',
    },
    neon: {
      treeLow: [10, 125, 120], treeHi: [45, 255, 190],
      garland: [255, 35, 195],
      ground: [0.55, 0.72, 0.98],
      baubles: [[255, 45, 175], [40, 245, 255], [255, 235, 45], [165, 70, 255], [80, 255, 110], [255, 110, 40]],
      lights: [[255, 50, 200], [50, 250, 255], [255, 240, 50], [110, 255, 90]],
      aurora1: [0, 245, 215], aurora2: [245, 35, 205],
      bannerBg: 'rgba(88, 28, 135, 0.9)', bannerBorder: '#22d3ee', bannerText: '#f0abfc',
    },
  };

  const ORNAMENT_TYPES = {
    r: { label: 'ลูกบอลแดง', color: [245, 55, 65], shape: 'sphere' },
    g: { label: 'ลูกบอลทอง', color: [255, 215, 75], shape: 'sphere' },
    b: { label: 'ลูกบอลฟ้า', color: [75, 175, 255], shape: 'sphere' },
    p: { label: 'ลูกบอลชมพู', color: [255, 125, 200], shape: 'sphere' },
    v: { label: 'ลูกบอลม่วง', color: [185, 105, 255], shape: 'sphere' },
    s: { label: 'ดาวจิ๋ว', color: [255, 235, 110], shape: 'star' },
    i: { label: 'เกล็ดหิมะ', color: [195, 242, 255], shape: 'flake' },
  };
  const MAX_CUSTOM_ORNAMENTS = 40;

  let currentTheme = 'classic';
  let lightMode = 'twinkle'; // twinkle | rainbow | party | off
  let snowMode = 'normal';   // normal | storm | off
  let selectedOrnType = null;
  let draggingOrnType = null;
  let hasAutoCelebrated = false;

  const GIFTS = [
    [200, 1.20, [0.55, 0.42, 0.50],  25, [150, 100, 210], GOLD, 0.00, 'bear',   'น้องหมีเท็ดดี้ 3D'],
    [250, 1.05, [0.42, 0.55, 0.42], -15, [60, 170, 90],   RED,  0.25, 'car',    'รถแข่งจิ๋ว 3D'],
    [320, 1.30, [0.60, 0.40, 0.50],  40, RED,             GOLD, 0.50, 'duck',   'เป็ดยางน้อย 3D'],
    [ 10, 1.20, [0.45, 0.35, 0.45],  10, [60, 100, 230],  RED,  0.75, 'robot',  'หุ่นยนต์จิ๋ว 3D'],
    [ 80, 1.25, [0.50, 0.45, 0.50], -30, [235, 120, 40],  GOLD, 1.00, 'bunny',  'ตุ๊กตากระต่าย 3D'],
    [140, 1.10, [0.38, 0.30, 0.38],  20, RED,             GOLD, 1.25, 'rocket', 'จรวดอวกาศ 3D'],
  ];

  const SNOWMAN_ANG = (285 * Math.PI) / 180;
  const SNOWMAN_X = Math.cos(SNOWMAN_ANG) * 1.44;
  const SNOWMAN_Z = Math.sin(SNOWMAN_ANG) * 1.44;

  const GLYPH_ROWS = {
    '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
    '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
    '#': ['.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.'],
    '$': ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
    '%': ['##..#', '##..#', '...#.', '..#..', '.#...', '#..##', '#..##'],
    '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'],
    '*': ['.....', '#.#.#', '.###.', '#####', '.###.', '#.#.#', '.....'],
    '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
    '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
    '@': ['.###.', '#...#', '#.###', '#.#.#', '#.###', '#....', '.###.'],
  };
  const GLYPHS = '01#$%&*+=@'.split('').map((ch) => {
    const arr = new Uint8Array(CW * CH);
    const rows = GLYPH_ROWS[ch];
    for (let r = 0; r < CH; r++)
      for (let c = 0; c < CW; c++)
        arr[r * CW + c] = rows[r][c] === '#' ? 1 : 0;
    return arr;
  });

  function makeRng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = makeRng(7);
  const uniform = (lo, hi) => lo + rand() * (hi - lo);
  function randn() {
    let u = 0, v = 0;
    while (u === 0) u = rand();
    while (v === 0) v = rand();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }
  const treeRadius = (h) => TREE_R * (1 - h) * (0.62 + 0.38 * (1 - ((h * TIERS) % 1.0)));

  function hslToRgb(h, s, l) {
    const hue = ((h % 1) + 1) % 1;
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const f = (t) => {
      let x = t;
      if (x < 0) x += 1;
      if (x > 1) x -= 1;
      if (x < 1 / 6) return p + (q - p) * 6 * x;
      if (x < 1 / 2) return q;
      if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
      return p;
    };
    return [(f(hue + 1 / 3) * 255) | 0, (f(hue) * 255) | 0, (f(hue - 1 / 3) * 255) | 0];
  }

  // ======================== 8-bit Web Audio Synth ========================
  let audioCtx = null, musicPlaying = false, musicTimer = null, noteIdx = 0;
  function ensureAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }
  function playTone(freq, dur, type = 'square', vol = 0.06, delay = 0) {
    if (!audioCtx || !freq) return;
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  }
  function playGiftSfx(opened) {
    ensureAudio();
    if (opened) [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => playTone(f, 0.16, 'triangle', 0.09, idx * 0.055));
    else { playTone(587.33, 0.09, 'triangle', 0.06, 0); playTone(392.0, 0.12, 'triangle', 0.06, 0.06); }
  }
  function playOrnamentSfx() {
    ensureAudio();
    playTone(880, 0.09, 'sine', 0.07, 0);
    playTone(1318.5, 0.14, 'triangle', 0.07, 0.05);
  }
  function playFanfareSfx() {
    ensureAudio();
    const notes = [
      [523.25, 0.12, 0], [659.25, 0.12, 0.1], [783.99, 0.12, 0.2],
      [1046.5, 0.35, 0.3], [783.99, 0.12, 0.55], [1046.5, 0.5, 0.68],
    ];
    notes.forEach(([f, d, dl]) => {
      playTone(f, d, 'square', 0.06, dl);
      playTone(f * 0.5, d, 'triangle', 0.05, dl);
    });
  }
  function playFireworkSfx() {
    ensureAudio();
    const now = audioCtx.currentTime, bufSize = audioCtx.sampleRate * 0.18;
    const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.28));
    const src = audioCtx.createBufferSource(); src.buffer = buf;
    const filter = audioCtx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.setValueAtTime(950, now);
    const gain = audioCtx.createGain(); gain.gain.setValueAtTime(0.14, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    src.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination); src.start(now);
    playTone(1318.5, 0.12, 'sine', 0.04, 0.02);
    playTone(1568.0, 0.15, 'sine', 0.035, 0.07);
  }

  const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  const MELODY = [
    [N.E5, 1], [N.E5, 1], [N.E5, 2], [N.E5, 1], [N.E5, 1], [N.E5, 2],
    [N.E5, 1], [N.G5, 1], [N.C5, 1.5], [N.D5, 0.5], [N.E5, 4],
    [N.F5, 1], [N.F5, 1], [N.F5, 1.5], [N.F5, 0.5], [N.F5, 1], [N.E5, 1], [N.E5, 1], [N.E5, 0.5], [N.E5, 0.5],
    [N.E5, 1], [N.D5, 1], [N.D5, 1], [N.E5, 1], [N.D5, 2], [N.G5, 2],
    [N.E5, 1], [N.E5, 1], [N.E5, 2], [N.E5, 1], [N.E5, 1], [N.E5, 2],
    [N.E5, 1], [N.G5, 1], [N.C5, 1.5], [N.D5, 0.5], [N.E5, 4],
    [N.F5, 1], [N.F5, 1], [N.F5, 1.5], [N.F5, 0.5], [N.F5, 1], [N.E5, 1], [N.E5, 1], [N.E5, 0.5], [N.E5, 0.5],
    [N.G5, 1], [N.G5, 1], [N.F5, 1], [N.D5, 1], [N.C5, 4],
  ];
  function stepMusic() {
    if (!musicPlaying) return;
    const [freq, beats] = MELODY[noteIdx++ % MELODY.length];
    const ms = beats * 210;
    playTone(freq, (ms / 1000) * 0.85, 'square', 0.045);
    playTone(freq * 0.5, (ms / 1000) * 0.9, 'triangle', 0.04);
    musicTimer = setTimeout(stepMusic, ms);
  }
  btnMusic.addEventListener('click', () => {
    ensureAudio();
    musicPlaying = !musicPlaying;
    btnMusic.classList.toggle('active', musicPlaying);
    btnMusic.textContent = musicPlaying ? 'เพลง 8-bit: เปิด' : 'เพลง 8-bit: ปิด';
    if (musicPlaying) stepMusic();
    else if (musicTimer) clearTimeout(musicTimer);
  });

  // ======================== Scene Builder ========================
  const giftMeta = GIFTS.map(([deg, dist, size, yaw, , , delay, toyType, toyLabel]) => {
    const a = (deg * Math.PI) / 180, yRad = (yaw * Math.PI) / 180;
    return {
      bx: dist * Math.cos(a), by: BASE_Y + size[1] / 2, bz: dist * Math.sin(a),
      sx: size[0], sy: size[1], sz: size[2],
      cyYaw: Math.cos(yRad), syYaw: Math.sin(yRad),
      appearTime: 5.4 + delay, toyType, toyLabel, opened: false, progress: 0,
    };
  });

  function buildScene() {
    const px = [], py = [], pz = [], cr = [], cg = [], cb = [], t0 = [], gIdx = [], part = [], role = [], param = [];
    function pushPoint(x, y, z, r, g, b, appearTime, giftId = -1, partId = 0, roleId = 0, paramVal = 0) {
      px.push(x); py.push(y); pz.push(z);
      cr.push(Math.max(0, Math.min(255, r)));
      cg.push(Math.max(0, Math.min(255, g)));
      cb.push(Math.max(0, Math.min(255, b)));
      t0.push(appearTime); gIdx.push(giftId); part.push(partId);
      role.push(roleId); param.push(paramVal);
    }
    function addSphere(cx, cy, cz, rx, ry, rz, n, col, giftId, partId, at = 0, roleId = 0, pVal = 0) {
      for (let i = 0; i < n; i++) {
        const vx = randn(), vy = randn(), vz = randn(), len = Math.hypot(vx, vy, vz) || 1, s = uniform(0.9, 1.08);
        pushPoint(cx + (vx / len) * rx, cy + (vy / len) * ry, cz + (vz / len) * rz, col[0] * s, col[1] * s, col[2] * s, at, giftId, partId, roleId, pVal);
      }
    }
    function addBox(cx, cy, cz, sx, sy, sz, n, col, giftId, partId, at = 0) {
      for (let i = 0; i < n; i++) {
        const f = (rand() * 6) | 0;
        let x = (rand() - 0.5) * sx, y = (rand() - 0.5) * sy, z = (rand() - 0.5) * sz;
        const axis = f >> 1, sign = f % 2 ? 1 : -1;
        if (axis === 0) x = sign * sx * 0.5; else if (axis === 1) y = sign * sy * 0.5; else z = sign * sz * 0.5;
        const s = uniform(0.9, 1.08);
        pushPoint(cx + x, cy + y, cz + z, col[0] * s, col[1] * s, col[2] * s, at, giftId, partId);
      }
    }
    function addLine(x1, y1, z1, x2, y2, z2, n, col, radius, giftId, partId, at = 0) {
      for (let i = 0; i < n; i++) {
        const u = rand(), s = uniform(0.9, 1.08);
        pushPoint(x1 + (x2 - x1) * u + uniform(-radius, radius), y1 + (y2 - y1) * u + uniform(-radius, radius), z1 + (z2 - z1) * u + uniform(-radius, radius), col[0] * s, col[1] * s, col[2] * s, at, giftId, partId);
      }
    }

    for (let i = 0; i < 18000; i++) {
      const r = 1.85 * Math.sqrt(rand()), a = rand() * Math.PI * 2, shade = 190 + rand() * 60;
      pushPoint(r * Math.cos(a), BASE_Y - 0.02, r * Math.sin(a), shade * 0.85, shade * 0.93, shade, r * 0.35, -1, 0, 3, shade);
    }
    for (let i = 0; i < 160; i++) {
      const a = rand() * Math.PI * 2;
      pushPoint(0.13 * Math.cos(a), BASE_Y + rand() * 0.3, 0.13 * Math.sin(a), 110, 70, 40, 0.2);
    }
    for (let i = 0; i < 17500; i++) {
      const h = Math.pow(rand(), 0.85), a = rand() * Math.PI * 2;
      const rad = treeRadius(h) * (1 - Math.pow(rand(), 3) * 0.85), k = rand();
      pushPoint(rad * Math.cos(a), BASE_Y + h * TREE_H, rad * Math.sin(a), 15 + 35 * k, 105 + 125 * k, 25 + 40 * k, 0.4 + h * 2.8 + rand() * 0.25, -1, 0, 1, k);
    }
    const gh = Array.from({ length: 2600 }, () => uniform(0.07, 0.90)).sort((a, b) => a - b);
    for (const h of gh) {
      const ang = h * 5.5 * Math.PI * 2, rad = treeRadius(h) * 1.04, s = uniform(0.8, 1.1);
      pushPoint(rad * Math.cos(ang), BASE_Y + h * TREE_H + uniform(-0.02, 0.02), rad * Math.sin(ang), RED[0] * s, RED[1] * s, RED[2] * s, 3.4 + (h - 0.07) * 2.2, -1, 0, 2, s);
    }
    for (let i = 0; i < 20; i++) {
      const h = uniform(0.08, 0.85), a = uniform(0, Math.PI * 2), rad = treeRadius(h) * 0.97;
      addSphere(rad * Math.cos(a), BASE_Y + h * TREE_H - 0.03, rad * Math.sin(a), 0.1, 0.1, 0.1, 190, THEMES.classic.baubles[i % 6], -1, 0, 4.6 + i * 0.12, 4, i % 6);
    }
    for (let i = 0; i < 72; i++) {
      const h = uniform(0.06, 0.92), a = uniform(0, Math.PI * 2), rad = treeRadius(h) * 1.05, lIdx = i % 4;
      addSphere(rad * Math.cos(a), BASE_Y + h * TREE_H, rad * Math.sin(a), 0.038, 0.038, 0.038, 18, THEMES.classic.lights[lIdx], -1, 6, 3.6 + h * 1.8, 5, lIdx);
    }
    const starCy = BASE_Y + TREE_H + 0.13, twoPiFifth = (2 * Math.PI) / 5, piFifth = Math.PI / 5;
    let sc = 0;
    while (sc < 650) {
      const x = uniform(-1, 1), y = uniform(-1, 1), ang = Math.atan2(y, x), rad = Math.hypot(x, y);
      const d = Math.abs(((((ang - Math.PI / 2 + piFifth) % twoPiFifth) + twoPiFifth) % twoPiFifth) - piFifth);
      if (rad <= 1.0 + (0.42 - 1.0) * (d / piFifth)) { pushPoint(x * 0.19, starCy + y * 0.19, uniform(-0.04, 0.04), 255, 215, 80, 4.2); sc++; }
    }

    // Snowman
    const SM_T0 = 4.9, fx = Math.cos(SNOWMAN_ANG), fz = Math.sin(SNOWMAN_ANG), rxS = -fz, rzS = fx;
    addSphere(SNOWMAN_X, BASE_Y + 0.18, SNOWMAN_Z, 0.21, 0.19, 0.21, 420, [242, 248, 255], -1, 0, SM_T0);
    addSphere(SNOWMAN_X, BASE_Y + 0.44, SNOWMAN_Z, 0.15, 0.14, 0.15, 320, [246, 250, 255], -1, 0, SM_T0 + 0.15);
    addSphere(SNOWMAN_X, BASE_Y + 0.65, SNOWMAN_Z, 0.11, 0.11, 0.11, 240, [250, 252, 255], -1, 0, SM_T0 + 0.3);
    addSphere(SNOWMAN_X, BASE_Y + 0.55, SNOWMAN_Z, 0.125, 0.032, 0.125, 130, [230, 35, 45], -1, 0, SM_T0 + 0.35);
    addLine(SNOWMAN_X + 0.10, BASE_Y + 0.54, SNOWMAN_Z + 0.06, SNOWMAN_X + 0.16, BASE_Y + 0.38, SNOWMAN_Z + 0.09, 55, [230, 35, 45], 0.022, -1, 0, SM_T0 + 0.35);
    addSphere(SNOWMAN_X, BASE_Y + 0.74, SNOWMAN_Z, 0.13, 0.02, 0.13, 95, [35, 40, 50], -1, 0, SM_T0 + 0.45);
    addBox(SNOWMAN_X, BASE_Y + 0.82, SNOWMAN_Z, 0.14, 0.14, 0.14, 150, [30, 35, 45], -1, 0, SM_T0 + 0.45);
    addBox(SNOWMAN_X, BASE_Y + 0.77, SNOWMAN_Z, 0.148, 0.03, 0.148, 55, [230, 35, 45], -1, 0, SM_T0 + 0.45);
    addLine(SNOWMAN_X + fx * 0.09, BASE_Y + 0.65, SNOWMAN_Z + fz * 0.09, SNOWMAN_X + fx * 0.21, BASE_Y + 0.64, SNOWMAN_Z + fz * 0.21, 55, [255, 125, 25], 0.018, -1, 0, SM_T0 + 0.4);
    addSphere(SNOWMAN_X + fx * 0.09 + rxS * 0.04, BASE_Y + 0.69, SNOWMAN_Z + fz * 0.09 + rzS * 0.04, 0.018, 0.018, 0.018, 20, [20, 20, 25], -1, 0, SM_T0 + 0.4);
    addSphere(SNOWMAN_X + fx * 0.09 - rxS * 0.04, BASE_Y + 0.69, SNOWMAN_Z + fz * 0.09 - rzS * 0.04, 0.018, 0.018, 0.018, 20, [20, 20, 25], -1, 0, SM_T0 + 0.4);
    for (const by of [0.38, 0.44, 0.49]) addSphere(SNOWMAN_X + fx * 0.145, BASE_Y + by, SNOWMAN_Z + fz * 0.145, 0.018, 0.018, 0.018, 18, [25, 25, 30], -1, 0, SM_T0 + 0.35);
    addLine(SNOWMAN_X - rxS * 0.13, BASE_Y + 0.47, SNOWMAN_Z - rzS * 0.13, SNOWMAN_X - rxS * 0.30, BASE_Y + 0.56, SNOWMAN_Z - rzS * 0.30, 50, [115, 72, 38], 0.014, -1, 0, SM_T0 + 0.4);
    for (let i = 0; i < 65; i++) { const u = rand(); pushPoint(u * 0.20, u * 0.12, 0, 115, 72, 38, SM_T0 + 0.4, -1, 5); }

    // Gifts + Toys
    GIFTS.forEach(([, , size, , color, rib, delay, toyType], gi) => {
      const [sx, sy, sz] = size, areas = [sy * sz, sy * sz, sx * sz, sx * sz, sx * sy, sx * sy], tot = areas.reduce((s, v) => s + v, 0);
      let acc = 0; const cdf = areas.map((v) => (acc += v / tot)); const w = 0.06 * (sx + sz), lidCutY = sy * 0.28;
      for (let i = 0; i < 1950; i++) {
        const u = rand(); let f = 0; while (f < 5 && u > cdf[f]) f++;
        let x = (rand() - 0.5) * sx, y = (rand() - 0.5) * sy, z = (rand() - 0.5) * sz, nx = 0, nz = 0;
        const ax = f >> 1, sg = f % 2 ? 1 : -1;
        if (ax === 0) { x = sg * sx * 0.5; nx = sg; } else if (ax === 1) y = sg * sy * 0.5; else { z = sg * sz * 0.5; nz = sg; }
        const isRib = (Math.abs(x) < w && nx === 0) || (Math.abs(z) < w && nz === 0), col = isRib ? rib : color, s = uniform(0.85, 1.1);
        pushPoint(x, y, z, col[0] * s, col[1] * s, col[2] * s, 5.4 + delay + (y / sy + 0.5) * 0.4 + (isRib ? 0.35 : 0), gi, y >= lidCutY ? 2 : 1);
      }
      for (const sgn of [-1, 1]) {
        for (let j = 0; j < 40; j++) {
          const vx = randn(), vy = randn(), vz = randn(), len = Math.hypot(vx, vy, vz) || 1;
          pushPoint(sgn * 0.07 + (vx / len) * 0.055, sy * 0.5 + 0.03 + (vy / len) * 0.055, (vz / len) * 0.055, rib[0], rib[1], rib[2], 6.6 + delay, gi, 2);
        }
      }
      if (toyType === 'bear') {
        addSphere(0, -0.05, 0, 0.14, 0.14, 0.12, 200, [175, 105, 55], gi, 3);
        addSphere(0, -0.05, 0.09, 0.08, 0.08, 0.05, 60, [245, 205, 165], gi, 3);
        addSphere(0, 0.14, 0, 0.13, 0.12, 0.12, 200, [190, 115, 60], gi, 3);
        addSphere(-0.10, 0.24, 0, 0.055, 0.055, 0.04, 55, [165, 95, 48], gi, 3);
        addSphere( 0.10, 0.24, 0, 0.055, 0.055, 0.04, 55, [165, 95, 48], gi, 3);
        addSphere(0, 0.11, 0.11, 0.055, 0.045, 0.04, 45, [252, 228, 195], gi, 3);
        addSphere(-0.05, 0.16, 0.11, 0.02, 0.02, 0.02, 16, [25, 20, 20], gi, 3);
        addSphere( 0.05, 0.16, 0.11, 0.02, 0.02, 0.02, 16, [25, 20, 20], gi, 3);
      } else if (toyType === 'car') {
        addBox(0, -0.02, 0, 0.36, 0.11, 0.20, 250, [235, 55, 55], gi, 3);
        addBox(-0.02, 0.08, 0, 0.20, 0.10, 0.17, 160, [250, 75, 75], gi, 3);
        addBox(-0.02, 0.08, 0, 0.16, 0.065, 0.185, 90, [110, 215, 255], gi, 3);
        addSphere(-0.11, -0.08,  0.10, 0.05, 0.05, 0.03, 36, [55, 65, 80], gi, 3);
        addSphere( 0.11, -0.08,  0.10, 0.05, 0.05, 0.03, 36, [55, 65, 80], gi, 3);
        addSphere(-0.11, -0.08, -0.10, 0.05, 0.05, 0.03, 36, [55, 65, 80], gi, 3);
        addSphere( 0.11, -0.08, -0.10, 0.05, 0.05, 0.03, 36, [55, 65, 80], gi, 3);
        addSphere( 0.18, -0.01,  0.06, 0.025, 0.025, 0.025, 20, [255, 240, 120], gi, 3);
        addSphere( 0.18, -0.01, -0.06, 0.025, 0.025, 0.025, 20, [255, 240, 120], gi, 3);
      } else if (toyType === 'duck') {
        addSphere(-0.02, -0.04, 0, 0.17, 0.11, 0.13, 240, [255, 215, 45], gi, 3);
        addSphere( 0.09,  0.11, 0, 0.10, 0.10, 0.10, 180, [255, 228, 70], gi, 3);
        addSphere( 0.19,  0.09, 0, 0.06, 0.03, 0.04, 60, [255, 125, 25], gi, 3);
        addSphere(-0.04, -0.02,  0.12, 0.08, 0.05, 0.03, 45, [240, 175, 20], gi, 3);
        addSphere(-0.04, -0.02, -0.12, 0.08, 0.05, 0.03, 45, [240, 175, 20], gi, 3);
        addSphere( 0.13,  0.14,  0.08, 0.02, 0.02, 0.02, 16, [25, 30, 40], gi, 3);
        addSphere( 0.13,  0.14, -0.08, 0.02, 0.02, 0.02, 16, [25, 30, 40], gi, 3);
      } else if (toyType === 'robot') {
        addBox(0, -0.05, 0, 0.20, 0.18, 0.14, 190, [160, 185, 210], gi, 3);
        addBox(0,  0.13, 0, 0.22, 0.15, 0.15, 180, [205, 225, 245], gi, 3);
        addBox(0,  0.14, 0.075, 0.15, 0.06, 0.02, 55, [30, 210, 255], gi, 3);
        addBox(0, -0.04, 0.075, 0.07, 0.06, 0.02, 36, [255, 70, 110], gi, 3);
        addSphere(0, 0.26, 0, 0.04, 0.04, 0.04, 36, [255, 235, 90], gi, 3);
        addBox(-0.14, -0.03, 0, 0.05, 0.13, 0.05, 45, [140, 165, 190], gi, 3);
        addBox( 0.14, -0.03, 0, 0.05, 0.13, 0.05, 45, [140, 165, 190], gi, 3);
      } else if (toyType === 'bunny') {
        addSphere(0, -0.06, 0, 0.13, 0.12, 0.11, 180, [255, 215, 235], gi, 3);
        addSphere(0,  0.10, 0, 0.12, 0.11, 0.11, 200, [255, 248, 242], gi, 3);
        addSphere(-0.06, 0.27, 0, 0.04, 0.12, 0.035, 75, [255, 248, 242], gi, 3);
        addSphere( 0.06, 0.27, 0, 0.04, 0.12, 0.035, 75, [255, 248, 242], gi, 3);
        addSphere(-0.06, 0.27, 0.03, 0.022, 0.08, 0.015, 36, [255, 160, 205], gi, 3);
        addSphere( 0.06, 0.27, 0.03, 0.022, 0.08, 0.015, 36, [255, 160, 205], gi, 3);
        addSphere(-0.05, 0.12, 0.10, 0.02, 0.02, 0.02, 16, [30, 30, 40], gi, 3);
        addSphere( 0.05, 0.12, 0.10, 0.02, 0.02, 0.02, 16, [30, 30, 40], gi, 3);
        addSphere(0, 0.08, 0.11, 0.022, 0.018, 0.018, 20, [245, 95, 160], gi, 3);
      } else {
        for (let i = 0; i < 200; i++) {
          const h = rand(), a = rand() * Math.PI * 2, rad = 0.095 * (1 - Math.max(0, (h - 0.55) / 0.45));
          const col = h > 0.65 ? [240, 55, 65] : [240, 245, 255];
          pushPoint(rad * Math.cos(a), -0.10 + h * 0.36, rad * Math.sin(a), col[0], col[1], col[2], 0, gi, 3);
        }
        addSphere(0, 0.06, 0.09, 0.04, 0.04, 0.02, 45, [80, 205, 255], gi, 3);
        for (let f = 0; f < 3; f++) {
          const fa = (f * 2 * Math.PI) / 3;
          addBox(Math.cos(fa) * 0.11, -0.07, Math.sin(fa) * 0.11, 0.06, 0.09, 0.06, 45, [235, 50, 55], gi, 3);
        }
        addSphere(0, -0.15, 0, 0.06, 0.08, 0.06, 90, [255, 195, 45], gi, 3);
      }
    });

    // Santa + Reindeer
    const SANTA_T0 = 4.4;
    addBox(-0.34, -0.02, 0, 0.44, 0.14, 0.24, 380, [220, 35, 45], -1, 4, SANTA_T0);
    addBox(-0.54,  0.07, 0, 0.07, 0.18, 0.24, 130, [220, 35, 45], -1, 4, SANTA_T0);
    addBox(-0.11,  0.05, 0, 0.07, 0.14, 0.24, 110, [220, 35, 45], -1, 4, SANTA_T0);
    addLine(-0.56, 0.06,  0.12, -0.10, 0.06,  0.12, 60, GOLD, 0.014, -1, 4, SANTA_T0);
    addLine(-0.56, 0.06, -0.12, -0.10, 0.06, -0.12, 60, GOLD, 0.014, -1, 4, SANTA_T0);
    for (const zSide of [-0.11, 0.11]) {
      addLine(-0.58, -0.14, zSide, -0.02, -0.14, zSide, 75, GOLD, 0.015, -1, 4, SANTA_T0);
      addLine(-0.02, -0.14, zSide,  0.05, -0.07, zSide, 30, GOLD, 0.015, -1, 4, SANTA_T0);
      addLine(-0.46, -0.14, zSide, -0.46, -0.08, zSide, 18, GOLD, 0.012, -1, 4, SANTA_T0);
      addLine(-0.18, -0.14, zSide, -0.18, -0.08, zSide, 18, GOLD, 0.012, -1, 4, SANTA_T0);
    }
    addSphere(-0.45, 0.14, 0, 0.11, 0.12, 0.11, 180, [160, 105, 50], -1, 4, SANTA_T0);
    addSphere(-0.46, 0.24, 0, 0.05, 0.04, 0.05, 40, GOLD, -1, 4, SANTA_T0);
    addSphere(-0.27, 0.13, 0, 0.10, 0.11, 0.10, 190, [235, 35, 45], -1, 4, SANTA_T0);
    addBox(-0.27, 0.10, 0, 0.19, 0.035, 0.19, 60, [35, 35, 45], -1, 4, SANTA_T0);
    addBox(-0.17, 0.10, 0, 0.03, 0.04, 0.05, 22, GOLD, -1, 4, SANTA_T0);
    addSphere(-0.25, 0.27, 0, 0.072, 0.072, 0.072, 145, [255, 210, 180], -1, 4, SANTA_T0);
    addSphere(-0.19, 0.23, 0, 0.055, 0.065, 0.06, 120, [250, 250, 255], -1, 4, SANTA_T0);
    addSphere(-0.25, 0.32, 0, 0.08, 0.025, 0.08, 65, [250, 250, 255], -1, 4, SANTA_T0);
    addLine(-0.25, 0.33, 0, -0.33, 0.42, 0, 80, [235, 35, 45], 0.042, -1, 4, SANTA_T0);
    addSphere(-0.35, 0.43, 0, 0.03, 0.03, 0.03, 30, [255, 255, 255], -1, 4, SANTA_T0);
    addLine(-0.26, 0.16, 0.08, -0.20, 0.28, 0.14, 45, [235, 35, 45], 0.024, -1, 4, SANTA_T0);
    addSphere(-0.19, 0.29, 0.15, 0.028, 0.028, 0.028, 24, [255, 255, 255], -1, 4, SANTA_T0);
    addLine(-0.17, 0.14,  0.07, 0.72, 0.12,  0.06, 95, GOLD, 0.008, -1, 4, SANTA_T0);
    addLine(-0.17, 0.14, -0.07, 0.72, 0.12, -0.06, 95, GOLD, 0.008, -1, 4, SANTA_T0);

    function addReindeer(ox, oy, oz, isRudolph) {
      const fur = [155, 98, 52], belly = [205, 160, 110], antler = [225, 190, 120];
      addSphere(ox, oy, oz, 0.14, 0.08, 0.075, 200, fur, -1, 4, SANTA_T0);
      addSphere(ox, oy - 0.04, oz, 0.10, 0.04, 0.055, 55, belly, -1, 4, SANTA_T0);
      addLine(ox + 0.09, oy + 0.03, oz, ox + 0.16, oy + 0.13, oz, 55, fur, 0.032, -1, 4, SANTA_T0);
      addSphere(ox + 0.19, oy + 0.14, oz, 0.07, 0.055, 0.05, 115, fur, -1, 4, SANTA_T0);
      addSphere(ox - 0.14, oy + 0.04, oz, 0.03, 0.03, 0.025, 26, [250, 250, 255], -1, 4, SANTA_T0);
      addSphere(ox + 0.10, oy + 0.04, oz, 0.03, 0.065, 0.065, 45, RED, -1, 4, SANTA_T0);
      addLine(ox + 0.08, oy - 0.05, oz + 0.04, ox + 0.16, oy - 0.16, oz + 0.05, 32, fur, 0.016, -1, 4, SANTA_T0);
      addLine(ox + 0.08, oy - 0.05, oz - 0.04, ox + 0.14, oy - 0.15, oz - 0.05, 32, fur, 0.016, -1, 4, SANTA_T0);
      addLine(ox - 0.08, oy - 0.05, oz + 0.04, ox - 0.16, oy - 0.15, oz + 0.05, 32, fur, 0.016, -1, 4, SANTA_T0);
      addLine(ox - 0.08, oy - 0.05, oz - 0.04, ox - 0.14, oy - 0.16, oz - 0.05, 32, fur, 0.016, -1, 4, SANTA_T0);
      for (const sz of [-1, 1]) {
        addLine(ox + 0.17, oy + 0.18, oz + sz * 0.02, ox + 0.13, oy + 0.29, oz + sz * 0.07, 32, antler, 0.01, -1, 4, SANTA_T0);
        addLine(ox + 0.15, oy + 0.24, oz + sz * 0.05, ox + 0.19, oy + 0.28, oz + sz * 0.09, 18, antler, 0.009, -1, 4, SANTA_T0);
      }
      addSphere(ox + 0.26, oy + 0.14, oz, isRudolph ? 0.028 : 0.02, isRudolph ? 0.028 : 0.02, isRudolph ? 0.028 : 0.02, isRudolph ? 42 : 18, isRudolph ? [255, 45, 55] : [45, 35, 30], -1, 4, SANTA_T0);
    }
    addReindeer(0.24, 0.02, -0.08, false);
    addReindeer(0.68, 0.06,  0.07, true);

    return {
      count: px.length,
      px: new Float32Array(px), py: new Float32Array(py), pz: new Float32Array(pz),
      cr: new Uint8Array(cr), cg: new Uint8Array(cg), cb: new Uint8Array(cb),
      t0: new Float32Array(t0), gIdx: new Int8Array(gIdx), part: new Uint8Array(part),
      role: new Uint8Array(role), param: new Float32Array(param),
    };
  }

  const scene = buildScene();

  // ======================== Custom 3D Tree Ornaments ========================
  const customOrnaments = []; // { h, ang, type, pts: Float32Array, col: [r,g,b] }

  function buildOrnamentPoints(h, ang, type) {
    const def = ORNAMENT_TYPES[type] || ORNAMENT_TYPES.r;
    const rad = treeRadius(h) * 1.03;
    const cx = rad * Math.cos(ang), cy = BASE_Y + h * TREE_H, cz = rad * Math.sin(ang);
    const localRng = makeRng(((h * 10000) | 0) ^ ((ang * 1000) | 0) ^ type.charCodeAt(0));
    const uLoc = (lo, hi) => lo + localRng() * (hi - lo);
    const pts = [];

    if (def.shape === 'star') {
      const twoPiFifth = (2 * Math.PI) / 5, piFifth = Math.PI / 5;
      const nx = Math.cos(ang), nz = Math.sin(ang), tx = -nz, tz = nx;
      let sc = 0, guard = 0;
      while (sc < 120 && guard < 900) {
        guard++;
        const x = uLoc(-1, 1), y = uLoc(-1, 1), a = Math.atan2(y, x), r = Math.hypot(x, y);
        const d = Math.abs(((((a - Math.PI / 2 + piFifth) % twoPiFifth) + twoPiFifth) % twoPiFifth) - piFifth);
        if (r <= 1.0 + (0.42 - 1.0) * (d / piFifth)) {
          const depth = uLoc(-0.025, 0.025);
          pts.push(cx + tx * x * 0.12 + nx * depth, cy + y * 0.12, cz + tz * x * 0.12 + nz * depth);
          sc++;
        }
      }
    } else if (def.shape === 'flake') {
      const nx = Math.cos(ang), nz = Math.sin(ang), tx = -nz, tz = nx;
      for (let spoke = 0; spoke < 6; spoke++) {
        const sa = (spoke * Math.PI) / 3, dx = Math.cos(sa), dy = Math.sin(sa);
        for (let k = 0; k < 18; k++) {
          const t = (k / 17) * 0.115;
          pts.push(cx + tx * dx * t + nx * 0.015, cy + dy * t, cz + tz * dx * t + nz * 0.015);
        }
      }
    } else {
      for (let i = 0; i < 130; i++) {
        const th = uLoc(0, Math.PI * 2), z = uLoc(-1, 1), rxy = Math.sqrt(Math.max(0, 1 - z * z));
        pts.push(cx + rxy * Math.cos(th) * 0.105, cy + z * 0.105, cz + rxy * Math.sin(th) * 0.105);
      }
    }
    return { h, ang, type, pts: new Float32Array(pts), col: def.color };
  }

  function syncOrnamentUI() {
    ornCountEl.textContent = String(customOrnaments.length);
    btnUndoOrn.disabled = customOrnaments.length === 0;
    btnClearOrn.disabled = customOrnaments.length === 0;
  }

  function setSelectedOrnament(type) {
    selectedOrnType = selectedOrnType === type ? null : type;
    ornChips.forEach((btn) => btn.classList.toggle('active', btn.dataset.orn === selectedOrnType));
    canvas.classList.toggle('decorate-cursor', !!selectedOrnType);
    if (selectedOrnType) {
      statusBar.textContent = `โหมดแต่งต้นไม้: คลิกบนต้นคริสต์มาสเพื่อแปะ "${ORNAMENT_TYPES[selectedOrnType].label}" (คลิกซ้ำที่ปุ่มเพื่อออก)`;
    } else {
      statusBar.textContent = 'คลิกกล่องของขวัญเพื่อเปิดดู • คลิกท้องฟ้าเพื่อจุดพลุ 3 มิติ!';
    }
  }

  ornChips.forEach((btn) => {
    btn.addEventListener('click', () => setSelectedOrnament(btn.dataset.orn));
    btn.addEventListener('dragstart', (e) => {
      draggingOrnType = btn.dataset.orn;
      e.dataTransfer.setData('text/plain', draggingOrnType);
      e.dataTransfer.effectAllowed = 'copy';
    });
    btn.addEventListener('dragend', () => {
      draggingOrnType = null;
      canvasFrame.classList.remove('drag-over');
    });
  });

  btnUndoOrn.addEventListener('click', () => {
    if (!customOrnaments.length) return;
    customOrnaments.pop();
    syncOrnamentUI();
    statusBar.textContent = `ย้อนกลับของตกแต่งแล้ว (เหลือ ${customOrnaments.length} ชิ้น)`;
  });

  btnClearOrn.addEventListener('click', () => {
    if (!customOrnaments.length) return;
    customOrnaments.length = 0;
    syncOrnamentUI();
    statusBar.textContent = 'ล้างของตกแต่งที่เพิ่มเองทั้งหมดแล้ว';
  });

  function screenToTreeSurface(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * W;
    const sy = ((clientY - rect.top) / rect.height) * H;
    const halfW = W * 0.5, halfH = H * 0.5;
    const cosA = Math.cos(state.angle), sinA = Math.sin(state.angle);

    let rzEst = 0.35;
    let h = 0, rxClamped = 0, rz0 = 0;
    for (let iter = 0; iter < 3; iter++) {
      const k = FOCAL / (CAM_DIST - rzEst);
      const rx = (sx - halfW) / k;
      const ry = (halfH - sy) / k;
      const y0 = (ry + rz0 * SIN_TILT) / COS_TILT;
      h = (y0 - BASE_Y) / TREE_H;
      if (h < 0.05 || h > 0.94) return null;
      const rad = treeRadius(h) * 1.03;
      if (Math.abs(rx) > rad * 1.25) return null;
      rxClamped = Math.max(-rad, Math.min(rad, rx));
      rz0 = Math.sqrt(Math.max(0, rad * rad - rxClamped * rxClamped));
      const yNext = (ry + rz0 * SIN_TILT) / COS_TILT;
      rzEst = yNext * SIN_TILT + rz0 * COS_TILT;
    }

    const x0 = rxClamped * cosA - rz0 * sinA;
    const z0 = rxClamped * sinA + rz0 * cosA;
    const ang = Math.atan2(z0, x0);
    return { h: Math.max(0.06, Math.min(0.92, h)), ang, x0, y0: BASE_Y + h * TREE_H, z0 };
  }

  function placeOrnamentAtScreen(clientX, clientY, type) {
    if (customOrnaments.length >= MAX_CUSTOM_ORNAMENTS) {
      statusBar.textContent = `แปะของตกแต่งครบสูงสุด ${MAX_CUSTOM_ORNAMENTS} ชิ้นแล้ว (กดล้างหรือย้อนกลับได้)`;
      return false;
    }
    const hit = screenToTreeSurface(clientX, clientY);
    if (!hit) {
      statusBar.textContent = 'ลองวางให้ตรงบริเวณพุ่มต้นคริสต์มาสนะครับ 🎄';
      return false;
    }
    if (state.t < 4.0) state.t = 4.5;
    const orn = buildOrnamentPoints(hit.h, hit.ang, type);
    customOrnaments.push(orn);
    syncOrnamentUI();
    playOrnamentSfx();
    const col = orn.col;
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2, spd = 0.35 + Math.random() * 0.7;
      sparks.push({ x: hit.x0, y: hit.y0, z: hit.z0, vx: Math.cos(a) * spd, vy: 0.3 + Math.random() * 0.8, vz: Math.sin(a) * spd, r: col[0], g: col[1], b: col[2], life: 0.7, grav: 1.8, size: 1 });
    }
    statusBar.textContent = `แปะ "${ORNAMENT_TYPES[type].label}" ลงบนต้นไม้แล้ว! (${customOrnaments.length}/${MAX_CUSTOM_ORNAMENTS})`;
    return true;
  }

  canvasFrame.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    canvasFrame.classList.add('drag-over');
  });
  canvasFrame.addEventListener('dragleave', (e) => {
    if (!canvasFrame.contains(e.relatedTarget)) canvasFrame.classList.remove('drag-over');
  });
  canvasFrame.addEventListener('drop', (e) => {
    e.preventDefault();
    canvasFrame.classList.remove('drag-over');
    const type = e.dataTransfer.getData('text/plain') || draggingOrnType;
    if (type && ORNAMENT_TYPES[type]) {
      placeOrnamentAtScreen(e.clientX, e.clientY, type);
    }
    draggingOrnType = null;
  });

  // ======================== Theme, Light Mode, Snow Mode ========================
  function applyTheme(name) {
    if (!THEMES[name]) return;
    currentTheme = name;
    themeSelect.value = name;
    const th = THEMES[name];
    const { count, cr, cg, cb, role, param } = scene;
    for (let i = 0; i < count; i++) {
      const r = role[i]; if (r === 0) continue;
      const p = param[i];
      if (r === 1) { cr[i] = (th.treeLow[0] + (th.treeHi[0] - th.treeLow[0]) * p) | 0; cg[i] = (th.treeLow[1] + (th.treeHi[1] - th.treeLow[1]) * p) | 0; cb[i] = (th.treeLow[2] + (th.treeHi[2] - th.treeLow[2]) * p) | 0; }
      else if (r === 2) { cr[i] = Math.min(255, th.garland[0] * p) | 0; cg[i] = Math.min(255, th.garland[1] * p) | 0; cb[i] = Math.min(255, th.garland[2] * p) | 0; }
      else if (r === 3) { cr[i] = Math.min(255, p * th.ground[0]) | 0; cg[i] = Math.min(255, p * th.ground[1]) | 0; cb[i] = Math.min(255, p * th.ground[2]) | 0; }
      else if (r === 4) { const col = th.baubles[p | 0]; cr[i] = col[0]; cg[i] = col[1]; cb[i] = col[2]; }
      else if (r === 5) { const col = th.lights[p | 0]; cr[i] = col[0]; cg[i] = col[1]; cb[i] = col[2]; }
    }
  }
  themeSelect.addEventListener('change', (e) => applyTheme(e.target.value));

  function applyLightMode(mode) {
    if (!['twinkle', 'rainbow', 'party', 'off'].includes(mode)) return;
    lightMode = mode;
    lightModeSelect.value = mode;
    const labels = { twinkle: 'โหมดไฟ: กระพริบ ✨', rainbow: 'โหมดไฟ: ไล่สีสายรุ้ง 🌈', party: 'โหมดไฟ: ปาร์ตี้ดิสโก้ 🪩', off: 'ปิดไฟประดับแล้ว 🌙' };
    statusBar.textContent = labels[mode];
  }
  lightModeSelect.addEventListener('change', (e) => applyLightMode(e.target.value));

  const SNOW_MODES = ['normal', 'storm', 'off'];
  const SNOW_LABELS = { normal: 'หิมะ: ปกติ', storm: 'หิมะ: พายุ ❄️', off: 'หิมะ: ปิด' };
  btnSnow.addEventListener('click', () => {
    snowMode = SNOW_MODES[(SNOW_MODES.indexOf(snowMode) + 1) % SNOW_MODES.length];
    btnSnow.textContent = SNOW_LABELS[snowMode];
    btnSnow.classList.toggle('active', snowMode !== 'off');
  });

  // ======================== Greeting Card & Shareable URL ========================
  function syncGreetingCard() {
    const to = toInput.value.trim();
    const msg = greetingInput.value.trim();
    if (to) {
      greetingCard.classList.remove('hidden');
      greetingCard.textContent = msg ? `🎁 ถึง ${to} — ${msg}` : `🎁 ถึง ${to}`;
    } else {
      greetingCard.classList.add('hidden');
      greetingCard.textContent = '';
    }
  }
  toInput.addEventListener('input', syncGreetingCard);
  greetingInput.addEventListener('input', syncGreetingCard);

  function buildShareUrl() {
    const params = new URLSearchParams();
    const to = toInput.value.trim();
    const msg = greetingInput.value.trim();
    if (to) params.set('to', to);
    if (msg && msg !== 'Merry Christmas!') params.set('msg', msg);
    if (currentTheme !== 'classic') params.set('theme', currentTheme);
    if (lightMode !== 'twinkle') params.set('lights', lightMode);
    if (customOrnaments.length > 0) {
      const encoded = customOrnaments
        .map((o) => `${Math.round(o.h * 100)},${Math.round(o.ang * 100)},${o.type}`)
        .join(';');
      params.set('orn', encoded);
    }
    const qs = params.toString();
    return `${window.location.origin}${window.location.pathname}${qs ? `?${qs}` : ''}`;
  }

  btnShare.addEventListener('click', async () => {
    const url = buildShareUrl();
    try {
      window.history.replaceState(null, '', url);
    } catch (_) { /* ignore on file:// */ }

    let copied = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch (_) { /* fallback below */ }
    }
    if (!copied) {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { copied = document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
    }
    statusBar.textContent = copied
      ? 'คัดลอกลิงก์แชร์พร้อมคำอวยพรและของตกแต่งแล้ว! ส่งให้เพื่อนได้เลย 🎁'
      : `อัปเดตลิงก์ในแถบ URL แล้ว คัดลอกไปแชร์ได้เลย!`;
  });

  // ======================== Fireworks & Sparks ========================
  const sparks = [];
  function spawnGiftSparks(g) {
    const m = giftMeta[g], colors = [[255, 235, 110], [255, 120, 190], [90, 210, 255], [110, 245, 150], [255, 255, 255]];
    for (let i = 0; i < 40; i++) {
      const ang = rand() * Math.PI * 2, spd = uniform(0.5, 1.5), col = colors[i % colors.length];
      sparks.push({ x: m.bx, y: m.by + m.sy * 0.45, z: m.bz, vx: Math.cos(ang) * spd, vy: uniform(1.0, 2.3), vz: Math.sin(ang) * spd, r: col[0], g: col[1], b: col[2], life: 1.0, grav: 3.2, size: 1 });
    }
  }

  const FW_PALETTES = [
    [[255, 90, 90], [255, 220, 80], [255, 255, 220]],
    [[70, 225, 255], [255, 95, 210], [220, 240, 255]],
    [[95, 255, 130], [255, 235, 70], [180, 255, 220]],
    [[190, 115, 255], [255, 145, 80], [255, 230, 140]],
  ];
  function spawnFireworkAt(wx, wy, wz) {
    playFireworkSfx();
    const pal = FW_PALETTES[(Math.random() * FW_PALETTES.length) | 0];
    for (let i = 0; i < 60; i++) {
      const vx = randn(), vy = randn(), vz = randn(), len = Math.hypot(vx, vy, vz) || 1, spd = uniform(0.65, 1.9), col = pal[i % pal.length];
      sparks.push({ x: wx, y: wy, z: wz, vx: (vx / len) * spd, vy: (vy / len) * spd + 0.3, vz: (vz / len) * spd, r: col[0], g: col[1], b: col[2], life: uniform(0.85, 1.35), grav: 1.45, size: 1 });
    }
  }
  function launchFireworkShow(bursts = 3) {
    for (let b = 0; b < bursts; b++) {
      setTimeout(() => {
        const ang = Math.random() * Math.PI * 2, rad = uniform(0.75, 1.75);
        spawnFireworkAt(Math.cos(ang) * rad, uniform(1.0, 2.05), Math.sin(ang) * rad);
      }, b * 240);
    }
  }
  btnFirework.addEventListener('click', () => launchFireworkShow(3));

  // ======================== Countdown & Finale Celebration ========================
  function getChristmasTargetDate() {
    const now = new Date();
    const y = now.getFullYear();
    if (now.getMonth() === 11 && now.getDate() === 25) return null; // Today is Christmas!
    const xmas = new Date(y, 11, 25, 0, 0, 0, 0);
    return now > xmas ? new Date(y + 1, 11, 25, 0, 0, 0, 0) : xmas;
  }

  function triggerCountdownCelebration(isTest = false) {
    countdownBar.classList.add('celebrating');
    playFanfareSfx();
    launchFireworkShow(10);
    if (lightMode === 'off') applyLightMode('party');
    statusBar.textContent = isTest
      ? '🎉 ทดสอบครบเวลา! สุขสันต์วันคริสต์มาส 🎄 พลุชุดใหญ่มาแล้ว!'
      : '🎉 ครบเวลาแล้ว! สุขสันต์วันคริสต์มาส 🎄';
    setTimeout(() => countdownBar.classList.remove('celebrating'), 5500);
  }

  function updateCountdown() {
    const targetDate = getChristmasTargetDate();

    if (!targetDate) {
      countdownTitle.textContent = 'MERRY CHRISTMAS!';
      cdDays.textContent = '00'; cdHours.textContent = '00'; cdMins.textContent = '00'; cdSecs.textContent = '00';
      countdownBar.classList.add('celebrating');
      if (!hasAutoCelebrated) {
        hasAutoCelebrated = true;
        launchFireworkShow(8);
      }
      return;
    }

    const diffMs = targetDate.getTime() - Date.now();
    if (diffMs <= 0) {
      cdDays.textContent = '00'; cdHours.textContent = '00'; cdMins.textContent = '00'; cdSecs.textContent = '00';
      if (!hasAutoCelebrated) {
        hasAutoCelebrated = true;
        triggerCountdownCelebration(false);
      }
      return;
    }

    countdownTitle.textContent = `CHRISTMAS ${targetDate.getFullYear()}`;

    const totalSec = Math.floor(diffMs / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    cdDays.textContent = String(d).padStart(2, '0');
    cdHours.textContent = String(h).padStart(2, '0');
    cdMins.textContent = String(m).padStart(2, '0');
    cdSecs.textContent = String(s).padStart(2, '0');
  }

  btnTestCelebrate.addEventListener('click', () => triggerCountdownCelebration(true));
  setInterval(updateCountdown, 1000);

  // ======================== Sky, Stars, Snow, Buffers ========================
  const NSTARS = 110;
  const starNX = Float32Array.from({ length: NSTARS }, () => rand());
  const starNY = Float32Array.from({ length: NSTARS }, () => rand() * 0.62);
  const starX = new Int32Array(NSTARS);
  const starY = new Int32Array(NSTARS);
  const starPhase = Float32Array.from({ length: NSTARS }, () => uniform(0, Math.PI * 2));
  let aurY1, aurY2, aurShim;
  let MOON_X = 0, MOON_Y = 0, MOON_R = 0;

  // 3D Snow (720 max so storm mode doubles density)
  const MAX_SNOW = 720;
  const snowX = Float32Array.from({ length: MAX_SNOW }, () => uniform(-4.2, 4.2));
  const snowY = Float32Array.from({ length: MAX_SNOW }, () => uniform(BASE_Y, 2.4));
  const snowZ = Float32Array.from({ length: MAX_SNOW }, () => uniform(-3, 3));
  const snowFall = Float32Array.from({ length: MAX_SNOW }, () => uniform(0.25, 0.7));
  const snowPhase = Float32Array.from({ length: MAX_SNOW }, () => uniform(0, Math.PI * 2));

  let zbuf, gidBuf, objBuf, rBuf, gBuf, bBuf, imageData, pixels32;
  let snowSpanX = 3.0;

  function resizeCanvas(targetW, targetH) {
    const newW = Math.max(300, Math.floor(targetW / CW) * CW);
    const newH = Math.max(300, Math.floor(targetH / CH) * CH);
    canvas.width = newW;
    canvas.height = newH;
    W = newW;
    H = newH;
    COLS = Math.floor(W / CW);
    ROWS = Math.floor(H / CH);
    FOCAL = (2250.0 / 900) * Math.min(W, H);
    MOON_X = (W * 0.85) | 0;
    MOON_Y = (H * 0.14) | 0;
    MOON_R = (Math.min(W, H) * 0.044) | 0;
    snowSpanX = Math.max(3.0, 2.8 * (W / H));

    for (let i = 0; i < NSTARS; i++) {
      starX[i] = Math.max(2, Math.min(W - 3, (starNX[i] * (W - 4) + 2) | 0));
      starY[i] = Math.max(2, Math.min(H - 3, (starNY[i] * H + 2) | 0));
    }
    aurY1 = new Float32Array(COLS);
    aurY2 = new Float32Array(COLS);
    aurShim = new Float32Array(COLS);

    const cellCount = COLS * ROWS;
    zbuf = new Float32Array(cellCount);
    gidBuf = new Int8Array(cellCount);
    objBuf = new Int8Array(cellCount);
    rBuf = new Uint8Array(cellCount);
    gBuf = new Uint8Array(cellCount);
    bBuf = new Uint8Array(cellCount);
    imageData = ctx.createImageData(W, H);
    pixels32 = new Uint32Array(imageData.data.buffer);
  }
  resizeCanvas(700, 700);

  // ======================== Ambient Widescreen Fullscreen Mode ========================
  let ambientMode = false;
  let hudTimer = null;

  function syncAmbientSize() {
    if (!ambientMode) {
      resizeCanvas(700, 700);
      return;
    }
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    const baseH = Math.min(700, Math.max(520, vh));
    const targetW = Math.min(1400, Math.round(baseH * (vw / vh)));
    resizeCanvas(targetW, baseH);
  }

  function bumpAmbientHud() {
    if (!ambientMode) return;
    document.body.classList.remove('hud-hidden');
    if (hudTimer) clearTimeout(hudTimer);
    hudTimer = setTimeout(() => {
      if (ambientMode) document.body.classList.add('hud-hidden');
    }, 3000);
  }

  function enterAmbientMode() {
    if (ambientMode) return;
    ambientMode = true;
    if (selectedOrnType) setSelectedOrnament(selectedOrnType);
    document.body.classList.add('ambient-mode');
    ambientHud.setAttribute('aria-hidden', 'false');
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    syncAmbientSize();
    bumpAmbientHud();
  }

  function exitAmbientMode() {
    if (!ambientMode) return;
    ambientMode = false;
    document.body.classList.remove('ambient-mode', 'hud-hidden');
    ambientHud.setAttribute('aria-hidden', 'true');
    if (hudTimer) clearTimeout(hudTimer);
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    syncAmbientSize();
  }

  btnFullscreen.addEventListener('click', enterAmbientMode);
  btnExitFs.addEventListener('click', exitAmbientMode);
  btnAmbientMusic.addEventListener('click', () => { btnMusic.click(); bumpAmbientHud(); });
  btnAmbientLights.addEventListener('click', () => {
    const order = ['twinkle', 'rainbow', 'party', 'off'];
    applyLightMode(order[(order.indexOf(lightMode) + 1) % order.length]);
    bumpAmbientHud();
  });
  btnAmbientFw.addEventListener('click', () => { launchFireworkShow(4); bumpAmbientHud(); });

  window.addEventListener('resize', () => { if (ambientMode) syncAmbientSize(); });
  window.addEventListener('mousemove', bumpAmbientHud);
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && ambientMode) exitAmbientMode();
    else if (ambientMode) syncAmbientSize();
  });

  const state = { t: 0, angle: 0, paused: false, hoveredGift: -1, dragging: false, dragMoved: 0, lastX: 0, lastTime: performance.now(), trailTimer: 0 };

  function pickGiftAt(e) {
    const rect = canvas.getBoundingClientRect();
    const cx = Math.floor((((e.clientX - rect.left) / rect.width) * W) / CW);
    const cy = Math.floor((((e.clientY - rect.top) / rect.height) * H) / CH);
    if (cx < 0 || cx >= COLS || cy < 0 || cy >= ROWS) return -1;
    const c = cy * COLS + cx;
    if (objBuf[c] >= 0) return objBuf[c];
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nc = cx + dx, nr = cy + dy;
        if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS && objBuf[nr * COLS + nc] >= 0) return objBuf[nr * COLS + nc];
      }
    return -1;
  }

  const syncOpenAllBtn = () => { btnOpenAll.textContent = giftMeta.every((m) => m.opened) ? 'ปิดทุกกล่อง' : 'เปิดทุกกล่อง'; };
  function toggleGift(g) {
    const m = giftMeta[g]; m.opened = !m.opened; playGiftSfx(m.opened);
    if (m.opened) { spawnGiftSparks(g); statusBar.textContent = `เย้! เปิดได้ "${m.toyLabel}"`; }
    else { const cnt = giftMeta.filter((x) => x.opened).length; statusBar.textContent = cnt > 0 ? `เปิดอยู่ ${cnt}/6 กล่อง` : 'คลิกกล่องของขวัญเพื่อเปิดดู • คลิกท้องฟ้าเพื่อจุดพลุ 3 มิติ!'; }
    syncOpenAllBtn();
  }

  btnOpenAll.addEventListener('click', () => {
    const shouldOpen = !giftMeta.every((m) => m.opened);
    if (shouldOpen && state.t < 7.8) state.t = 8.0;
    playGiftSfx(shouldOpen);
    giftMeta.forEach((m, gi) => { if (shouldOpen && !m.opened) spawnGiftSparks(gi); m.opened = shouldOpen; });
    statusBar.textContent = shouldOpen ? 'เปิดของขวัญครบทั้ง 6 กล่องแล้ว!' : 'คลิกกล่องของขวัญเพื่อเปิดดู • คลิกท้องฟ้าเพื่อจุดพลุ 3 มิติ!';
    syncOpenAllBtn();
  });

  function togglePause() { state.paused = !state.paused; btnPause.textContent = state.paused ? 'Resume' : 'Pause'; }
  function replay() {
    state.t = 0; sparks.length = 0; giftMeta.forEach((m) => { m.opened = false; m.progress = 0; }); syncOpenAllBtn();
    statusBar.textContent = 'กำลังสร้างฉากคริสต์มาส 3 มิติ...';
    if (state.paused) togglePause();
  }
  btnPause.addEventListener('click', togglePause);
  btnReplay.addEventListener('click', replay);

  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.code === 'Space') { e.preventDefault(); togglePause(); }
    else if (e.key === 'r' || e.key === 'R') replay();
    else if (e.key === 'f' || e.key === 'F') launchFireworkShow(3);
    else if (e.key === 'Escape') {
      if (ambientMode) exitAmbientMode();
      else if (selectedOrnType) setSelectedOrnament(selectedOrnType);
    }
  });

  canvas.addEventListener('pointerdown', (e) => { state.dragging = true; state.dragMoved = 0; state.lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (state.dragging) { const dx = e.clientX - state.lastX; state.dragMoved += Math.abs(dx); state.lastX = e.clientX; state.angle += dx * 0.01; return; }
    if (selectedOrnType) { state.hoveredGift = -1; canvas.style.cursor = 'cell'; return; }
    const hit = pickGiftAt(e); state.hoveredGift = hit; canvas.style.cursor = hit >= 0 ? 'pointer' : 'crosshair';
  });
  canvas.addEventListener('pointerup', (e) => {
    const wasClick = state.dragging && state.dragMoved < 6; state.dragging = false; if (!wasClick) return;
    if (selectedOrnType) {
      placeOrnamentAtScreen(e.clientX, e.clientY, selectedOrnType);
      return;
    }
    const hit = pickGiftAt(e); if (hit >= 0) { toggleGift(hit); return; }
    const rect = canvas.getBoundingClientRect(), sx = ((e.clientX - rect.left) / rect.width) * W, sy = ((e.clientY - rect.top) / rect.height) * H;
    const k = FOCAL / CAM_DIST, rx = (sx - W * 0.5) / k, ry = (H * 0.5 - sy) / k;
    const cosA = Math.cos(state.angle), sinA = Math.sin(state.angle);
    spawnFireworkAt(rx * cosA - 0.5 * sinA, Math.max(-0.2, ry), rx * sinA + 0.5 * cosA);
  });
  canvas.addEventListener('pointerleave', () => { state.hoveredGift = -1; });
  canvas.addEventListener('pointercancel', () => { state.dragging = false; });

  // ======================== Load Initial State from URL Query ========================
  function loadFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const to = params.get('to');
    const msg = params.get('msg');
    const theme = params.get('theme');
    const lights = params.get('lights');
    const orn = params.get('orn');

    if (to) toInput.value = to.slice(0, 24);
    if (msg) greetingInput.value = msg.slice(0, 36);
    if (theme && THEMES[theme]) applyTheme(theme);
    if (lights && ['twinkle', 'rainbow', 'party', 'off'].includes(lights)) {
      lightMode = lights;
      lightModeSelect.value = lights;
    }

    if (orn) {
      const items = orn.split(';').slice(0, MAX_CUSTOM_ORNAMENTS);
      for (const item of items) {
        const [hs, as, type] = item.split(',');
        const h = Number(hs) / 100;
        const ang = Number(as) / 100;
        if (!Number.isFinite(h) || !Number.isFinite(ang) || !ORNAMENT_TYPES[type]) continue;
        if (h < 0.05 || h > 0.95) continue;
        customOrnaments.push(buildOrnamentPoints(h, ang, type));
      }
      syncOrnamentUI();
    }

    syncGreetingCard();
    updateCountdown();

    if (to || msg || customOrnaments.length > 0) {
      state.t = 7.5; // Show the full decorated tree right away for shared links!
    }
  }
  loadFromUrl();

  // ======================== Render Loop ========================
  const lidCos = new Float32Array(6), lidSin = new Float32Array(6), toyCos = new Float32Array(6), toySin = new Float32Array(6), toyBob = new Float32Array(6);
  const smRightX = -Math.sin(SNOWMAN_ANG), smRightZ = Math.cos(SNOWMAN_ANG);
  const smShX = SNOWMAN_X + smRightX * 0.13, smShY = BASE_Y + 0.47, smShZ = SNOWMAN_Z + smRightZ * 0.13;

  function renderFrame(now) {
    const dt = Math.min(0.05, (now - state.lastTime) / 1000);
    state.lastTime = now;

    const orbitAng = -state.t * 0.72 + 0.6, orbitR = 1.58;
    const sleighX = Math.cos(orbitAng) * orbitR, sleighY = 1.18 + Math.sin(state.t * 2.4) * 0.13, sleighZ = Math.sin(orbitAng) * orbitR;
    const fwdX = Math.sin(orbitAng), fwdZ = -Math.cos(orbitAng), rightX = -fwdZ, rightZ = fwdX;

    const activeSnow = snowMode === 'off' ? 0 : (snowMode === 'storm' ? MAX_SNOW : 360);
    const snowSpeedMul = snowMode === 'storm' ? 2.1 : 1.0;
    const snowWind = snowMode === 'storm' ? 0.65 : 0.15;

    if (!state.paused) {
      state.t += dt;
      if (!state.dragging) state.angle += dt * 0.40;
      for (let i = 0; i < activeSnow; i++) {
        snowY[i] -= snowFall[i] * snowSpeedMul * dt;
        snowX[i] += (Math.sin(state.t * 1.3 + snowPhase[i]) * snowWind + (snowMode === 'storm' ? 0.35 : 0)) * dt;
        if (snowY[i] < BASE_Y) { snowY[i] = 2.4; snowX[i] = uniform(-snowSpanX, snowSpanX); }
        if (snowX[i] > snowSpanX + 0.2) snowX[i] = -snowSpanX - 0.2;
      }
      if (state.t >= 4.4) {
        state.trailTimer += dt;
        if (state.trailTimer > 0.045) {
          state.trailTimer = 0;
          const gold = rand() > 0.35;
          sparks.push({ x: sleighX - fwdX * 0.52 + uniform(-0.07, 0.07), y: sleighY - 0.08 + uniform(-0.06, 0.06), z: sleighZ - fwdZ * 0.52 + uniform(-0.07, 0.07), vx: uniform(-0.08, 0.08), vy: uniform(-0.14, 0.04), vz: uniform(-0.08, 0.08), r: 255, g: gold ? 225 : 250, b: gold ? 90 : 210, life: 0.9, grav: 0.15, size: 0 });
        }
      }
    }

    for (let g = 0; g < 6; g++) {
      const m = giftMeta[g], target = m.opened ? 1 : 0;
      m.progress += (target - m.progress) * Math.min(1, dt * 8.5);
      if (Math.abs(target - m.progress) < 0.002) m.progress = target;
      const a = m.progress * 1.25; lidCos[g] = Math.cos(a); lidSin[g] = Math.sin(a);
      const sp = state.t * 2.2 + g * 1.1; toyCos[g] = Math.cos(sp); toySin[g] = Math.sin(sp);
      toyBob[g] = Math.sin(state.t * 4.2 + g * 1.3) * 0.06;
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.z += sp.vz * dt; sp.vy -= sp.grav * dt; sp.life -= dt * 1.05;
      if (sp.life <= 0) sparks.splice(i, 1);
    }

    zbuf.fill(-1e9); gidBuf.fill(-1); objBuf.fill(-1);
    const cosA = Math.cos(state.angle), sinA = Math.sin(state.angle), halfW = W * 0.5, halfH = H * 0.5, tNow = state.t;
    const waveAng = Math.sin(tNow * 5.0) * 0.42, waveC = Math.cos(waveAng), waveS = Math.sin(waveAng);

    const { count, px, py, pz, cr, cg, cb, t0, gIdx, part, role, param } = scene;
    for (let i = 0; i < count; i++) {
      const pt = part[i], g = gIdx[i]; let x0, y0, z0, boost = 1.0;
      let rCol = cr[i], gCol = cg[i], bCol = cb[i];

      if (pt === 0) {
        if (t0[i] > tNow) continue;
        x0 = px[i]; y0 = py[i]; z0 = pz[i];
        if (lightMode === 'party' && role[i] === 4) {
          boost = 0.85 + 0.45 * (0.5 + 0.5 * Math.sin(tNow * 10.0 + param[i] * 1.2));
        }
      } else if (pt === 6) {
        if (lightMode === 'off' || t0[i] > tNow) continue;
        x0 = px[i]; y0 = py[i]; z0 = pz[i];
        if (lightMode === 'twinkle') {
          boost = (0.45 + 0.85 * (0.5 + 0.5 * Math.sin(tNow * 5.2 + param[i] * 1.7 + i * 0.13))) * 1.25;
        } else if (lightMode === 'rainbow') {
          const hNorm = (y0 - BASE_Y) / TREE_H;
          const rgb = hslToRgb(hNorm * 1.25 - tNow * 0.35, 0.95, 0.62);
          rCol = rgb[0]; gCol = rgb[1]; bCol = rgb[2];
          boost = 1.25 + 0.25 * Math.sin(tNow * 4.0 + i * 0.2);
        } else if (lightMode === 'party') {
          const rgb = hslToRgb(tNow * 1.35 + param[i] * 0.25 + i * 0.017, 1.0, 0.58);
          rCol = rgb[0]; gCol = rgb[1]; bCol = rgb[2];
          const strobe = Math.sin(tNow * 16.0 + i * 0.7) > -0.15 ? 1.7 : 0.25;
          boost = strobe;
        }
      } else if (pt === 5) {
        if (t0[i] > tNow) continue;
        const lx = px[i], ly = py[i];
        x0 = smShX + smRightX * (lx * waveC - ly * waveS);
        y0 = smShY + (lx * waveS + ly * waveC);
        z0 = smShZ + smRightZ * (lx * waveC - ly * waveS);
      } else if (pt === 4) {
        if (t0[i] > tNow) continue;
        const lx = px[i], ly = py[i], lz = pz[i], gp = lx > 0.05 ? Math.sin(tNow * 7.5 + lx * 4.0) * 0.035 : 0;
        x0 = sleighX + lx * fwdX + lz * rightX; y0 = sleighY + ly + gp; z0 = sleighZ + lx * fwdZ + lz * rightZ;
      } else if (pt === 3) {
        const m = giftMeta[g], p = m.progress; if (p < 0.03) continue;
        const sc = 0.2 + 0.8 * p, lx = px[i] * sc, ly = py[i] * sc, lz = pz[i] * sc;
        x0 = m.bx + lx * toyCos[g] + lz * toySin[g];
        y0 = m.by + m.sy * 0.15 + p * 0.44 + toyBob[g] * p + ly;
        z0 = m.bz - lx * toySin[g] + lz * toyCos[g];
      } else {
        if (t0[i] > tNow) continue;
        const m = giftMeta[g]; let lx = px[i], ly = py[i], lz = pz[i];
        if (pt === 2 && m.progress > 0.002) {
          const hx = -m.sx * 0.5, hy = m.sy * 0.28, dx = lx - hx, dy = ly - hy;
          lx = hx + dx * lidCos[g] - dy * lidSin[g] - m.progress * 0.05;
          ly = hy + dx * lidSin[g] + dy * lidCos[g] + m.progress * 0.14;
        }
        x0 = lx * m.cyYaw + lz * m.syYaw + m.bx; y0 = ly + m.by; z0 = -lx * m.syYaw + lz * m.cyYaw + m.bz;
        if (state.hoveredGift === g) boost = 1.24;
      }

      const rx = x0 * cosA + z0 * sinA, rz0 = -x0 * sinA + z0 * cosA, ry = y0 * COS_TILT - rz0 * SIN_TILT, rz = y0 * SIN_TILT + rz0 * COS_TILT;
      const k = FOCAL / (CAM_DIST - rz), cx = ((halfW + rx * k) / CW) | 0, cy = ((halfH - ry * k) / CH) | 0;
      if (cx < 0 || cx >= COLS || cy < 0 || cy >= ROWS) continue;
      const cell = cy * COLS + cx;
      if (rz > zbuf[cell]) {
        zbuf[cell] = rz; gidBuf[cell] = i % 10; objBuf[cell] = g;
        let shade = 0.45 + 0.55 * ((rz + 2.2) / 4.4); if (shade < 0.45) shade = 0.45; else if (shade > 1.0) shade = 1.0;
        const mul = shade * boost, rr = rCol * mul, gg = gCol * mul, bb = bCol * mul;
        rBuf[cell] = rr > 255 ? 255 : rr | 0; gBuf[cell] = gg > 255 ? 255 : gg | 0; bBuf[cell] = bb > 255 ? 255 : bb | 0;
      }
    }

    // Render user-placed custom 3D ornaments into the same Z-buffer
    for (let oi = 0; oi < customOrnaments.length; oi++) {
      const orn = customOrnaments[oi], pts = orn.pts, col = orn.col;
      const ornBoost = (orn.type === 's' || orn.type === 'i')
        ? 1.08 + 0.22 * Math.sin(tNow * 4.5 + oi)
        : (lightMode === 'party' ? 1.18 : 1.05);
      for (let p = 0; p < pts.length; p += 3) {
        const x0 = pts[p], y0 = pts[p + 1], z0 = pts[p + 2];
        const rx = x0 * cosA + z0 * sinA, rz0 = -x0 * sinA + z0 * cosA;
        const ry = y0 * COS_TILT - rz0 * SIN_TILT, rz = y0 * SIN_TILT + rz0 * COS_TILT;
        const k = FOCAL / (CAM_DIST - rz), cx = ((halfW + rx * k) / CW) | 0, cy = ((halfH - ry * k) / CH) | 0;
        if (cx < 0 || cx >= COLS || cy < 0 || cy >= ROWS) continue;
        const cell = cy * COLS + cx;
        if (rz > zbuf[cell]) {
          zbuf[cell] = rz; gidBuf[cell] = (p + oi) % 10; objBuf[cell] = -1;
          let shade = 0.55 + 0.45 * ((rz + 2.2) / 4.4); if (shade < 0.55) shade = 0.55; else if (shade > 1.0) shade = 1.0;
          const mul = shade * ornBoost, rr = col[0] * mul, gg = col[1] * mul, bb = col[2] * mul;
          rBuf[cell] = rr > 255 ? 255 : rr | 0; gBuf[cell] = gg > 255 ? 255 : gg | 0; bBuf[cell] = bb > 255 ? 255 : bb | 0;
        }
      }
    }

    // Precompute Aurora Borealis ribbon curves per column
    const thCur = THEMES[currentTheme], a1 = thCur.aurora1, a2 = thCur.aurora2;
    for (let col = 0; col < COLS; col++) {
      aurY1[col] = ROWS * (0.22 + 0.065 * Math.sin(col * 0.045 + tNow * 0.72) + 0.035 * Math.sin(col * 0.095 - tNow * 0.45));
      aurY2[col] = ROWS * (0.33 + 0.055 * Math.sin(col * 0.055 - tNow * 0.58 + 1.8) + 0.03 * Math.cos(col * 0.11 + tNow * 0.62));
      aurShim[col] = 0.68 + 0.32 * Math.sin(col * 0.20 + tNow * 1.7);
    }

    // Rasterize sky + Aurora Borealis + 5x7 ASCII cells
    for (let row = 0; row < ROWS; row++) {
      const baseY = row * CH, rowCell = row * COLS;
      const skyGrad = Math.max(0, 1 - row / (ROWS * 0.85));
      const skyR = (2 + skyGrad * 6) | 0, skyG = (4 + skyGrad * 10) | 0, skyB = (10 + skyGrad * 24) | 0;
      for (let col = 0; col < COLS; col++) {
        const idx = rowCell + col, g = gidBuf[idx], baseX = col * CW;
        if (g < 0) {
          let sr = skyR, sg = skyG, sb = skyB;
          if (row < ROWS * 0.64) {
            const d1 = aurY1[col] - row, d2 = aurY2[col] - row;
            const w1 = (d1 > -4 && d1 < 22) ? (d1 >= 0 ? Math.exp(-d1 * 0.11) : Math.exp(d1 * 0.65)) : 0;
            const w2 = (d2 > -4 && d2 < 20) ? (d2 >= 0 ? Math.exp(-d2 * 0.12) : Math.exp(d2 * 0.65)) : 0;
            const sh = aurShim[col], k1 = w1 * 0.34 * sh, k2 = w2 * 0.28 * (1.35 - sh * 0.5);
            if (k1 > 0.01 || k2 > 0.01) {
              sr = Math.min(255, (sr + a1[0] * k1 + a2[0] * k2) | 0);
              sg = Math.min(255, (sg + a1[1] * k1 + a2[1] * k2) | 0);
              sb = Math.min(255, (sb + a1[2] * k1 + a2[2] * k2) | 0);
            }
          }
          const bgSky32 = (255 << 24) | (sb << 16) | (sg << 8) | sr;
          for (let gy = 0; gy < CH; gy++) { const pRow = (baseY + gy) * W + baseX; pixels32[pRow] = bgSky32; pixels32[pRow + 1] = bgSky32; pixels32[pRow + 2] = bgSky32; pixels32[pRow + 3] = bgSky32; pixels32[pRow + 4] = bgSky32; }
          continue;
        }
        const r = rBuf[idx], gr = gBuf[idx], b = bBuf[idx];
        const fg32 = (255 << 24) | (b << 16) | (gr << 8) | r;
        const bg32 = (255 << 24) | (((b * 97) >> 8) << 16) | (((gr * 97) >> 8) << 8) | ((r * 97) >> 8);
        const glyph = GLYPHS[g];
        for (let gy = 0; gy < CH; gy++) {
          const pRow = (baseY + gy) * W + baseX, gRow = gy * CW;
          pixels32[pRow]     = glyph[gRow]     ? fg32 : bg32;
          pixels32[pRow + 1] = glyph[gRow + 1] ? fg32 : bg32;
          pixels32[pRow + 2] = glyph[gRow + 2] ? fg32 : bg32;
          pixels32[pRow + 3] = glyph[gRow + 3] ? fg32 : bg32;
          pixels32[pRow + 4] = glyph[gRow + 4] ? fg32 : bg32;
        }
      }
    }

    // Twinkling sky stars (behind 3D objects)
    for (let i = 0; i < NSTARS; i++) {
      const sx = starX[i], sy = starY[i];
      if (gidBuf[((sy / CH) | 0) * COLS + ((sx / CW) | 0)] >= 0) continue;
      const v = (240 * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tNow * 2.6 + starPhase[i])))) | 0;
      pixels32[sy * W + sx] = (255 << 24) | (v << 16) | (v << 8) | ((v * 0.92) | 0);
    }

    // Glowing Crescent Moon (behind 3D objects)
    const cutX = MOON_X + MOON_R * 0.42, cutY = MOON_Y - MOON_R * 0.22;
    const cutR2 = (MOON_R * 0.88) ** 2, moonR2 = MOON_R * MOON_R, haloR = (MOON_R * 1.85) | 0;
    const yMin = Math.max(0, MOON_Y - haloR), yMax = Math.min(H - 1, MOON_Y + haloR);
    const xMin = Math.max(0, MOON_X - haloR), xMax = Math.min(W - 1, MOON_X + haloR);
    for (let y = yMin; y <= yMax; y++) {
      const cyCell = ((y / CH) | 0) * COLS, dy = y - MOON_Y, dyc = y - cutY;
      for (let x = xMin; x <= xMax; x++) {
        if (gidBuf[cyCell + ((x / CW) | 0)] >= 0) continue;
        const dx = x - MOON_X, dxc = x - cutX, d2 = dx * dx + dy * dy;
        if (d2 <= moonR2 && dxc * dxc + dyc * dyc > cutR2) {
          const s = 0.88 + 0.12 * (1 - d2 / moonR2);
          pixels32[y * W + x] = (255 << 24) | (((196 * s) | 0) << 16) | (((244 * s) | 0) << 8) | ((255 * s) | 0);
        } else {
          const dist = Math.sqrt(d2);
          if (dist < haloR) {
            const g2 = ((1 - dist / haloR) ** 2) * 0.26, p = pixels32[y * W + x];
            pixels32[y * W + x] = (255 << 24) | (Math.min(255, ((p >> 16) & 255) + ((170 * g2) | 0)) << 16) | (Math.min(255, ((p >> 8) & 255) + ((235 * g2) | 0)) << 8) | Math.min(255, (p & 255) + ((255 * g2) | 0));
          }
        }
      }
    }

    // Draw sparks & fireworks
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i], rx = sp.x * cosA + sp.z * sinA, rz0 = -sp.x * sinA + sp.z * cosA;
      const ry = sp.y * COS_TILT - rz0 * SIN_TILT, rz = sp.y * SIN_TILT + rz0 * COS_TILT;
      const k = FOCAL / (CAM_DIST - rz), sx = (halfW + rx * k) | 0, sy = (halfH - ry * k) | 0;
      if (sx < 1 || sx >= W - 2 || sy < 1 || sy >= H - 2) continue;
      const lv = Math.max(0, Math.min(1, sp.life));
      const c32 = (255 << 24) | (((sp.b * lv) | 0) << 16) | (((sp.g * lv) | 0) << 8) | ((sp.r * lv) | 0);
      const rad = sp.size;
      for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) pixels32[(sy + dy) * W + (sx + dx)] = c32;
      if (rad === 0) pixels32[sy * W + sx + 1] = c32;
    }

    // Draw 2x2 snow dots
    for (let i = 0; i < activeSnow; i++) {
      const x0 = snowX[i], y0 = snowY[i], z0 = snowZ[i], rx = x0 * cosA + z0 * sinA, rz0 = -x0 * sinA + z0 * cosA;
      const ry = y0 * COS_TILT - rz0 * SIN_TILT, rz = y0 * SIN_TILT + rz0 * COS_TILT;
      const k = FOCAL / (CAM_DIST - rz), sx = (halfW + rx * k) | 0, sy = (halfH - ry * k) | 0;
      if (sx < 0 || sx >= W - 1 || sy < 0 || sy >= H - 1) continue;
      let br = 0.5 + 0.5 * ((rz + 2.2) / 4.4); if (br < 0.5) br = 0.5; else if (br > 1.0) br = 1.0;
      const v = (255 * br) | 0, c32 = (255 << 24) | (v << 16) | (v << 8) | v, p0 = sy * W + sx;
      pixels32[p0] = c32; pixels32[p0 + 1] = c32; pixels32[p0 + W] = c32; pixels32[p0 + W + 1] = c32;
    }

    ctx.putImageData(imageData, 0, 0);

    // Floating custom greeting banner behind Santa's sleigh
    const toTxt = toInput.value.trim();
    const msgTxt = greetingInput.value.trim();
    const bannerTxt = toTxt && msgTxt ? `${toTxt}: ${msgTxt}` : (msgTxt || (toTxt ? `To ${toTxt}` : ''));
    if (bannerTxt && state.t >= 4.4) {
      const proj = (x, y, z) => { const rx = x * cosA + z * sinA, rz0 = -x * sinA + z * cosA, ry = y * COS_TILT - rz0 * SIN_TILT, rz = y * SIN_TILT + rz0 * COS_TILT, k = FOCAL / (CAM_DIST - rz); return [halfW + rx * k, halfH - ry * k, rz]; };
      const [sx1, sy1] = proj(sleighX - fwdX * 0.56, sleighY + 0.08, sleighZ - fwdZ * 0.56);
      const [sx2, sy2, sz2] = proj(sleighX - fwdX * 0.92, sleighY + 0.22, sleighZ - fwdZ * 0.92);
      const th = THEMES[currentTheme];
      ctx.save(); ctx.globalAlpha = sz2 < -0.6 ? 0.55 : 0.95;
      ctx.strokeStyle = th.bannerBorder; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = 'bold 14px ui-monospace, system-ui, sans-serif';
      const tw = ctx.measureText(bannerTxt).width, bw = tw + 20, bh = 26;
      const rxBox = Math.max(8, Math.min(W - bw - 8, sx2 - bw * 0.5)), ryBox = Math.max(8, Math.min(H - bh - 8, sy2 - bh * 0.5));
      ctx.fillStyle = th.bannerBg; ctx.fillRect(rxBox, ryBox, bw, bh);
      ctx.strokeStyle = th.bannerBorder; ctx.lineWidth = 2; ctx.strokeRect(rxBox, ryBox, bw, bh);
      ctx.fillStyle = th.bannerText; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(bannerTxt, rxBox + bw * 0.5, ryBox + bh * 0.5 + 1); ctx.restore();
    }

    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
})();

(() => {
  const canvas = document.getElementById('scene-canvas');
  const envelopeHud = document.getElementById('envelope-hud');
  const openTriggerBtn = document.getElementById('open-letter-trigger');
  const letterOverlay = document.getElementById('letter-overlay');
  const foldBtn = document.getElementById('fold-letter-btn');
  const releasePetalBtn = document.getElementById('release-petal-btn');
  const petalNote = document.getElementById('petal-note');
  const soundToggle = document.getElementById('sound-toggle');

  /* =========================================================
     1. Procedural High-DPI Textures (Cotton Paper, Stamp, Watercolor Petals)
     ========================================================= */
  function paintCottonPaperBase(ctx, w, h) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#fbf6eb');
    grad.addColorStop(0.5, '#f6eedf');
    grad.addColorStop(1, '#ede1cb');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Warm edge aging / vignette
    const rad = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.2, w * 0.5, h * 0.5, w * 0.68);
    rad.addColorStop(0, 'rgba(255, 253, 248, 0.22)');
    rad.addColorStop(1, 'rgba(182, 160, 126, 0.22)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    // Organic cotton fibers
    ctx.lineWidth = 1;
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const len = 4 + Math.random() * 14;
      const ang = Math.random() * Math.PI * 2;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(166,144,112,0.065)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
  }

  function createStampCanvas() {
    const c = document.createElement('canvas');
    c.width = 420;
    c.height = 500;
    const ctx = c.getContext('2d');

    // Perforated stamp outer shape
    const pad = 20;
    const sw = c.width - pad * 2;
    const sh = c.height - pad * 2;

    ctx.save();
    ctx.fillStyle = '#fcf8ef';
    ctx.beginPath();
    ctx.rect(pad, pad, sw, sh);
    ctx.fill();

    // Scallop cutouts along edges
    ctx.globalCompositeOperation = 'destination-out';
    const r = 8;
    const step = 22;
    for (let x = pad; x <= pad + sw; x += step) {
      ctx.beginPath();
      ctx.arc(x, pad, r, 0, Math.PI * 2);
      ctx.arc(x, pad + sh, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let y = pad; y <= pad + sh; y += step) {
      ctx.beginPath();
      ctx.arc(pad, y, r, 0, Math.PI * 2);
      ctx.arc(pad + sw, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Inner stamp frame
    ctx.strokeStyle = 'rgba(72, 102, 148, 0.42)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pad + 20, pad + 20, sw - 40, sh - 40);

    // Soft sky wash inside stamp
    const sky = ctx.createLinearGradient(0, pad + 20, 0, pad + sh - 20);
    sky.addColorStop(0, 'rgba(22, 36, 68, 0.10)');
    sky.addColorStop(1, 'rgba(110, 152, 214, 0.06)');
    ctx.fillStyle = sky;
    ctx.fillRect(pad + 22, pad + 22, sw - 44, sh - 44);

    // Crescent moon & tiny stars inside stamp
    ctx.fillStyle = 'rgba(205, 168, 96, 0.78)';
    ctx.beginPath();
    ctx.arc(295, 118, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8f3ea';
    ctx.beginPath();
    ctx.arc(304, 112, 19, 0, Math.PI * 2);
    ctx.fill();

    // Tiny golden stars
    [
      [115, 120, 3],
      [152, 96, 2.2],
      [250, 92, 2.5],
      [128, 175, 2],
    ].forEach(([sx, sy, sr]) => {
      ctx.fillStyle = 'rgba(198, 160, 88, 0.75)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    });

    // Painterly blue rose inside stamp
    ctx.strokeStyle = '#4e6f5c';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(210, 372);
    ctx.quadraticCurveTo(206, 305, 210, 260);
    ctx.stroke();

    // Leaves
    ctx.fillStyle = 'rgba(84, 118, 96, 0.78)';
    ctx.beginPath();
    ctx.ellipse(178, 318, 26, 12, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(242, 302, 25, 11, 0.48, 0, Math.PI * 2);
    ctx.fill();

    // Layered watercolor rose bloom (overlapping organic petals)
    const drawPetal = (x, y, rx, ry, rot, col) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawPetal(210, 214, 58, 48, 0, 'rgba(62, 102, 168, 0.85)');
    drawPetal(182, 208, 36, 42, -0.35, 'rgba(84, 128, 198, 0.84)');
    drawPetal(238, 210, 35, 42, 0.38, 'rgba(74, 118, 188, 0.84)');
    drawPetal(210, 192, 42, 32, 0.1, 'rgba(116, 158, 222, 0.86)');
    drawPetal(210, 228, 44, 30, -0.08, 'rgba(98, 142, 208, 0.82)');
    drawPetal(204, 210, 28, 24, 0.4, 'rgba(158, 194, 242, 0.88)');
    drawPetal(214, 207, 17, 14, -0.25, 'rgba(214, 231, 254, 0.9)');
    drawPetal(209, 208, 8, 7, 0.2, 'rgba(42, 72, 124, 0.62)');

    // Stamp caption
    ctx.fillStyle = '#3f5a85';
    ctx.font = '600 19px "EB Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MOONLIGHT  POST', 210, 424);

    return c;
  }

  function createEnvelopeFrontTexture() {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 1320;
    const ctx = c.getContext('2d');

    paintCottonPaperBase(ctx, c.width, c.height);

    // Subtle blind-debossed border frame
    ctx.strokeStyle = 'rgba(140, 122, 92, 0.14)';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, c.width - 96, c.height - 96);

    // Delicate faint ruled ink guide lines in center
    ctx.strokeStyle = 'rgba(88, 108, 146, 0.11)';
    ctx.lineWidth = 2;
    [545, 675, 865].forEach((ly, idx) => {
      ctx.beginPath();
      const startX = idx === 2 ? 1050 : 210;
      const endX = idx === 2 ? 1740 : 1520;
      ctx.moveTo(startX, ly);
      ctx.lineTo(endX, ly);
      ctx.stroke();
    });

    // Postmark cancellation ink (drawn right next to where the 3D stamp sits)
    ctx.save();
    ctx.translate(1520, 250);
    ctx.rotate(-0.14);
    ctx.strokeStyle = 'rgba(46, 52, 72, 0.42)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 70, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(46, 52, 72, 0.5)';
    ctx.font = '600 22px "EB Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('STARLIGHT', 0, -8);
    ctx.font = 'italic 20px "EB Garamond", Georgia, serif';
    ctx.fillText('unsent', 0, 24);

    // Wavy cancellation lines
    ctx.strokeStyle = 'rgba(46, 52, 72, 0.34)';
    ctx.lineWidth = 3;
    [-34, 0, 34].forEach((wy) => {
      ctx.beginPath();
      ctx.moveTo(98, wy);
      ctx.bezierCurveTo(165, wy - 18, 235, wy + 18, 315, wy);
      ctx.stroke();
    });
    ctx.restore();

    // Crystal-clear Handwritten Front Inscription
    ctx.save();
    ctx.fillStyle = '#1f2538';
    ctx.textAlign = 'left';
    ctx.font = '400 78px "La Belle Aurore", "Cormorant Garamond", cursive';
    ctx.fillText('I wonder if you\u2019ll ever find this letter\u2014', 210, 522);
    ctx.fillText('perhaps you\u2019ll never get to read it.', 255, 652);

    ctx.fillStyle = '#334d7a';
    ctx.font = '400 68px "La Belle Aurore", "Cormorant Garamond", cursive';
    ctx.fillText('For Harshitha', 1120, 845);
    ctx.restore();

    // Small faint corner wax/rose watermark touch in bottom-left
    ctx.save();
    ctx.translate(220, 1080);
    ctx.strokeStyle = 'rgba(72, 102, 148, 0.22)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 48);
    ctx.quadraticCurveTo(6, 12, 14, -18);
    ctx.stroke();
    ctx.fillStyle = 'rgba(92, 130, 188, 0.22)';
    ctx.beginPath();
    ctx.ellipse(16, -24, 18, 14, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createEnvelopeBackTexture() {
    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 1032;
    const ctx = c.getContext('2d');

    paintCottonPaperBase(ctx, c.width, c.height);

    // Subtle pocket diagonal fold lines & shadows
    ctx.fillStyle = 'rgba(232, 218, 194, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, c.height);
    ctx.lineTo(c.width * 0.5, c.height * 0.42);
    ctx.lineTo(c.width, c.height);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(130, 112, 86, 0.24)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(c.width * 0.5, c.height * 0.52);
    ctx.lineTo(c.width, 0);
    ctx.moveTo(0, c.height);
    ctx.lineTo(c.width * 0.5, c.height * 0.42);
    ctx.lineTo(c.width, c.height);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createMidnightLiningTexture() {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 640;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, '#131d38');
    grad.addColorStop(1, '#1d2b52');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);

    // Delicate gold starlight dots & faint rose motifs inside envelope lining
    for (let i = 0; i < 120; i++) {
      const x = Math.random() * c.width;
      const y = Math.random() * c.height;
      const r = 1 + Math.random() * 2.4;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(243, 220, 172, 0.55)' : 'rgba(162, 194, 245, 0.35)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createFoldedLetterTexture() {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext('2d');
    paintCottonPaperBase(ctx, c.width, c.height);

    // Subtle handwritten teaser lines on the physical 3D sheet as it unfolds
    ctx.fillStyle = 'rgba(46, 68, 108, 0.72)';
    ctx.font = '400 54px "La Belle Aurore", cursive';
    ctx.fillText('To Harshitha,', 120, 180);

    ctx.strokeStyle = 'rgba(46, 52, 72, 0.22)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let y = 260; y < 860; y += 58) {
      if (y === 492) continue;
      ctx.beginPath();
      ctx.moveTo(120, y);
      ctx.lineTo(660 + Math.sin(y) * 140, y);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWatercolorPetalTexture(variant = 0) {
    const c = document.createElement('canvas');
    c.width = 192;
    c.height = 192;
    const ctx = c.getContext('2d');

    ctx.save();
    ctx.translate(96, 96);
    if (variant === 1) ctx.scale(0.88, 1.05);

    const g = ctx.createRadialGradient(-8, -14, 6, 0, 4, 72);
    if (variant === 0) {
      g.addColorStop(0, 'rgba(202, 224, 252, 0.92)');
      g.addColorStop(0.55, 'rgba(104, 148, 212, 0.86)');
      g.addColorStop(1, 'rgba(54, 88, 148, 0.72)');
    } else {
      g.addColorStop(0, 'rgba(176, 206, 248, 0.9)');
      g.addColorStop(0.6, 'rgba(84, 126, 194, 0.84)');
      g.addColorStop(1, 'rgba(44, 74, 130, 0.68)');
    }

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -70);
    ctx.bezierCurveTo(48, -48, 56, 24, 14, 66);
    ctx.quadraticCurveTo(0, 74, -14, 66);
    ctx.bezierCurveTo(-56, 24, -48, -48, 0, -70);
    ctx.fill();

    // Soft edge pigment rim & central vein
    ctx.strokeStyle = 'rgba(220, 236, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(235, 244, 255, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.quadraticCurveTo(3, 0, 0, -52);
    ctx.stroke();
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWatercolorRoseTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.save();
    ctx.translate(128, 128);
    const petals = [
      { x: 0, y: 0, rx: 64, ry: 54, rot: 0.15, col: 'rgba(62, 100, 166, 0.76)' },
      { x: -26, y: -8, rx: 40, ry: 46, rot: -0.45, col: 'rgba(88, 132, 198, 0.82)' },
      { x: 26, y: -4, rx: 38, ry: 46, rot: 0.42, col: 'rgba(76, 120, 188, 0.8)' },
      { x: 0, y: 22, rx: 48, ry: 34, rot: -0.1, col: 'rgba(108, 152, 218, 0.82)' },
      { x: -4, y: -22, rx: 44, ry: 32, rot: 0.25, col: 'rgba(142, 182, 236, 0.86)' },
      { x: 4, y: -2, rx: 24, ry: 20, rot: -0.2, col: 'rgba(202, 224, 252, 0.9)' },
      { x: -1, y: -1, rx: 10, ry: 9, rot: 0.3, col: 'rgba(42, 72, 124, 0.55)' },
    ];
    petals.forEach((p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createPaperPlaneTexture() {
    const c = document.createElement('canvas');
    c.width = 192;
    c.height = 192;
    const ctx = c.getContext('2d');

    ctx.fillStyle = 'rgba(246, 236, 216, 0.86)';
    ctx.beginPath();
    ctx.moveTo(22, 94);
    ctx.lineTo(166, 44);
    ctx.lineTo(110, 154);
    ctx.lineTo(86, 106);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(110, 146, 204, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(166, 44);
    ctx.lineTo(86, 106);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createGlowTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255, 244, 214, 1)');
    g.addColorStop(0.35, 'rgba(245, 216, 156, 0.55)');
    g.addColorStop(1, 'rgba(245, 216, 156, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  /* =========================================================
     2. Three.js Scene, Lights, Moon & Starfield
     ========================================================= */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);

  function updateCameraForViewport() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Pull back slightly on narrow mobile screens so the 3D envelope fits cleanly
    const portraitScale = Math.min(1, camera.aspect * 1.15);
    camera.position.set(0, 0.06, 7.2 / Math.max(portraitScale, 0.56));
    camera.updateProjectionMatrix();
  }
  updateCameraForViewport();
  window.addEventListener('resize', updateCameraForViewport);

  // Moonlight & Candlelight Illumination
  const hemiLight = new THREE.HemisphereLight(0xa8c2ef, 0x161d34, 0.92);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff0d4, 0.95);
  keyLight.position.set(3.2, 4.2, 5.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7ca7eb, 0.45);
  rimLight.position.set(-4.5, 1.5, -3.5);
  scene.add(rimLight);

  // Distant Crescent Moon (cut out crescent on temp canvas first so glow stays clean)
  const moonShapeCanvas = document.createElement('canvas');
  moonShapeCanvas.width = 256;
  moonShapeCanvas.height = 256;
  const msCtx = moonShapeCanvas.getContext('2d');
  msCtx.beginPath();
  msCtx.arc(128, 128, 44, 0, Math.PI * 2);
  msCtx.fillStyle = '#faecd0';
  msCtx.fill();
  msCtx.globalCompositeOperation = 'destination-out';
  msCtx.beginPath();
  msCtx.arc(146, 114, 39, 0, Math.PI * 2);
  msCtx.fill();

  const moonCanvas = document.createElement('canvas');
  moonCanvas.width = 256;
  moonCanvas.height = 256;
  const mctx = moonCanvas.getContext('2d');
  const mGlow = mctx.createRadialGradient(128, 128, 24, 128, 128, 124);
  mGlow.addColorStop(0, 'rgba(255, 244, 214, 0.36)');
  mGlow.addColorStop(0.55, 'rgba(176, 204, 246, 0.11)');
  mGlow.addColorStop(1, 'rgba(176, 204, 246, 0)');
  mctx.fillStyle = mGlow;
  mctx.fillRect(0, 0, 256, 256);
  mctx.drawImage(moonShapeCanvas, 0, 0);

  const moonTex = new THREE.CanvasTexture(moonCanvas);
  moonTex.encoding = THREE.sRGBEncoding;
  const moonSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: moonTex, transparent: true, depthWrite: false, opacity: 0.94 })
  );
  moonSprite.position.set(5.15, 2.95, -12);
  moonSprite.scale.set(3.2, 3.2, 1);
  scene.add(moonSprite);

  // Starfield Points
  const starCount = 340;
  const starPos = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 32;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
    starPos[i * 3 + 2] = -6 - Math.random() * 14;
    const warm = Math.random() > 0.65;
    const col = new THREE.Color(warm ? 0xf6e2b8 : 0xc5daff);
    starColors[i * 3] = col.r;
    starColors[i * 3 + 1] = col.g;
    starColors[i * 3 + 2] = col.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const glowTex = createGlowTexture();
  const starPoints = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.16,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(starPoints);

  /* =========================================================
     3. Floating 3D-Depth Watercolor 2D Elements & Fireflies
     ========================================================= */
  const petalTexA = createWatercolorPetalTexture(0);
  const petalTexB = createWatercolorPetalTexture(1);
  const roseTex = createWatercolorRoseTexture();
  const planeTex = createPaperPlaneTexture();

  const floaters = [];
  const floaterSpecs = [
    ...Array.from({ length: 16 }, (_, i) => ({ tex: i % 2 === 0 ? petalTexA : petalTexB, size: 0.36 })),
    ...Array.from({ length: 6 }, () => ({ tex: roseTex, size: 0.52 })),
    ...Array.from({ length: 4 }, () => ({ tex: planeTex, size: 0.48 })),
    ...Array.from({ length: 24 }, () => ({ tex: glowTex, size: 0.18, additive: true })),
  ];

  floaterSpecs.forEach((spec) => {
    const mat = new THREE.MeshBasicMaterial({
      map: spec.tex,
      transparent: true,
      opacity: spec.additive ? 0.55 : 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: spec.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.size, spec.size), mat);
    // Keep floating background elements cleanly behind the 3D envelope so text remains unobstructed
    const z = -8.5 + Math.random() * 7.6;
    mesh.position.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 9.5, z);
    const scale = 0.7 + Math.random() * 0.75;
    mesh.scale.setScalar(scale);
    scene.add(mesh);

    floaters.push({
      mesh,
      vy: 0.0025 + Math.random() * 0.0045,
      vx: (Math.random() - 0.5) * 0.0018,
      swayAmp: 0.15 + Math.random() * 0.35,
      swaySpeed: 0.4 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      rotSpeedX: spec.additive ? 0 : (Math.random() - 0.5) * 0.012,
      rotSpeedY: spec.additive ? 0 : (Math.random() - 0.5) * 0.014,
      rotSpeedZ: spec.additive ? 0 : (Math.random() - 0.5) * 0.008,
      baseX: mesh.position.x,
      isFirefly: !!spec.additive,
    });
  });

  // Burst petals spawned on user request
  const burstPetals = [];
  function spawnSkyPetalBurst(count = 10) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: i % 2 === 0 ? petalTexA : petalTexB,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), mat);
      mesh.position.set((Math.random() - 0.5) * 2.2, -2.5 - Math.random() * 0.6, 1.2 + Math.random() * 1.2);
      scene.add(mesh);
      burstPetals.push({
        mesh,
        vy: 0.022 + Math.random() * 0.016,
        vx: (Math.random() - 0.5) * 0.015,
        rotX: (Math.random() - 0.5) * 0.04,
        rotY: (Math.random() - 0.5) * 0.04,
        life: 0,
        maxLife: 240 + Math.random() * 80,
      });
    }
  }

  /* =========================================================
     4. 3D Stylised Handcrafted Envelope & Folded Letter
     ========================================================= */
  const envW = 3.6;
  const envH = 2.32;
  const envD = 0.068;

  const envelopeGroup = new THREE.Group();
  scene.add(envelopeGroup);

  // Materials initialized once fonts finish loading
  const envBodyMatFront = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.02,
  });
  const envBodyMatBack = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0.02,
  });
  const envEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xd5c4a7,
    roughness: 0.92,
  });

  const envBodyMesh = new THREE.Mesh(
    new THREE.BoxGeometry(envW, envH, envD),
    [envEdgeMat, envEdgeMat, envEdgeMat, envEdgeMat, envBodyMatFront, envBodyMatBack]
  );
  envelopeGroup.add(envBodyMesh);

  // Raised 3D Postage Stamp Mesh on Front (+Z)
  const stampTex = new THREE.CanvasTexture(createStampCanvas());
  stampTex.encoding = THREE.sRGBEncoding;
  stampTex.anisotropy = 8;
  const stampMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.67, 0.009),
    [
      envEdgeMat,
      envEdgeMat,
      envEdgeMat,
      envEdgeMat,
      new THREE.MeshStandardMaterial({
        map: stampTex,
        transparent: true,
        roughness: 0.72,
        alphaTest: 0.15,
      }),
      envEdgeMat,
    ]
  );
  stampMesh.position.set(envW * 0.365, envH * 0.295, envD / 2 + 0.005);
  stampMesh.rotation.z = -0.05;
  envelopeGroup.add(stampMesh);

  // Midnight-Starlight Inner Envelope Lining (visible behind flap when opened)
  const liningTex = createMidnightLiningTexture();
  const liningPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(envW * 0.96, envH * 0.56),
    new THREE.MeshStandardMaterial({ map: liningTex, roughness: 0.8 })
  );
  liningPlane.position.set(0, envH * 0.2, -envD / 2 - 0.002);
  liningPlane.rotation.y = Math.PI;
  envelopeGroup.add(liningPlane);

  // 3D Back Triangular Flap (hinged at top edge y = envH / 2)
  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, envH / 2, -envD / 2 - 0.004);
  envelopeGroup.add(flapPivot);

  const flapShape = new THREE.Shape();
  const halfW = envW / 2;
  const dropH = envH * 0.57;
  flapShape.moveTo(-halfW, 0);
  flapShape.lineTo(halfW, 0);
  flapShape.lineTo(0.14, -dropH + 0.07);
  flapShape.quadraticCurveTo(0, -dropH - 0.03, -0.14, -dropH + 0.07);
  flapShape.closePath();

  const flapGeo = new THREE.ShapeGeometry(flapShape, 12);
  const flapOuterMat = new THREE.MeshStandardMaterial({
    color: 0xf4ead8,
    roughness: 0.88,
    side: THREE.BackSide,
  });
  const flapInnerMat = new THREE.MeshStandardMaterial({
    map: liningTex,
    roughness: 0.78,
    side: THREE.FrontSide,
  });
  const flapOuterMesh = new THREE.Mesh(flapGeo, flapOuterMat);
  const flapInnerMesh = new THREE.Mesh(flapGeo, flapInnerMat);
  flapInnerMesh.position.z = 0.003;
  flapPivot.add(flapOuterMesh);
  flapPivot.add(flapInnerMesh);

  // 3D Organic Indigo & Gold Wax Seal attached to the Flap Tip
  const waxSealGroup = new THREE.Group();
  waxSealGroup.position.set(0, -dropH + 0.14, -0.024);
  flapPivot.add(waxSealGroup);

  const waxShape = new THREE.Shape();
  const waxPts = 36;
  for (let i = 0; i <= waxPts; i++) {
    const a = (i / waxPts) * Math.PI * 2;
    const rad = 0.24 + Math.sin(a * 5) * 0.014 + Math.cos(a * 3) * 0.01;
    const wx = Math.cos(a) * rad;
    const wy = Math.sin(a) * rad;
    if (i === 0) waxShape.moveTo(wx, wy);
    else waxShape.lineTo(wx, wy);
  }
  const waxGeo = new THREE.ExtrudeGeometry(waxShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 4,
  });
  const waxMat = new THREE.MeshStandardMaterial({
    color: 0x243b6d,
    roughness: 0.36,
    metalness: 0.15,
  });
  const waxMesh = new THREE.Mesh(waxGeo, waxMat);
  waxSealGroup.add(waxMesh);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd9b879,
    roughness: 0.35,
    metalness: 0.55,
  });
  const waxRing = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.012, 10, 32), goldMat);
  waxRing.position.z = -0.008;
  waxSealGroup.add(waxRing);

  const waxStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), goldMat);
  waxStar.scale.set(1, 1, 0.35);
  waxStar.position.z = -0.008;
  waxSealGroup.add(waxStar);

  // 3D Folded Cotton Letter Sheet inside the envelope
  const letterSheetTex = createFoldedLetterTexture();
  const sheetMat = new THREE.MeshStandardMaterial({
    map: letterSheetTex,
    roughness: 0.86,
    side: THREE.DoubleSide,
  });

  const letter3DGroup = new THREE.Group();
  letter3DGroup.position.set(0, 0, -envD * 0.25);
  letter3DGroup.visible = false;
  envelopeGroup.add(letter3DGroup);

  const panelW = envW * 0.88;
  const panelH = envH * 0.82;
  const topPanel = new THREE.Mesh(new THREE.PlaneGeometry(panelW, panelH), sheetMat);
  letter3DGroup.add(topPanel);

  const bottomFoldPivot = new THREE.Group();
  bottomFoldPivot.position.set(0, -panelH / 2, -0.005);
  letter3DGroup.add(bottomFoldPivot);

  const bottomPanel = new THREE.Mesh(new THREE.PlaneGeometry(panelW, panelH), sheetMat);
  bottomPanel.position.set(0, panelH / 2, 0);
  bottomFoldPivot.add(bottomPanel);

  /* =========================================================
     5. Animation & Interaction State Machine
     ========================================================= */
  let state = 'loading'; // 'loading' -> 'idle' -> 'opening' -> 'open' -> 'closing'
  let animProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let isHoveringEnvelope = false;

  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  // Paint fonts onto the 3D envelope once fonts are ready (with safe timeout)
  Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 900)),
  ]).then(() => {
    envBodyMatFront.map = createEnvelopeFrontTexture();
    envBodyMatFront.needsUpdate = true;
    envBodyMatBack.map = createEnvelopeBackTexture();
    envBodyMatBack.needsUpdate = true;
    state = 'idle';
  });

  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;

    if (state === 'idle') {
      pointerNDC.x = pointerX;
      pointerNDC.y = -pointerY;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObject(envBodyMesh, false);
      isHoveringEnvelope = hits.length > 0;
      canvas.classList.toggle('is-interactive', isHoveringEnvelope);
    } else {
      isHoveringEnvelope = false;
      canvas.classList.remove('is-interactive');
    }
  });

  function startOpening() {
    if (state !== 'idle') return;
    state = 'opening';
    animProgress = 0;
    isHoveringEnvelope = false;
    canvas.classList.remove('is-interactive');
    envelopeHud.classList.add('is-hidden');
    letter3DGroup.visible = true;
    letter3DGroup.position.set(0, 0, -envD * 0.25);
    letter3DGroup.rotation.set(0, Math.PI, 0);
    bottomFoldPivot.rotation.x = 0.02;
  }

  function startClosing() {
    if (state !== 'open') return;
    state = 'closing';
    animProgress = 0;

    letterOverlay.classList.remove('is-active');
    setTimeout(() => {
      letterOverlay.classList.remove('is-visible');
      letterOverlay.setAttribute('aria-hidden', 'true');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 650);
  }

  canvas.addEventListener('click', (e) => {
    if (state !== 'idle') return;
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects([envBodyMesh, stampMesh], false);
    if (hits.length > 0) {
      startOpening();
    }
  });

  openTriggerBtn.addEventListener('click', startOpening);
  foldBtn.addEventListener('click', startClosing);

  /* =========================================================
     6. Keepsake Petals & Optional Gentle Night Chimes
     ========================================================= */
  const petalNotes = [
    'Carried upward into the moonlight.',
    'A blue rose petal set adrift beneath the stars.',
    'Kept softly for Harshitha.',
  ];
  let noteIdx = 0;

  releasePetalBtn.addEventListener('click', () => {
    spawnSkyPetalBurst(12);
    petalNote.textContent = petalNotes[noteIdx % petalNotes.length];
    noteIdx += 1;
    petalNote.classList.add('is-visible');
  });

  let audioCtx = null;
  let chimeTimer = null;
  let isPlayingSound = false;
  const chimeNotes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

  function playSoftChime() {
    if (!audioCtx || !isPlayingSound) return;
    const now = audioCtx.currentTime;
    const freq = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.028, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 3.5);
  }

  soundToggle.addEventListener('click', () => {
    if (!isPlayingSound) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtx && AudioCtx) audioCtx = new AudioCtx();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
      isPlayingSound = true;
      soundToggle.classList.add('is-playing');
      playSoftChime();
      chimeTimer = setInterval(playSoftChime, 2700);
    } else {
      isPlayingSound = false;
      soundToggle.classList.remove('is-playing');
      clearInterval(chimeTimer);
    }
  });

  /* =========================================================
     7. Main Render Loop
     ========================================================= */
  let lastTime = performance.now();

  function animate(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const t = now * 0.001;

    // Gentle camera parallax
    camera.position.x += (pointerX * 0.24 - camera.position.x) * 0.04;
    camera.position.y += (-pointerY * 0.16 + 0.06 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    // Floating watercolor petals, roses, paper planes, fireflies
    for (const f of floaters) {
      f.mesh.position.y += f.vy;
      f.mesh.position.x = f.baseX + Math.sin(t * f.swaySpeed + f.phase) * f.swayAmp;
      f.baseX += f.vx;
      if (f.mesh.position.y > 5.4) {
        f.mesh.position.y = -5.4;
        f.baseX = (Math.random() - 0.5) * 14;
      }
      f.mesh.rotation.x += f.rotSpeedX;
      f.mesh.rotation.y += f.rotSpeedY;
      f.mesh.rotation.z += f.rotSpeedZ;
      if (f.isFirefly) {
        f.mesh.material.opacity = 0.28 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.8 + f.phase));
      }
    }

    // User-triggered burst petals
    for (let i = burstPetals.length - 1; i >= 0; i--) {
      const b = burstPetals[i];
      b.life += 1;
      b.mesh.position.y += b.vy;
      b.mesh.position.x += b.vx + Math.sin(t * 2 + i) * 0.004;
      b.mesh.rotation.x += b.rotX;
      b.mesh.rotation.y += b.rotY;
      b.mesh.material.opacity = Math.max(0, 1 - b.life / b.maxLife);
      if (b.life >= b.maxLife) {
        scene.remove(b.mesh);
        b.mesh.geometry.dispose();
        b.mesh.material.dispose();
        burstPetals.splice(i, 1);
      }
    }

    // 3D Envelope State Choreography
    if (state === 'idle') {
      const targetRotX = -0.05 - pointerY * 0.14 + Math.sin(t * 0.9) * 0.02;
      const targetRotY = 0.09 + pointerX * 0.18 + Math.cos(t * 0.7) * 0.025;
      const targetRotZ = -0.018 + Math.sin(t * 0.6) * 0.008;
      const targetY = Math.sin(t * 1.3) * 0.055 + (isHoveringEnvelope ? 0.06 : 0);

      envelopeGroup.rotation.x += (targetRotX - envelopeGroup.rotation.x) * 0.07;
      envelopeGroup.rotation.y += (targetRotY - envelopeGroup.rotation.y) * 0.07;
      envelopeGroup.rotation.z += (targetRotZ - envelopeGroup.rotation.z) * 0.07;
      envelopeGroup.position.y += (targetY - envelopeGroup.position.y) * 0.07;
    } else if (state === 'opening') {
      animProgress += dt / 2.35;
      const p = clamp01(animProgress);
      envelopeGroup.rotation.z += (0 - envelopeGroup.rotation.z) * 0.14;

      // Phase A (0.00 - 0.32): Flip envelope 180 deg to show back wax seal
      const flipP = easeInOutCubic(clamp01(p / 0.32));
      envelopeGroup.rotation.y = Math.PI * flipP;
      envelopeGroup.rotation.x = -0.1 * Math.sin(flipP * Math.PI);

      // Phase B (0.28 - 0.50): Wax seal lifts & dissolves
      const sealP = easeOutCubic(clamp01((p - 0.28) / 0.22));
      waxSealGroup.position.z = -0.024 - sealP * 0.25;
      waxSealGroup.scale.setScalar(1 - sealP * 0.85);
      waxSealGroup.visible = sealP < 0.98;

      // Phase C (0.36 - 0.65): Flap unfolds upward open
      const flapP = easeInOutCubic(clamp01((p - 0.36) / 0.29));
      flapPivot.rotation.x = flapP * 2.65;

      // Phase D (0.56 - 1.00): Folded letter slides up, unfolds, and glides forward
      const pullP = easeInOutCubic(clamp01((p - 0.56) / 0.44));
      letter3DGroup.position.y = pullP * 1.65;
      letter3DGroup.position.z = -envD * 0.25 - pullP * 1.15;
      bottomFoldPivot.rotation.x = 0.02 + pullP * (Math.PI - 0.04);

      if (p > 0.72) {
        const dropP = easeInOutCubic(clamp01((p - 0.72) / 0.28));
        envelopeGroup.position.y = -dropP * 1.45;
      }

      if (p >= 1) {
        state = 'open';
        envelopeGroup.visible = false;
        letterOverlay.classList.add('is-visible');
        letterOverlay.setAttribute('aria-hidden', 'false');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            letterOverlay.classList.add('is-active');
          });
        });
      }
    } else if (state === 'closing') {
      animProgress += dt / 1.45;
      const p = clamp01(animProgress);
      envelopeGroup.visible = true;

      const rev = 1 - p;
      const pullP = easeInOutCubic(clamp01(rev / 0.5));
      letter3DGroup.position.y = pullP * 1.45;
      letter3DGroup.position.z = -envD * 0.25 - pullP * 0.85;
      bottomFoldPivot.rotation.x = 0.02 + pullP * (Math.PI - 0.04);

      const flapP = easeInOutCubic(clamp01((rev - 0.35) / 0.35));
      flapPivot.rotation.x = flapP * 2.65;

      const flipP = easeInOutCubic(clamp01((p - 0.45) / 0.55));
      envelopeGroup.rotation.y = Math.PI * (1 - flipP);
      envelopeGroup.position.y = -1.1 * (1 - easeOutCubic(clamp01(p / 0.45)));

      waxSealGroup.visible = p > 0.55;
      waxSealGroup.scale.setScalar(clamp01((p - 0.55) / 0.3));
      waxSealGroup.position.z = -0.024;

      if (p >= 1) {
        state = 'idle';
        letter3DGroup.visible = false;
        envelopeGroup.position.y = 0;
        envelopeGroup.rotation.set(-0.05, 0.09, -0.018);
        flapPivot.rotation.x = 0;
        waxSealGroup.visible = true;
        waxSealGroup.scale.setScalar(1);
        envelopeHud.classList.remove('is-hidden');
      }
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
})();

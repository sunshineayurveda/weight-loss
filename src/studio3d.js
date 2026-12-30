import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

// Pre-allocated math helpers outside render loop (zero per-frame GC)
const _vec3 = new THREE.Vector3();
const _worldPos = new THREE.Vector3();
const _dummy = new THREE.Object3D();

const BENEFIT_HOTSPOTS = [
  {
    id: 'detox',
    label: 'Body Detox',
    guLabel: 'બોડી ડિટોક્સ',
    title: 'સંપૂર્ણ બોડી ડિટોક્સ',
    desc: 'આંતરડા અને શરીરમાં જમા થયેલા ટોક્સિન્સને કુદરતી રીતે બહાર કાઢી શરીરને અંદરથી હળવું અને શુદ્ધ રાખે છે.',
    metric: 'Pure Natural Reset',
    targetRotY: 0.0,
    targetElev: 0.08,
    accentHex: '#22c55e',
    anchor: [1.55, 0.72, 0.45],
  },
  {
    id: 'belly',
    label: 'Belly Fat',
    guLabel: 'પેટની ચરબી',
    title: 'જિદ્દી પેટની ચરબીમાં ઘટાડો',
    desc: 'સ્લો મેટાબોલિઝમને કારણે કમર અને પેટના ભાગે જમા થતી ચરબી ઘટાડવામાં અને ફિટ શેપ મેળવવામાં મદદરૂપ.',
    metric: '2 થી 4 કિલો લક્ષ્ય',
    targetRotY: -0.9,
    targetElev: 0.04,
    accentHex: '#eab308',
    anchor: [-1.58, 0.56, 0.42],
  },
  {
    id: 'metabolism',
    label: 'Metabolism',
    guLabel: 'મેટાબોલિઝમ',
    title: 'ઝડપી મેટાબોલિઝમ સપોર્ટ',
    desc: 'ખોરાકને ચરબીમાં બદલાતો અટકાવી ઊર્જામાં રૂપાંતરિત કરે છે, જેથી વજન નિયંત્રણમાં રાખવું સરળ બને છે.',
    metric: 'Daily Active Burn',
    targetRotY: 0.75,
    targetElev: 0.14,
    accentHex: '#38bdf8',
    anchor: [1.62, -0.18, 0.35],
  },
  {
    id: 'digestion',
    label: 'Digestion',
    guLabel: 'પાચન સુધારે',
    title: 'પાચન અને પેટની હળવાશ',
    desc: 'ગેસ, કબજિયાત, અપચો અને સવારે ઉઠતાં થતાં ભારેપણામાં રાહત આપી પાચનતંત્રને મજબૂત બનાવે છે.',
    metric: 'Gut Reset Formula',
    targetRotY: -2.35,
    targetElev: 0.06,
    accentHex: '#4ade80',
    anchor: [-1.62, -0.22, 0.3],
  },
  {
    id: 'energy',
    label: 'Energy',
    guLabel: 'આળસ દૂર',
    title: 'આળસ અને થાકમાંથી મુક્તિ',
    desc: 'કોઈ પણ નબળાઈ કે કડક ડાયેટ વગર આખો દિવસ શરીરમાં તાજગી, સ્ફૂર્તિ અને સકારાત્મક એનર્જી જાળવી રાખે છે.',
    metric: 'All-Day Freshness',
    targetRotY: 2.25,
    targetElev: 0.18,
    accentHex: '#facc15',
    anchor: [1.18, -0.92, 0.65],
  },
  {
    id: 'skin',
    label: 'Better Skin',
    guLabel: 'ચહેરાનો ગ્લો',
    title: 'લોહી શુદ્ધિ અને નિખરેલી ત્વચા',
    desc: 'અંદરથી શરીર સાફ થવાથી અને લોહી શુદ્ધ થવાથી ત્વચા પર કુદરતી ચમક અને તાજગી દેખાય છે.',
    metric: 'Inside-Out Glow',
    targetRotY: 3.14,
    targetElev: 0.1,
    accentHex: '#a3e635',
    anchor: [-1.22, -0.9, 0.62],
  },
];

function detectSoftwareWebGL() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

function createLabelTexture(maxAnisotropy) {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Crisp off-white studio label stock
  ctx.fillStyle = '#f8fbf7';
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal fiber sheen
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, 'rgba(255,255,255,0.8)');
  bgGrad.addColorStop(0.5, 'rgba(232,243,234,0.28)');
  bgGrad.addColorStop(1, 'rgba(220,235,223,0.45)');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Helper to paint a clean front brand label panel at center X
  const frontCx = w * 0.5;
  const frontW = 470;
  const leftEdge = frontCx - frontW / 2;

  // Deep forest green top header banner
  ctx.fillStyle = '#134e2a';
  ctx.fillRect(leftEdge, 14, frontW, 92);

  // Curved gold accent wave under banner
  ctx.beginPath();
  ctx.moveTo(leftEdge, 102);
  ctx.quadraticCurveTo(frontCx, 76, leftEdge + frontW, 102);
  ctx.lineTo(leftEdge + frontW, 118);
  ctx.quadraticCurveTo(frontCx, 92, leftEdge, 118);
  ctx.closePath();
  ctx.fillStyle = '#eab308';
  ctx.fill();

  // Brand name: Sunshine
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 50px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Sunshine', frontCx, 54);

  // Thin vertical separators flanking the front label
  ctx.fillStyle = 'rgba(19, 78, 42, 0.12)';
  ctx.fillRect(leftEdge - 2, 14, 2, h - 28);
  ctx.fillRect(leftEdge + frontW, 14, 2, h - 28);

  // Product title: Ayushuddhi Detox Powder
  ctx.fillStyle = '#134e2a';
  ctx.font = '800 52px "Noto Sans Gujarati", system-ui, sans-serif';
  ctx.fillText('Ayushuddhi', frontCx, 174);

  ctx.fillStyle = '#ca8a04';
  ctx.font = '800 36px "Noto Sans Gujarati", system-ui, sans-serif';
  ctx.fillText('Detox Powder', frontCx, 224);

  // Tagline pill
  ctx.fillStyle = '#0f3f22';
  const tagW = 286;
  const tagH = 34;
  const tagX = frontCx - tagW / 2;
  const tagY = 248;
  ctx.beginPath();
  ctx.roundRect(tagX, tagY, tagW, tagH, 17);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('Reset your body, naturally™', frontCx, tagY + tagH / 2 + 1);

  // Left circular badges (Natural Formula / Chemical Free)
  const badgeX = leftEdge + 92;
  const drawMiniSeal = (cx, cy, stroke, topLine, botLine) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 29, 0, Math.PI * 2);
    ctx.fillStyle = '#edf7ef';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = stroke;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Leaf glyph
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 9, 5, -0.65, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#14532d';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(topLine, cx, cy + 40);
    if (botLine) ctx.fillText(botLine, cx, cy + 54);
    ctx.restore();
  };

  drawMiniSeal(badgeX, 326, '#15803d', 'Natural Formula', '');
  drawMiniSeal(badgeX, 408, '#134e2a', 'Chemical Free', '');

  // Right herbal artwork medallion
  const medX = frontCx + 68;
  const medY = 354;
  const medR = 72;
  ctx.save();
  ctx.beginPath();
  ctx.arc(medX, medY, medR + 4, 0, Math.PI * 2);
  ctx.fillStyle = '#eab308';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(medX, medY, medR, 0, Math.PI * 2);
  ctx.clip();
  const herbGrad = ctx.createRadialGradient(medX - 18, medY - 18, 12, medX, medY, medR);
  herbGrad.addColorStop(0, '#f5deb3');
  herbGrad.addColorStop(0.55, '#8b5e34');
  herbGrad.addColorStop(1, '#3b2412');
  ctx.fillStyle = herbGrad;
  ctx.fillRect(medX - medR, medY - medR, medR * 2, medR * 2);

  // Stylized botanical herbs & wooden bowl shapes inside medallion
  const herbs = [
    [-28, -22, 16, '#166534'],
    [16, -34, 15, '#15803d'],
    [32, -4, 18, '#a16207'],
    [-6, 22, 24, '#ca8a04'],
    [-34, 14, 14, '#14532d'],
    [18, 34, 17, '#713f12'],
    [0, -4, 20, '#fde047'],
    [-16, -38, 12, '#22c55e'],
  ];
  for (const [ox, oy, r, col] of herbs) {
    ctx.beginPath();
    ctx.ellipse(medX + ox, medY + oy, r, r * 0.62, (ox + oy) * 0.03, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  }
  ctx.restore();

  // Feature line above footer strip
  ctx.fillStyle = '#1f2937';
  ctx.font = '700 13.5px system-ui, sans-serif';
  ctx.fillText('• No Added Artificial Colour • No Preservatives', frontCx, 444);

  // Bottom dark forest green Net Weight bar
  ctx.fillStyle = '#134e2a';
  ctx.fillRect(leftEdge, 458, frontW, 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('Net Weight: 200 g', frontCx, 480);

  // Side panels (back-of-jar authenticity when spun 360°)
  const drawSideInfo = (xStart, width, heading, lines) => {
    ctx.save();
    ctx.fillStyle = '#134e2a';
    ctx.fillRect(xStart + 18, 36, width - 36, 40);
    ctx.fillStyle = '#facc15';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(heading, xStart + width / 2, 57);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1e3525';
    ctx.font = '600 15px system-ui, sans-serif';
    let yy = 112;
    for (const line of lines) {
      ctx.fillText(line, xStart + 22, yy);
      yy += 30;
    }

    // Mini certification line on side panel
    ctx.fillStyle = '#134e2a';
    ctx.fillRect(xStart + 18, 458, width - 36, 42);
    ctx.fillStyle = '#e8f3ea';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GMP • ISO • PURE VEG', xStart + width / 2, 480);
    ctx.restore();
  };

  drawSideInfo(0, leftEdge - 10, 'KEY BENEFITS', [
    '• Complete Body Detox',
    '• Supports Healthy Weight',
    '• Boosts Slow Metabolism',
    '• Better Digestion',
    '• All-Day Natural Energy',
    '• No Chemicals Added',
    '',
    'Pure Herbal Blend',
    'Product of Bharat',
  ]);

  drawSideInfo(leftEdge + frontW + 10, w - (leftEdge + frontW + 10), 'QUALITY & CARE', [
    '• FSSAI Lic: 10725997000339',
    '• GMP & ISO Certified',
    '• Pure Vegetarian',
    '• No Preservatives',
    '• No Artificial Colour',
    '• Store in Cool, Dry Place',
    '',
    'Sunshine Ayurveda',
    'Surat, Gujarat',
  ]);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy || 1);
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(3, 18, 9, 0.65)');
  grad.addColorStop(0.55, 'rgba(4, 24, 12, 0.25)');
  grad.addColorStop(1, 'rgba(4, 24, 12, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSparkTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 244, 180, 1)');
  grad.addColorStop(0.4, 'rgba(234, 179, 8, 0.65)');
  grad.addColorStop(1, 'rgba(234, 179, 8, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildJarModel(maxAnisotropy) {
  const jarGroup = new THREE.Group();

  // Shared PBR Materials with varied roughness & metalness
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f6f8,
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.42,
    clearcoatRoughness: 0.28,
  });

  const capMat = new THREE.MeshStandardMaterial({
    color: 0xebeef2,
    roughness: 0.56,
    metalness: 0.02,
  });

  const goldTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0xeab308,
    roughness: 0.2,
    metalness: 0.9,
    clearcoat: 0.6,
  });

  const labelTex = createLabelTexture(maxAnisotropy);
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    roughness: 0.46,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // 1. Contoured HDPE jar body (LatheGeometry pivoted at bottom center y=0)
  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.7, 0.03),
    new THREE.Vector2(0.76, 0.09),
    new THREE.Vector2(0.79, 0.2),
    new THREE.Vector2(0.77, 0.26), // lower recessed waist groove
    new THREE.Vector2(0.785, 0.32),
    new THREE.Vector2(0.785, 1.56), // main label cylinder
    new THREE.Vector2(0.77, 1.63),
    new THREE.Vector2(0.785, 1.71),
    new THREE.Vector2(0.74, 1.82), // rounded shoulder
    new THREE.Vector2(0.66, 1.89),
    new THREE.Vector2(0.64, 1.98), // neck collar
  ];
  const bodyGeo = new THREE.LatheGeometry(profile, 40);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  jarGroup.add(bodyMesh);

  // 2. Wrap-around high-res product label (offset slightly so zero Z-fighting)
  const labelGeo = new THREE.CylinderGeometry(0.791, 0.791, 1.24, 44, 1, true);
  // Rotate so front of label faces +Z toward camera initially
  labelGeo.rotateY(Math.PI);
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 0.94;
  jarGroup.add(labelMesh);

  // 3. Lower subtle recessed green base accent ring
  const baseRingGeo = new THREE.TorusGeometry(0.772, 0.012, 10, 44);
  baseRingGeo.rotateX(Math.PI / 2);
  const baseRingMat = new THREE.MeshStandardMaterial({
    color: 0x134e2a,
    roughness: 0.45,
    metalness: 0.2,
  });
  const baseRing = new THREE.Mesh(baseRingGeo, baseRingMat);
  baseRing.position.y = 0.26;
  jarGroup.add(baseRing);

  // 4. Gold seal ring between shoulder and cap
  const neckGoldGeo = new THREE.TorusGeometry(0.688, 0.016, 12, 44);
  neckGoldGeo.rotateX(Math.PI / 2);
  const neckGold = new THREE.Mesh(neckGoldGeo, goldTrimMat);
  neckGold.position.y = 1.91;
  jarGroup.add(neckGold);

  // 5. Screw-on cap core (slightly wider crown)
  const capGeo = new THREE.CylinderGeometry(0.705, 0.72, 0.34, 40);
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.position.y = 2.1;
  jarGroup.add(capMesh);

  // 6. Cap top bevel disk
  const capTopGeo = new THREE.CylinderGeometry(0.65, 0.705, 0.05, 40);
  const capTopMesh = new THREE.Mesh(capTopGeo, bodyMat);
  capTopMesh.position.y = 2.295;
  jarGroup.add(capTopMesh);

  // 7. Recessed top medallion accent
  const capEmblemGeo = new THREE.TorusGeometry(0.32, 0.009, 8, 36);
  capEmblemGeo.rotateX(Math.PI / 2);
  const capEmblem = new THREE.Mesh(capEmblemGeo, goldTrimMat);
  capEmblem.position.y = 2.322;
  jarGroup.add(capEmblem);

  // 8. Authentic InstancedMesh grip ridges around the cap (36 crisp ribs)
  const ribCount = 36;
  const ribGeo = new THREE.BoxGeometry(0.024, 0.28, 0.026);
  const ribMesh = new THREE.InstancedMesh(ribGeo, capMat, ribCount);
  for (let i = 0; i < ribCount; i++) {
    const theta = (i / ribCount) * Math.PI * 2;
    const radius = 0.713;
    _dummy.position.set(Math.cos(theta) * radius, 2.095, Math.sin(theta) * radius);
    _dummy.rotation.set(0, -theta, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    ribMesh.setMatrixAt(i, _dummy.matrix);
  }
  ribMesh.instanceMatrix.needsUpdate = true;
  ribMesh.computeBoundingSphere();
  jarGroup.add(ribMesh);

  // Center vertically around origin inside a wrapper pivot
  jarGroup.position.y = -1.14;

  const pivot = new THREE.Group();
  pivot.add(jarGroup);

  return {
    pivot,
    jarGroup,
    disposables: [
      bodyGeo,
      labelGeo,
      baseRingGeo,
      neckGoldGeo,
      capGeo,
      capTopGeo,
      capEmblemGeo,
      ribGeo,
      bodyMat,
      capMat,
      goldTrimMat,
      baseRingMat,
      labelMat,
      labelTex,
    ],
  };
}

function initStudio3D() {
  const root = document.getElementById('studio3dRoot');
  const stage = document.getElementById('studio3dStage');
  const canvasHost = document.getElementById('studio3dCanvasHost');
  const fallbackEl = document.getElementById('studio3dFallback');
  const hotspotsLayer = document.getElementById('studio3dHotspots');
  const panelEl = document.getElementById('benefitDetailPanel');
  const panelTitle = document.getElementById('benefitPanelTitle');
  const panelDesc = document.getElementById('benefitPanelDesc');
  const panelMeta = document.getElementById('benefitPanelMeta');
  const panelCloseBtn = document.getElementById('benefitPanelClose');
  const shineBurstEl = document.getElementById('studioShineBurst');

  if (!root || !stage || !canvasHost || !hotspotsLayer) return;

  // Build semantic hotspot buttons (works identically whether WebGL runs or falls back)
  let activeBenefitId = 'detox';
  const hotspotButtons = new Map();
  const chipButtons = new Map();

  const chipsContainer = document.getElementById('studioBenefitChips');
  BENEFIT_HOTSPOTS.forEach((b) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'studio-hotspot';
    btn.dataset.benefitId = b.id;
    btn.setAttribute('aria-pressed', String(b.id === activeBenefitId));
    btn.innerHTML = `<span class="studio-hotspot-marker" style="--hs-color:${b.accentHex}"></span><span class="studio-hotspot-text">${b.guLabel}</span>`;
    hotspotsLayer.appendChild(btn);
    hotspotButtons.set(b.id, btn);

    if (chipsContainer) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'studio-chip';
      chip.dataset.benefitId = b.id;
      chip.setAttribute('aria-pressed', String(b.id === activeBenefitId));
      chip.textContent = b.guLabel;
      chipsContainer.appendChild(chip);
      chipButtons.set(b.id, chip);
    }
  });

  const triggerShineBurst = () => {
    if (!shineBurstEl) return;
    shineBurstEl.classList.remove('is-active');
    void shineBurstEl.offsetWidth;
    shineBurstEl.classList.add('is-active');
  };

  const openBenefitPanel = (benefit, animate = true) => {
    activeBenefitId = benefit.id;
    if (panelTitle) panelTitle.textContent = benefit.title;
    if (panelDesc) panelDesc.textContent = benefit.desc;
    if (panelMeta) panelMeta.textContent = benefit.metric;
    if (panelEl) {
      panelEl.hidden = false;
      panelEl.style.setProperty('--panel-accent', benefit.accentHex);
      if (animate) {
        panelEl.classList.remove('is-spring');
        void panelEl.offsetWidth;
        panelEl.classList.add('is-spring');
      }
    }

    hotspotButtons.forEach((el, id) => {
      const selected = id === benefit.id;
      el.classList.toggle('is-active', selected);
      el.setAttribute('aria-pressed', String(selected));
    });
    chipButtons.forEach((el, id) => {
      const selected = id === benefit.id;
      el.classList.toggle('is-active', selected);
      el.setAttribute('aria-pressed', String(selected));
    });

    if (animate) triggerShineBurst();
  };

  if (panelCloseBtn && panelEl) {
    panelCloseBtn.addEventListener('click', () => {
      panelEl.hidden = true;
    });
  }

  // Initialize default benefit state immediately
  openBenefitPanel(BENEFIT_HOTSPOTS[0], false);

  const glSupport = detectSoftwareWebGL();
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!glSupport.supported) {
    if (fallbackEl) fallbackEl.hidden = false;
    BENEFIT_HOTSPOTS.forEach((b) => {
      const onPick = () => openBenefitPanel(b, true);
      hotspotButtons.get(b.id)?.addEventListener('click', onPick);
      chipButtons.get(b.id)?.addEventListener('click', onPick);
    });
    return;
  }

  const { isSoftwareGl } = glSupport;
  const width = Math.max(280, canvasHost.clientWidth || 520);
  const height = Math.max(280, canvasHost.clientHeight || 420);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0c341b, 0.085);

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
  camera.position.set(0, 0.55, 5.2);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'default',
    });
  } catch {
    if (fallbackEl) fallbackEl.hidden = false;
    return;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = false;
  canvasHost.appendChild(renderer.domElement);

  // WebGL context loss safety handlers
  const handleContextLost = (e) => {
    e.preventDefault();
    stopLoop();
    if (fallbackEl) fallbackEl.hidden = false;
  };
  const handleContextRestored = () => {
    if (fallbackEl) fallbackEl.hidden = true;
    startLoop();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
  renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);

  // Studio IBL via RoomEnvironment (zero external assets, immediately disposed after bake)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  scene.environment = envRT.texture;
  pmremGenerator.dispose();

  // Balanced 3-point warm/cool studio lighting
  const hemiLight = new THREE.HemisphereLight(0xdff8e8, 0x0a2e18, 0.98);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.25);
  keyLight.position.set(3.5, 4.8, 4.2);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x6ee7b7, 1.5);
  rimLight.position.set(-3.2, 2.4, -3.5);
  scene.add(rimLight);

  const warmBounce = new THREE.DirectionalLight(0xfacc15, 0.55);
  warmBounce.position.set(2.4, -1.8, -2.0);
  scene.add(warmBounce);

  if (!isSoftwareGl && window.innerWidth >= 768) {
    RectAreaLightUniformsLib.init();
    const softbox = new THREE.RectAreaLight(0xffffff, 2.2, 2.8, 4.2);
    softbox.position.set(-3.4, 1.6, 2.8);
    softbox.lookAt(0, 0, 0);
    scene.add(softbox);
  }

  // Hero 3D Jar Group
  const jar = buildJarModel(renderer.capabilities.getMaxAnisotropy());
  scene.add(jar.pivot);

  // Subtle floating studio orbital rings (gold + soft emerald)
  const orbitGroup = new THREE.Group();
  const ring1Geo = new THREE.TorusGeometry(1.52, 0.014, 12, 64);
  const ring1Mat = new THREE.MeshPhysicalMaterial({
    color: 0xeab308,
    metalness: 0.92,
    roughness: 0.18,
    emissive: 0x713f12,
    emissiveIntensity: 0.35,
  });
  const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
  ring1.rotation.set(Math.PI * 0.42, 0.22, 0.14);
  orbitGroup.add(ring1);

  const ring2Geo = new THREE.TorusGeometry(1.78, 0.008, 10, 64);
  const ring2Mat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    metalness: 0.4,
    roughness: 0.35,
    transparent: true,
    opacity: 0.5,
  });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.set(Math.PI * 0.56, -0.35, -0.2);
  orbitGroup.add(ring2);
  scene.add(orbitGroup);

  // Subtle herbal golden shimmer particles (InstancedMesh)
  const particleCount = 20;
  const sparkTex = createSparkTexture();
  const particleGeo = new THREE.PlaneGeometry(0.11, 0.11);
  const particleMat = new THREE.MeshBasicMaterial({
    map: sparkTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const particles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
  particles.frustumCulled = false;
  const particleData = [];
  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 2;
    const radius = 1.25 + (i % 5) * 0.24;
    const yBase = ((i % 7) - 3) * 0.38;
    const speed = 0.22 + (i % 4) * 0.07;
    const scale = 0.5 + (i % 4) * 0.26;
    particleData.push({ angle, radius, yBase, speed, scale, phase: i * 1.13 });
  }
  scene.add(particles);

  // Soft contact shadow grounded underneath the floating jar
  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(2.6, 2.6);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.position.y = -1.48;
  scene.add(contactShadow);

  // 3D anchor nodes for projected DOM hotspots
  const anchorNodes = BENEFIT_HOTSPOTS.map((b) => {
    const node = new THREE.Object3D();
    node.position.set(b.anchor[0], b.anchor[1], b.anchor[2]);
    scene.add(node);
    return { benefit: b, node, el: hotspotButtons.get(b.id) };
  });

  // Direct finger/mouse rotation only (no toolbar buttons, no button-driven auto-rotate)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableRotate = true;
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minPolarAngle = Math.PI * 0.28;
  controls.maxPolarAngle = Math.PI * 0.68;

  let autoRotate = !prefersReduced && !isSoftwareGl;
  let burstRingBoost = 0;

  controls.addEventListener('start', () => {
    autoRotate = false;
  });

  // Benefit buttons/hotspots ONLY update the detail panel — never hijack or rotate the 3D jar
  const selectBenefit = (benefit) => {
    openBenefitPanel(benefit, true);
    burstRingBoost = 0.16;
  };

  BENEFIT_HOTSPOTS.forEach((b) => {
    const onPick = () => selectBenefit(b);
    hotspotButtons.get(b.id)?.addEventListener('click', onPick);
    chipButtons.get(b.id)?.addEventListener('click', onPick);
  });

  // Responsive resizing with cached stage dimensions (zero layout reads per frame)
  let stageW = width;
  let stageH = height;
  let isCompactViewport = window.innerWidth < 680;
  hotspotsLayer.style.display = isCompactViewport ? 'none' : 'block';

  const handleResize = () => {
    stageW = Math.max(260, canvasHost.clientWidth || stage.clientWidth);
    stageH = Math.max(260, canvasHost.clientHeight || stage.clientHeight);
    isCompactViewport = window.innerWidth < 680;
    hotspotsLayer.style.display = isCompactViewport ? 'none' : 'block';
    camera.aspect = stageW / stageH;
    camera.updateProjectionMatrix();
    renderer.setSize(stageW, stageH);
    if (isSoftwareGl) scheduleFrame();
  };
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(stage);

  // Pre-warm shaders once on GPU
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Animation loop with IntersectionObserver + visibility pause + software-WebGL pacing
  let frameId = 0;
  let running = false;
  let isVisible = true;
  let elapsed = 0;
  let lastNow = performance.now();

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (!gl || !gl.fenceSync) {
      frameId = window.setTimeout(cb, 90);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  const projectHotspots = () => {
    if (isCompactViewport) return;

    for (let i = 0; i < anchorNodes.length; i++) {
      const item = anchorNodes[i];
      if (!item.el) continue;
      item.node.getWorldPosition(_worldPos);
      _vec3.copy(_worldPos).project(camera);
      const sx = Number(((_vec3.x * 0.5 + 0.5) * stageW).toFixed(1));
      const sy = Number(((-_vec3.y * 0.5 + 0.5) * stageH).toFixed(1));
      if (item.lastX !== sx || item.lastY !== sy) {
        item.lastX = sx;
        item.lastY = sy;
        item.el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
      }
    }
  };

  function tick(now = performance.now()) {
    if (!running || !isVisible || document.hidden) return;
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    elapsed += dt;

    // Float bob motion (reduced motion friendly)
    const bob = prefersReduced ? 0 : Math.sin(elapsed * 1.6) * 0.08;
    jar.pivot.position.y = bob;
    contactShadow.scale.setScalar(1 - bob * 0.45);
    shadowMat.opacity = 0.54 - bob * 0.6;

    // Gentle idle spin until user drags with finger/mouse
    if (autoRotate) {
      jar.pivot.rotation.y += dt * 0.42;
    }

    // Orbit rings gentle motion + subtle burst expand on hotspot select
    burstRingBoost = THREE.MathUtils.damp(burstRingBoost, 0, 4.5, dt);
    ring1.rotation.z = 0.14 + elapsed * 0.24;
    ring2.rotation.z = -0.2 - elapsed * 0.18;
    orbitGroup.scale.setScalar(1 + burstRingBoost * 0.35);

    // Update golden shimmer particles
    for (let i = 0; i < particleCount; i++) {
      const p = particleData[i];
      const ang = p.angle + elapsed * p.speed;
      _dummy.position.set(
        Math.cos(ang) * p.radius,
        p.yBase + Math.sin(elapsed * 0.9 + p.phase) * 0.2,
        Math.sin(ang) * p.radius
      );
      _dummy.quaternion.copy(camera.quaternion);
      const pulseScale = p.scale * (0.72 + Math.sin(elapsed * 2.2 + p.phase) * 0.28);
      _dummy.scale.setScalar(pulseScale);
      _dummy.updateMatrix();
      particles.setMatrixAt(i, _dummy.matrix);
    }
    particles.instanceMatrix.needsUpdate = true;

    controls.update();
    projectHotspots();
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(() => tick(performance.now()));
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  function scheduleFrame() {
    if (running) return;
    running = true;
    lastNow = performance.now();
    tick(lastNow);
  }

  function startLoop() {
    if (!isVisible || document.hidden || running) return;
    running = true;
    lastNow = performance.now();
    tick(lastNow);
  }

  function stopLoop() {
    running = false;
    cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  }

  const io = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      isVisible = Boolean(entry && entry.isIntersecting);
      if (isVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    },
    { threshold: 0.04 }
  );
  io.observe(root);

  const handleVisChange = () => {
    if (document.hidden) stopLoop();
    else startLoop();
  };
  document.addEventListener('visibilitychange', handleVisChange);

  // Initial draw
  startLoop();

  // Clean GPU disposal on unload
  window.addEventListener(
    'pagehide',
    () => {
      stopLoop();
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      jar.disposables.forEach((d) => d.dispose && d.dispose());
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      sparkTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envRT.dispose();
      renderer.dispose();
    },
    { once: true }
  );
}

const scheduleInitStudio3D = () => {
  const rootEl = document.getElementById('studio3dRoot');
  const startIdle = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(initStudio3D, { timeout: 250 });
    } else {
      window.setTimeout(initStudio3D, 32);
    }
  };

  if (rootEl && 'IntersectionObserver' in window) {
    const bootIo = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          bootIo.disconnect();
          startIdle();
        }
      },
      { rootMargin: '280px 0px' }
    );
    bootIo.observe(rootEl);
  } else {
    startIdle();
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', scheduleInitStudio3D, { once: true });
} else {
  scheduleInitStudio3D();
}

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

function drawMortarIcon(ctx, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#eff2ed';
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = '#1b3f20';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Stylized mortar bowl
  ctx.strokeStyle = '#1b3f20';
  ctx.fillStyle = '#1b3f20';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy + 4, r * 0.42, 0.08 * Math.PI, 0.92 * Math.PI);
  ctx.closePath();
  ctx.stroke();

  // Rim line
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.46, cy + 5);
  ctx.lineTo(cx + r * 0.46, cy + 5);
  ctx.stroke();

  // Base foot
  ctx.beginPath();
  ctx.roundRect(cx - r * 0.2, cy + r * 0.48, r * 0.4, 4, 2);
  ctx.fill();

  // Pestle stick angled right
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 2, cy + 4);
  ctx.lineTo(cx + r * 0.34, cy - r * 0.46);
  ctx.stroke();

  // Small herbal leaves popping up
  ctx.fillStyle = '#24582a';
  ctx.beginPath();
  ctx.ellipse(cx - 8, cy - 8, 7, 3.6, -0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx - 1, cy - 13, 6.5, 3.2, -1.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFlaskIcon(ctx, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#eff2ed';
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = '#1b3f20';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Erlenmeyer flask outline
  ctx.strokeStyle = '#1b3f20';
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy - 14);
  ctx.lineTo(cx - 5, cy - 4);
  ctx.lineTo(cx - 14, cy + 13);
  ctx.lineTo(cx + 14, cy + 13);
  ctx.lineTo(cx + 5, cy - 4);
  ctx.lineTo(cx + 5, cy - 14);
  ctx.closePath();
  ctx.stroke();

  // Rim
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy - 14);
  ctx.lineTo(cx + 8, cy - 14);
  ctx.stroke();

  // Tiny leaf inside flask
  ctx.fillStyle = '#1b3f20';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 6, 5.5, 3.2, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFssaiBadge(ctx, cx, cy, rx, ry, licNo) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#1f261f';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#1f261f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 800 17px Georgia, serif';
  ctx.fillText('fssai', cx, cy - 6);

  ctx.font = '700 10.5px system-ui, sans-serif';
  ctx.fillText(licNo, cx, cy + 10);
  ctx.restore();
}

function drawHerbalMedallion(ctx, medX, medY, medR, imgEl) {
  ctx.save();

  // Clip circle inside the double ring border
  ctx.beginPath();
  ctx.arc(medX, medY, medR - 3, 0, Math.PI * 2);
  ctx.clip();

  if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
    // Slightly overscan cropped real herbal platter so only photo fills interior
    const drawSize = medR * 2.12;
    ctx.drawImage(imgEl, medX - drawSize / 2, medY - drawSize / 2, drawSize, drawSize);
  } else {
    // Clean temporary fill while local image decodes (~5ms)
    const g = ctx.createRadialGradient(medX - 18, medY - 18, 12, medX, medY, medR);
    g.addColorStop(0, '#f3ebd8');
    g.addColorStop(0.55, '#9f7b4c');
    g.addColorStop(1, '#3d2817');
    ctx.fillStyle = g;
    ctx.fillRect(medX - medR, medY - medR, medR * 2, medR * 2);
  }
  ctx.restore();

  // Crisp inner forest-green ring + outer golden-amber ring matching real sticker
  ctx.save();
  ctx.beginPath();
  ctx.arc(medX, medY, medR - 2, 0, Math.PI * 2);
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#1b4020';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(medX, medY, medR + 2.5, 0, Math.PI * 2);
  ctx.lineWidth = 4.2;
  ctx.strokeStyle = '#d4902b';
  ctx.stroke();
  ctx.restore();
}

function createLabelTexture(maxAnisotropy, onImageReady) {
  // High-res 2048x580 canvas mapped across 307° sticker arc (~3.53:1 ratio)
  const w = 2048;
  const h = 580;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Authentic warm cream-grey matte-satin label stock matching real video lighting
  ctx.fillStyle = '#dadcd4';
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical cylinder paper tone & top/bottom edge darkening
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, 'rgba(130,136,125,0.22)');
  bgGrad.addColorStop(0.12, 'rgba(255,255,255,0.14)');
  bgGrad.addColorStop(0.55, 'rgba(240,242,235,0.0)');
  bgGrad.addColorStop(0.9, 'rgba(170,176,162,0.16)');
  bgGrad.addColorStop(1, 'rgba(110,116,105,0.28)');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle physical sticker edge outlines (left & right meet the bare white plastic gap)
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(0, 0, 2, h);
  ctx.fillRect(w - 2, 0, 2, h);

  // ------------------------------------------------------------------
  // PANEL 1: NUTRITION FACTS & INGREDIENTS  (u: 0.000 -> 0.195)
  // ------------------------------------------------------------------
  const p1X = 36;
  const p1W = 324;
  ctx.save();
  ctx.strokeStyle = '#1f231e';
  ctx.lineWidth = 2;
  ctx.strokeRect(p1X, 34, p1W, 304);

  ctx.fillStyle = '#141714';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '800 32px Arial, "Helvetica Neue", sans-serif';
  ctx.fillText('Nutrition Facts', p1X + 12, 42);

  ctx.fillRect(p1X + 8, 79, p1W - 16, 2.5);
  ctx.font = '600 15px Arial, sans-serif';
  ctx.fillText('20 servings per container', p1X + 12, 87);
  ctx.fillText('servings size', p1X + 12, 108);
  ctx.fillText('10gm', p1X + 188, 108);

  ctx.fillRect(p1X + 8, 130, p1W - 16, 1.8);
  ctx.font = '600 15px Arial, sans-serif';
  ctx.fillText('Approximate Values Per 100 g', p1X + 12, 138);
  ctx.fillText('Nutritional Parameters Value', p1X + 12, 159);

  const nutriRows = [
    ['Energy', '381.89 kcal'],
    ['Carbohydrates', '60.50 %'],
    ['Dietary Fibre', '26.12 %'],
    ['Protein', '20.10 %'],
    ['Total Sugars', '0.00 %'],
  ];
  let ny = 183;
  ctx.fillRect(p1X + 8, ny - 2, p1W - 16, 1.2);
  ctx.font = '600 14.5px Arial, sans-serif';
  for (const [k, v] of nutriRows) {
    ctx.fillText(k, p1X + 12, ny + 2);
    ctx.fillText(v, p1X + 188, ny + 2);
    ny += 21;
    ctx.fillRect(p1X + 8, ny - 1, p1W - 16, 1);
  }

  ctx.font = '500 12.2px Arial, sans-serif';
  const dvLines = [
    '*Daily % Daily Value (DV) tells you',
    'how much a nutrient in a serving of',
    'food contributes to a daily diet. A',
    'daily intake of 2000 calories a day',
    'is used for good nutrition advice.',
  ];
  let dvy = ny + 8;
  for (const ln of dvLines) {
    ctx.fillText(ln, p1X + 12, dvy);
    dvy += 15;
  }

  // INGREDIENTS block directly beneath Nutrition Facts table
  ctx.fillStyle = '#141714';
  ctx.font = '800 14px Arial, sans-serif';
  ctx.fillText('INGREDIENTS:', p1X + 6, 354);
  ctx.font = '500 13.5px Arial, sans-serif';
  const ingLines = [
    'Linum usitatissimum, Camellia sinensis,',
    'Piper nigrum, Curcuma longa, Cinnamomum',
    'verum, Garcinia cambogia, Acorus calamus,',
    'Berberis aristata, Plumbago zeylanica,',
    'Zingiber officinale, Cyperus rotundus,',
    'Picrorhiza kurrooa, Terminalia chebula,',
    'Trigonella foenum-graecum, Embelia ribes,',
    'Trachyspermum ammi, Foeniculum vulgare,',
    'Cuminum cyminum, Emblica officinalis,',
    'Boerhavia diffusa.',
  ];
  let iy = 374;
  for (const ln of ingLines) {
    ctx.fillText(ln, p1X + 6, iy);
    iy += 17.5;
  }
  ctx.restore();

  // ------------------------------------------------------------------
  // PANEL 2: BENEFITS / DOSES / CUSTOMER CARE / DISCLAIMER  (u: 0.195 -> 0.365)
  // ------------------------------------------------------------------
  const p2X = 398;
  const p2W = 310;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#182118';
  ctx.font = '800 18.5px Arial, sans-serif';
  ctx.fillText('BENEFITS/USED FOR', p2X, 42);

  ctx.font = '600 14.8px Arial, sans-serif';
  const benLines = [
    'Detoxification of your body Relieves',
    'constipation bloating Reduce body',
    'fat and make body fit and healthy',
    'Boost your energy and work efficiency',
  ];
  let by = 70;
  for (const ln of benLines) {
    ctx.fillText(ln, p2X, by);
    by += 22;
  }

  // Dark olive-green heading strip: RECOMMENDATION / DOSES
  ctx.fillStyle = '#20331e';
  ctx.fillRect(p2X, 174, 242, 26);
  ctx.fillStyle = '#f4f6f0';
  ctx.font = '800 15px Arial, sans-serif';
  ctx.fillText('RECOMMENDATION / DOSES', p2X + 10, 180);

  ctx.fillStyle = '#1b221a';
  ctx.font = '600 13.8px Arial, sans-serif';
  ctx.fillText('• Take one tablespoon in warm', p2X, 214);
  ctx.fillText('  water for 3times', p2X + 10, 236);
  ctx.fillText('• Take half hour before meal', p2X, 262);
  ctx.fillText('• Take direction by ayurvedic physician', p2X, 288);

  // Customer care
  ctx.fillStyle = '#141a13';
  ctx.font = '800 15.5px Arial, sans-serif';
  ctx.fillText('Customer Care  88665 40365', p2X, 324);

  // Social row
  ctx.font = '500 12px Arial, sans-serif';
  ctx.fillText('To know more about', p2X, 354);
  ctx.font = '800 12.5px Arial, sans-serif';
  ctx.fillText('Follow Us on', p2X + 114, 354);

  ctx.font = '700 16px Arial, sans-serif';
  ctx.fillText('@sunshine_ayurveda_', p2X, 376);

  // Small IG & FB black rounded square icons
  const igX = p2X + 216;
  const igY = 374;
  ctx.fillStyle = '#181e18';
  ctx.beginPath();
  ctx.roundRect(igX, igY, 24, 24, 4);
  ctx.fill();
  ctx.strokeStyle = '#eceee8';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(igX + 4.5, igY + 4.5, 15, 15);
  ctx.beginPath();
  ctx.arc(igX + 12, igY + 12, 3.6, 0, Math.PI * 2);
  ctx.stroke();

  const fbX = igX + 30;
  ctx.fillStyle = '#181e18';
  ctx.beginPath();
  ctx.roundRect(fbX, igY, 24, 24, 4);
  ctx.fill();
  ctx.fillStyle = '#eceee8';
  ctx.font = '900 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('f', fbX + 12.5, igY + 5);
  ctx.textAlign = 'left';

  // Disclaimer lines
  ctx.fillStyle = '#1c201b';
  ctx.font = '600 12.2px Arial, sans-serif';
  const discLines = [
    '"This product is not intended to diagnose, treat,',
    'cure, or prevent any disease.',
    'NOT FOR MEDICINAL USE."',
    'If you have any lifestyle diseases, please inform',
    'an doctor before taking this Product Pregnant',
    'and lactating women should take this Product',
    'only after consulting an doctor.',
  ];
  let dy = 414;
  for (const ln of discLines) {
    ctx.fillText(ln, p2X, dy);
    dy += 17;
  }
  ctx.restore();

  // ------------------------------------------------------------------
  // PANEL 3: FRONT BRAND FACE  (u: 0.365 -> 0.725, center ≈ 0.545)
  // ------------------------------------------------------------------
  const frontLeft = 742;
  const frontW = 736;
  const frontCx = frontLeft + frontW / 2;

  ctx.save();
  // Top deep forest-green banner with gentle concave upward arch matching real sticker
  ctx.beginPath();
  ctx.moveTo(frontLeft, 18);
  ctx.lineTo(frontLeft + frontW, 18);
  ctx.lineTo(frontLeft + frontW, 126);
  ctx.quadraticCurveTo(frontCx, 90, frontLeft, 126);
  ctx.closePath();
  ctx.fillStyle = '#133517';
  ctx.fill();

  // Crisp golden-amber wave line beneath green banner
  ctx.beginPath();
  ctx.moveTo(frontLeft, 126);
  ctx.quadraticCurveTo(frontCx, 90, frontLeft + frontW, 126);
  ctx.lineTo(frontLeft + frontW, 138);
  ctx.quadraticCurveTo(frontCx, 102, frontLeft, 138);
  ctx.closePath();
  ctx.fillStyle = '#c87e1b';
  ctx.fill();

  // Brand name: Sunshine (crisp white serif)
  ctx.fillStyle = '#f5f7f3';
  ctx.font = '700 76px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Sunshine', frontCx, 66);

  // Main title: Ayushuddhi
  ctx.fillStyle = '#182317';
  ctx.font = '700 78px Arial, "Helvetica Neue", sans-serif';
  ctx.fillText('Ayushuddhi', frontCx, 186);

  // Subtitle: Detox (warm golden amber)
  ctx.fillStyle = '#d38d2a';
  ctx.font = '700 54px Arial, "Helvetica Neue", sans-serif';
  ctx.fillText('Detox', frontCx, 240);

  // Micro line underneath Detox
  ctx.fillStyle = '#202b1f';
  ctx.font = '700 17px Arial, sans-serif';
  ctx.fillText('FLAXSEED, GREEN TEA & MULTI-HERB POWDER', frontCx, 274);

  // Dark olive-green rounded pill tagline with exact quotes & period
  const pillW = 398;
  const pillH = 38;
  ctx.fillStyle = '#20331e';
  ctx.beginPath();
  ctx.roundRect(frontCx - pillW / 2, 290, pillW, pillH, 19);
  ctx.fill();
  ctx.fillStyle = '#f4f6f0';
  ctx.font = '700 23px Arial, sans-serif';
  ctx.fillText('"Reset your body, naturally."', frontCx, 310);

  // Left stacked circular badges (exact icons from real jar!)
  const iconX = frontLeft + 168;
  drawMortarIcon(ctx, iconX, 360, 29);
  ctx.fillStyle = '#d38d2a';
  ctx.font = '700 15.5px Arial, sans-serif';
  ctx.fillText('Natural Formula', iconX, 401);

  drawFlaskIcon(ctx, iconX, 439, 29);
  ctx.fillStyle = '#d38d2a';
  ctx.font = '700 15.5px Arial, sans-serif';
  ctx.fillText('Chemical Free', iconX, 480);

  // Right circular herbal platter medallion (real cropped artwork loaded asynchronously)
  const medX = frontCx + 112;
  const medY = 408;
  const medR = 76;
  drawHerbalMedallion(ctx, medX, medY, medR, null);

  // Horizontal hairline rule above bottom feature lines
  ctx.fillStyle = '#334032';
  ctx.fillRect(frontLeft + 24, 496, frontW - 48, 1.5);

  // Warm golden-amber feature lines with dark forest-green dots
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 18px Arial, sans-serif';
  ctx.fillStyle = '#d38d2a';
  ctx.fillText('No Added Artificial Colour    No Preservatives', frontCx, 513);
  ctx.fillText('Natural Flavoured (Saunf)', frontCx, 533);

  ctx.fillStyle = '#1b4020';
  ctx.beginPath();
  ctx.arc(frontCx - 202, 513, 3.2, 0, Math.PI * 2);
  ctx.arc(frontCx + 14, 513, 3.2, 0, Math.PI * 2);
  ctx.arc(frontCx - 114, 533, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Bottom dark forest-green gently curved banner matching real jar ("200gm")
  ctx.fillStyle = '#133517';
  ctx.beginPath();
  ctx.moveTo(frontLeft, h);
  ctx.lineTo(frontLeft, h - 40);
  ctx.quadraticCurveTo(frontCx, h - 22, frontLeft + frontW, h - 40);
  ctx.lineTo(frontLeft + frontW, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f2f4ef';
  ctx.font = '800 26px Arial, sans-serif';
  ctx.fillText('200gm', frontCx, h - 16);
  ctx.restore();

  // ------------------------------------------------------------------
  // PANEL 4: MARKETED BY / MFG / FSSAI / MRP / VEG-GMP-ISO / BHARAT  (u: 0.725 -> 1.000)
  // ------------------------------------------------------------------
  const p4X = 1524;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  // Marketed By
  ctx.fillStyle = '#1a2019';
  ctx.font = '600 19px Arial, sans-serif';
  ctx.fillText('Marketed By:', p4X, 50);
  ctx.fillRect(p4X, 72, 114, 1.5);

  ctx.font = '800 20px Arial, sans-serif';
  ctx.fillText('SUNSHINE ENTERPRISE', p4X, 82);
  ctx.font = '600 19px Arial, sans-serif';
  ctx.fillText('Surat, Gujarat, India.', p4X, 110);
  drawFssaiBadge(ctx, p4X + 102, 158, 56, 23, 'No: 20726031000148');

  // Manufactured By
  ctx.font = '600 19px Arial, sans-serif';
  ctx.fillText('Manufactured By:', p4X, 198);
  ctx.fillRect(p4X, 220, 146, 1.5);

  ctx.font = '800 18.5px Arial, sans-serif';
  ctx.fillText('PURENATURE WELLNESS', p4X, 230);
  ctx.fillText('AND BEAUTY PVT LTD', p4X, 255);
  ctx.font = '600 18px Arial, sans-serif';
  ctx.fillText('Navsari, Gujarat, India.', p4X, 281);
  drawFssaiBadge(ctx, p4X + 126, 330, 82, 26, 'No: 10725997000339');

  // Key batch details (left column)
  const metaRows = [
    ['Net Weight', ':  200 gm'],
    ['Batch No.', ':  PRN26'],
    ['Packed On', ':  DEC-26'],
    ['Expire On', ':  NOV-28'],
    ['M.R.P.', ':  1499/-'],
  ];
  let my = 374;
  ctx.font = '700 19px Arial, sans-serif';
  for (const [label, val] of metaRows) {
    ctx.fillText(label, p4X, my);
    ctx.fillText(val, p4X + 114, my);
    my += 27;
  }

  ctx.font = '700 13.5px Arial, sans-serif';
  ctx.fillText('Best Before 24 months from Mfg. Date', p4X, 514);

  // Right certification badges (Veg mark, GMP seal, ISO 9001:2015 circle)
  const badgeCx = p4X + 368;

  // Veg green mark
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 3;
  ctx.strokeRect(badgeCx - 22, 344, 44, 44);
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.arc(badgeCx, 366, 12, 0, Math.PI * 2);
  ctx.fill();

  // GMP scalloped dark seal
  ctx.save();
  ctx.translate(badgeCx, 428);
  ctx.fillStyle = '#181c18';
  ctx.beginPath();
  const spikes = 16;
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2;
    const rad = i % 2 === 0 ? 31 : 25;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#eceee8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f5f7f3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 14px Arial, sans-serif';
  ctx.fillText('GMP', 0, 1);
  ctx.restore();

  // ISO 9001:2015 solid black circle
  ctx.save();
  ctx.translate(badgeCx, 496);
  ctx.fillStyle = '#181c18';
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5f7f3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 19px Arial, sans-serif';
  ctx.fillText('ISO', 0, -4);
  ctx.font = '700 8px Arial, sans-serif';
  ctx.fillText('9001:2015', 0, 13);
  ctx.restore();

  // Bottom Bharat / Make in India / Swachh Bharat micro icons strip
  ctx.fillStyle = '#1d221c';
  ctx.font = '800 10.5px Arial, sans-serif';
  ctx.fillText('Product of', p4X, 536);
  ctx.font = '900 14px Arial, sans-serif';
  ctx.fillText('BHARAT', p4X, 550);

  // Stylized lion silhouette mark (Make in India)
  ctx.fillRect(p4X + 76, 544, 34, 12);
  ctx.beginPath();
  ctx.arc(p4X + 112, 547, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(p4X + 76, 556, 4, 8);
  ctx.fillRect(p4X + 86, 556, 4, 8);
  ctx.fillRect(p4X + 99, 556, 4, 8);
  ctx.fillRect(p4X + 108, 556, 4, 8);

  // Small clean city tree / bin silhouette
  ctx.fillRect(p4X + 148, 536, 4, 24);
  ctx.beginPath();
  ctx.arc(p4X + 162, 540, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(p4X + 160, 548, 4, 12);

  // Swachh Bharat spectacles outline
  ctx.strokeStyle = '#1d221c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p4X + 216, 550, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p4X + 244, 550, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(p4X + 225, 549);
  ctx.lineTo(p4X + 235, 549);
  ctx.moveTo(p4X + 253, 549);
  ctx.lineTo(p4X + 266, 542);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy || 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;

  // Load the crisp real herbal platter photo cropped from the existing brand artwork
  const herbImg = new Image();
  herbImg.decoding = 'async';
  herbImg.onload = () => {
    drawHerbalMedallion(ctx, medX, medY, medR, herbImg);
    tex.needsUpdate = true;
    if (onImageReady) onImageReady();
  };
  herbImg.src = './assets/aistudio/jar_herbs_medallion.jpg';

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

function createJarBodyMap(maxAnisotropy) {
  // Vertical albedo + subtle molded crease ambient occlusion for realistic blow-molded HDPE depth
  const w = 128;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Note: LatheGeometry UV v=0 is bottom (y=0), v=1 is top (neck) -> canvas y=h is bottom, y=0 is top
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#9fa6ab');  // recessed neck shadow right under cap
  grad.addColorStop(0.07, '#bfc5c9'); // collar curve
  grad.addColorStop(0.14, '#d3d7da'); // upper bumper top sheen
  grad.addColorStop(0.22, '#c8cdd1'); // upper bumper peak
  grad.addColorStop(0.27, '#aeb5ba'); // crease just above label recess
  grad.addColorStop(0.32, '#c5cacd'); // recessed label wall
  grad.addColorStop(0.75, '#c2c7ca'); // recessed label wall lower
  grad.addColorStop(0.81, '#aeb5ba'); // crease just below label recess
  grad.addColorStop(0.87, '#c8cdd1'); // lower bumper peak
  grad.addColorStop(0.94, '#b2b8bd'); // lower bumper curve toward base
  grad.addColorStop(1.0, '#8f969c');  // bottom grounded contact occlusion
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal blow-mold micro texture bands
  ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
  for (let y = 0; y < h; y += 6) {
    ctx.fillRect(0, y, w, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy || 1);
  tex.needsUpdate = true;
  return tex;
}

function buildJarModel(maxAnisotropy, onTextureUpdate) {
  const jarGroup = new THREE.Group();

  const bodyShadeTex = createJarBodyMap(maxAnisotropy);

  // Authentic satin-gloss off-white HDPE blow-molded jar plastic with molded crevice shading
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: bodyShadeTex,
    roughness: 0.36,
    metalness: 0.0,
    clearcoat: 0.32,
    clearcoatRoughness: 0.26,
    envMapIntensity: 0.52,
  });

  // Realistic recessed dark-grey shadow seam directly under the ribbed cap lip
  const neckSeamMat = new THREE.MeshStandardMaterial({
    color: 0x8a9196,
    roughness: 0.72,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });

  // Authentic semi-matte polypropylene screw cap core (slightly darker behind ribs for real grip depth)
  const capMat = new THREE.MeshPhysicalMaterial({
    color: 0xc0c4c2,
    roughness: 0.54,
    metalness: 0.0,
    clearcoat: 0.08,
    clearcoatRoughness: 0.42,
    envMapIntensity: 0.4,
  });

  // Cap vertical grip ribs catching subtle studio highlights
  const ribMat = new THREE.MeshPhysicalMaterial({
    color: 0xd0d4d1,
    roughness: 0.44,
    metalness: 0.0,
    clearcoat: 0.14,
    clearcoatRoughness: 0.34,
    envMapIntensity: 0.52,
  });

  // Semi-gloss laminated wrap-around sticker (reduced glare so ink & herbal photo stay rich & crisp)
  const labelTex = createLabelTexture(maxAnisotropy, onTextureUpdate);
  const labelMat = new THREE.MeshPhysicalMaterial({
    color: 0xebebeb,
    map: labelTex,
    roughness: 0.44,
    metalness: 0.0,
    clearcoat: 0.16,
    clearcoatRoughness: 0.34,
    envMapIntensity: 0.32,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // 1. EXACT HDPE Jar Silhouette from the 360° video:
  //    Prominent rounded lower & upper bumper rims wider than the recessed label waist
  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.55, 0.0),
    new THREE.Vector2(0.68, 0.025),
    new THREE.Vector2(0.77, 0.075),
    new THREE.Vector2(0.845, 0.14),
    new THREE.Vector2(0.875, 0.205), // bulging lower bumper peak
    new THREE.Vector2(0.868, 0.265),
    new THREE.Vector2(0.832, 0.315),
    new THREE.Vector2(0.785, 0.365), // recessed waist start (label cylinder)
    new THREE.Vector2(0.785, 1.655), // recessed waist end
    new THREE.Vector2(0.832, 1.705),
    new THREE.Vector2(0.868, 1.755),
    new THREE.Vector2(0.878, 1.82), // bulging upper shoulder bumper peak
    new THREE.Vector2(0.86, 1.885),
    new THREE.Vector2(0.805, 1.945),
    new THREE.Vector2(0.735, 1.995), // neck collar
    new THREE.Vector2(0.712, 2.045), // recess under screw cap
    new THREE.Vector2(0.712, 2.08),
  ];
  const bodyGeo = new THREE.LatheGeometry(profile, 64);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  jarGroup.add(bodyMesh);

  // Subtle shadow crease ring directly under the white screw cap rim
  const neckCreaseGeo = new THREE.CylinderGeometry(0.728, 0.728, 0.032, 56, 1, true);
  const neckCrease = new THREE.Mesh(neckCreaseGeo, neckSeamMat);
  neckCrease.position.y = 2.055;
  jarGroup.add(neckCrease);

  // 2. Partial wrap-around laminated sticker (307.8°) leaving bare white plastic gap at back
  const thetaLength = Math.PI * 2 * 0.855;
  const frontCenterU = 0.545; // Centers Panel 3 (Sunshine / Ayushuddhi Detox) on +Z camera
  const thetaStart = -frontCenterU * thetaLength;
  const labelGeo = new THREE.CylinderGeometry(0.7905, 0.7905, 1.19, 64, 1, true, thetaStart, thetaLength);
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 1.01;
  jarGroup.add(labelMesh);

  // 3. Screw-on white ribbed cap with authentic recessed flat circular top well
  const capProfile = [
    new THREE.Vector2(0.722, 2.062), // bottom inward lip above crease
    new THREE.Vector2(0.766, 2.078),
    new THREE.Vector2(0.768, 2.11),
    new THREE.Vector2(0.762, 2.34),
    new THREE.Vector2(0.752, 2.385), // rounded top shoulder of lid
    new THREE.Vector2(0.715, 2.418),
    new THREE.Vector2(0.678, 2.424), // raised outer rim crown
    new THREE.Vector2(0.652, 2.412), // inner step down
    new THREE.Vector2(0.635, 2.382), // recessed flat top well
    new THREE.Vector2(0.0, 2.382),
  ];
  const capGeo = new THREE.LatheGeometry(capProfile, 64);
  const capMesh = new THREE.Mesh(capGeo, capMat);
  jarGroup.add(capMesh);

  // 4. Fine dense vertical grip ribs all around the cap (84 crisp ridges via InstancedMesh)
  const ribCount = 84;
  const ribGeo = new THREE.BoxGeometry(0.011, 0.255, 0.016);
  const ribMesh = new THREE.InstancedMesh(ribGeo, ribMat, ribCount);
  for (let i = 0; i < ribCount; i++) {
    const theta = (i / ribCount) * Math.PI * 2;
    const radius = 0.766;
    _dummy.position.set(Math.cos(theta) * radius, 2.225, Math.sin(theta) * radius);
    _dummy.rotation.set(0, -theta, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    ribMesh.setMatrixAt(i, _dummy.matrix);
  }
  ribMesh.instanceMatrix.needsUpdate = true;
  ribMesh.computeBoundingSphere();
  jarGroup.add(ribMesh);

  // Center vertically around origin inside a wrapper pivot
  jarGroup.position.y = -1.21;

  const pivot = new THREE.Group();
  pivot.add(jarGroup);

  return {
    pivot,
    jarGroup,
    disposables: [
      bodyGeo,
      neckCreaseGeo,
      labelGeo,
      capGeo,
      ribGeo,
      bodyMat,
      bodyShadeTex,
      neckSeamMat,
      capMat,
      ribMat,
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
  renderer.toneMappingExposure = 0.86;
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

  // Studio IBL via RoomEnvironment (balanced low intensity so curves keep natural shadows)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.42;
  pmremGenerator.dispose();

  // Sculptural 3-point studio product-photography rig (prevents blown-out flat white plastic)
  const hemiLight = new THREE.HemisphereLight(0xdce2e0, 0x16291c, 0.46);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.65);
  keyLight.position.set(4.2, 3.8, 3.1);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xbdecd3, 0.72);
  rimLight.position.set(-4.0, 2.0, -3.2);
  scene.add(rimLight);

  const warmBounce = new THREE.DirectionalLight(0xfde68a, 0.28);
  warmBounce.position.set(2.4, -1.6, -2.0);
  scene.add(warmBounce);

  if (!isSoftwareGl && window.innerWidth >= 768) {
    RectAreaLightUniformsLib.init();
    const softbox = new THREE.RectAreaLight(0xf4f7f5, 0.85, 2.6, 4.0);
    softbox.position.set(-3.6, 1.4, 2.6);
    softbox.lookAt(0, 0, 0);
    scene.add(softbox);
  }

  // Hero 3D Jar Group
  const jar = buildJarModel(renderer.capabilities.getMaxAnisotropy(), () => {
    if (isSoftwareGl) scheduleFrame();
  });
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

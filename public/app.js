import * as THREE from 'three';

// ============================================================================
// STATE & DOM REFERENCES
// ============================================================================
const canvas = document.getElementById('library-canvas');
const welcomeOverlay = document.getElementById('welcome-overlay');
const welcomeStats = document.getElementById('welcome-stats');
const btnEnterLibrary = document.getElementById('btn-enter-library');
const btnOpenListWelcome = document.getElementById('btn-open-list-from-welcome');
const btnRefresh = document.getElementById('btn-refresh');
const btnLangToggle = document.getElementById('btn-lang-toggle');
const langLabel = document.getElementById('lang-label');
const uiScaleSlider = document.getElementById('ui-scale-slider');
const uiScaleValue = document.getElementById('ui-scale-value');
const btnOpenSearch = document.getElementById('btn-open-search');
const btnModalLang = document.getElementById('btn-modal-lang');
const spotlightSearch = document.getElementById('spotlight-search');
const spotlightInput = document.getElementById('spotlight-input');
const spotlightStatus = document.getElementById('spotlight-status');
const spotlightResults = document.getElementById('spotlight-results');
const btnClearSpotlight = document.getElementById('btn-clear-spotlight');
const btnCloseSpotlight = document.getElementById('btn-close-spotlight');
const btnToggleList = document.getElementById('btn-toggle-list');
const btnCloseDrawer = document.getElementById('btn-close-drawer');
const skillDrawer = document.getElementById('skill-drawer');
const skillSearch = document.getElementById('skill-search');
const sourceSelect = document.getElementById('source-select');
const skillListContainer = document.getElementById('skill-list-container');
const filteredCountEl = document.getElementById('filtered-count');
const skillCountBadge = document.getElementById('skill-count-badge');
const lastRefreshTime = document.getElementById('last-refresh-time');

const reticle = document.getElementById('reticle');
const hoverTooltip = document.getElementById('hover-tooltip');
const tooltipBadge = document.getElementById('tooltip-badge');
const tooltipSource = document.getElementById('tooltip-source');
const tooltipTitle = document.getElementById('tooltip-title');
const tooltipCommands = document.getElementById('tooltip-commands');
const tooltipDesc = document.getElementById('tooltip-desc');

const tomeModal = document.getElementById('tome-modal');
const tomeBackdrop = document.getElementById('tome-backdrop');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnCloseModalBottom = document.getElementById('btn-close-modal-bottom');
const btnLocateOnShelf = document.getElementById('btn-locate-on-shelf');
const btnCopyPath = document.getElementById('btn-copy-path');
const modalActBadge = document.getElementById('modal-act-badge');
const modalSourceBadge = document.getElementById('modal-source-badge');
const modalTitle = document.getElementById('modal-title');
const modalCommands = document.getElementById('modal-commands');
const modalDescription = document.getElementById('modal-description');
const modalFilepath = document.getElementById('modal-filepath');
const modalContent = document.getElementById('modal-content');
const btnToggleTags = document.getElementById('btn-toggle-tags');
const modalTagsPanel = document.getElementById('modal-tags-panel');
const modalTagsList = document.getElementById('modal-tags-list');
const inputNewTag = document.getElementById('input-new-tag');
const btnAddTag = document.getElementById('btn-add-tag');

let allSkills = [];
let skillStats = null;
let activeFilter = 'all';
let activeSource = 'all';
let currentModalSkill = null;
let hoveredBook = null;
let highlightedBook = null;
let highlightTimer = 0;
let descLang =
  localStorage.getItem('arcane_desc_lang') ||
  (navigator.language && navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en');
let activeSearchMatches = null; // null when no search active, Set<skillId> when active
let wingSignMeshes = { left: null, right: null };

const UI_TEXT = {
  tr: {
    searchBtn: 'Ara',
    refreshBtn: 'Yenile',
    listBtn: 'Skill Listesi',
    countSuffix: 'Skill Kitabı',
    updatedPrefix: 'Güncellendi',
    wingLeft: '★ SIK KULLANILANLAR & KİŞİSEL',
    wingRight: '📜 AZ KULLANILANLAR & ARŞİV',
    legendAuto: '<strong>Altın:</strong> Otomatik',
    legendHybrid: '<strong>Camgöbeği:</strong> Hibrit',
    legendCommand: '<strong>Mor:</strong> Komutlu',
    actAuto: 'OTOMATİK AKTİF',
    actHybrid: 'HİBRİT (KOMUT + OTO)',
    actCommand: 'KOMUTLA AKTİVE',
    locateBtn: '🧭 Rafta Bul',
    locateModalBtn: '🧭 Raftaki Yerine Git',
    closeBtn: 'Kapat',
    copyBtn: 'Kopyala',
    drawerTitle: '📜 Grimoire İndeksi',
    searchPlaceholder: 'Skill adı, /komut veya açıklama ara...',
    filterAll: 'Tümü',
    filterAuto: 'Otomatik',
    filterHybrid: 'Hibrit',
    filterCommand: 'Komutlu',
    sourceLabel: 'Kanat / Kaynak:',
    allSources: 'Tüm Kaynaklar',
    tooltipHint: 'Tıkla: Kitabı Aç',
    secDesc: 'Aktivasyon & Açıklama',
    secTags: 'Arama Kelimeleri (Tagler)',
    secBody: 'SKILL.md İçeriği',
    secPath: 'Dosya Konumu',
    tagsShow: '🏷️ Tagleri Göster',
    tagsHide: '🏷️ Tagleri Gizle',
    tagsHelp: 'Bu kelimeler aramada bu kitabı bulmana yardımcı olur. Bir kelimeye tıklayıp söndürürsen o kelime arandığında bu kitap artık çıkmaz; aşağıdan kendi kelimeni de ekleyebilirsin.',
    tagPlaceholder: 'Manuel tag ekle (örn: çizim, favori)...',
    tagAdd: 'Ekle',
  },
  en: {
    searchBtn: 'Search',
    refreshBtn: 'Refresh',
    listBtn: 'Skill List',
    countSuffix: 'Skill Tomes',
    updatedPrefix: 'Updated',
    wingLeft: '★ FREQUENT & PERSONAL',
    wingRight: '📜 ARCHIVE & OTHERS',
    legendAuto: '<strong>Gold:</strong> Auto-Active',
    legendHybrid: '<strong>Cyan:</strong> Hybrid',
    legendCommand: '<strong>Violet:</strong> Command-Only',
    actAuto: 'AUTO-ACTIVE',
    actHybrid: 'HYBRID (CMD + AUTO)',
    actCommand: 'COMMAND-ONLY',
    locateBtn: '🧭 Locate',
    locateModalBtn: '🧭 Locate on Shelf',
    closeBtn: 'Close',
    copyBtn: 'Copy',
    drawerTitle: '📜 Grimoire Index',
    searchPlaceholder: 'Search skill name, /command, or description...',
    filterAll: 'All',
    filterAuto: 'Auto',
    filterHybrid: 'Hybrid',
    filterCommand: 'Command',
    sourceLabel: 'Wing / Source:',
    allSources: 'All Sources',
    tooltipHint: 'Click: Open Tome',
    secDesc: 'Activation & Description',
    secTags: 'Search Keywords (Tags)',
    secBody: 'SKILL.md Content',
    secPath: 'File Path',
    tagsShow: '🏷️ Show Tags',
    tagsHide: '🏷️ Hide Tags',
    tagsHelp: 'These keywords help you find this tome in search. Click a tag to disable it (it will stop matching searches), or add your own custom tag below.',
    tagPlaceholder: 'Add custom tag (e.g. drawing, favorite)...',
    tagAdd: 'Add',
  },
};

function tUI(key) {
  const lang = descLang === 'tr' ? 'tr' : 'en';
  return (UI_TEXT[lang] && UI_TEXT[lang][key]) || UI_TEXT.en[key] || key;
}

function getActivationLabel(type) {
  if (type === 'hybrid') return tUI('actHybrid');
  if (type === 'command') return tUI('actCommand');
  return tUI('actAuto');
}

function getSkillDesc(skill, isShort = false) {
  if (!skill) return '';
  if (descLang === 'orj') {
    return isShort ? (skill.shortOrj || skill.descriptionOrj) : (skill.descriptionOrj || skill.description);
  }
  if (descLang === 'en') {
    return isShort ? (skill.shortEn || skill.descriptionEn) : (skill.descriptionEn || skill.description);
  }
  return isShort ? (skill.shortTr || skill.descriptionTr) : (skill.descriptionTr || skill.description);
}

function updateLangUI() {
  langLabel.textContent = descLang.toUpperCase();
  if (btnModalLang) {
    const nextMap = { tr: 'EN', en: 'ORJ', orj: 'TR' };
    btnModalLang.textContent = `🌐 ${descLang.toUpperCase()} → ${nextMap[descLang]}`;
  }

  // Update HUD & static UI labels
  const searchBtnText = btnOpenSearch?.childNodes[0];
  if (searchBtnText && searchBtnText.nodeType === Node.TEXT_NODE) {
    searchBtnText.textContent = `🔍 ${tUI('searchBtn')} `;
  }
  const refreshSpan = btnRefresh?.querySelector('span:last-child');
  if (refreshSpan) refreshSpan.textContent = tUI('refreshBtn');
  const listLabel = btnToggleList?.querySelector('.btn-label');
  if (listLabel) listLabel.textContent = tUI('listBtn');

  // Update 3D Wall Wing Signs
  if (wingSignMeshes.left) updateWingSignTexture(wingSignMeshes.left, tUI('wingLeft'));
  if (wingSignMeshes.right) updateWingSignTexture(wingSignMeshes.right, tUI('wingRight'));

  // Update Legend
  const legendItems = document.querySelectorAll('.legend-bar .legend-item span:last-child');
  if (legendItems.length >= 3) {
    legendItems[0].innerHTML = tUI('legendAuto');
    legendItems[1].innerHTML = tUI('legendHybrid');
    legendItems[2].innerHTML = tUI('legendCommand');
  }

  // Update Drawer & Modal headings
  const drawerH2 = document.querySelector('.drawer-title-row h2');
  if (drawerH2) drawerH2.textContent = tUI('drawerTitle');
  if (skillSearch) skillSearch.placeholder = tUI('searchPlaceholder');
  const pills = document.querySelectorAll('#activation-filters .pill');
  if (pills.length >= 4) {
    pills[0].textContent = tUI('filterAll');
    pills[1].textContent = tUI('filterAuto');
    pills[2].textContent = tUI('filterHybrid');
    pills[3].textContent = tUI('filterCommand');
  }
  const srcLabel = document.querySelector('.source-filter-row label');
  if (srcLabel) srcLabel.textContent = tUI('sourceLabel');

  const tooltipHintEl = document.querySelector('.tooltip-hint');
  if (tooltipHintEl) tooltipHintEl.textContent = tUI('tooltipHint');

  const tagsHelpEl = document.querySelector('.tags-help');
  if (tagsHelpEl) tagsHelpEl.textContent = tUI('tagsHelp');
  if (inputNewTag) inputNewTag.placeholder = tUI('tagPlaceholder');
  if (btnAddTag) btnAddTag.textContent = tUI('tagAdd');
  if (btnToggleTags && modalTagsPanel) {
    btnToggleTags.textContent = modalTagsPanel.classList.contains('hidden') ? tUI('tagsShow') : tUI('tagsHide');
  }
  if (btnLocateOnShelf) btnLocateOnShelf.textContent = tUI('locateModalBtn');
  if (btnCloseModalBottom) btnCloseModalBottom.textContent = tUI('closeBtn');
  if (btnCopyPath) btnCopyPath.textContent = tUI('copyBtn');

  if (skillStats) {
    skillCountBadge.textContent = `${skillStats.total} ${tUI('countSuffix')}`;
    const now = new Date(skillStats.scannedAt);
    lastRefreshTime.textContent = `${tUI('updatedPrefix')}: ${now.toLocaleTimeString(
      descLang === 'tr' ? 'tr-TR' : 'en-US',
      { hour: '2-digit', minute: '2-digit', second: '2-digit' }
    )}`;
  }

  if (hoveredBook) {
    tooltipBadge.textContent = getActivationLabel(hoveredBook.userData.skill.activationType);
    tooltipDesc.textContent = getSkillDesc(hoveredBook.userData.skill, true);
  }
  if (currentModalSkill) {
    modalActBadge.textContent = getActivationLabel(currentModalSkill.activationType);
    modalDescription.textContent = getSkillDesc(currentModalSkill, false);
  }
  renderSkillList();
  if (spotlightInput && spotlightInput.value.trim()) {
    runSpotlightSearch(spotlightInput.value);
  }
}

// Book meshes for raycasting & lookup
const bookMeshes = [];
const bookBySkillId = new Map();
const colliders = []; // { minX, maxX, minZ, maxZ }

// ============================================================================
// ACTIVATION HELPERS
// ============================================================================
const ACTIVATION_LABELS = {
  auto: 'OTOMATİK AKTİF',
  hybrid: 'HİBRİT (KOMUT + OTO)',
  command: 'KOMUTLA AKTİVE',
};

const ACTIVATION_COLORS = {
  auto: { base: 0xb45309, emissive: 0xd97706, spineHex: '#92400e', bandHex: '#fde047' },
  hybrid: { base: 0x0369a1, emissive: 0x0284c7, spineHex: '#075985', bandHex: '#7dd3fc' },
  command: { base: 0x6b21a8, emissive: 0x9333ea, spineHex: '#581c87', bandHex: '#e9d5ff' },
};

// ============================================================================
// THREE.JS SCENE SETUP
// ============================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x38bdf8);
scene.fog = new THREE.FogExp2(0x1f2233, 0.011);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 80);
camera.position.set(0, 1.65, 5.8);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

// Group that holds dynamic skill books & dynamic room extensions
const dynamicBooksGroup = new THREE.Group();
scene.add(dynamicBooksGroup);
const dynamicRoomGroup = new THREE.Group();
scene.add(dynamicRoomGroup);

// ============================================================================
// PROCEDURAL TEXTURES (NO EXTERNAL ASSETS NEEDED)
// ============================================================================
function createFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#141016';
  ctx.fillRect(0, 0, 512, 512);

  // Checkerboard flagstones
  const tile = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const dark = (x + y) % 2 === 0;
      ctx.fillStyle = dark ? '#120e14' : '#1b151c';
      ctx.fillRect(x * tile + 2, y * tile + 2, tile - 4, tile - 4);

      // Subtle gold rune border
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.14)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x * tile + 6, y * tile + 6, tile - 12, tile - 12);
    }
  }

  // Subtle noise speckles
  for (let i = 0; i < 1600; i++) {
    const nx = Math.random() * 512;
    const ny = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(nx, ny, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMahoganyTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#472518';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(28, 12, 7, 0.35)' : 'rgba(98, 52, 32, 0.3)';
    ctx.fillRect(0, Math.random() * 256, 256, 1 + Math.random() * 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStoneTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b1822';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 6;
  const rh = 256 / rows;
  ctx.strokeStyle = '#0d0b12';
  ctx.lineWidth = 2;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();

    const offset = (r % 2) * 32;
    for (let x = offset; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rh);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowSpriteTexture(innerColor, outerColor) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, outerColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBookSpineTexture(activationType, title) {
  const palette = ACTIVATION_COLORS[activationType] || ACTIVATION_COLORS.auto;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Leather base
  ctx.fillStyle = palette.spineHex;
  ctx.fillRect(0, 0, 64, 256);

  // Subtle vertical shading for rounded spine feel
  const shade = ctx.createLinearGradient(0, 0, 64, 0);
  shade.addColorStop(0, 'rgba(0,0,0,0.45)');
  shade.addColorStop(0.3, 'rgba(255,255,255,0.08)');
  shade.addColorStop(0.7, 'rgba(255,255,255,0.04)');
  shade.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 64, 256);

  // Gilded spine bands
  ctx.fillStyle = palette.bandHex;
  [24, 34, 218, 228].forEach((y) => ctx.fillRect(4, y, 56, 4));

  // Center arcane diamond emblem
  ctx.save();
  ctx.translate(32, 128);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = palette.bandHex;
  ctx.lineWidth = 2;
  ctx.strokeRect(-9, -9, 18, 18);
  ctx.restore();

  // Vertical short label on spine
  ctx.save();
  ctx.translate(32, 128);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = 'rgba(255, 250, 232, 0.96)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const shortName = title.length > 16 ? title.slice(0, 15) + '…' : title;
  ctx.fillText(shortName, 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// BUILD GRAND HOGWARTS ARCHITECTURE
// ============================================================================
const floorTex = createFloorTexture();
const mahoganyTex = createMahoganyTexture();
const stoneTex = createStoneTexture();
const flameTex = createGlowSpriteTexture('rgba(255,245,190,1)', 'rgba(255,140,20,0.45)');
const dustTex = createGlowSpriteTexture('rgba(255,230,140,0.9)', 'rgba(255,190,60,0.15)');

const mahoganyMat = new THREE.MeshStandardMaterial({
  map: mahoganyTex,
  roughness: 0.55,
  metalness: 0.08,
});

const goldTrimMat = new THREE.MeshStandardMaterial({
  color: 0xd4af37,
  roughness: 0.3,
  metalness: 0.85,
  emissive: 0x3a2805,
  emissiveIntensity: 0.35,
});

const stoneMat = new THREE.MeshStandardMaterial({
  map: stoneTex,
  roughness: 0.85,
  metalness: 0.05,
});

const pageMat = new THREE.MeshStandardMaterial({
  color: 0xe6d6b3,
  roughness: 0.9,
});

// Floor (Cozy 14m x 16m study)
const floorGeo = new THREE.PlaneGeometry(14, 16);
const floorMat = new THREE.MeshStandardMaterial({
  map: floorTex,
  roughness: 0.42,
  metalness: 0.15,
});
floorTex.repeat.set(4, 5);
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Runner carpet down the center aisle
const carpetGeo = new THREE.PlaneGeometry(2.6, 13);
const carpetMat = new THREE.MeshStandardMaterial({
  color: 0x3b0d14,
  roughness: 0.92,
});
const carpet = new THREE.Mesh(carpetGeo, carpetMat);
carpet.rotation.x = -Math.PI / 2;
carpet.position.set(0, 0.01, 0);
carpet.receiveShadow = true;
scene.add(carpet);

// Gold border strips on carpet
[-1.25, 1.25].forEach((x) => {
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 13), goldTrimMat);
  strip.rotation.x = -Math.PI / 2;
  strip.position.set(x, 0.014, 0);
  scene.add(strip);
});

// Outer Walls (Cozy Room)
function addWall(x, z, w, d, h = 6.8) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
  mesh.position.set(x, h / 2, z);
  mesh.receiveShadow = true;
  scene.add(mesh);
  colliders.push({
    minX: x - w / 2 - 0.35,
    maxX: x + w / 2 + 0.35,
    minZ: z - d / 2 - 0.35,
    maxZ: z + d / 2 + 0.35,
  });
}
// Outer Walls (Left, Right fixed; Back has windows; Front +Z wall & Roof scale dynamically)
function addStaticWall(x, z, w, d, h = 6.8) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
  mesh.position.set(x, h / 2, z);
  mesh.receiveShadow = true;
  scene.add(mesh);
  colliders.push({
    minX: x - w / 2 - 0.35,
    maxX: x + w / 2 + 0.35,
    minZ: z - d / 2 - 0.35,
    maxZ: z + d / 2 + 0.35,
  });
}
addStaticWall(-6.8, 0, 0.7, 48);
addStaticWall(6.8, 0, 0.7, 48);

// Back Wall (z = -7.8) with 2 Grand Gothic Windows looking out to Sunny Hogwarts Grounds
// Collider across the whole back wall
colliders.push({ minX: -7.2, maxX: 7.2, minZ: -8.25, maxZ: -7.35 });
// Lower stone sill
const backSill = new THREE.Mesh(new THREE.BoxGeometry(14.4, 1.15, 0.7), stoneMat);
backSill.position.set(0, 0.575, -7.8);
scene.add(backSill);
// Upper stone header
const backHeader = new THREE.Mesh(new THREE.BoxGeometry(14.4, 1.6, 0.7), stoneMat);
backHeader.position.set(0, 6.0, -7.8);
scene.add(backHeader);
// Stone piers (left, center, right)
[-5.6, 0, 5.6].forEach((px, i) => {
  const pw = i === 1 ? 1.1 : 3.2;
  const pier = new THREE.Mesh(new THREE.BoxGeometry(pw, 4.1, 0.7), stoneMat);
  pier.position.set(px, 3.2, -7.8);
  scene.add(pier);
});
// Window mullions & gold frames for the 2 big openings (x = -2.25 and x = +2.25)
[-2.25, 2.25].forEach((wx) => {
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a1d17, roughness: 0.5, metalness: 0.4 });
  // Vertical & horizontal muntin bars
  [-0.75, 0.75].forEach((ox) => {
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.1, 0.12), frameMat);
    vBar.position.set(wx + ox, 3.2, -7.8);
    scene.add(vBar);
  });
  [2.3, 3.7].forEach((hy) => {
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 0.12), frameMat);
    hBar.position.set(wx, hy, -7.8);
    scene.add(hBar);
  });
  // Subtle sunlit glass sheen
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.35, 4.05),
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
    })
  );
  glass.position.set(wx, 3.2, -7.8);
  scene.add(glass);
});

// ============================================================================
// OUTSIDE HOGWARTS GROUNDS: SUNNY BLUE SKY, FOREST HILLS & DISTANT CASTLE
// ============================================================================
function createSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#0284c7');
  grad.addColorStop(0.5, '#38bdf8');
  grad.addColorStop(0.82, '#bae6fd');
  grad.addColorStop(1, '#fef9c3');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft fluffy clouds
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  [
    [120, 210, 68, 22],
    [165, 200, 52, 26],
    [350, 175, 80, 24],
    [395, 168, 56, 28],
    [250, 260, 64, 18],
  ].forEach(([cx, cy, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const skyBackdrop = new THREE.Mesh(
  new THREE.PlaneGeometry(80, 40),
  new THREE.MeshBasicMaterial({ map: createSkyTexture(), fog: false })
);
skyBackdrop.position.set(0, 11, -46);
scene.add(skyBackdrop);

// Glowing Sun outside window
const sunDisc = new THREE.Mesh(
  new THREE.CircleGeometry(2.4, 32),
  new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false })
);
sunDisc.position.set(8.5, 13.5, -44);
scene.add(sunDisc);

// Sunny Green Highland Lawn & Rolling Hills
const lawnMat = new THREE.MeshStandardMaterial({ color: 0x2d6a32, roughness: 0.9, fog: false });
const lawn = new THREE.Mesh(new THREE.PlaneGeometry(85, 45), lawnMat);
lawn.rotation.x = -Math.PI / 2;
lawn.position.set(0, -0.3, -28);
scene.add(lawn);

const hillMat1 = new THREE.MeshStandardMaterial({ color: 0x235c2a, roughness: 0.95, fog: false });
const hillMat2 = new THREE.MeshStandardMaterial({ color: 0x1b4721, roughness: 0.95, fog: false });
[
  [-12, -1.2, -25, 16],
  [11, -1.0, -27, 18],
  [0, -1.8, -36, 24],
].forEach(([hx, hy, hz, r], idx) => {
  const hill = new THREE.Mesh(
    new THREE.SphereGeometry(r, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    idx === 2 ? hillMat2 : hillMat1
  );
  hill.scale.set(1.4, 0.38, 0.8);
  hill.position.set(hx, hy, hz);
  scene.add(hill);
});

// Pine Forest Trees outside the windows
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.9, fog: false });
const pineMat1 = new THREE.MeshStandardMaterial({ color: 0x1e5628, roughness: 0.85, fog: false });
const pineMat2 = new THREE.MeshStandardMaterial({ color: 0x2a6f35, roughness: 0.85, fog: false });

for (let i = 0; i < 42; i++) {
  const tx = -22 + (i * 1.13) + Math.sin(i * 3.1) * 1.4;
  const tz = -12 - ((i * 7) % 19);
  const treeScale = 0.85 + ((i * 13) % 7) * 0.14;

  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.4, 6), trunkMat);
  trunk.position.y = 0.7;
  tree.add(trunk);

  const pMat = i % 2 === 0 ? pineMat1 : pineMat2;
  [
    [1.2, 2.2, 1.8],
    [0.95, 1.9, 3.0],
    [0.68, 1.5, 4.0],
  ].forEach(([rad, h, y]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), pMat);
    cone.position.y = y;
    tree.add(cone);
  });

  tree.scale.setScalar(treeScale);
  tree.position.set(tx, -0.3, tz);
  scene.add(tree);
}

// Distant Hogwarts Castle Silhouette on the far hill
const castleGroup = new THREE.Group();
const castleStone = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85, fog: false });
const castleRoof = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7, fog: false });
[
  [-3.2, 3.5, 1.0, 5.5],
  [-1.2, 5.0, 1.3, 8.0],
  [0.8, 4.2, 1.8, 6.2],
  [2.8, 3.8, 1.1, 6.5],
].forEach(([cx, h, r, roofH]) => {
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 10), castleStone);
  tower.position.set(cx, h / 2, 0);
  castleGroup.add(tower);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(r * 1.2, roofH * 0.45, 10), castleRoof);
  spire.position.set(cx, h + roofH * 0.22, 0);
  castleGroup.add(spire);
});
castleGroup.position.set(1.5, 2.2, -37);
scene.add(castleGroup);

// Gothic Stone Pillars & Vaulted Ribs (End pillars only — middle pillars removed for clear shelf view)
const pillarPositions = [];
for (const z of [-5, 5]) {
  pillarPositions.push([-3.3, z], [3.3, z]);
}

pillarPositions.forEach(([px, pz]) => {
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 5.6, 0.48), stoneMat);
  pillar.position.set(px, 2.8, pz);
  pillar.castShadow = true;
  pillar.receiveShadow = true;
  scene.add(pillar);

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.32, 0.68), stoneMat);
  base.position.set(px, 0.16, pz);
  scene.add(base);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.26, 0.72), goldTrimMat);
  cap.position.set(px, 5.55, pz);
  scene.add(cap);

  // Wall sconce torch on inner face
  const dir = px < 0 ? 1 : -1;
  const flame = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  flame.position.set(px + dir * 0.38, 2.25, pz);
  flame.scale.set(0.48, 0.64, 1);
  scene.add(flame);

  colliders.push({
    minX: px - 0.48,
    maxX: px + 0.48,
    minZ: pz - 0.48,
    maxZ: pz + 0.48,
  });
});

// Vaulted Gothic Arches across the Nave
for (let z = -5; z <= 5; z += 5) {
  const archGeo = new THREE.TorusGeometry(3.3, 0.14, 8, 24, Math.PI);
  const arch = new THREE.Mesh(archGeo, stoneMat);
  arch.position.set(0, 5.45, z);
  scene.add(arch);
}

// Grand Golden & Crystal Chandelier (Şandalier)
const chandelierGroup = new THREE.Group();
chandelierGroup.position.set(0, 10.6, 0);

const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.2, 8), goldTrimMat);
chain.position.y = -2.1;
chandelierGroup.add(chain);

const chandHub = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), goldTrimMat);
chandHub.position.y = -4.25;
chandelierGroup.add(chandHub);

// Two concentric golden rings with candles & crystal drops
[
  { r: 1.35, y: -4.2, count: 10 },
  { r: 0.72, y: -3.55, count: 6 },
].forEach((tier) => {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(tier.r, 0.045, 10, 36), goldTrimMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = tier.y;
  chandelierGroup.add(ring);

  for (let i = 0; i < tier.count; i++) {
    const a = (i / tier.count) * Math.PI * 2;
    const cx = Math.cos(a) * tier.r;
    const cz = Math.sin(a) * tier.r;

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.24, 6), goldTrimMat);
    arm.position.set(cx, tier.y + 0.12, cz);
    chandelierGroup.add(arm);

    const f = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    f.position.set(cx, tier.y + 0.34, cz);
    f.scale.set(0.32, 0.42, 1);
    chandelierGroup.add(f);

    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.08, 0),
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.6,
        roughness: 0.1,
        metalness: 0.3,
      })
    );
    crystal.scale.set(0.7, 1.6, 0.7);
    crystal.position.set(cx, tier.y - 0.18, cz);
    chandelierGroup.add(crystal);
  }
});

const chandLight = new THREE.PointLight(0xffcf70, 26, 20, 1.3);
chandLight.position.y = -4.1;
chandelierGroup.add(chandLight);
scene.add(chandelierGroup);

// Lighting (Brighter, sunlit Hogwarts study feel)
const ambientLight = new THREE.AmbientLight(0x6b6280, 1.9);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x4a3426, 1.55);
scene.add(hemiLight);

// Golden Sunlight streaming through the back windows
const sunLight = new THREE.DirectionalLight(0xfff3d1, 2.6);
sunLight.position.set(6, 10, -24);
scene.add(sunLight);

// Warm Cozy Room Lights
const naveLightPositions = [
  [0, 4.2, -3.5],
  [0, 4.2, 3.5],
  [-3.8, 3.4, 0],
  [3.8, 3.4, 0],
];
const candleLights = [];
naveLightPositions.forEach(([lx, ly, lz]) => {
  const pl = new THREE.PointLight(0xffb85c, 18, 16, 1.4);
  pl.position.set(lx, ly, lz);
  scene.add(pl);
  candleLights.push({ light: pl, baseIntensity: 18, phase: Math.random() * Math.PI * 2 });
});

// Central Arcane Lectern & Floating Golden Astrolabe
const lecternGroup = new THREE.Group();
lecternGroup.position.set(0, 0, -0.5);
const lecternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 1.0, 8), mahoganyMat);
lecternBase.position.y = 0.5;
lecternGroup.add(lecternBase);

const lecternRim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.035, 8, 24), goldTrimMat);
lecternRim.rotation.x = Math.PI / 2;
lecternRim.position.y = 1.0;
lecternGroup.add(lecternRim);

const orreryRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 8, 32), goldTrimMat);
orreryRing1.position.y = 1.62;
lecternGroup.add(orreryRing1);

const orreryRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.016, 8, 32), goldTrimMat);
orreryRing2.position.y = 1.62;
lecternGroup.add(orreryRing2);

const orreryCore = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.09, 0),
  new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 2.2,
    roughness: 0.1,
  })
);
orreryCore.position.y = 1.62;
lecternGroup.add(orreryCore);
scene.add(lecternGroup);

colliders.push({ minX: -0.8, maxX: 0.8, minZ: -1.3, maxZ: 0.3 });

// Floating Enchanted Candles
const floatingCandles = [];
const candleGeo = new THREE.CylinderGeometry(0.04, 0.045, 0.36, 8);
const candleMat = new THREE.MeshStandardMaterial({ color: 0xfaf0d7, roughness: 0.7 });

for (let i = 0; i < 18; i++) {
  const cx = (Math.random() - 0.5) * 10;
  const cy = 3.2 + Math.random() * 2.0;
  const cz = (Math.random() - 0.5) * 12;

  const cMesh = new THREE.Mesh(candleGeo, candleMat);
  cMesh.position.set(cx, cy, cz);
  scene.add(cMesh);

  const fSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  fSprite.position.set(cx, cy + 0.26, cz);
  fSprite.scale.set(0.32, 0.42, 1);
  scene.add(fSprite);

  floatingCandles.push({
    mesh: cMesh,
    flame: fSprite,
    baseY: cy,
    speed: 0.7 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
  });
}

// Drifting Golden Dust Motes
const dustCount = 180;
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  dustPos[i * 3] = (Math.random() - 0.5) * 12;
  dustPos[i * 3 + 1] = 0.4 + Math.random() * 5.2;
  dustPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({
  map: dustTex,
  size: 0.14,
  transparent: true,
  opacity: 0.65,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const dustMotes = new THREE.Points(dustGeo, dustMat);
scene.add(dustMotes);

const SHELF_WIDTH = 4.6;
const SHELF_DEPTH = 0.56;
const SHELF_HEIGHT = 2.18;
const TIER_Y = [0.36, 0.96, 1.56]; // 3 comfortable tiers (45 books per bay)

const frequentSlots = [];
const archiveSlots = [];
const dynamicColliders = []; // Rebuilt whenever room/shelves scale

function updateWingSignTexture(signMesh, text) {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b110d';
  ctx.fillRect(0, 0, 640, 96);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 628, 84);

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 320, 48);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (signMesh.material.map) signMesh.material.map.dispose();
  signMesh.material.map = tex;
  signMesh.material.needsUpdate = true;
}

function createWingSign(text, x, y, z, rotY, targetGroup = dynamicRoomGroup) {
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.48),
    new THREE.MeshBasicMaterial({ map: null })
  );
  updateWingSignTexture(sign, text);
  sign.position.set(x, y, z);
  sign.rotation.y = rotY;
  targetGroup.add(sign);
  return sign;
}

function addBookcaseMesh(x, z, rotY, faceX, faceZ, wing) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  const back = new THREE.Mesh(new THREE.BoxGeometry(SHELF_WIDTH, SHELF_HEIGHT, 0.08), mahoganyMat);
  back.position.set(0, SHELF_HEIGHT / 2, -SHELF_DEPTH / 2 + 0.04);
  back.castShadow = true;
  back.receiveShadow = true;
  group.add(back);

  [-SHELF_WIDTH / 2, SHELF_WIDTH / 2].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.14, SHELF_HEIGHT, SHELF_DEPTH), mahoganyMat);
    side.position.set(sx, SHELF_HEIGHT / 2, 0);
    side.castShadow = true;
    group.add(side);
  });

  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(SHELF_WIDTH + 0.24, 0.14, SHELF_DEPTH + 0.1),
    mahoganyMat
  );
  cornice.position.y = SHELF_HEIGHT + 0.04;
  group.add(cornice);

  const goldCrown = new THREE.Mesh(
    new THREE.BoxGeometry(SHELF_WIDTH + 0.16, 0.045, SHELF_DEPTH + 0.06),
    goldTrimMat
  );
  goldCrown.position.y = SHELF_HEIGHT - 0.05;
  group.add(goldCrown);

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(SHELF_WIDTH + 0.16, 0.3, SHELF_DEPTH + 0.06),
    mahoganyMat
  );
  plinth.position.y = 0.15;
  group.add(plinth);

  TIER_Y.forEach((ty) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(SHELF_WIDTH, 0.055, SHELF_DEPTH), mahoganyMat);
    plank.position.y = ty;
    plank.receiveShadow = true;
    group.add(plank);
  });

  dynamicRoomGroup.add(group);

  const isZAligned = Math.abs(faceX) > 0;
  dynamicColliders.push({
    minX: x - (isZAligned ? SHELF_DEPTH : SHELF_WIDTH) / 2 - 0.38,
    maxX: x + (isZAligned ? SHELF_DEPTH : SHELF_WIDTH) / 2 + 0.38,
    minZ: z - (isZAligned ? SHELF_WIDTH : SHELF_DEPTH) / 2 - 0.38,
    maxZ: z + (isZAligned ? SHELF_WIDTH : SHELF_DEPTH) / 2 + 0.38,
  });

  const targetList = wing === 'frequent' ? frequentSlots : archiveSlots;
  TIER_Y.forEach((ty) => {
    const booksPerRow = 15;
    const startOffset = -SHELF_WIDTH / 2 + 0.28;
    const step = (SHELF_WIDTH - 0.56) / (booksPerRow - 1);
    for (let i = 0; i < booksPerRow; i++) {
      const off = startOffset + i * step;
      if (isZAligned) {
        targetList.push({ x: x + faceX * 0.06, y: ty + 0.03, z: z + off, faceX, faceZ: 0 });
      } else {
        targetList.push({ x: x + off, y: ty + 0.03, z: z + faceZ * 0.06, faceX: 0, faceZ });
      }
    }
  });
}

function buildPyramidRoof(frontZ) {
  const backZ = -7.8;
  const centerZ = (backZ + frontZ) / 2;
  const lengthZ = frontZ - backZ + 0.4;
  const widthX = 14.2;
  const wallTopY = 6.75;
  const peakY = 11.2;

  const roofMat = new THREE.MeshStandardMaterial({
    map: mahoganyTex,
    color: 0x3b2218,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });

  // 4-sided high pyramid / hipped roof geometry
  const geom = new THREE.BufferGeometry();
  const hw = widthX / 2;
  const hz = lengthZ / 2;
  const verts = new Float32Array([
    // Left slope
    -hw, wallTopY, centerZ - hz,  -hw, wallTopY, centerZ + hz,  0, peakY, centerZ,
    // Right slope
    hw, wallTopY, centerZ + hz,   hw, wallTopY, centerZ - hz,   0, peakY, centerZ,
    // Back slope (above windows)
    hw, wallTopY, centerZ - hz,   -hw, wallTopY, centerZ - hz,  0, peakY, centerZ,
    // Front slope (opposite windows)
    -hw, wallTopY, centerZ + hz,  hw, wallTopY, centerZ + hz,   0, peakY, centerZ,
  ]);
  geom.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geom.computeVertexNormals();
  const roofMesh = new THREE.Mesh(geom, roofMat);
  dynamicRoomGroup.add(roofMesh);

  // Diagonal timber hip beams from 4 corners to peak
  [
    [-hw, centerZ - hz],
    [hw, centerZ - hz],
    [-hw, centerZ + hz],
    [hw, centerZ + hz],
  ].forEach(([cx, cz]) => {
    const start = new THREE.Vector3(cx, wallTopY, cz);
    const end = new THREE.Vector3(0, peakY, centerZ);
    const dist = start.distanceTo(end);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.22, dist, 0.22), goldTrimMat);
    beam.position.copy(start).lerp(end, 0.5);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
    dynamicRoomGroup.add(beam);
  });

  chandelierGroup.position.set(0, peakY - 0.4, centerZ);
}

function rebuildDynamicRoomAndShelves(skillCount) {
  while (dynamicRoomGroup.children.length > 0) {
    dynamicRoomGroup.remove(dynamicRoomGroup.children[0]);
  }
  frequentSlots.length = 0;
  archiveSlots.length = 0;
  dynamicColliders.length = 0;

  // Base 4 side bays = 180 books. If >180, add 1 shelf opposite window (+45 = 225).
  // If >225, expand room depth (+Z) in 5.2m steps and add extra side bay pairs!
  const extraPairs = skillCount > 225 ? Math.ceil((skillCount - 225) / 90) : 0;
  const frontZ = 7.8 + extraPairs * 5.2;

  // Front wall (opposite the sunny windows)
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(14.4, 6.8, 0.7), stoneMat);
  frontWall.position.set(0, 3.4, frontZ);
  frontWall.receiveShadow = true;
  dynamicRoomGroup.add(frontWall);
  dynamicColliders.push({ minX: -7.2, maxX: 7.2, minZ: frontZ - 0.75, maxZ: frontZ + 0.75 });

  // Pyramid Roof & Chandelier centered in room
  buildPyramidRoof(frontZ);

  // Wing signs (switch dynamically with TR / EN)
  wingSignMeshes.left = createWingSign(tUI('wingLeft'), -5.55, 2.62, 0, Math.PI / 2);
  wingSignMeshes.right = createWingSign(tUI('wingRight'), 5.55, 2.62, 0, -Math.PI / 2);

  // Base 2 pairs + any extra pairs
  const totalPairs = 2 + extraPairs;
  for (let p = 0; p < totalPairs; p++) {
    const bz = -2.6 + p * 5.2;
    addBookcaseMesh(-5.6, bz, Math.PI / 2, 1, 0, 'frequent');
    addBookcaseMesh(5.6, bz, -Math.PI / 2, -1, 0, 'archive');
  }

  // If >180 skills, add a bookcase on the wall opposite the window (z = frontZ - 0.75, facing -Z)
  if (skillCount > 180) {
    addBookcaseMesh(0, frontZ - 0.78, Math.PI, 0, -1, 'archive');
  }
}

rebuildDynamicRoomAndShelves(150);

function populateSkillBooks(skills) {
  rebuildDynamicRoomAndShelves(skills.length);

  while (dynamicBooksGroup.children.length > 0) {
    dynamicBooksGroup.remove(dynamicBooksGroup.children[0]);
  }
  bookMeshes.length = 0;
  bookBySkillId.clear();

  let freqIdx = 0;
  let archIdx = 0;

  skills.forEach((skill, idx) => {
    let slot;
    if (skill.wing === 'frequent' && freqIdx < frequentSlots.length) {
      slot = frequentSlots[freqIdx++];
    } else if (archIdx < archiveSlots.length) {
      slot = archiveSlots[archIdx++];
    } else if (freqIdx < frequentSlots.length) {
      slot = frequentSlots[freqIdx++];
    } else {
      return;
    }

    const h = 0.42 + ((idx * 37) % 12) * 0.01;
    const thickness = 0.11 + ((idx * 19) % 5) * 0.012;
    const depth = 0.26 + ((idx * 13) % 4) * 0.015;

    const palette = ACTIVATION_COLORS[skill.activationType] || ACTIVATION_COLORS.auto;
    const spineTex = createBookSpineTexture(skill.activationType, skill.name);

    const coverMat = new THREE.MeshStandardMaterial({
      color: palette.base,
      roughness: 0.55,
      metalness: 0.15,
      emissive: palette.emissive,
      emissiveIntensity: 0.18,
    });

    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTex,
      roughness: 0.45,
      metalness: 0.2,
      emissive: palette.emissive,
      emissiveIntensity: 0.24,
    });

    const isZAligned = Math.abs(slot.faceX) > 0;
    const materials = isZAligned
      ? [
          slot.faceX === 1 ? spineMat : pageMat,
          slot.faceX === -1 ? spineMat : pageMat,
          pageMat,
          coverMat,
          coverMat,
          coverMat,
        ]
      : [
          coverMat,
          coverMat,
          pageMat,
          coverMat,
          slot.faceZ === 1 ? spineMat : pageMat,
          slot.faceZ === -1 ? spineMat : pageMat,
        ];

    const geo = isZAligned
      ? new THREE.BoxGeometry(depth, h, thickness)
      : new THREE.BoxGeometry(thickness, h, depth);
    const book = new THREE.Mesh(geo, materials);

    book.position.set(slot.x, slot.y + h / 2, slot.z);
    if (idx % 7 === 0) {
      if (isZAligned) book.rotation.x = (idx % 2 === 0 ? 1 : -1) * 0.045;
      else book.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.045;
    }

    book.castShadow = true;
    book.userData = {
      skill,
      baseX: slot.x,
      baseZ: slot.z,
      faceX: slot.faceX,
      faceZ: slot.faceZ,
      baseEmissive: 0.24,
      baseColor: palette.base,
      coverMat,
      spineMat,
    };

    dynamicBooksGroup.add(book);
    bookMeshes.push(book);
    bookBySkillId.set(skill.id, book);
  });
}

// ============================================================================
// FIRST-PERSON MOVEMENT & CAMERA CONTROLS
// ============================================================================
let isPointerLocked = false;
let isDragging = false;
let lastMouseX = 0;
let lastMouseY = 0;
let yaw = 0;
let pitch = 0;
const keys = { w: false, a: false, s: false, d: false, shift: false };
let flyTarget = null; // { pos: THREE.Vector3, lookYaw: number, lookPitch: number }

function tryRequestPointerLock() {
  try {
    const res = canvas.requestPointerLock?.();
    if (res && typeof res.catch === 'function') {
      res.catch(() => {});
    }
  } catch {
    // Fallback to drag-look if pointer lock is blocked
  }
}

canvas.addEventListener('mousedown', (e) => {
  if (!isPointerLocked && e.button === 0) {
    isDragging = true;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  }
});

window.addEventListener('mouseup', () => {
  isDragging = false;
});

canvas.addEventListener('click', (e) => {
  if (!tomeModal.classList.contains('hidden')) return;
  if (skillDrawer.classList.contains('open')) return;
  if (!welcomeOverlay.classList.contains('hidden')) return;

  if (isPointerLocked) {
    if (hoveredBook) {
      openTomeModal(hoveredBook.userData.skill);
    }
  } else {
    if (hoveredBook) {
      openTomeModal(hoveredBook.userData.skill);
    } else {
      tryRequestPointerLock();
    }
  }
});

document.addEventListener('pointerlockchange', () => {
  isPointerLocked = document.pointerLockElement === canvas;
});

document.addEventListener('mousemove', (e) => {
  if (isPointerLocked) {
    const sensitivity = 0.0021;
    yaw -= e.movementX * sensitivity;
    pitch -= e.movementY * sensitivity;
    pitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, pitch));
    flyTarget = null;
  } else {
    if (isDragging && welcomeOverlay.classList.contains('hidden') && tomeModal.classList.contains('hidden')) {
      const dx = e.clientX - lastMouseX;
      const dy = e.clientY - lastMouseY;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
      yaw -= dx * 0.003;
      pitch -= dy * 0.003;
      pitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, pitch));
      flyTarget = null;
    }
    mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }
});

window.addEventListener('keydown', (e) => {
  const code = e.code;
  const isTyping =
    document.activeElement === skillSearch ||
    document.activeElement === spotlightInput ||
    document.activeElement === inputNewTag;
  const hasOverlayOpen =
    !tomeModal.classList.contains('hidden') ||
    !welcomeOverlay.classList.contains('hidden') ||
    skillDrawer.classList.contains('open');

  if (code === 'AltLeft' || code === 'AltRight') {
    e.preventDefault();
    if (!hasOverlayOpen && spotlightSearch.classList.contains('hidden')) {
      if (isPointerLocked) {
        document.exitPointerLock?.();
      } else {
        tryRequestPointerLock();
      }
    }
    return;
  }

  if (code === 'Tab') {
    e.preventDefault();
    toggleDrawer();
    return;
  }

  if (code === 'Enter') {
    if (!hasOverlayOpen) {
      e.preventDefault();
      // Toggle spotlight open/closed while keeping the active search filter on the shelves
      toggleSpotlight();
    }
    return;
  }

  if (code === 'Escape') {
    if (!tomeModal.classList.contains('hidden')) {
      closeTomeModal();
    } else if (!spotlightSearch.classList.contains('hidden')) {
      toggleSpotlight(false);
    } else if (skillDrawer.classList.contains('open')) {
      toggleDrawer(false);
    }
    return;
  }
  if (isTyping) return;

  if (code === 'KeyW' || code === 'ArrowUp') keys.w = true;
  if (code === 'KeyS' || code === 'ArrowDown') keys.s = true;
  if (code === 'KeyA' || code === 'ArrowLeft') keys.a = true;
  if (code === 'KeyD' || code === 'ArrowRight') keys.d = true;
  if (code === 'ShiftLeft' || code === 'ShiftRight') keys.shift = true;
});

window.addEventListener('keyup', (e) => {
  const code = e.code;
  if (code === 'KeyW' || code === 'ArrowUp') keys.w = false;
  if (code === 'KeyS' || code === 'ArrowDown') keys.s = false;
  if (code === 'KeyA' || code === 'ArrowLeft') keys.a = false;
  if (code === 'KeyD' || code === 'ArrowRight') keys.d = false;
  if (code === 'ShiftLeft' || code === 'ShiftRight') keys.shift = false;
});

function canMoveTo(nx, nz) {
  for (const c of colliders) {
    if (nx > c.minX && nx < c.maxX && nz > c.minZ && nz < c.maxZ) {
      return false;
    }
  }
  for (const c of dynamicColliders) {
    if (nx > c.minX && nx < c.maxX && nz > c.minZ && nz < c.maxZ) {
      return false;
    }
  }
  return true;
}

// ============================================================================
// RAYCASTING & BOOK HOVER
// ============================================================================
const raycaster = new THREE.Raycaster();
const mouseNDC = new THREE.Vector2(0, 0);

function updateHover() {
  if (!tomeModal.classList.contains('hidden') || !welcomeOverlay.classList.contains('hidden')) {
    setHoveredBook(null);
    return;
  }

  const targetCoords = isPointerLocked ? new THREE.Vector2(0, 0) : mouseNDC;
  raycaster.setFromCamera(targetCoords, camera);
  raycaster.far = 14;

  const hits = raycaster.intersectObjects(bookMeshes, false);
  if (hits.length > 0) {
    setHoveredBook(hits[0].object);
  } else {
    setHoveredBook(null);
  }
}

function setHoveredBook(book) {
  if (hoveredBook === book) return;
  hoveredBook = book;

  if (book) {
    const skill = book.userData.skill;
    reticle.className = `reticle active ${skill.activationType}`;
    tooltipBadge.className = `act-badge ${skill.activationType}`;
    tooltipBadge.textContent = getActivationLabel(skill.activationType);
    tooltipSource.textContent = skill.source;
    tooltipTitle.textContent = skill.name;
    tooltipDesc.textContent = getSkillDesc(skill, true);

    tooltipCommands.innerHTML = '';
    if (skill.commands && skill.commands.length > 0) {
      skill.commands.forEach((cmd) => {
        const span = document.createElement('span');
        span.className = 'cmd-chip';
        span.textContent = cmd;
        tooltipCommands.appendChild(span);
      });
    }
    hoverTooltip.classList.remove('hidden');
  } else {
    reticle.className = 'reticle';
    hoverTooltip.classList.add('hidden');
  }
}

// ============================================================================
// LOCATE / FLY TO BOOK ON SHELF
// ============================================================================
function locateBookOnShelf(skillId) {
  const book = bookBySkillId.get(skillId);
  if (!book) return;

  // Close overlays & release pointer lock if needed
  closeTomeModal();
  toggleDrawer(false);
  welcomeOverlay.classList.add('hidden');

  const { faceX, faceZ } = book.userData;
  const targetPos = new THREE.Vector3(
    book.position.x + (faceX || 0) * 2.0,
    1.65,
    book.position.z + (faceZ || 0) * 2.0
  );

  // Compute yaw & pitch looking straight at the book
  const dx = book.position.x - targetPos.x;
  const dy = book.position.y - targetPos.y;
  const dz = book.position.z - targetPos.z;
  const lookYaw = Math.atan2(-dx, -dz);
  const horiz = Math.sqrt(dx * dx + dz * dz);
  const lookPitch = Math.atan2(dy, horiz);

  flyTarget = { pos: targetPos, lookYaw, lookPitch };
  highlightedBook = book;
  highlightTimer = 4.5;
}

// ============================================================================
// UI: LIST DRAWER & TOME MODAL
// ============================================================================
function toggleDrawer(forceState) {
  const shouldOpen = typeof forceState === 'boolean' ? forceState : !skillDrawer.classList.contains('open');
  if (shouldOpen) {
    if (document.pointerLockElement) document.exitPointerLock();
    skillDrawer.classList.add('open');
    welcomeOverlay.classList.add('hidden');
    setTimeout(() => skillSearch.focus(), 120);
  } else {
    skillDrawer.classList.remove('open');
  }
}

function renderSkillList() {
  const query = skillSearch.value.trim().toLowerCase();
  const filtered = allSkills.filter((s) => {
    if (activeFilter !== 'all' && s.activationType !== activeFilter) return false;
    if (activeSource !== 'all') {
      if (activeSource === 'Plugin') {
        if (!s.source.startsWith('Plugin:')) return false;
      } else if (s.source !== activeSource) {
        return false;
      }
    }
    if (!query) return true;
    return (
      s.name.toLowerCase().includes(query) ||
      s.description.toLowerCase().includes(query) ||
      s.source.toLowerCase().includes(query) ||
      (s.commands && s.commands.some((c) => c.toLowerCase().includes(query)))
    );
  });

  filteredCountEl.textContent = `${filtered.length}`;
  skillListContainer.innerHTML = '';

  const frag = document.createDocumentFragment();
  filtered.forEach((skill) => {
    const card = document.createElement('div');
    card.className = `skill-card ${skill.activationType}`;

    const cmdHtml =
      skill.commands && skill.commands.length > 0
        ? skill.commands.map((c) => `<span class="cmd-chip">${c}</span>`).join('')
        : '';

    card.innerHTML = `
      <div class="skill-card-top">
        <span class="skill-card-name">${escapeHtml(skill.name)}</span>
        <span class="act-badge ${skill.activationType}">${getActivationLabel(skill.activationType)}</span>
      </div>
      <div class="skill-card-desc">${escapeHtml(getSkillDesc(skill, false))}</div>
      <div class="skill-card-footer">
        <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
          <span class="skill-card-source">${escapeHtml(skill.source)}</span>
          ${cmdHtml}
        </div>
        <button class="locate-btn" title="3D">${tUI('locateBtn')}</button>
      </div>
    `;

    card.querySelector('.locate-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      locateBookOnShelf(skill.id);
    });

    card.addEventListener('click', () => openTomeModal(skill));
    frag.appendChild(card);
  });

  skillListContainer.appendChild(frag);
}

function openTomeModal(skill) {
  if (document.pointerLockElement) document.exitPointerLock();
  currentModalSkill = skill;

  // Record usage so frequently opened skills stay in the Left Wing
  fetch('/api/skills/use', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: skill.id }),
  }).catch(() => {});

  modalActBadge.className = `act-badge ${skill.activationType}`;
  modalActBadge.textContent = getActivationLabel(skill.activationType);
  modalSourceBadge.textContent = skill.source;
  modalTitle.textContent = skill.name;
  modalDescription.textContent = getSkillDesc(skill, false);
  modalFilepath.textContent = skill.filePath;
  modalContent.textContent = skill.bodyPreview || '(İçerik boş)';

  modalCommands.innerHTML = '';
  if (skill.commands && skill.commands.length > 0) {
    skill.commands.forEach((cmd) => {
      const chip = document.createElement('span');
      chip.className = 'cmd-chip';
      chip.textContent = `${cmd} (Kopyala)`;
      chip.addEventListener('click', () => {
        navigator.clipboard?.writeText(cmd);
        chip.textContent = `${cmd} ✓`;
        setTimeout(() => (chip.textContent = `${cmd} (Kopyala)`), 1200);
      });
      modalCommands.appendChild(chip);
    });
  }

  tomeModal.classList.remove('hidden');
  renderModalTags(skill);
}

function renderModalTags(skill) {
  if (!modalTagsList || !skill) return;
  modalTagsList.innerHTML = '';
  const disabledSet = new Set((skill.disabledTags || []).map((t) => t.toLowerCase()));
  const customSet = new Set((skill.customTags || []).map((t) => t.toLowerCase()));
  const allShown = Array.from(new Set([...(skill.autoTags || []), ...(skill.customTags || [])]));

  allShown.forEach((tag) => {
    const lower = tag.toLowerCase();
    const isDisabled = disabledSet.has(lower);
    const isCustom = customSet.has(lower);

    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `tag-pill${isCustom ? ' custom' : ''}${isDisabled ? ' disabled' : ''}`;
    pill.title = isDisabled ? 'Tıkla: Tagı tekrar aç' : 'Tıkla: Tagı söndür (aramada çıkmasın)';
    pill.innerHTML = `<span>${escapeHtml(tag)}</span>${isCustom ? '<span class="tag-remove-x" title="Özel tagı sil">✕</span>' : ''}`;

    pill.addEventListener('click', async (e) => {
      if (e.target.classList.contains('tag-remove-x')) {
        await sendTagUpdate(skill, 'remove', tag);
      } else {
        await sendTagUpdate(skill, 'toggle', tag);
      }
    });
    modalTagsList.appendChild(pill);
  });
}

async function sendTagUpdate(skill, action, tag) {
  try {
    const res = await fetch('/api/skills/tags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: skill.id, action, tag }),
    });
    const data = await res.json();
    if (data.ok && data.entry) {
      skill.disabledTags = data.entry.disabled || [];
      skill.customTags = data.entry.custom || [];
      const dis = new Set(skill.disabledTags.map((t) => t.toLowerCase()));
      skill.activeTags = Array.from(
        new Set([...(skill.autoTags || []).filter((t) => !dis.has(t.toLowerCase())), ...skill.customTags])
      );
      renderModalTags(skill);
      if (spotlightInput && spotlightInput.value.trim()) {
        runSpotlightSearch(spotlightInput.value);
      }
    }
  } catch {
    // ignore
  }
}

btnToggleTags.addEventListener('click', () => {
  const isHidden = modalTagsPanel.classList.toggle('hidden');
  btnToggleTags.textContent = isHidden ? '🏷️ Tagleri Göster' : '🏷️ Tagleri Gizle';
});

btnAddTag.addEventListener('click', async () => {
  if (!currentModalSkill) return;
  const val = inputNewTag.value.trim();
  if (!val) return;
  await sendTagUpdate(currentModalSkill, 'add', val);
  inputNewTag.value = '';
});

inputNewTag.addEventListener('keydown', async (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    btnAddTag.click();
  }
});

function closeTomeModal() {
  tomeModal.classList.add('hidden');
  currentModalSkill = null;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Event Listeners
btnEnterLibrary.addEventListener('click', () => {
  welcomeOverlay.classList.add('hidden');
  tryRequestPointerLock();
});

btnOpenListWelcome.addEventListener('click', () => {
  welcomeOverlay.classList.add('hidden');
  toggleDrawer(true);
});

btnToggleList.addEventListener('click', () => toggleDrawer());
btnCloseDrawer.addEventListener('click', () => toggleDrawer(false));

tomeBackdrop.addEventListener('click', closeTomeModal);
btnCloseModal.addEventListener('click', closeTomeModal);
btnCloseModalBottom.addEventListener('click', closeTomeModal);
btnLocateOnShelf.addEventListener('click', () => {
  if (currentModalSkill) locateBookOnShelf(currentModalSkill.id);
});

btnCopyPath.addEventListener('click', () => {
  if (!currentModalSkill) return;
  navigator.clipboard?.writeText(currentModalSkill.filePath);
  btnCopyPath.textContent = 'Kopyalandı ✓';
  setTimeout(() => (btnCopyPath.textContent = 'Kopyala'), 1400);
});

skillSearch.addEventListener('input', renderSkillList);
sourceSelect.addEventListener('change', () => {
  activeSource = sourceSelect.value;
  renderSkillList();
});

document.querySelectorAll('#activation-filters .pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#activation-filters .pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    renderSkillList();
  });
});

btnRefresh.addEventListener('click', () => loadSkills(true));

// Language Toggle (TR -> EN -> ORJ)
function toggleLanguage() {
  const order = ['tr', 'en', 'orj'];
  descLang = order[(order.indexOf(descLang) + 1) % order.length];
  localStorage.setItem('arcane_desc_lang', descLang);
  updateLangUI();
}
btnLangToggle.addEventListener('click', toggleLanguage);
btnModalLang.addEventListener('click', toggleLanguage);
updateLangUI();

// UI Font Size Slider (Aa)
const savedScale = parseFloat(localStorage.getItem('arcane_ui_scale') || '1');
function applyUiScale(val) {
  const clamped = Math.max(0.85, Math.min(1.45, val));
  document.documentElement.style.setProperty('--ui-scale', String(clamped));
  uiScaleSlider.value = String(clamped);
  uiScaleValue.textContent = `${Math.round(clamped * 100)}%`;
  localStorage.setItem('arcane_ui_scale', String(clamped));
}
applyUiScale(isNaN(savedScale) ? 1 : savedScale);
uiScaleSlider.addEventListener('input', (e) => applyUiScale(parseFloat(e.target.value)));

// ============================================================================
// QUICK ARCANE SEARCH SPOTLIGHT (F KEY) + 3D BOOK DIMMING
// ============================================================================
const TR_CONCEPT_MAP = {
  // Visuals, shaders, water, fire, 3D, pixel art
  su: ['water', 'ocean', 'coastal', 'fluid', 'liquid', 'wave'],
  deniz: ['ocean', 'coastal', 'water'],
  okyanus: ['ocean', 'coastal', 'water'],
  ates: ['fire', 'flame', 'particle', 'vfx'],
  alev: ['fire', 'flame'],
  bulut: ['cloud', 'volume', 'shader', 'sky'],
  dag: ['terrain', 'mountain', 'noise', 'shader'],
  arazi: ['terrain', 'noise', 'shader'],
  sehir: ['city', 'building', 'procedural', 'shader'],
  isik: ['lighting', 'pbr', 'tonemapping', 'shader'],
  golge: ['shadow', 'shader', 'lighting'],
  pixelart: ['pixel', 'sprite', 'retro', '8bit'],
  pixel: ['pixel', 'sprite'],
  piksel: ['pixel', 'sprite'],
  efekt: ['effect', 'shader', 'glsl', 'animation', 'particle', 'vfx', 'juice'],
  gorsel: ['visual', 'image', 'shader', 'canvas', 'figma', 'ui'],
  resim: ['image', 'img', 'photo', 'media', 'figma'],
  fotograf: ['image', 'photo', 'media'],
  animasyon: ['animation', 'motion', 'reanimated', 'stickman', 'hyperframes', 'remotion'],
  hareket: ['motion', 'animation', 'gesture'],
  video: ['video', 'hyperframes', 'remotion', 'stickman', 'football', 'media'],
  kurgu: ['edit', 'video', 'remotion', 'hyperframes'],
  slayt: ['slideshow', 'presentation', 'deck'],
  sunum: ['slideshow', 'presentation', 'deck'],
  oyun: ['game', 'claudegame', 'godot', 'shader', 'threejs', 'juice'],
  karakter: ['character', 'lowpoly', 'stickman', 'img2threejs', 'avatar'],
  '3d': ['threejs', 'blender', 'img2threejs', '3d', 'shader', 'lowpoly'],
  '3b': ['threejs', 'blender', 'img2threejs', '3d', 'lowpoly'],
  // Design, UI, Frontend
  tasarim: ['design', 'ui', 'figma', 'frontend', 'theme', 'system'],
  arayuz: ['ui', 'frontend', 'expo-ui', 'design', 'html', 'css'],
  erisim: ['a11y', 'accessibility', 'aria', 'contrast'],
  // Dev, Debug, Perf, Security
  hata: ['debug', 'error', 'troubleshoot', 'fix', 'crash', 'leak'],
  bug: ['debug', 'error', 'fix', 'test'],
  guvenlik: ['security', 'rules', 'auth', 'hardening', 'audit', 'vulnerability'],
  yetki: ['auth', 'rules', 'permission', 'security'],
  performans: ['performance', 'lcp', 'optimize', 'speed', 'thermal', 'memory'],
  hiz: ['speed', 'performance', 'lcp', 'optimize'],
  yavas: ['slow', 'lcp', 'performance', 'optimize'],
  sicak: ['thermal', 'cpu', 'overheat', 'fan'],
  isinma: ['thermal', 'cpu', 'overheat'],
  bellek: ['memory', 'leak', 'heap'],
  veritabani: ['firestore', 'database', 'sql', 'data-connect', 'postgres'],
  mobil: ['expo', 'android', 'ios', 'react native', 'simulator'],
  telefon: ['android', 'ios', 'mobile', 'device'],
  test: ['test', 'tdd', 'devtools', 'browser', 'eval'],
  tarayici: ['browser', 'devtools', 'chrome', 'cookie'],
  // Audio, Docs, Social, AI
  ses: ['audio', 'voiceover', 'tts', 'music', 'sound'],
  muzik: ['music', 'audio', 'video'],
  not: ['obsidian', 'wiki', 'notes', 'vault'],
  dokuman: ['docs', 'documentation', 'adr', 'obsidian', 'wiki'],
  sosyal: ['instagram', 'tiktok', 'youtube', 'social', 'reels'],
  ajan: ['agent', 'subagent', 'swarm', 'workflow'],
  tersine: ['reverse', 'decompile', 'rea', 'binary'],
  // Token saving, minimal / lazy / YAGNI (ponytail)
  token: ['token', 'cost', 'ponytail', 'minimal', 'compact', 'usage'],
  save: ['save', 'minimal', 'shortest', 'ponytail', 'lazy', 'yagni', 'compact'],
  tasarruf: ['ponytail', 'minimal', 'shortest', 'compact', 'token'],
  tembel: ['ponytail', 'lazy', 'minimal', 'yagni'],
  lazy: ['ponytail', 'lazy', 'minimal', 'yagni'],
  basit: ['ponytail', 'simplest', 'minimal', 'yagni'],
  kisa: ['ponytail', 'shortest', 'minimal', 'compact'],
};

function stemTr(tok) {
  // Strip common Turkish suffixes so "efekti", "efektleri", "oyunu" match root concepts
  return tok.replace(/(leri|lari|ler|lar|ini|ını|unu|ünü|si|sı|su|sü|yi|yı|yu|yü|de|da|te|ta|den|dan|i|ı|u|ü|e|a)$/, '');
}

function diceSimilarity(a, b) {
  if (a.length < 3 || b.length < 3) return 0;
  const bigrams = new Set();
  for (let i = 0; i < a.length - 1; i++) bigrams.add(a.slice(i, i + 2));
  let hits = 0;
  for (let i = 0; i < b.length - 1; i++) {
    if (bigrams.has(b.slice(i, i + 2))) hits++;
  }
  return (2 * hits) / (a.length + b.length - 2);
}

function normalizeTr(str) {
  return (str || '')
    .toLowerCase()
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

function scoreSkillMatch(skill, rawQuery) {
  const normQ = normalizeTr(rawQuery).trim();
  if (!normQ) return 0;

  const stopWords = new Set(['yap', 'et', 'ol', 've', 'ile', 'icin', 'gibi', 'bir', 'bu', 'ne', 'nasil']);
  const tokens = normQ
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !stopWords.has(t));
  if (tokens.length === 0) return 0;

  const disabledNorm = new Set((skill.disabledTags || []).map((t) => normalizeTr(t)));
  const activeTagsNorm = (skill.activeTags || []).map((t) => normalizeTr(t));

  // If user explicitly turned off a tag matching the query or any query token, block this book!
  if (disabledNorm.has(normQ)) return 0;
  for (const rawTok of tokens) {
    if (disabledNorm.has(rawTok) || disabledNorm.has(stemTr(rawTok))) {
      return 0;
    }
  }

  const tagsText = activeTagsNorm.join(' ');
  const haystack = normalizeTr(
    `${skill.name} ${(skill.commands || []).join(' ')} ${tagsText} ${skill.descriptionEn} ${skill.descriptionTr} ${skill.source} ${(skill.bodyPreview || '').slice(0, 800)}`
  );
  const nameNorm = normalizeTr(skill.name);
  const nameWords = nameNorm.split(/[-_\s]+/);

  let score = 0;
  let matchedTokenCount = 0;
  if (nameNorm.includes(normQ)) score += 35;
  if (activeTagsNorm.some((t) => t === normQ || t.includes(normQ))) score += 28;
  if (haystack.includes(normQ)) score += 16;

  for (const rawTok of tokens) {
    const stemmed = stemTr(rawTok);
    const expansions = Array.from(
      new Set([
        rawTok,
        stemmed,
        ...(TR_CONCEPT_MAP[rawTok] || []),
        ...(TR_CONCEPT_MAP[stemmed] || []),
      ])
    ).filter((t) => t.length >= 2);

    let bestTokenScore = 0;
    for (const term of expansions) {
      if (nameNorm.includes(term)) {
        bestTokenScore = Math.max(bestTokenScore, term === rawTok ? 14 : 9);
      } else if (activeTagsNorm.some((t) => t === term || t.includes(term))) {
        bestTokenScore = Math.max(bestTokenScore, term === rawTok ? 12 : 8);
      } else if (haystack.includes(term)) {
        bestTokenScore = Math.max(bestTokenScore, term === rawTok ? 6 : 4);
      }
    }

    if (bestTokenScore === 0 && rawTok.length >= 4) {
      for (const nw of nameWords) {
        if (diceSimilarity(rawTok, nw) >= 0.65) {
          bestTokenScore = 5;
          break;
        }
      }
    }

    if (bestTokenScore > 0) matchedTokenCount++;
    score += bestTokenScore;
  }

  // Require all tokens to match for 2-word queries (e.g. "su efekti" must match BOTH water AND effect/shader)
  if (tokens.length >= 2 && matchedTokenCount < tokens.length) {
    return 0;
  }

  return score;
}

function toggleSpotlight(forceState) {
  const shouldOpen =
    typeof forceState === 'boolean' ? forceState : spotlightSearch.classList.contains('hidden');
  if (shouldOpen) {
    if (document.pointerLockElement) document.exitPointerLock();
    welcomeOverlay.classList.add('hidden');
    spotlightSearch.classList.remove('hidden');
    setTimeout(() => {
      spotlightInput.focus();
      spotlightInput.select();
    }, 50);
  } else {
    spotlightSearch.classList.add('hidden');
    spotlightInput.blur();
  }
}

function runSpotlightSearch(rawQuery) {
  const q = rawQuery.trim();
  spotlightResults.innerHTML = '';

  if (!q) {
    activeSearchMatches = null;
    spotlightStatus.textContent =
      'Aradığın konuyu yaz — eşleşmeyen kitaplar raflarda söner, sadece aradıkların parlar.';
    return;
  }

  const scored = allSkills
    .map((skill) => ({ skill, score: scoreSkillMatch(skill, q) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  activeSearchMatches = new Set(scored.map((x) => x.skill.id));

  if (scored.length === 0) {
    spotlightStatus.textContent = `"${q}" için eşleşen kitap bulunamadı — tüm kitaplar söndürüldü.`;
    return;
  }

  spotlightStatus.textContent = `Bunu mu arıyorsun? ${scored.length} kitap rafta parlıyor:`;

  scored.slice(0, 8).forEach(({ skill }) => {
    const item = document.createElement('div');
    item.className = 'spotlight-item';
    const cmds =
      skill.commands && skill.commands.length
        ? skill.commands.map((c) => `<span class="cmd-chip">${c}</span>`).join('')
        : '';
    item.innerHTML = `
      <div class="spotlight-item-info">
        <div class="spotlight-item-title">
          <span>${escapeHtml(skill.name)}</span>
          <span class="act-badge ${skill.activationType}">${getActivationLabel(skill.activationType)}</span>
          ${cmds}
        </div>
        <div class="spotlight-item-desc">${escapeHtml(getSkillDesc(skill, true))}</div>
      </div>
      <button class="locate-btn">${tUI('locateBtn')}</button>
    `;
    item.querySelector('.locate-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSpotlight(false);
      locateBookOnShelf(skill.id);
    });
    item.addEventListener('click', () => {
      toggleSpotlight(false);
      openTomeModal(skill);
    });
    spotlightResults.appendChild(item);
  });
}

btnOpenSearch.addEventListener('click', () => toggleSpotlight(true));
btnCloseSpotlight.addEventListener('click', () => toggleSpotlight(false));
btnClearSpotlight.addEventListener('click', () => {
  spotlightInput.value = '';
  runSpotlightSearch('');
  spotlightInput.focus();
});
spotlightInput.addEventListener('input', (e) => runSpotlightSearch(e.target.value));

// ============================================================================
// FETCH & REFRESH SKILLS FROM DISK
// ============================================================================
async function loadSkills(isManual = false) {
  if (isManual) btnRefresh.classList.add('spinning');
  try {
    const res = await fetch(`/api/skills?t=${Date.now()}`, { cache: 'no-store' });
    const data = await res.json();
    allSkills = data.skills || [];
    skillStats = data.stats;

    skillCountBadge.textContent = `${skillStats.total} ${tUI('countSuffix')}`;
    const now = new Date(skillStats.scannedAt);
    lastRefreshTime.textContent = `${tUI('updatedPrefix')}: ${now.toLocaleTimeString(
      descLang === 'tr' ? 'tr-TR' : 'en-US',
      { hour: '2-digit', minute: '2-digit', second: '2-digit' }
    )}`;

    welcomeStats.innerHTML = `
      <span class="stat-pill">📚 Toplam: <strong>${skillStats.total}</strong></span>
      <span class="stat-pill" style="border-color:#eab308">🟡 Otomatik: <strong>${skillStats.auto}</strong></span>
      <span class="stat-pill" style="border-color:#38bdf8">🔵 Hibrit: <strong>${skillStats.hybrid}</strong></span>
      <span class="stat-pill" style="border-color:#c084fc">🟣 Komutlu: <strong>${skillStats.command}</strong></span>
    `;

    // Populate source dropdown
    const prevSource = sourceSelect.value;
    sourceSelect.innerHTML = `
      <option value="all">Tüm Kaynaklar</option>
      <option value="Personal">Personal (~/.gemini/config/skills)</option>
      <option value="Builtin">Builtin (Antigravity)</option>
      <option value="Agents">Agents (~/.agents/skills)</option>
      <option value="Plugin">Pluginler</option>
    `;
    sourceSelect.value = prevSource || 'all';

    populateSkillBooks(allSkills);
    renderSkillList();
  } catch (err) {
    console.error('Failed to load skills:', err);
    skillCountBadge.textContent = 'Bağlantı Hatası';
  } finally {
    btnRefresh.classList.remove('spinning');
  }
}

// ============================================================================
// ANIMATION LOOP
// ============================================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Rotate central astrolabe
  orreryRing1.rotation.y = elapsed * 0.45;
  orreryRing1.rotation.x = Math.sin(elapsed * 0.5) * 0.35;
  orreryRing2.rotation.x = elapsed * 0.7;
  orreryRing2.rotation.z = elapsed * 0.35;
  orreryCore.rotation.y = -elapsed * 1.1;

  // Bob floating candles
  for (const c of floatingCandles) {
    const dy = Math.sin(elapsed * c.speed + c.phase) * 0.16;
    c.mesh.position.y = c.baseY + dy;
    c.flame.position.y = c.baseY + dy + 0.3;
  }

  // Flicker warm lights subtly
  for (const cl of candleLights) {
    cl.light.intensity = cl.baseIntensity + Math.sin(elapsed * 5.2 + cl.phase) * 1.6;
  }

  // Slowly drift dust motes
  dustMotes.rotation.y = elapsed * 0.015;

  // Camera movement or fly-to-book
  if (flyTarget) {
    camera.position.lerp(flyTarget.pos, Math.min(1, dt * 4.5));
    // Smooth shortest-angle lerp for yaw
    let diffYaw = flyTarget.lookYaw - yaw;
    while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
    while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
    yaw += diffYaw * Math.min(1, dt * 5);
    pitch += (flyTarget.lookPitch - pitch) * Math.min(1, dt * 5);

    if (camera.position.distanceTo(flyTarget.pos) < 0.06) {
      flyTarget = null;
    }
  } else if (tomeModal.classList.contains('hidden') && !skillDrawer.classList.contains('open')) {
    const speed = (keys.shift ? 7.2 : 4.2) * dt;
    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    let moveX = 0;
    let moveZ = 0;
    if (keys.w) { moveX += forwardX; moveZ += forwardZ; }
    if (keys.s) { moveX -= forwardX; moveZ -= forwardZ; }
    if (keys.a) { moveX -= rightX; moveZ -= rightZ; }
    if (keys.d) { moveX += rightX; moveZ += rightZ; }

    const len = Math.hypot(moveX, moveZ);
    if (len > 0) {
      moveX = (moveX / len) * speed;
      moveZ = (moveZ / len) * speed;
      if (canMoveTo(camera.position.x + moveX, camera.position.z)) {
        camera.position.x += moveX;
      }
      if (canMoveTo(camera.position.x, camera.position.z + moveZ)) {
        camera.position.z += moveZ;
      }
    }
  }

  // Apply Euler YXZ to camera
  camera.rotation.order = 'YXZ';
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;

  // Highlight timer decay
  if (highlightTimer > 0) {
    highlightTimer -= dt;
    if (highlightTimer <= 0) highlightedBook = null;
  }

  // Animate book hover, highlight pull-out, and search dimming
  for (const book of bookMeshes) {
    const isActive = book === hoveredBook || book === highlightedBook;
    const isSearchActive = activeSearchMatches !== null;
    const isMatch = !isSearchActive || activeSearchMatches.has(book.userData.skill.id);

    const targetX = book.userData.baseX + (isActive ? (book.userData.faceX || 0) * 0.14 : 0);
    const targetZ = book.userData.baseZ + (isActive ? (book.userData.faceZ || 0) * 0.14 : 0);
    book.position.x += (targetX - book.position.x) * Math.min(1, dt * 12);
    book.position.z += (targetZ - book.position.z) * Math.min(1, dt * 12);

    let targetEmissive = book.userData.baseEmissive;
    if (isSearchActive) {
      targetEmissive = isMatch ? 1.2 : 0.0;
      book.userData.spineMat.color.setHex(isMatch ? 0xffffff : 0x111015);
      book.userData.coverMat.color.setHex(isMatch ? book.userData.baseColor : 0x0d0c10);
    } else {
      book.userData.spineMat.color.setHex(0xffffff);
      book.userData.coverMat.color.setHex(book.userData.baseColor);
      if (isActive) targetEmissive = 0.95;
    }
    if (isActive && isMatch) targetEmissive = 1.25;

    book.userData.spineMat.emissiveIntensity +=
      (targetEmissive - book.userData.spineMat.emissiveIntensity) * Math.min(1, dt * 10);
    book.userData.coverMat.emissiveIntensity +=
      ((isSearchActive && !isMatch ? 0.0 : 0.18) - book.userData.coverMat.emissiveIntensity) * Math.min(1, dt * 10);
  }

  updateHover();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Init
loadSkills(false);
animate();

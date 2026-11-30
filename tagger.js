const fs = require('fs');
const path = require('path');

const TAGS_FILE = path.join(__dirname, 'tags.json');

function loadTagOverrides() {
  try {
    if (fs.existsSync(TAGS_FILE)) {
      return JSON.parse(fs.readFileSync(TAGS_FILE, 'utf8'));
    }
  } catch {
    // ignore
  }
  return {};
}

function saveTagOverrides(data) {
  try {
    fs.writeFileSync(TAGS_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch {
    // ignore
  }
}

// Concept rules: if regex matches skill text, attach these bilingual search tags
const CONCEPT_TAG_RULES = [
  { re: /\b(water|ocean|coastal|fluid|liquid|wave)\b/i, tags: ['su', 'su efekti', 'deniz', 'water', 'ocean'] },
  { re: /\b(shader|glsl|raymarch|sdf|fragment)\b/i, tags: ['shader', 'efekt', 'vfx', 'görsel efekt', 'glsl'] },
  { re: /\b(fire|flame|smoke|cloud|fog|particle)\b/i, tags: ['ateş', 'duman', 'bulut', 'efekt', 'partikül'] },
  { re: /\b(pixel|8-?bit|sprite)\b/i, tags: ['pixel', 'piksel', 'pixelart', 'retro'] },
  { re: /\b(three\.?js|3d|lowpoly|blender|mesh|sculpt)\b/i, tags: ['3d', '3b', 'modelleme', 'çizim', 'threejs'] },
  { re: /\b(animat|motion|reanimated|gesture|spring|keyframe)\b/i, tags: ['animasyon', 'hareket', 'efekt', 'motion'] },
  { re: /\b(video|remotion|hyperframes|mp4|footage|edit|clip|reel)\b/i, tags: ['video', 'kurgu', 'reels', 'shorts', 'montaj'] },
  { re: /\b(instagram|tiktok|youtube|social)\b/i, tags: ['sosyal medya', 'reels', 'instagram', 'youtube', 'paylaşım'] },
  { re: /\b(game|juice|arcade|godot)\b/i, tags: ['oyun', 'game', 'oyun geliştirme'] },
  { re: /\b(ponytail|yagni|laziest|minimal|shortest)\b/i, tags: ['token save', 'tasarruf', 'minimal', 'kısa kod', 'tembel'] },
  { re: /\b(token|cost|usage|cache)\b/i, tags: ['token', 'maliyet', 'tasarruf', 'analiz'] },
  { re: /\b(ui|ux|design|figma|frontend|layout|typography|spacing)\b/i, tags: ['tasarım', 'arayüz', 'ui', 'tasarım sistemi'] },
  { re: /\b(a11y|accessibility|aria|contrast|wcag)\b/i, tags: ['erişilebilirlik', 'a11y', 'kontrast'] },
  { re: /\b(debug|error|crash|troubleshoot|bug|leak)\b/i, tags: ['hata', 'bug', 'hata ayıklama', 'debug'] },
  { re: /\b(security|auth|rules|vulnerability|audit|hardening)\b/i, tags: ['güvenlik', 'yetki', 'denetim', 'security'] },
  { re: /\b(performance|lcp|optimize|speed|thermal|overheat)\b/i, tags: ['performans', 'hız', 'optimizasyon', 'ısınma'] },
  { re: /\b(firestore|database|sql|postgres|data-connect)\b/i, tags: ['veritabanı', 'sql', 'firestore', 'veri'] },
  { re: /\b(expo|android|ios|react native|mobile)\b/i, tags: ['mobil', 'android', 'ios', 'uygulama'] },
  { re: /\b(test|tdd|eval|browser|devtools)\b/i, tags: ['test', 'tarayıcı', 'doğrulama'] },
  { re: /\b(audio|voiceover|tts|music|sound)\b/i, tags: ['ses', 'seslendirme', 'müzik'] },
  { re: /\b(obsidian|wiki|notes|vault|docs|documentation)\b/i, tags: ['not', 'doküman', 'bilgi tabanı', 'wiki'] },
  { re: /\b(reverse|decompile|binary|macho|apk|firmware)\b/i, tags: ['tersine mühendislik', 'analiz', 'binary'] },
  { re: /\b(git|branch|commit|ci|cd|deploy|hosting)\b/i, tags: ['git', 'yayınlama', 'deploy', 'otomasyon'] },
  { re: /\b(image|photo|canvas|drawing|illustration|stickman)\b/i, tags: ['çizim', 'görsel', 'resim', 'illüstrasyon'] },
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'when', 'your', 'you', 'are', 'use',
  'used', 'using', 'into', 'about', 'also', 'only', 'not', 'don', 'does', 'will', 'can',
  'should', 'must', 'have', 'has', 'all', 'any', 'more', 'than', 'such', 'like', 'make',
  'code', 'skill', 'skills', 'tool', 'tools', 'file', 'files', 'user', 'users', 'app',
  'apps', 'work', 'works', 'need', 'needs', 'help', 'helps', 'guide', 'guides', 'over',
]);

/**
 * Generate ~10 automatic relevant tags for any skill from its content.
 */
function generateAutoTags(name, descriptionEn, commands, bodyPreview) {
  const tags = new Set();
  const fullText = `${name} ${(commands || []).join(' ')} ${descriptionEn} ${(bodyPreview || '').slice(0, 1200)}`;

  // 1. Add name parts (e.g. shader-art-coding -> shader, art, coding)
  name
    .toLowerCase()
    .split(/[-_\s]+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w))
    .forEach((w) => tags.add(w));

  // 2. Add slash commands without leading slash
  (commands || []).forEach((c) => {
    const clean = c.replace(/^\//, '').trim().toLowerCase();
    if (clean) tags.add(clean);
  });

  // 3. Apply bilingual concept rules
  for (const rule of CONCEPT_TAG_RULES) {
    if (rule.re.test(fullText)) {
      for (const t of rule.tags) {
        if (tags.size >= 12) break;
        tags.add(t);
      }
    }
  }

  // 4. Pad up to 10 tags with high-frequency meaningful words from description
  if (tags.size < 10) {
    const words = `${descriptionEn} ${(bodyPreview || '').slice(0, 400)}`
      .toLowerCase()
      .replace(/[^a-z0-9çğıöşü\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
    for (const w of words) {
      if (tags.size >= 10) break;
      tags.add(w);
    }
  }

  return Array.from(tags).slice(0, 10);
}

function getSkillTags(skillId, name, descriptionEn, commands, bodyPreview) {
  const autoTags = generateAutoTags(name, descriptionEn, commands, bodyPreview);
  const allOverrides = loadTagOverrides();
  const entry = allOverrides[skillId] || { disabled: [], custom: [] };
  const disabledSet = new Set((entry.disabled || []).map((t) => t.toLowerCase()));
  const customTags = (entry.custom || []).filter((t) => !disabledSet.has(t.toLowerCase()));

  const activeTags = Array.from(
    new Set([
      ...autoTags.filter((t) => !disabledSet.has(t.toLowerCase())),
      ...customTags,
    ])
  );

  return {
    autoTags,
    customTags: entry.custom || [],
    disabledTags: entry.disabled || [],
    activeTags,
  };
}

function updateSkillTag(skillId, action, rawTag) {
  const tag = (rawTag || '').trim().toLowerCase();
  if (!skillId || !tag) return null;

  const allOverrides = loadTagOverrides();
  const entry = allOverrides[skillId] || { disabled: [], custom: [] };
  entry.disabled = entry.disabled || [];
  entry.custom = entry.custom || [];

  if (action === 'toggle') {
    const idx = entry.disabled.findIndex((t) => t.toLowerCase() === tag);
    if (idx >= 0) {
      entry.disabled.splice(idx, 1);
    } else {
      entry.disabled.push(tag);
    }
  } else if (action === 'add') {
    // Re-enable if it was disabled, and add to custom if not already present
    entry.disabled = entry.disabled.filter((t) => t.toLowerCase() !== tag);
    if (!entry.custom.some((t) => t.toLowerCase() === tag)) {
      entry.custom.push(tag);
    }
  } else if (action === 'remove') {
    entry.custom = entry.custom.filter((t) => t.toLowerCase() !== tag);
    entry.disabled = entry.disabled.filter((t) => t.toLowerCase() !== tag);
  }

  allOverrides[skillId] = entry;
  saveTagOverrides(allOverrides);
  return entry;
}

module.exports = { getSkillTags, updateSkillTag };

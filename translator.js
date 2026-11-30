const fs = require('fs');
const path = require('path');

const OVERRIDES_FILE = path.join(__dirname, 'translations-tr.json');

function loadOverrides() {
  try {
    if (fs.existsSync(OVERRIDES_FILE)) {
      return JSON.parse(fs.readFileSync(OVERRIDES_FILE, 'utf8'));
    }
  } catch {
    // ignore
  }
  return {};
}

function makeShortSummary(text, maxLen = 155) {
  if (!text) return '';
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sentences = clean.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences[0].length <= maxLen) {
    if (sentences[1] && (sentences[0] + ' ' + sentences[1]).length <= maxLen) {
      return (sentences[0] + ' ' + sentences[1]).trim();
    }
    return sentences[0].trim();
  }
  return clean.slice(0, maxLen - 1).replace(/\s+\S*$/, '') + '…';
}

const PHRASE_MAP = [
  [/DO NOT activate automatically on general coding or casual game requests\./gi, 'Normal kodlama veya basit oyun isteklerinde otomatik aktifleşmez.'],
  [/DO NOT activate automatically\.?/gi, 'Otomatik olarak aktifleşmez.'],
  [/ONLY activate when the user explicitly types/gi, 'Yalnızca kullanıcı açıkça şu komutu yazdığında aktifleşir:'],
  [/ONLY activate when/gi, 'Yalnızca şu durumda aktifleşir:'],
  [/When active,?\s*/gi, 'Aktif olduğunda '],
  [/Use whenever the user asks to/gi, 'Kullanıcı şunu istediğinde kullanılır:'],
  [/Use whenever the user/gi, 'Kullanıcı şunu yaptığında kullanılır:'],
  [/Use when the user asks about/gi, 'Kullanıcı şu konuda soru sorduğunda kullanılır:'],
  [/Use when the user wants to/gi, 'Kullanıcı şunu yapmak istediğinde kullanılır:'],
  [/Use when the user/gi, 'Kullanıcı şunu belirttiğinde kullanılır:'],
  [/Use when you need to/gi, 'Şuna ihtiyaç duyulduğunda kullanılır:'],
  [/Use when/gi, 'Şu durumlarda kullanılır:'],
  [/Use for/gi, 'Şunun için kullanılır:'],
  [/Use on ANY coding task:/gi, 'Her türlü kodlama görevinde kullanılır:'],
  [/Use this skill whenever/gi, 'Bu skill şu durumlarda kullanılır:'],
  [/Use this skill when/gi, 'Bu skill şu durumda kullanılır:'],
  [/Trigger whenever/gi, 'Şu durumlarda tetiklenir:'],
  [/Trigger on/gi, 'Tetikleyici:'],
  [/Triggers on/gi, 'Tetikleyiciler:'],
  [/Activate this skill when/gi, 'Bu skill şu durumda aktifleşir:'],
  [/Don't use for/gi, 'Şunlar için kullanılmaz:'],
  [/Do NOT use for/gi, 'Şunlar için kullanılmaz:'],
  [/Not for/gi, 'Şunlar için değildir:'],
  [/Framework \(OSS\)\./gi, 'Açık kaynak (OSS) framework rehberi.'],
  [/EAS service \(paid\)\./gi, 'EAS (ücretli) bulut servisi rehberi.'],
  [/Comprehensive guide for/gi, 'Şunun için kapsamlı rehber:'],
  [/Provides instructions for/gi, 'Şunun için talimatlar sağlar:'],
  [/Guides/gi, 'Rehberlik eder:'],
  [/Builds and deploys/gi, 'Oluşturur ve yayınlar:'],
  [/Build and maintain/gi, 'Oluştur ve yönet:'],
  [/Build/gi, 'Oluşturur:'],
  [/Create new/gi, 'Yeni oluşturur:'],
  [/Creates/gi, 'Oluşturur:'],
  [/Manages/gi, 'Yönetir:'],
  [/Diagnoses and resolves/gi, 'Teşhis eder ve çözer:'],
  [/Audits/gi, 'Denetler:'],
  [/Optimizes/gi, 'Optimize eder:'],
  [/Automates/gi, 'Otomatikleştirir:'],
  [/Deploys and manages/gi, 'Yayınlar ve yönetir:'],
  [/Sets up, manages, queries, and configures/gi, 'Kurar, yönetir, sorgular ve yapılandırır:'],
  [/security rules/gi, 'güvenlik kuralları'],
  [/authentication/gi, 'kimlik doğrulama'],
  [/performance/gi, 'performans'],
  [/accessibility/gi, 'erişilebilirlik'],
  [/animations?/gi, 'animasyon'],
  [/web applications?/gi, 'web uygulamaları'],
  [/mobile app/gi, 'mobil uygulama'],
  [/knowledge base/gi, 'bilgi tabanı'],
  [/codebase/gi, 'kod tabanı'],
  [/subagent/gi, 'alt ajan'],
  [/workflows?/gi, 'iş akışı'],
  [/debugging/gi, 'hata ayıklama'],
  [/deployment/gi, 'yayınlama (deploy)'],
  [/database/gi, 'veritabanı'],
  [/screenshots?/gi, 'ekran görüntüsü'],
  [/voiceover/gi, 'seslendirme'],
  [/pixel/gi, 'piksel'],
  [/video/gi, 'video'],
  [/shader/gi, 'shader (gölgelendirici)'],
  [/3D model/gi, '3B model'],
];

function hasCJK(text) {
  return /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(text || '');
}

function translateToEnglishFallback(name, original, activationType, commands) {
  if (!hasCJK(original)) return original;
  const cmdInfo = commands && commands.length ? ` (${commands.join(', ')})` : '';
  return `${name} automated video & content creation workflow${cmdInfo}. Generates script, voiceover, subtitles, and Remotion video composition from a given topic or keyword.`;
}

function translateDescriptionToTurkish(name, original, activationType, commands) {
  const overrides = loadOverrides();
  if (overrides[name]) return overrides[name];

  if (hasCJK(original)) {
    const cmdInfo = commands && commands.length ? ` (${commands.join(', ')})` : '';
    return `${name} video/içerik üretim iş akışı${cmdInfo}. Belirtilen tema veya anahtar kelimeye göre senaryo, seslendirme, altyazı ve Remotion kurgusu oluşturur.`;
  }

  let tr = original || '';
  for (const [pattern, replacement] of PHRASE_MAP) {
    tr = tr.replace(pattern, replacement);
  }

  if (activationType === 'command' && commands && commands.length > 0 && !tr.toLowerCase().includes('komut')) {
    tr = `Komutla aktive olur (${commands.join(', ')}). ${tr}`;
  } else if (activationType === 'hybrid' && commands && commands.length > 0 && !tr.toLowerCase().includes('komut')) {
    tr = `Hem ${commands.join(', ')} komutuyla hem de bağlama göre otomatik çalışır. ${tr}`;
  }

  return tr.replace(/\s+/g, ' ').trim();
}

function getMultilingualDescriptions(name, description, activationType, commands) {
  const descriptionOrj = (description || 'No description provided in SKILL.md').trim();
  const descriptionEn = translateToEnglishFallback(name, descriptionOrj, activationType, commands);
  const descriptionTr = translateDescriptionToTurkish(name, descriptionOrj, activationType, commands);
  return {
    descriptionOrj,
    descriptionEn,
    descriptionTr,
    shortOrj: makeShortSummary(descriptionOrj, 150),
    shortEn: makeShortSummary(descriptionEn, 150),
    shortTr: makeShortSummary(descriptionTr, 150),
  };
}

module.exports = { getMultilingualDescriptions };

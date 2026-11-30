const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { getMultilingualDescriptions } = require('./translator');
const { getSkillTags, updateSkillTag } = require('./tagger');

const PORT = process.env.PORT || 3456;
const USER_HOME = os.homedir();
const USAGE_FILE = path.join(__dirname, 'usage.json');

function loadUsage() {
  try {
    if (fs.existsSync(USAGE_FILE)) {
      return JSON.parse(fs.readFileSync(USAGE_FILE, 'utf8'));
    }
  } catch {
    // ignore
  }
  return {};
}

function incrementUsage(skillId) {
  const usage = loadUsage();
  usage[skillId] = (usage[skillId] || 0) + 1;
  try {
    fs.writeFileSync(USAGE_FILE, JSON.stringify(usage, null, 2), 'utf8');
  } catch {
    // ignore
  }
  return usage[skillId];
}

const SKILL_ROOTS = [
  { dir: path.join(USER_HOME, '.gemini', 'config', 'skills'), source: 'Personal', priority: 1 },
  { dir: path.join(USER_HOME, '.claude', 'skills'), source: 'Claude', priority: 2 },
  { dir: path.join(USER_HOME, '.cursor', 'skills'), source: 'Cursor', priority: 2 },
  { dir: path.join(USER_HOME, '.codex', 'skills'), source: 'Codex', priority: 2 },
  { dir: path.join(USER_HOME, '.gemini', 'antigravity', 'builtin', 'skills'), source: 'Builtin', priority: 3 },
  { dir: path.join(USER_HOME, '.agents', 'skills'), source: 'Agents', priority: 4 },
];

const PLUGINS_DIRS = [
  path.join(USER_HOME, '.gemini', 'config', 'plugins'),
  path.join(USER_HOME, '.claude', 'plugins'),
];

/**
 * Recursively find all SKILL.md files inside a root directory.
 */
function findSkillFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // Skip node_modules or hidden dirs like .git
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      findSkillFiles(fullPath, results);
    } else if (entry.isFile() && entry.name.toUpperCase() === 'SKILL.MD') {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * Parse YAML frontmatter (handles single-line, quoted, and > / >- / | / |- multi-line blocks).
 */
function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { meta: {}, body: content };
  }
  const yamlBlock = match[1];
  const body = match[2] || '';
  const meta = {};
  const lines = yamlBlock.split(/\r?\n/);

  let currentKey = null;
  let multiLineMode = false;
  let multiLineBuffer = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (multiLineMode) {
      // Indented line belongs to current multi-line block
      if (/^\s+/.test(line) || line.trim() === '') {
        multiLineBuffer.push(line.replace(/^\s{2}/, '').trim());
        continue;
      } else {
        meta[currentKey] = multiLineBuffer.join(' ').trim();
        multiLineMode = false;
        multiLineBuffer = [];
      }
    }

    const kvMatch = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (kvMatch) {
      currentKey = kvMatch[1].trim();
      let val = kvMatch[2].trim();
      if (val === '>' || val === '>-' || val === '|' || val === '|-') {
        multiLineMode = true;
        multiLineBuffer = [];
      } else {
        // Strip surrounding quotes if present
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        meta[currentKey] = val;
      }
    }
  }
  if (multiLineMode && currentKey) {
    meta[currentKey] = multiLineBuffer.join(' ').trim();
  }

  return { meta, body };
}

/**
 * Classify how a skill is activated:
 * - 'command': Explicitly command-only (e.g. DO NOT activate automatically / ONLY activate when...)
 * - 'hybrid': Has explicit /slash commands AND also contextual auto-triggers
 * - 'auto': Automatically activated by Antigravity based on context
 */
function classifyActivation(name, description, body) {
  const combined = `${description}\n${body.slice(0, 1500)}`;
  const descLower = description.toLowerCase();

  // Extract slash commands like /claudegame, /ponytail-audit, /next, etc.
  // Avoid matching file paths like /path/to or URLs
  const cmdMatches = new Set();
  const cmdRegex = /(?:^|[\s`"'(])(\/[a-z][a-z0-9_-]{1,30})(?=[\s`"'),.:;!?]|$)/gi;
  let m;
  while ((m = cmdRegex.exec(combined)) !== null) {
    const cmd = m[1].toLowerCase();
    // Filter out common non-command words
    if (!['/api', '/or', '/and', '/tmp', '/usr', '/bin', '/etc', '/var', '/src'].includes(cmd)) {
      cmdMatches.add(cmd);
    }
  }
  const commands = Array.from(cmdMatches);

  const isStrictCommandOnly =
    /do not activate automatically/i.test(description) ||
    /only activate when.*explicitly/i.test(description) ||
    /only.*for the.*whose brief/i.test(description) ||
    /one-shot display/i.test(description) ||
    /trigger:\s*\/[a-z]/i.test(description) ||
    /^trigger on \//i.test(description) ||
    /when the user explicitly (?:types|invokes)\s+[`"']?\//i.test(description);

  const hasAutoTriggers =
    /use when|use whenever|activate this skill when|trigger whenever|use on any/i.test(descLower);

  let activationType = 'auto';
  if (isStrictCommandOnly && !hasAutoTriggers) {
    activationType = 'command';
  } else if (commands.length > 0 && (hasAutoTriggers || !isStrictCommandOnly)) {
    // If it mentions a slash command AND also has contextual triggers, it's hybrid
    // Unless the description is purely about the slash command
    if (hasAutoTriggers) {
      activationType = 'hybrid';
    } else {
      activationType = 'command';
    }
  } else if (isStrictCommandOnly) {
    activationType = 'command';
  }

  return { activationType, commands };
}

/**
 * Scan all skill roots and plugin directories fresh on every request.
 */
function scanAllSkills() {
  const rawSkills = [];

  for (const root of SKILL_ROOTS) {
    const files = findSkillFiles(root.dir);
    for (const filePath of files) {
      rawSkills.push({ filePath, source: root.source, priority: root.priority });
    }
  }

  // Scan plugins across Antigravity & Claude
  for (const pDir of PLUGINS_DIRS) {
    if (!fs.existsSync(pDir)) continue;
    try {
      const plugins = fs.readdirSync(pDir, { withFileTypes: true });
      for (const p of plugins) {
        if (!p.isDirectory()) continue;
        const pSkillsDir = path.join(pDir, p.name, 'skills');
        const files = findSkillFiles(pSkillsDir);
        for (const filePath of files) {
          rawSkills.push({
            filePath,
            source: `Plugin: ${p.name}`,
            priority: 5,
          });
        }
      }
    } catch {
      // ignore
    }
  }

  const byName = new Map();

  for (const item of rawSkills) {
    let content = '';
    try {
      content = fs.readFileSync(item.filePath, 'utf8');
    } catch {
      continue;
    }

    const { meta, body } = parseFrontmatter(content);
    const folderName = path.basename(path.dirname(item.filePath));
    const name = (meta.name || folderName).trim();
    const description = (meta.description || 'No description provided in SKILL.md').trim();
    const { activationType, commands } = classifyActivation(name, description, body);
    const {
      descriptionOrj,
      descriptionEn,
      descriptionTr,
      shortOrj,
      shortEn,
      shortTr,
    } = getMultilingualDescriptions(name, description, activationType, commands);

    const skillId = `${item.source}::${name}::${folderName}`.toLowerCase().replace(/[^a-z0-9:_-]/g, '-');
    const bodyPreview = body.slice(0, 4000);
    const tagData = getSkillTags(skillId, name, descriptionEn, commands, bodyPreview);

    const skillObj = {
      id: skillId,
      name,
      description: descriptionEn,
      descriptionOrj,
      descriptionEn,
      descriptionTr,
      shortOrj,
      shortEn,
      shortTr,
      ...tagData,
      source: item.source,
      priority: item.priority,
      activationType, // 'auto' | 'hybrid' | 'command'
      commands,
      filePath: item.filePath,
      bodyPreview,
    };

    // Deduplicate by lowercase name, keeping higher priority (lower number)
    const key = name.toLowerCase();
    if (!byName.has(key) || byName.get(key).priority > skillObj.priority) {
      byName.set(key, skillObj);
    }
  }

  const usage = loadUsage();
  const skills = Array.from(byName.values()).map((s) => {
    const useCount = usage[s.id] || 0;
    // Left Wing ('frequent'): Personal skills or skills opened/used by the user
    // Right Wing ('archive'): Builtin, Agents, Plugins with 0 usage (less used / archive)
    const wing = useCount > 0 || s.source === 'Personal' ? 'frequent' : 'archive';
    return { ...s, useCount, wing };
  });

  skills.sort((a, b) => {
    if (b.useCount !== a.useCount) return b.useCount - a.useCount;
    return a.name.localeCompare(b.name);
  });

  const stats = {
    total: skills.length,
    auto: skills.filter((s) => s.activationType === 'auto').length,
    hybrid: skills.filter((s) => s.activationType === 'hybrid').length,
    command: skills.filter((s) => s.activationType === 'command').length,
    frequent: skills.filter((s) => s.wing === 'frequent').length,
    archive: skills.filter((s) => s.wing === 'archive').length,
    scannedAt: new Date().toISOString(),
  };

  return { stats, skills };
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

const PUBLIC_DIR = path.join(__dirname, 'public');

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/skills/tags' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        const { id, action, tag } = JSON.parse(body || '{}');
        const entry = updateSkillTag(id, action, tag);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: Boolean(entry), entry }));
      } catch {
        res.writeHead(400);
        res.end('Bad Request');
      }
    });
    return;
  }

  if (urlPath === '/api/skills/use' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        const { id } = JSON.parse(body || '{}');
        const count = id ? incrementUsage(id) : 0;
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true, useCount: count }));
      } catch {
        res.writeHead(400);
        res.end('Bad Request');
      }
    });
    return;
  }

  if (urlPath === '/api/skills') {
    const data = scanAllSkills();
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify(data));
    return;
  }

  let filePath = path.join(PUBLIC_DIR, urlPath === '/' ? 'index.html' : urlPath);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Antigravity Arcane Library running at http://127.0.0.1:${PORT}`);
});

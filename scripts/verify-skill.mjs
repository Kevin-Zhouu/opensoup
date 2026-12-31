// Zero-dependency Node >= 20 verification gate for the public Kevin-Zhouu/opensoup skill repo.
// Verifies:
//   1. Multi-host plugin manifests & synchronized versions
//   2. SKILL.md budget, frontmatter, LF endings, zero em dashes, zero broken links
//   3. Strict secret & personal-environment leak scanner (blocks .env, API tokens, Tailscale/NAS IPs, local user paths)
//   4. Standalone runtime bundle (`bin/opensoup.mjs` + `assets/viewer.html.gz`) & size caps
//   5. Isolated `/tmp` zero-`node_modules` end-to-end build test & all JSON exemplars in references/*.md

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL_DIR = join(ROOT, 'skills/opensoup');
const SKILL_MD = join(SKILL_DIR, 'SKILL.md');
const SKILL_BIN = join(SKILL_DIR, 'bin/opensoup.mjs');
const SKILL_VIEWER_GZ = join(SKILL_DIR, 'assets/viewer.html.gz');

const failures = [];
const fail = (check, msg) => failures.push(`[${check}] ${msg}`);
const assert = (cond, check, msg) => {
  if (!cond) fail(check, msg);
};

function collectFiles(rootDir, curDir = rootDir, out = []) {
  if (!existsSync(curDir)) return out;
  for (const entry of readdirSync(curDir)) {
    if (entry === '.git' || entry === 'node_modules' || entry === '.DS_Store') continue;
    const full = join(curDir, entry);
    const st = statSync(full);
    if (st.isDirectory()) collectFiles(rootDir, full, out);
    else if (st.isFile()) out.push(relative(rootDir, full));
  }
  return out.sort();
}

function readJson(relPath) {
  const full = join(ROOT, relPath);
  if (!existsSync(full)) {
    fail('manifests', `Missing required file: ${relPath}`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(full, 'utf8'));
  } catch (err) {
    fail('manifests', `Invalid JSON in ${relPath}: ${err.message}`);
    return null;
  }
}

function parseSkillFrontmatter(md) {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(md);
  if (!m) return null;
  const fmText = m[1];
  const body = m[2];
  const name = /^name:\s*(.+)$/m.exec(fmText)?.[1]?.trim().replace(/^["']|["']$/g, '');
  const version = /^\s+version:\s*(.+)$/m.exec(fmText)?.[1]?.trim().replace(/^["']|["']$/g, '');
  return { name, version, body };
}

function checkNoSecretsOrPersonalConfig() {
  const forbiddenFiles = ['.env', '.env.local', 'nas-deploy.json', 'AGENTS.md'];
  for (const f of forbiddenFiles) {
    assert(!existsSync(join(ROOT, f)), 'secrets', `Forbidden private/setup file present: ${f}`);
  }

  const secretPatterns = [
    { name: 'macOS user path', re: /\/Users\/[A-Za-z0-9._-]+/g },
    { name: 'Windows user path', re: /[A-Z]:\\(?:Users|compute-node-workdir)\\/gi },
    { name: 'Tailscale IP', re: /\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+\b/g },
    { name: 'Private NAS/PC reference', re: /\b(?:nas-deploy|ugreen|compute-node-workdir|bigsoup)\b/gi },
    { name: 'Secret env var', re: /\b(?:GH_TOKEN|GITHUB_TOKEN|OPENROUTER_API_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY)\s*=/g },
    { name: 'GitHub PAT', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g },
    { name: 'API key token', re: /\bsk-(?:proj-|ant-|or-v1-)?[A-Za-z0-9_-]{20,}\b/g },
    { name: 'Private key header', re: /-----BEGIN [A-Z ]+PRIVATE KEY-----/g },
  ];

  const allFiles = collectFiles(ROOT);
  for (const rel of allFiles) {
    if (rel === 'scripts/verify-skill.mjs') continue; // skip regex definitions themselves
    const full = join(ROOT, rel);
    let text;
    if (rel.endsWith('.gz')) {
      text = gunzipSync(readFileSync(full)).toString('utf8');
    } else {
      text = readFileSync(full, 'utf8');
    }
    for (const pat of secretPatterns) {
      const m = text.match(pat.re);
      if (m) {
        fail('secrets', `${rel} matched forbidden pattern "${pat.name}": ${m.slice(0, 3).join(', ')}`);
      }
    }
  }
  console.log(`[ok] Secret & personal-config scan clean across ${allFiles.length} file(s)`);
}

function checkManifests() {
  const claudeMarket = readJson('.claude-plugin/marketplace.json');
  const claudePlugin = readJson('.claude-plugin/plugin.json');
  const codexPlugin = readJson('.codex-plugin/plugin.json');
  const factoryPlugin = readJson('.factory-plugin/plugin.json');
  const qoderPlugin = readJson('.qoder-plugin/plugin.json');

  const expectedVersion = claudePlugin?.version;
  assert(typeof expectedVersion === 'string' && /^\d+\.\d+\.\d+$/.test(expectedVersion), 'manifests', 'Invalid semver');

  for (const [rel, data] of [
    ['.claude-plugin/plugin.json', claudePlugin],
    ['.codex-plugin/plugin.json', codexPlugin],
    ['.factory-plugin/plugin.json', factoryPlugin],
    ['.qoder-plugin/plugin.json', qoderPlugin],
  ]) {
    if (!data) continue;
    assert(data.name === 'opensoup', 'manifests', `${rel} name must be "opensoup"`);
    assert(data.version === expectedVersion, 'manifests', `${rel} version mismatch`);
    assert(data.repository === 'https://github.com/Kevin-Zhouu/opensoup', 'manifests', `${rel} repository must point to Kevin-Zhouu/opensoup`);
    assert(data.description.length >= 40 && data.description.length <= 500, 'manifests', `${rel} description length out of range`);
  }

  if (claudeMarket) {
    assert(claudeMarket.name === 'opensoup', 'manifests', 'marketplace.json name must be "opensoup"');
    assert(
      Array.isArray(claudeMarket.plugins) && claudeMarket.plugins.some((p) => p.name === 'opensoup' && p.source === './'),
      'manifests',
      'marketplace.json must declare plugin "opensoup"',
    );
  }
  if (codexPlugin?.interface) {
    assert(codexPlugin.interface.displayName.length <= 30, 'manifests', 'Codex displayName > 30 chars');
    assert(codexPlugin.interface.shortDescription.length <= 30, 'manifests', 'Codex shortDescription > 30 chars');
    assert(codexPlugin.interface.longDescription.length <= 4000, 'manifests', 'Codex longDescription > 4000 chars');
  }
  assert(existsSync(join(SKILL_DIR, 'agents/openai.yaml')), 'manifests', 'Missing skills/opensoup/agents/openai.yaml');
  return expectedVersion;
}

function checkHygiene(expectedVersion) {
  const rawSkill = readFileSync(SKILL_MD, 'utf8');
  assert(!rawSkill.includes('\r\n'), 'hygiene', 'SKILL.md must use LF');
  assert(rawSkill.split('\n').length < 180, 'hygiene', 'SKILL.md must be < 180 lines');
  const fm = parseSkillFrontmatter(rawSkill);
  assert(fm?.name === 'opensoup' && fm?.version === expectedVersion, 'hygiene', 'SKILL.md frontmatter mismatch');

  const textFiles = collectFiles(ROOT).filter((f) => /\.(md|json|ya?ml)$/i.test(f));
  const mdLinkRe = /\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)/g;
  for (const rel of textFiles) {
    const full = join(ROOT, rel);
    const content = readFileSync(full, 'utf8');
    assert(!content.includes('\r\n'), 'hygiene', `${rel} contains CRLF`);
    assert(!content.includes('\u2014'), 'hygiene', `${rel} contains forbidden em dash (U+2014)`);
    if (rel.startsWith('skills/opensoup/') && rel.endsWith('.md')) {
      let m;
      while ((m = mdLinkRe.exec(content)) !== null) {
        const target = m[1].trim();
        if (/^(https?:|mailto:|frame:|focus:|control:|stage:|#)/i.test(target) || target.includes('<') || target.includes('{')) continue;
        assert(existsSync(resolve(dirname(full), target)), 'links', `${rel} links to missing file "${target}"`);
      }
    }
  }
}

function checkIsolatedRuntime(expectedVersion) {
  assert(existsSync(SKILL_BIN), 'bundle', 'Missing skills/opensoup/bin/opensoup.mjs');
  assert(existsSync(SKILL_VIEWER_GZ), 'bundle', 'Missing skills/opensoup/assets/viewer.html.gz');
  const viewerHtml = gunzipSync(readFileSync(SKILL_VIEWER_GZ)).toString('utf8');
  assert(viewerHtml.includes('/*__OPENSOUP_INLINE_PAYLOAD__*/null'), 'bundle', 'viewer.html.gz missing inline sentinel');

  const sandbox = mkdtempSync(join(tmpdir(), 'opensoup-public-verify-'));
  try {
    const isoSkill = join(sandbox, 'opensoup');
    const workDir = join(sandbox, 'work');
    mkdirSync(workDir, { recursive: true });
    cpSync(SKILL_DIR, isoSkill, { recursive: true });

    const isoBin = join(isoSkill, 'bin/opensoup.mjs');
    const env = { ...process.env, OPENSOUP_NO_BROWSER: '1', NODE_PATH: '' };
    const run = (args) =>
      spawnSync(process.execPath, [isoBin, ...args], { cwd: workDir, env, encoding: 'utf8', timeout: 30000 });

    const ver = run(['--version']);
    assert(ver.status === 0 && ver.stdout.trim() === expectedVersion, 'isolated', `--version mismatch: ${ver.stdout} ${ver.stderr}`);

    const startRes = run(['start', 'demo.json', '--topic', 'Gradient descent', '--kind', 'plot']);
    assert(startRes.status === 0 && startRes.stdout.includes('standalone HTML mode'), 'isolated', `start failed: ${startRes.stderr}`);

    const refDir = join(SKILL_DIR, 'references');
    let exemplarCount = 0;
    let builtHtmlCount = 0;
    for (const rf of readdirSync(refDir).filter((f) => f.endsWith('.md')).sort()) {
      const md = readFileSync(join(refDir, rf), 'utf8');
      for (const m of md.matchAll(/```json\n([\s\S]*?)\n```/g)) {
        let parsed;
        try {
          parsed = JSON.parse(m[1].trim());
        } catch {
          continue;
        }
        if (!parsed?.title || !Array.isArray(parsed.steps)) continue;
        exemplarCount++;
        const specPath = join(workDir, `ex-${exemplarCount}.json`);
        const htmlPath = join(workDir, `ex-${exemplarCount}.html`);
        writeFileSync(specPath, JSON.stringify(parsed));
        const res = run(['build', specPath, '-o', htmlPath]);
        assert(res.status === 0, 'exemplars', `${rf} exemplar failed strict build:\n${res.stderr}`);
        if (existsSync(htmlPath)) {
          const html = readFileSync(htmlPath, 'utf8');
          assert(html.includes('window.__OPENSOUP_INLINE__=') && !html.includes('/*__OPENSOUP_INLINE_PAYLOAD__*/null'), 'exemplars', `${rf} produced malformed HTML`);
          builtHtmlCount++;
        }
      }
    }
    console.log(`[ok] Isolated zero-node_modules CLI built & strictly verified ${builtHtmlCount}/${exemplarCount} standalone HTML notebooks`);

    const examplesDir = join(isoSkill, 'examples');
    if (existsSync(examplesDir)) {
      const exampleFiles = readdirSync(examplesDir).filter((f) => f.endsWith('.json')).sort();
      let builtExamples = 0;
      for (const ef of exampleFiles) {
        const exJson = join(examplesDir, ef);
        const exMd = exJson.replace(/\.json$/, '.md');
        const exHtml = join(workDir, ef.replace(/\.json$/, '.html'));
        const res = run(['build', exJson, ...(existsSync(exMd) ? ['--note', exMd] : []), '-o', exHtml]);
        assert(res.status === 0, 'examples', `${ef} failed strict build:\n${res.stderr}\n${res.stdout}`);
        if (existsSync(exHtml)) {
          const rawSpec = readFileSync(exJson, 'utf8');
          const html = readFileSync(exHtml, 'utf8');
          assert(!rawSpec.includes('/models/'), 'examples', `${ef} must not reference non-offline /models/ URLs`);
          assert(html.includes('window.__OPENSOUP_INLINE__=') && !html.includes('/*__OPENSOUP_INLINE_PAYLOAD__*/null'), 'examples', `${ef} produced malformed HTML`);
          builtExamples++;
        }
      }
      console.log(`[ok] Isolated zero-node_modules CLI built & strictly verified ${builtExamples}/${exampleFiles.length} flagship example(s) in examples/`);
    }
  } finally {
    rmSync(sandbox, { recursive: true, force: true });
  }
}

const version = checkManifests();
checkHygiene(version);
checkNoSecretsOrPersonalConfig();
checkIsolatedRuntime(version);

if (failures.length > 0) {
  console.error(`\nVerification FAILED (${failures.length}):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('\nPASS: Kevin-Zhouu/opensoup public skill package verified (0 secrets, 0 personal paths, 100% standalone).');

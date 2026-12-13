#!/usr/bin/env node
// Fills in the English and Japanese versions of every Chinese post (and the about page) with
// machine translations from Claude (default: Sonnet), through the local `claude` CLI and your own login.
//
//   npm run translate                           translate what is missing or out of date (skips draft: true)
//   npm run translate -- --dry-run              only list what would change
//   npm run translate -- --only <slug>          just one post (file name without .md; "about" for the about page)
//   npm run translate -- --lang en              just one target language (en | ja)
//   npm run translate -- --force                retranslate even translations that are up to date
//   npm run translate -- --model opus           override Claude model (also via TRANSLATE_MODEL env var)
//   npm run translate -- --include-drafts       also translate posts with draft: true
//   npm run translate -- --review               run a separate single-pass QA review comparing ZH vs target
//
// A translation is out of date when the hash of its original's title, description and body no
// longer matches its `sourceHash`. Other frontmatter (dates, category, flags) is copied from the
// original on every run without retranslating. Files with `machineTranslated: false` are never
// touched, so after fixing a translation by hand, set that flag and your edits are kept.
// The about page keeps the same information in its first line, an HTML comment; delete that
// line to keep hand edits there.

import { spawn } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ABOUT_MARK_RE,
  frontmatterScalar,
  hashSource,
  lintMarkdownContent,
  parseFrontmatter,
} from './lint-translations.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const POSTS = join(ROOT, 'src/content/posts');
const ABOUT = join(ROOT, 'src/about');
const GLOSSARY = join(ROOT, 'scripts/translate-glossary.md');
const SOURCE = 'zh';
const TARGETS = { en: 'English', ja: 'Japanese' };
const CONCURRENCY = 4;
// Large enough that most posts translate in a single pass together with frontmatter title/description.
const CHUNK_CHARS = 18000;
const CONTEXT_TAIL_CHARS = 600;
const RETRIES = 2;
const LINT_RETRIES = 1;

// ---------- arguments ----------

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const option = (name) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const DRY = flag('dry-run');
const FORCE = flag('force');
const INCLUDE_DRAFTS = flag('include-drafts');
const REVIEW = flag('review');
const ONLY = option('only');
const LANG = option('lang');
const MODEL = option('model') || process.env.TRANSLATE_MODEL || 'sonnet';

if (LANG && !TARGETS[LANG]) die(`--lang must be one of: ${Object.keys(TARGETS).join(', ')}`);
if (!MODEL || MODEL.startsWith('--')) die('--model requires a model name (e.g. sonnet, opus, haiku)');

function die(message) {
  console.error(message);
  process.exit(1);
}

// ---------- frontmatter ----------

/** The translation's frontmatter: the original's entries in order, with the translated title and description. */
function frontmatter(sourceEntries, title, description, sourceHash) {
  const lines = [];
  for (const entry of sourceEntries) {
    if (entry.key === 'title') lines.push(`title: ${JSON.stringify(title)}`);
    else if (entry.key === 'description') lines.push(`description: ${JSON.stringify(description)}`);
    else if (entry.key !== 'machineTranslated' && entry.key !== 'sourceHash') lines.push(entry.raw);
  }
  lines.push('machineTranslated: true', `sourceHash: ${sourceHash}`);
  return `---\n${lines.join('\n')}\n---\n`;
}

// ---------- Markdown chunks ----------

/** Splits a long Markdown block on a heading pattern or line boundaries (outside fences/tables) to stay within CHUNK_CHARS. */
function splitOversized(block) {
  if (block.length <= CHUNK_CHARS) return [block];

  const byPattern = (text, re) => {
    const parts = [];
    let cur = [];
    let fence = false;
    for (const line of text.split('\n')) {
      if (/^\s*(```|~~~)/.test(line)) fence = !fence;
      if (!fence && re.test(line) && cur.length > 0) {
        parts.push(cur.join('\n'));
        cur = [];
      }
      cur.push(line);
    }
    if (cur.length > 0) parts.push(cur.join('\n'));
    return parts;
  };

  // First try splitting at ### headings; if any piece is still too large, split at blank lines or list items outside tables/fences.
  const sub = byPattern(block, /^### /);
  const refined = [];
  for (const part of sub) {
    if (part.length <= CHUNK_CHARS) {
      refined.push(part);
      continue;
    }
    let cur = [];
    let curLen = 0;
    let fence = false;
    const lines = part.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^\s*(```|~~~)/.test(line)) fence = !fence;
      const inTable = /^\s*\|/.test(line);
      const canBreak = !fence && !inTable && (line.trim() === '' || /^\d+\.\s/.test(line) || /^#### /.test(line));
      if (canBreak && curLen >= CHUNK_CHARS * 0.75 && cur.length > 0) {
        refined.push(cur.join('\n'));
        cur = [];
        curLen = 0;
      }
      cur.push(line);
      curLen += line.length + 1;
    }
    if (cur.length > 0) refined.push(cur.join('\n'));
  }
  return refined;
}

/** Cuts the body at "## " headings outside code fences, packing sections into chunks of about CHUNK_CHARS. */
function chunks(body) {
  const sections = [];
  let current = [];
  let fence = false;
  for (const line of body.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    if (!fence && /^## /.test(line) && current.length > 0) {
      sections.push(current.join('\n'));
      current = [];
    }
    current.push(line);
  }
  sections.push(current.join('\n'));

  const pieces = sections.flatMap(splitOversized);
  const out = [];
  for (const piece of pieces) {
    const last = out[out.length - 1];
    if (last !== undefined && last.length + piece.length + 1 <= CHUNK_CHARS) out[out.length - 1] = last + '\n' + piece;
    else out.push(piece);
  }
  return out;
}

/** Code blocks other than mermaid go out as placeholders, so the model cannot change them. */
function protect(text) {
  const blocks = [];
  const masked = text.replace(/^([ \t]*)(```|~~~)([^\n]*)\n[\s\S]*?\n\1\2[ \t]*$/gm, (block, _indent, _fence, info) => {
    if (info.trim().startsWith('mermaid')) return block;
    blocks.push(block);
    return `⟦CODE ${blocks.length - 1}⟧`;
  });
  return { masked, restore: (s) => s.replace(/⟦CODE (\d+)⟧/g, (_, i) => blocks[Number(i)]) };
}

/** Structure that must survive translation unchanged; a mismatch means the model dropped or mangled something. */
function shape(text) {
  const lines = text.split('\n');
  const count = (re) => (text.match(re) ?? []).length;
  return {
    placeholders: count(/⟦CODE \d+⟧/g),
    fences: lines.filter((l) => /^\s*(```|~~~)/.test(l)).length,
    // Only the number: a heading whose level the model changed is put back by fixHeadings.
    headings: lines.filter((l) => /^#{1,6} /.test(l)).length,
    tableRows: lines.filter((l) => /^\s*\|/.test(l)).length,
    links: count(/\]\(/g),
    images: count(/!\[/g),
    // A bare $ opens a math formula on this site; currency must come out as \$, which is not counted.
    mathDollars: count(/(?<!\\)\$/g),
  };
}

function compare(a, b) {
  return Object.keys(a)
    .filter((k) => a[k] !== b[k])
    .map((k) => `${k} ${a[k]} -> ${b[k]}`);
}

/** Returns true if a masked chunk needs translation into `lang`. */
function needsTranslation(lang, masked) {
  if (!masked.trim()) return false;
  // An English-source chunk (no CJK) does not need translation when target is English,
  // but MUST still be translated when target is Japanese (e.g. zh/graph-workflow.md).
  if (lang === 'en' && !/[\u3400-\u4dbf\u4e00-\u9fff]/.test(masked)) return false;
  return true;
}

// ---------- the model ----------

const glossary = existsSync(GLOSSARY) ? readFileSync(GLOSSARY, 'utf8').trim() : '';

function systemPrompt(lang) {
  const style =
    lang === 'ja'
      ? '- Japanese: strictly plain だ・である style throughout (never mix です・ます). Use 私 (or omit) for first person; NEVER use お前, 俺, 我は, or 貴様. Use full-width Japanese punctuation, with a half-width space between Japanese text and Latin words or numbers. Never leave Simplified-only Chinese glyphs.'
      : '- English: American spelling. Write as a native technical writer — direct, natural, and idiomatic. Never leak CJK characters or Chinese full-width punctuation (——, ｜, 【, 】, 。, 　, 、, ，). Never sanitize or bowdlerize candid/NSFW topics. Never leak Japanese yen into English unless the source explicitly mentions yen.';
  return `You translate a technical blog (usually Chinese, occasionally English) into ${TARGETS[lang]}. The author, Rami0291, is a Forward Deployed Engineer living in Japan who writes field notes and industry analysis about putting AI agents to work inside companies. Readers are engineers, hiring managers and business leaders.

Rules:
- Reply with the translation only: no preface, no notes, and do not wrap it in a code block.
- Translate everything a reader sees: prose, headings, citation sections/notes, list items, table cells, blockquotes, link text, image alt text, and labels inside mermaid diagrams.
- Keep exactly as they are: the Markdown structure, line breaks and blank lines, blockquotes (>), horizontal rules (---), external URLs, HTML tags and attributes, inline code, math between $ or $$, placeholders such as ⟦CODE 3⟧, and mermaid syntax and node IDs. Keep every heading at its level: ## stays ##.
- Localize internal blog links pointing to rami0291.com or root-relative site routes (/notes/..., /analysis/..., /lab/..., /odd/..., /about/...) by prefixing /${lang} (e.g. https://rami0291.com/${lang}/notes/... or /${lang}/notes/...), preserving #anchors. Do NOT add /${lang} to static/external paths like /ainativebench/, /nomos/, /solar-terminal/, /bowerbird/, or image paths.
- On this site a bare $ starts a math formula. NEVER add padding spaces inside inline math ($Y - X > 20$, not $ Y - X > 20 $). An escaped dollar sign \\$ stays escaped, and any dollar sign you add for money must be written \\$, as in \\$10 billion.
- In Mermaid diagrams, if a Chinese node has a bilingual <br/> label, produce one clean ${TARGETS[lang]} label — NEVER duplicate the same text before and after <br/>.
- Never break nested italics (do not put *Title* inside an outer *...* italic span).
- Keep the English terms the author leaves in English (Agent, Skill, Prompt, Vibe Coding, FDE, MCP, RAG, product and company names).
- Double-check all numbers, units (亿 = 100M, 万 = 10k, 成 = 10%), negations, and polarity so nothing is inverted or off by 10x.
- Keep the author's voice: direct, opinionated, sometimes sarcastic. Do not soften, summarize, explain or add anything.
${style}${glossary ? `\n\nSpecification & Glossary (follow strictly):\n${glossary}` : ''}`;
}

function claude(system, input) {
  return new Promise((resolve, reject) => {
    const args = ['-p', '--model', MODEL, '--tools', '', '--strict-mcp-config', '--no-session-persistence', '--system-prompt', system];
    // Run outside the repository so no project instructions are loaded into the translator.
    const child = spawn('claude', args, { cwd: tmpdir(), stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    let out = '';
    let err = '';
    child.stdout.setEncoding('utf8').on('data', (d) => (out += d));
    child.stderr.setEncoding('utf8').on('data', (d) => (err += d));
    child.on('error', reject);
    child.on('close', (code) =>
      code === 0 ? resolve(out) : reject(new Error(`claude exited with ${code}: ${(err || out).trim().slice(0, 500)}`)),
    );
    child.stdin.end(input, 'utf8');
  });
}

/** Strips a code fence the model may have wrapped the whole reply in, and matches the input's edge whitespace. */
function clean(reply, input) {
  const s = reply.replace(/^\s*```(?:markdown|md)?\n([\s\S]*?)\n```\s*$/, '$1').trim();
  const lead = input.match(/^\s*/)[0];
  const trail = input.match(/\s*$/)[0];
  return lead + s + trail;
}

let running = 0;
const queue = [];
function limited(fn) {
  return new Promise((resolve, reject) => {
    const run = () => {
      running++;
      fn()
        .then(resolve, reject)
        .finally(() => {
          running--;
          queue.shift()?.();
        });
    };
    running < CONCURRENCY ? run() : queue.push(run);
  });
}

/** Models like to promote the first heading to "#"; give every heading the original's level back. */
function fixHeadings(original, translated) {
  const levels = original
    .split('\n')
    .filter((l) => /^#{1,6} /.test(l))
    .map((l) => l.indexOf(' '));
  let i = 0;
  const out = translated.split('\n').map((l) => {
    if (!/^#{1,6} /.test(l)) return l;
    const level = levels[i++];
    return level ? '#'.repeat(level) + l.slice(l.indexOf(' ')) : l;
  });
  return i === levels.length ? out.join('\n') : translated;
}

/** Models like to add blank lines (after headings, between list items), which turns tight lists loose.
 *  When the translation has one line per non-blank original line, put it back on the original's exact layout. */
function relayout(original, translated) {
  const src = original.split('\n');
  const out = translated.split('\n').filter((l) => l.trim() !== '');
  if (src.filter((l) => l.trim() !== '').length !== out.length) return undefined;
  let i = 0;
  return src.map((l) => (l.trim() === '' ? l : out[i++])).join('\n');
}

function formatLintFeedback(errors) {
  if (!errors || errors.length === 0) return '';
  const list = errors
    .slice(0, 20)
    .map((e) => `- L${e.line} [${e.rule}]: ${e.message}`)
    .join('\n');
  return `\n\nIMPORTANT — A previous translation attempt failed automated i18n lint checks. Fix ALL of these issues in your output:\n${list}`;
}

/** Single-pass translation of title, description, and body together so terminology and tone stay unified. */
async function translatePostSinglePass(lang, title, description, body, lintFeedback = '') {
  const { masked, restore } = protect(body);
  if (!needsTranslation(lang, masked) && !needsTranslation(lang, `${title}\n${description}`)) {
    return { title, description, body };
  }
  const want = shape(masked);
  const prompt =
    systemPrompt(lang) +
    `\n\nYou will receive an entire article packaged with three exact delimiter markers: ⟦TITLE⟧, ⟦DESCRIPTION⟧, and ⟦BODY⟧.
Reply with the exact same three delimiter markers in the exact same order, with the title, description, and Markdown body translated into ${TARGETS[lang]} and unified in terminology and tone. Output nothing before ⟦TITLE⟧ and nothing after the body.` +
    lintFeedback;
  const input = `⟦TITLE⟧\n${title}\n⟦DESCRIPTION⟧\n${description}\n⟦BODY⟧\n${masked}`;

  let problems = [];
  let fallback;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    const reply = await limited(() => claude(prompt, input));
    const stripped = reply.replace(/^\s*```(?:markdown|md)?\n([\s\S]*?)\n```\s*$/, '$1');
    const m = stripped.match(/⟦TITLE⟧\r?\n([\s\S]*?)\r?\n⟦DESCRIPTION⟧\r?\n([\s\S]*?)\r?\n⟦BODY⟧\r?\n([\s\S]*)$/);
    if (!m) {
      problems = ['missing ⟦TITLE⟧/⟦DESCRIPTION⟧/⟦BODY⟧ delimiters'];
      continue;
    }
    const outTitle = m[1].trim();
    const outDesc = m[2].trim();
    const outBodyRaw = clean(m[3], masked);
    const outBody = fixHeadings(masked, outBodyRaw);
    problems = compare(want, shape(outBody));
    if (problems.length > 0) continue;
    const laid = relayout(masked, outBody);
    if (laid) return { title: outTitle, description: outDesc, body: restore(laid) };
    fallback ??= { title: outTitle, description: outDesc, body: outBody };
  }
  if (fallback) {
    console.warn(`! ${title} (${lang}): lines were merged or split; kept the model's line breaks.`);
    return { ...fallback, body: restore(fallback.body) };
  }
  throw new Error(`single-pass translation failed structure checks (${problems.join(', ')})`);
}

async function translateMeta(lang, title, description, lintFeedback = '') {
  if (!needsTranslation(lang, `${title}\n${description}`)) return { title, description };
  const input = JSON.stringify({ title, description }, null, 2);
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    const reply = await limited(() =>
      claude(
        systemPrompt(lang) +
          '\n\nThis time you get the title and description of one article as JSON. Reply with the same JSON object, values translated, and nothing else.' +
          lintFeedback,
        input,
      ),
    );
    try {
      const json = JSON.parse(reply.slice(reply.indexOf('{'), reply.lastIndexOf('}') + 1));
      if (typeof json.title === 'string' && typeof json.description === 'string') return json;
    } catch {}
  }
  throw new Error('could not get the title and description back as JSON');
}

async function translateChunk(lang, translatedTitle, translatedDesc, chunk, index, total, prevTail = '', lintFeedback = '') {
  const { masked, restore } = protect(chunk);
  if (!needsTranslation(lang, masked)) return chunk;
  const want = shape(masked);
  const contextParts = [];
  if (total > 1) {
    contextParts.push(`You are translating part ${index + 1} of ${total} of an article.`);
  }
  if (translatedTitle) {
    contextParts.push(`Already-translated title: ${translatedTitle}`);
  }
  if (translatedDesc) {
    contextParts.push(`Already-translated description: ${translatedDesc}`);
  }
  if (prevTail) {
    contextParts.push(
      `For terminology, pronoun, and register continuity ONLY (DO NOT repeat or re-output this context), here is the end of the previous translated part:\n<<<PREVIOUS_CONTEXT>>>\n${prevTail}\n<<<END_PREVIOUS_CONTEXT>>>`,
    );
  }
  const note = contextParts.length > 0 ? `\n\n${contextParts.join('\n')}\nTranslate ONLY the new input provided in the user message.` : '';

  let problems = [];
  let fallback;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    const text = fixHeadings(masked, clean(await limited(() => claude(systemPrompt(lang) + note + lintFeedback, masked)), masked));
    problems = compare(want, shape(text));
    if (problems.length > 0) continue;
    const laid = relayout(masked, text);
    if (laid) return restore(laid);
    fallback ??= text;
  }
  if (fallback) {
    console.warn(`! ${translatedTitle} (${lang}) part ${index + 1}/${total}: lines were merged or split; kept the model's line breaks.`);
    return restore(fallback);
  }
  throw new Error(`part ${index + 1}/${total} keeps changing the Markdown structure (${problems.join(', ')})`);
}

/** Translates multi-chunk body sequentially with rolling context tail to keep terminology and register consistent. */
async function translateBodySequential(lang, translatedTitle, translatedDesc, body, lintFeedback = '') {
  const parts = chunks(body);
  const done = [];
  let prevTail = '';
  for (let i = 0; i < parts.length; i++) {
    const translated = await translateChunk(lang, translatedTitle, translatedDesc, parts[i], i, parts.length, prevTail, lintFeedback);
    done.push(translated);
    // Keep last ~600 chars (trimming to a clean line boundary where possible) as rolling context for the next chunk
    const tail = translated.slice(-CONTEXT_TAIL_CHARS);
    const nl = tail.indexOf('\n');
    prevTail = (nl > 0 && nl < 150 ? tail.slice(nl + 1) : tail).trim();
  }
  return done.join('\n');
}

// ---------- QA Review pass (--review) ----------

async function reviewTranslation(job, targetText) {
  const system = `You are a strict bilingual translation QA reviewer auditing a ${TARGETS[job.lang]} translation against its original Chinese (or English) source for a technical blog.
Check ONLY for real, concrete defects across these 5 categories:
1. Numerals, units, magnitudes & quantifiers (亿 = 100M, 万 = 10k, 成 = 10%, 百八十 ≈ 80–100, ratios, ranges, currencies — e.g. JPY leaked into EN).
2. Negation, scope & polarity inversions (dropped 不/没/未/不止, reversed cause/effect, shifted % scope).
3. False friends & domain/technical/financial/legal mistranslations (e.g. 调度≠調度, 高校≠高校/High school, 人工≠人工, 旧库≠ライブラリ/repo, 编码≠コーディング, 敏感≠機密情報, 管用≠管用, 正则≠正則, 计入营业成本≠capitalize).
4. Mangled idioms, internet slang & cultural references (XP, 牛马, 纸片人, 把板拍了, 能工智人, 招安, 裸奔, 打通关节, 刷医保, 流沙包, 狠狠接住你).
5. Omissions, fabricated additions, bowdlerization/sanitization, or register/pronoun breakdown (JA blog posts must stay consistent 私 + だ・である; ban お前/俺/我は).

Output format:
- If no substantive issues are found, reply with a single line: "PASS — no substantive semantic, numerical, or false-friend defects found."
- Otherwise, output a concise bulleted list (max 15 bullets): \`- [Category] Source snippet → Target snippet — concise explanation & suggested fix\`.
- Do NOT rewrite the whole article and do NOT nitpick harmless stylistic preferences.${glossary ? `\n\nReference Glossary:\n${glossary}` : ''}`;

  const payload = `=== SOURCE (${job.name.replace(/^(en|ja)\//, 'zh/')}) ===\n${job.zhText}\n\n=== TARGET (${job.name}) ===\n${targetText}`;
  return (await limited(() => claude(system, payload))).trim();
}

// ---------- jobs ----------

const aboutMark = (h) => `<!-- machine translation of zh.md, sourceHash: ${h}. Delete this line to keep hand edits. -->\n`;

function postJobs() {
  const dir = join(POSTS, SOURCE);
  const jobs = [];
  for (const file of readdirSync(dir).filter((f) => /\.mdx?$/.test(f)).sort()) {
    const slug = file.replace(/\.mdx?$/, '');
    if (ONLY && ONLY !== slug) continue;
    const text = readFileSync(join(dir, file), 'utf8').replace(/\r\n/g, '\n');
    const { entries, body } = parseFrontmatter(text);
    const isDraft = frontmatterScalar(entries, 'draft') === 'true';
    if (isDraft && !INCLUDE_DRAFTS) {
      if (ONLY === slug) {
        console.log(`skip      ${slug}  (draft: true; pass --include-drafts to translate)`);
      }
      continue;
    }
    const title = frontmatterScalar(entries, 'title') ?? '';
    const description = frontmatterScalar(entries, 'description') ?? '';
    const sourceHash = hashSource(title, description, body);
    for (const lang of Object.keys(TARGETS)) {
      if (LANG && LANG !== lang) continue;
      jobs.push({
        kind: 'post',
        name: `${lang}/${file}`,
        lang,
        path: join(POSTS, lang, file),
        entries,
        title,
        description,
        body,
        zhText: text,
        sourceHash,
      });
    }
  }
  return jobs;
}

function aboutJobs() {
  if (ONLY && ONLY !== 'about') return [];
  const body = readFileSync(join(ABOUT, `${SOURCE}.md`), 'utf8').replace(/\r\n/g, '\n');
  const sourceHash = hashSource(body);
  return Object.keys(TARGETS)
    .filter((lang) => !LANG || LANG === lang)
    .map((lang) => ({
      kind: 'about',
      name: `about/${lang}.md`,
      lang,
      path: join(ABOUT, `${lang}.md`),
      body,
      zhText: body,
      sourceHash,
    }));
}

/** What to do with one job: skip, resync frontmatter only, or translate. */
function plan(job) {
  if (!existsSync(job.path)) return { action: 'translate', why: 'missing' };
  const current = readFileSync(job.path, 'utf8').replace(/\r\n/g, '\n');
  if (job.kind === 'about') {
    const mark = current.match(ABOUT_MARK_RE);
    if (!mark) return { action: 'skip', why: 'hand-edited (no machine-translation line)' };
    if (mark[1] === job.sourceHash && !FORCE) return { action: 'skip', why: 'up to date' };
    return { action: 'translate', why: FORCE ? 'forced' : 'original changed' };
  }
  const { entries, body } = parseFrontmatter(current);
  if (frontmatterScalar(entries, 'machineTranslated') !== 'true') {
    return { action: 'skip', why: 'hand-edited (machineTranslated is not true)' };
  }
  const had = frontmatterScalar(entries, 'sourceHash');
  const title = frontmatterScalar(entries, 'title');
  const description = frontmatterScalar(entries, 'description');
  if (FORCE) return { action: 'translate', why: 'forced' };
  // A translation from before this script existed is taken as current and stamped, rather than redone.
  if (!had || had === job.sourceHash) {
    const next = frontmatter(job.entries, title, description, job.sourceHash) + body;
    if (next === current) return { action: 'skip', why: 'up to date' };
    return { action: 'resync', why: had ? 'frontmatter changed' : 'adopting existing translation', content: next };
  }
  return { action: 'translate', why: 'original changed' };
}

async function generateOnce(job, lintFeedback = '') {
  if (job.kind === 'about') {
    const text = await translateBodySequential(job.lang, 'About', '', job.body, lintFeedback);
    return aboutMark(job.sourceHash) + text;
  }
  const parts = chunks(job.body);
  if (parts.length === 1) {
    const { title, description, body } = await translatePostSinglePass(job.lang, job.title, job.description, job.body, lintFeedback);
    return frontmatter(job.entries, title, description, job.sourceHash) + body;
  }
  const meta = await translateMeta(job.lang, job.title, job.description, lintFeedback);
  const body = await translateBodySequential(job.lang, meta.title, meta.description, job.body, lintFeedback);
  return frontmatter(job.entries, meta.title, meta.description, job.sourceHash) + body;
}

/** Translates a job, runs the deterministic i18n linter automatically, and retries with feedback if lint errors occur. */
async function run(job) {
  let lintFeedback = '';
  let lastErrors = [];
  for (let attempt = 0; attempt <= LINT_RETRIES; attempt++) {
    const candidate = await generateOnce(job, lintFeedback);
    const findings = lintMarkdownContent({
      filePath: job.path,
      lang: job.lang,
      text: candidate,
      zhText: job.zhText,
      isAbout: job.kind === 'about',
      checkSync: false,
    });
    const errors = findings.filter((f) => f.severity === 'error');
    const warnings = findings.filter((f) => f.severity === 'warn');

    if (errors.length === 0) {
      for (const w of warnings) {
        console.warn(`! ${job.name} L${w.line} [${w.rule}]: ${w.message}`);
      }
      return candidate;
    }

    lastErrors = errors;
    if (attempt < LINT_RETRIES) {
      console.warn(`! ${job.name}: ${errors.length} lint error(s) on attempt ${attempt + 1}; retrying with feedback...`);
      lintFeedback = formatLintFeedback(errors);
    }
  }

  const summary = lastErrors.map((e) => `L${e.line} [${e.rule}] ${e.message}`).join('; ');
  throw new Error(`failed deterministic i18n lint after ${LINT_RETRIES + 1} attempt(s): ${summary}`);
}

// ---------- main ----------

const jobs = [...postJobs(), ...aboutJobs()];
if (ONLY && jobs.length === 0) {
  const maybeDraft = join(POSTS, SOURCE, `${ONLY}.md`);
  if (!existsSync(maybeDraft)) die(`No original named ${ONLY} in src/content/posts/${SOURCE}/.`);
  process.exit(0);
}

// Translations whose original is gone would otherwise linger as orphan pages.
for (const lang of Object.keys(TARGETS)) {
  const dir = join(POSTS, lang);
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir)) {
    if (!existsSync(join(POSTS, SOURCE, file))) {
      console.warn(`! ${lang}/${file} has no original in ${SOURCE}/; delete it if the post is gone.`);
    }
  }
}

const planned = jobs.map((job) => ({ job, ...plan(job) }));
if (DRY) console.log(`Model: ${MODEL} | Chunk size: ${CHUNK_CHARS} chars | Drafts: ${INCLUDE_DRAFTS ? 'included' : 'skipped'}${REVIEW ? ' | QA review: enabled' : ''}`);
for (const { job, action, why } of planned) {
  const reviewTag = REVIEW && (action !== 'skip' || existsSync(job.path)) ? ' +review' : '';
  console.log(`${(action + reviewTag).padEnd(16)} ${job.name}  (${why})`);
}
if (DRY) process.exit(0);

let failed = 0;
await Promise.all(
  planned.map(async ({ job, action, content }) => {
    let writtenText = null;
    if (action !== 'skip') {
      try {
        const next = action === 'resync' ? content : await run(job);
        mkdirSync(dirname(job.path), { recursive: true });
        writeFileSync(job.path, next);
        writtenText = next;
        if (action === 'translate') console.log(`✓ ${job.name}`);
      } catch (e) {
        failed++;
        console.error(`✗ ${job.name}: ${e.message}`);
        return;
      }
    }

    if (REVIEW) {
      const targetText = writtenText ?? (existsSync(job.path) ? readFileSync(job.path, 'utf8').replace(/\r\n/g, '\n') : null);
      if (targetText) {
        try {
          const report = await reviewTranslation(job, targetText);
          console.log(`\n--- QA Review: ${job.name} ---\n${report}\n`);
        } catch (e) {
          console.error(`! QA review failed for ${job.name}: ${e.message}`);
        }
      }
    }
  }),
);

if (failed > 0) die(`${failed} translation(s) failed; nothing was written for them. Run again to retry.`);
console.log('Done. Read the diff before you commit.');

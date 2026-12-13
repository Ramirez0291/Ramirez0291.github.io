#!/usr/bin/env node
// Deterministic i18n & translation linter for rami0291-blog (zero external dependencies).
//
// Usage:
//   npm run lint:i18n                           lint all EN/JA posts, about pages, JSON & i18n source files
//   node scripts/lint-translations.mjs --json   emit machine-readable JSON report
//   node scripts/lint-translations.mjs --include-drafts  also check sync for draft ZH posts
//   node scripts/lint-translations.mjs <path-or-slug...>  lint only matching files
//
// Also exports reusable lint functions consumed by scripts/translate.mjs.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const POSTS_DIR = join(ROOT, 'src/content/posts');
const ABOUT_DIR = join(ROOT, 'src/about');
const AI_NATIVE_DIR = join(ROOT, 'src/data/ai-native');

export const I18N_SOURCE_FILES = [
  'src/i18n.ts',
  'src/seo.ts',
  'src/oddities.ts',
  'src/tools.ts',
  'src/data/graph-workflow.ts',
  'src/components/WorkflowDrive.astro',
  'src/components/WorkflowGraph.astro',
  'src/pages/404.astro',
];

export const ABOUT_MARK_RE =
  /^<!-- machine translation of zh\.md, sourceHash: (\w+)\. Delete this line to keep hand edits\. -->\r?\n/;

// ---------- Shared frontmatter & hashing helpers ----------

/** Splits a Markdown file into ordered frontmatter entries (raw text per key) and the body. */
export function parseFrontmatter(text) {
  const norm = text.replace(/\r\n/g, '\n');
  const m = norm.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { entries: [], body: norm, frontmatterLines: 0 };
  const entries = [];
  for (const line of m[1].split('\n')) {
    const key = line.match(/^([A-Za-z][\w-]*):/);
    if (key) entries.push({ key: key[1], raw: line });
    else if (entries.length > 0) entries[entries.length - 1].raw += '\n' + line;
  }
  const frontmatterLines = m[0].split('\n').length - 1;
  return { entries, body: norm.slice(m[0].length), frontmatterLines };
}

/** Reads a one-line scalar frontmatter value, unquoted. */
export function frontmatterScalar(entries, key) {
  const entry = entries.find((e) => e.key === key);
  if (!entry) return undefined;
  const value = entry.raw.slice(key.length + 1).trim();
  if (value.startsWith('"')) {
    try {
      return JSON.parse(value);
    } catch {
      return value.slice(1, -1);
    }
  }
  if (value.startsWith("'")) return value.slice(1, -1).replace(/''/g, "'");
  return value;
}

export function hashSource(...parts) {
  return createHash('sha256').update(parts.join('\u0000')).digest('hex').slice(0, 12);
}

// ---------- Rule tables ----------

// Strictly Simplified-only Chinese glyphs: mathematically verified NOT to exist in Shift-JIS / CP932
// (JIS X 0208 Joyo & Jinmeiyo Japanese), plus 3 archaic JIS Level 2 variants (网/弯/从) that never
// appear in modern Japanese prose and indicate raw Simplified Chinese leaks.
const SIMPLIFIED_ONLY_HANZI =
  '乐脏坛词窝复剧汇迁炼侥单实发们这进过说为对动时关门问间开长头书车东马鸟鱼龙风飞电线馆样滚码唤萝盘还种业产亿仅众优伤伦伟传伪佣侧侦俩备倾储兴养兽军农凤凯击凿划刘则创删剂剑办务劲势勋华协卖卢卫历厌厕厢启吴呐员呗呛呜呢哑哗哟啧啸喷团园围图圆场块坚坝坟坠垄垒垦垫报执扩扫扬扰抚抠抢护拟拥拦拧拨择挡挤挥挣损换搞摄摆摊撑撬攒敌敛旷显晓晕暂畅杀杂权极构枪枫柜柠标栈栋栏树桥桩检椭榄樱欢歼毁毕毙毡氢氧汉污汤沟沧沪泞泽洁洼浆浇测济浑浓涂涝涟涡涣涤润涨涩渐渔渗溃溅满滤滥滨滩灭灵灶灿烂烃烁热焕烦烧烫爷牵牺狈狮狰狱猎玛环现琐疟疡疮疯痪瘪瘫皑皱砖砚硕确碱祸离积秽窍窑窜窥竞筛筹签箫篮篱粪纠红纤约级纪纬纯纳纵纷纸纹纺纽练组绅细织终绊绍经绑绒结绕绘给绚络绝绞统继绩绪续绰绳维绵综绿缓缔编缘缚缝缩缴罗罚罢义习翘职联聪肃肠肤肾肿胀胁胜胶脐脑脓脸腊腻腾舆舰舱苏苍苇茧荡荣荤荧药莲获莹萤萧萨蓝蓟虏虑虽虾蚀蚁蚂蛊蛰蜕蜗蜡蝇衬袄裤览觉观规视计订认讨让训议讯记讲讳讶许讹论讼讽设访证评诅识诈诉诊诏译试诗诚话诞询该详语误诱诲诵请诸诺读诽课谁调谅谈谊谋谍谎谐谓谜谢谨谬谭谱谴赞赖赢跃跷转轮软轰轻载较辅辆辈辉辑输达迈运远违连迟适选逊递逻遗邓邮邻郑酝酿释鉴针钉钓钙钝钞钟钠钢钥钦钧钩钮钱钳钻铁铃铅铆铜铝铭铬铲银铸铺链销锁锅锋错锡锦键锻镇镜闪闭闯闰闲闷闸闹闺闻闽阀阁阅阉阎阐阔阳阴陈隐难雏雾韩页顶顷项顺须顽顾顿颁颂预颅领颇颈颊频颗题颜额颠颤飒飙饥饭饮饰饱饲饵饶饺饼饿馋驭驯驰驱驳驴驶驻驼驾骂骄骆骇验骏骑骗骚骤鲜鲤鲸鸡鸣鸥鸦鸭鸳鸵鸽鸿鹅鹊鹏鹤鹰齿龄龟网弯从';

const SIMPLIFIED_HANZI_RE = new RegExp(`[${SIMPLIFIED_ONLY_HANZI}]`, 'g');

const JA_BANNED_FALSE_FRIENDS = [
  { term: '調度ループ', hint: 'use スケジューリングループ / 制御ループ (調度 = furniture)' },
  { term: '高校の安全', hint: 'use 大学のセキュリティ (ZH 高校 = university)' },
  { term: '人工審査', hint: 'use 人間による審査 / 人手審査 (JA 人工 = artificial)' },
  { term: '人工が', hint: 'use 人間が / 人が (JA 人工 = artificial)' },
  { term: '人工確認', hint: 'use 人手確認 / 人間による確認' },
  { term: '人工調整', hint: 'use 手動調整 / 人手による調整' },
  { term: '人工否決', hint: 'use 人間による拒否権' },
  { term: '人工ラベル', hint: 'use 人手ラベリング / 人間によるラベリング' },
  { term: '管用', hint: 'use 有効 / 効く (JA 管用 = plumbing pipes)' },
  { term: '古いライブラリ', hint: 'use 旧データベース (DB, not code library)' },
  { term: '正式なライブラリ', hint: 'use 本番データベース (DB, not code library)' },
  { term: 'ペーパーフロア', hint: 'use 二次元キャラ (纸片人)' },
  { term: 'マイクロチューニング', hint: 'use ファインチューニング (fine-tuning)' },
  { term: 'ハンドオーバー単', hint: 'use 引き継ぎ書 (交接单)' },
  { term: '落日終端', hint: 'use 落日ターミナル / 落日端末 (終端 = cable termination)' },
  { term: '堅実な蓄力', hint: 'use 堅実な準備 / 基盤充実 (蓄力 is a CN calque)' },
  { term: '幻覚の丸腰', hint: 'use ハルシネーション暴走 / 無防備なハルシネーション' },
  { term: '正則スクリプト', hint: 'use 正規表現スクリプト (正則 = holomorphic/regular)' },
  { term: 'コーディング迂回', hint: 'use エンコーディング迂回 (编码绕过)' },
  { term: '医保をスワイプ', hint: 'use 保険適用 (刷医保)' },
  { term: 'AI 大人', hint: 'use AI 様 (JA 大人 = adult)' },
  { term: 'AI 嬢', hint: 'use AI お嬢様 (AI 大小姐)' },
  { term: '最終幻想', hint: 'use ファイナルファンタジー (Final Fantasy)' },
  { term: '焦点タイマー', hint: 'use 集中タイマー / フォーカスタイマー' },
  { term: 'エラースタック対戦', hint: 'use エラースタックトレース' },
  { term: 'Agent をアップロード', hint: 'use Agent を導入 (上 Agent)' },
];

const JA_STRICT_PRONOUNS = ['お前', '貴様', '我は'];
const EN_CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff]/g;
const EN_FULLWIDTH_PUNCT_RE = /——|[｜【】。　、，]/g;
const INTERNAL_UNLOCALIZED_LINK_RE =
  /\]\(((?:https?:\/\/rami0291\.com)?\/(?:notes|analysis|lab|odd|about)(?:\/[^)\s]*)?)\)/g;
const INTERNAL_UNLOCALIZED_HREF_RE =
  /href=["']((?:https?:\/\/rami0291\.com)?\/(?:notes|analysis|lab|odd|about)(?:\/[^"'\s]*)?)["']/g;

// ---------- Helpers ----------

function toRel(filePath) {
  return relative(ROOT, filePath).replace(/\\/g, '/');
}

/** Strips Markdown link/image URL targets, inline code spans, and bare URLs for prose scanning. */
function stripInlineMarkupForProse(line) {
  return line
    .replace(/`[^`]*`/g, ' ')
    .replace(/\]\([^)]*\)/g, ']()')
    .replace(/https?:\/\/\S+/g, ' ');
}

function stripQuotedJapaneseDialogue(line) {
  return line.replace(/「[^」]*」/g, '').replace(/『[^』]*』/g, '');
}

/** Removes explicitly glossed Chinese quotes like 「帮你选（選品サポート）」 so they can be reported as warn instead of error. */
function stripGlossedChineseQuotes(line) {
  return line.replace(/「[^」\n]*（[^）\n]*）[^」\n]*」/g, '');
}

function countBlockquoteBlocks(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  let fence = false;
  let blocks = 0;
  let inQuote = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      fence = !fence;
      inQuote = false;
      continue;
    }
    if (fence) continue;
    const isQ = /^\s*>/.test(line);
    if (isQ && !inQuote) blocks++;
    inQuote = isQ;
  }
  return blocks;
}

// ---------- Line-level EN & JA text checks ----------

function checkEnLine(findings, file, lineNo, text, { inCode = false } = {}) {
  if (inCode) {
    const cjk = text.match(EN_CJK_RE);
    if (cjk) {
      findings.push({
        file,
        line: lineNo,
        rule: 'en-cjk-in-code',
        severity: 'warn',
        message: `CJK characters inside EN code block (${[...new Set(cjk)].slice(0, 8).join('')})`,
      });
    }
    return;
  }

  const prose = stripInlineMarkupForProse(text);
  const cjk = prose.match(EN_CJK_RE);
  if (cjk) {
    findings.push({
      file,
      line: lineNo,
      rule: 'en-cjk-leak',
      severity: 'error',
      message: `Leaked CJK characters in EN prose: "${[...new Set(cjk)].slice(0, 10).join('')}"`,
    });
  }

  const punct = prose.match(EN_FULLWIDTH_PUNCT_RE);
  if (punct) {
    const uniq = [...new Set(punct)].map((p) => (p === '\u3000' ? 'U+3000 (full-width space)' : p));
    findings.push({
      file,
      line: lineNo,
      rule: 'en-fullwidth-punct',
      severity: 'error',
      message: `Chinese/full-width punctuation in EN text: ${uniq.join(', ')}`,
    });
  }
}

function checkJaLine(findings, file, lineNo, text, { inCode = false } = {}) {
  if (inCode) return;

  const prose = stripInlineMarkupForProse(text);

  // 1. Simplified-only Chinese glyphs
  const rawMatches = prose.match(SIMPLIFIED_HANZI_RE);
  if (rawMatches) {
    const unglossed = stripGlossedChineseQuotes(prose);
    const unglossedMatches = unglossed.match(SIMPLIFIED_HANZI_RE);
    if (unglossedMatches) {
      findings.push({
        file,
        line: lineNo,
        rule: 'ja-simplified-hanzi',
        severity: 'error',
        message: `Simplified-only Chinese glyph(s) in JA text: "${[...new Set(unglossedMatches)].join('')}"`,
      });
    } else {
      findings.push({
        file,
        line: lineNo,
        rule: 'ja-simplified-hanzi-glossed',
        severity: 'warn',
        message: `Quoted Simplified Chinese glyph(s) with gloss: "${[...new Set(rawMatches)].join('')}"`,
      });
    }
  }

  // 2. Banned ZH->JA false-friend collocations
  for (const { term, hint } of JA_BANNED_FALSE_FRIENDS) {
    if (prose.includes(term)) {
      findings.push({
        file,
        line: lineNo,
        rule: 'ja-false-friend',
        severity: 'error',
        message: `Banned JA false-friend/calque "${term}" (${hint})`,
      });
    }
  }

  // 3. Banned JA pronouns
  for (const pronoun of JA_STRICT_PRONOUNS) {
    if (prose.includes(pronoun)) {
      findings.push({
        file,
        line: lineNo,
        rule: 'ja-banned-pronoun',
        severity: 'error',
        message: `Banned JA pronoun "${pronoun}" (use 私 / omit / あなた)`,
      });
    }
  }
  const outsideQuotes = stripQuotedJapaneseDialogue(prose);
  if (outsideQuotes.includes('俺')) {
    findings.push({
      file,
      line: lineNo,
      rule: 'ja-banned-pronoun',
      severity: 'error',
      message: 'Banned JA pronoun "俺" outside dialogue quotes (use 私)',
    });
  }

  // 4. Double punctuation typo (e.g. ここ、どこ？。)
  if (/[？！]。/.test(prose)) {
    findings.push({
      file,
      line: lineNo,
      rule: 'ja-double-punctuation',
      severity: 'error',
      message: 'Stray period after Japanese question/exclamation mark ("？。" / "！。")',
    });
  }
}

// ---------- Markdown linting (posts & about) ----------

/**
 * Lints a translated Markdown document (EN or JA), optionally comparing against its ZH original.
 * Exported so scripts/translate.mjs can lint generated translations immediately.
 */
export function lintMarkdownContent({ filePath, lang, text, zhText = null, isAbout = false, checkSync = true }) {
  const file = toRel(filePath);
  const findings = [];
  const norm = text.replace(/\r\n/g, '\n');
  const lines = norm.split('\n');

  // Parse frontmatter for posts
  const parsed = isAbout ? { entries: [], body: norm, frontmatterLines: 0 } : parseFrontmatter(norm);
  const zhParsed = zhText ? (isAbout ? { entries: [], body: zhText.replace(/\r\n/g, '\n') } : parseFrontmatter(zhText)) : null;

  // 1. Line-by-line scan (frontmatter title/description + body)
  let inFence = false;
  let fenceLang = '';
  let mermaidStartLine = 0;
  let mermaidLines = [];

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const line = lines[i];

    // Inside YAML frontmatter: only check title and description values
    if (!isAbout && lineNo <= parsed.frontmatterLines) {
      const fmMatch = line.match(/^(title|description):\s*(.*)$/);
      if (fmMatch) {
        const val = fmMatch[2];
        if (lang === 'en') checkEnLine(findings, file, lineNo, val);
        else if (lang === 'ja') checkJaLine(findings, file, lineNo, val);
      }
      continue;
    }

    // HTML comments (e.g., ABOUT_MARK)
    if (/^\s*<!--[\s\S]*?-->\s*$/.test(line)) continue;

    // Code fences
    const fenceMatch = line.match(/^\s*(```|~~~)([^\n]*)$/);
    if (fenceMatch) {
      if (!inFence) {
        inFence = true;
        fenceLang = fenceMatch[2].trim().toLowerCase();
        if (fenceLang.startsWith('mermaid')) {
          mermaidStartLine = lineNo;
          mermaidLines = [];
        }
      } else {
        if (fenceLang.startsWith('mermaid')) {
          checkMermaidBlock(findings, file, mermaidStartLine, mermaidLines);
        }
        inFence = false;
        fenceLang = '';
      }
      continue;
    }

    if (inFence) {
      if (fenceLang.startsWith('mermaid')) {
        mermaidLines.push({ lineNo, line });
        // Mermaid labels are visible to readers, so check language rules on Mermaid lines too
        if (lang === 'en') checkEnLine(findings, file, lineNo, line);
        else if (lang === 'ja') checkJaLine(findings, file, lineNo, line);
      } else if (lang === 'en') {
        checkEnLine(findings, file, lineNo, line, { inCode: true });
      }
      continue;
    }

    // Normal prose line
    if (lang === 'en') checkEnLine(findings, file, lineNo, line);
    else if (lang === 'ja') checkJaLine(findings, file, lineNo, line);

    // Unlocalized internal links
    for (const re of [INTERNAL_UNLOCALIZED_LINK_RE, INTERNAL_UNLOCALIZED_HREF_RE]) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(line)) !== null) {
        findings.push({
          file,
          line: lineNo,
          rule: 'unlocalized-internal-link',
          severity: 'error',
          message: `Unlocalized internal blog link "${m[1]}" (expected /${lang}/ prefix)`,
        });
      }
    }

    // Padded inline KaTeX ($ ... $)
    const noInlineCode = line.replace(/`[^`]*`/g, '');
    const noDisplayMath = noInlineCode.replace(/\$\$[\s\S]*?\$\$/g, '');
    const katexRe = /(?<!\\)\$(?!\$)([^$\n]+?)(?<!\\)\$(?!\$)/g;
    let km;
    while ((km = katexRe.exec(noDisplayMath)) !== null) {
      if (/^\s|\s$/.test(km[1])) {
        findings.push({
          file,
          line: lineNo,
          rule: 'katex-padded-inline',
          severity: 'error',
          message: `Padded inline KaTeX "${km[0]}" (remove spaces inside $...$)`,
        });
      }
    }
  }

  // 2. EN currency leak check (yen mentioned in EN when ZH does not mention yen)
  if (lang === 'en' && zhText && !/日元|日币|円|JPY/i.test(zhText)) {
    const bodyLines = norm.split('\n');
    let fence = false;
    bodyLines.forEach((l, idx) => {
      if (/^\s*(```|~~~)/.test(l)) {
        fence = !fence;
        return;
      }
      if (fence) return;
      if (/\byen\b|円/i.test(stripInlineMarkupForProse(l))) {
        findings.push({
          file,
          line: idx + 1,
          rule: 'en-jpy-currency-leak',
          severity: 'error',
          message: 'Japanese yen leaked into EN text (ZH source does not mention yen)',
        });
      }
    });
  }

  // 3. JA low Hiragana/Katakana ratio check (catches untranslated EN/ZH bodies like ja/graph-workflow.md)
  if (lang === 'ja') {
    const proseOnly = parsed.body
      .replace(/^<!--[\s\S]*?-->\s*/g, '')
      .replace(/^([ \t]*)(```|~~~)[^\n]*\n[\s\S]*?\n\1\2[ \t]*$/gm, '')
      .replace(/\]\([^)]*\)/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/`[^`]*`/g, '')
      .replace(/\s+/g, '');
    if (proseOnly.length >= 200) {
      const kanaCount = (proseOnly.match(/[\u3040-\u309f\u30a0-\u30ff]/g) ?? []).length;
      const ratio = kanaCount / proseOnly.length;
      if (ratio < 0.15) {
        findings.push({
          file,
          line: Math.min(parsed.frontmatterLines + 1, lines.length),
          rule: 'ja-low-kana-ratio',
          severity: 'error',
          message: `JA body has only ${(ratio * 100).toFixed(1)}% Hiragana/Katakana (<15%) — likely untranslated`,
        });
      }
    }
  }

  // 4. Structural & sync checks against ZH original
  if (zhParsed) {
    const zhBq = countBlockquoteBlocks(zhParsed.body);
    const curBq = countBlockquoteBlocks(parsed.body);
    if (zhBq !== curBq) {
      findings.push({
        file,
        line: 1,
        rule: 'blockquote-count-mismatch',
        severity: 'warn',
        message: `Blockquote count mismatch vs ZH (zh=${zhBq}, ${lang}=${curBq})`,
      });
    }

    if (checkSync) {
      if (isAbout) {
        const mark = norm.match(ABOUT_MARK_RE);
        const expected = hashSource(zhParsed.body);
        if (mark && mark[1] !== expected) {
          findings.push({
            file,
            line: 1,
            rule: 'stale-source-hash',
            severity: 'error',
            message: `Stale sourceHash (${mark[1]} != ZH ${expected})`,
          });
        }
      } else {
        const isMachine = frontmatterScalar(parsed.entries, 'machineTranslated') === 'true';
        const hadHash = frontmatterScalar(parsed.entries, 'sourceHash');
        const zhTitle = frontmatterScalar(zhParsed.entries, 'title') ?? '';
        const zhDesc = frontmatterScalar(zhParsed.entries, 'description') ?? '';
        const expected = hashSource(zhTitle, zhDesc, zhParsed.body);
        if (isMachine && hadHash && hadHash !== expected) {
          const hashLine = lines.findIndex((l) => l.startsWith('sourceHash:')) + 1 || 1;
          findings.push({
            file,
            line: hashLine,
            rule: 'stale-source-hash',
            severity: 'error',
            message: `Stale sourceHash (${hadHash} != ZH ${expected})`,
          });
        }
      }
    }
  }

  return findings;
}

function checkMermaidBlock(findings, file, _startLine, mermaidLines) {
  const dupRe = /([^[\](){}"'\n<>|]+?)<br\s*\/?>\s*([^[\](){}"'\n<>|]+)/gi;
  for (const { lineNo, line } of mermaidLines) {
    dupRe.lastIndex = 0;
    let m;
    while ((m = dupRe.exec(line)) !== null) {
      const left = m[1].trim().toLowerCase();
      const right = m[2].trim().toLowerCase();
      if (right.length < 4) continue;
      // Exact duplicate ("Human review<br/>Human review") or prefix+duplicate ("_proposals/ Change proposals<br/>Change proposals")
      const isExact = left === right;
      const isSuffixDup =
        left.endsWith(right) && (left.length === right.length || /[\s/:：]/.test(left[left.length - right.length - 1]));
      if (isExact || isSuffixDup) {
        findings.push({
          file,
          line: lineNo,
          rule: 'mermaid-duplicated-label',
          severity: 'error',
          message: `Duplicated Mermaid <br/> label: "${m[0].trim()}"`,
        });
      }
    }
  }
}

// ---------- JSON linting (src/data/ai-native/{en,ja}.json) ----------

export function lintJsonContent({ filePath, lang, text, zhText = null }) {
  const file = toRel(filePath);
  const findings = [];
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const zhHasYen = zhText ? /日元|日币|円|JPY/i.test(zhText) : true;

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const line = lines[i];
    // Extract JSON string value portion after "key": or standalone array string
    const strMatch = line.match(/:\s*"((?:\\.|[^"\\])*)"\s*,?\s*$/) || line.match(/^\s*"((?:\\.|[^"\\])*)"\s*,?\s*$/);
    if (!strMatch) continue;
    let val;
    try {
      val = JSON.parse(`"${strMatch[1]}"`);
    } catch {
      val = strMatch[1];
    }

    if (lang === 'en') {
      checkEnLine(findings, file, lineNo, val);
      if (!zhHasYen && /\byen\b|円/i.test(val)) {
        findings.push({
          file,
          line: lineNo,
          rule: 'en-jpy-currency-leak',
          severity: 'error',
          message: 'Japanese yen leaked into EN JSON string (ZH source does not mention yen)',
        });
      }
    } else if (lang === 'ja') {
      checkJaLine(findings, file, lineNo, val);
    }
  }
  return findings;
}

// ---------- Source file linting (.ts / .astro) ----------

/**
 * Extracts locale-scoped strings (en / ja) and locale-unaware bugs from TypeScript & Astro i18n files.
 */
export function lintSourceFile(filePath) {
  const file = toRel(filePath);
  const findings = [];
  const text = readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  const lines = text.split('\n');

  // Track top-level locale block (`  en: {`, `  ja: {`, `  zh: {`) via brace depth
  let blockLang = null;
  let blockDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const line = lines[i];

    // Global source checks regardless of locale block:
    // 1. Locale-unaware .join('。') (injects Chinese period into EN strings)
    if (/\.join\(\s*['"]。['"]\s*\)/.test(line)) {
      findings.push({
        file,
        line: lineNo,
        rule: 'locale-unaware-cjk-join',
        severity: 'error',
        message: "Locale-unaware `.join('。')` injects a Chinese period into EN output",
      });
    }

    // 2. Double JA punctuation anywhere in template (e.g. 404.astro `ここ、どこ？。`)
    if (/[？！]。/.test(line)) {
      findings.push({
        file,
        line: lineNo,
        rule: 'ja-double-punctuation',
        severity: 'error',
        message: 'Stray period after Japanese question/exclamation mark ("？。" / "！。")',
      });
    }

    // 3. Inline single-line locale properties: `en: '...'` or `ja: '...'`
    // (handles both `{ zh: '...', en: '...', ja: '...' }` and multi-line `en: '...',`)
    const inlinePropRe = /\b(en|ja):\s*(['"])((?:\\.|(?!\2)[^\\])*)\2/g;
    let matchedInline = false;
    let pm;
    while ((pm = inlinePropRe.exec(line)) !== null) {
      matchedInline = true;
      const pLang = pm[1];
      const val = pm[3];
      if (pLang === 'en') checkEnLine(findings, file, lineNo, val);
      else if (pLang === 'ja') checkJaLine(findings, file, lineNo, val);
    }

    // 4. Multi-line locale block tracking (`en: { ... }`, `ja: { ... }`, `zh: { ... }`)
    const blockStart = line.match(/^\s{2,4}(zh|en|ja):\s*\{/);
    if (blockStart && !blockLang) {
      blockLang = blockStart[1];
      blockDepth = 0;
    }

    if (blockLang) {
      if (!matchedInline && (blockLang === 'en' || blockLang === 'ja')) {
        // Extract all string literals on this line (skip pure comment lines)
        const trimmed = line.trim();
        if (!trimmed.startsWith('//') && !trimmed.startsWith('/*')) {
          const strRe = /(['"])((?:\\.|(?!\1)[^\\])*)\1/g;
          let sm;
          while ((sm = strRe.exec(line)) !== null) {
            const val = sm[2];
            if (blockLang === 'en') checkEnLine(findings, file, lineNo, val);
            else if (blockLang === 'ja') checkJaLine(findings, file, lineNo, val);
          }
        }
      }

      // Update brace balance (ignoring braces inside quotes)
      const stripped = line.replace(/(['"])(?:\\.|(?!\1)[^\\])*\1/g, '');
      for (const ch of stripped) {
        if (ch === '{') blockDepth++;
        else if (ch === '}') blockDepth--;
      }
      if (blockDepth <= 0) {
        blockLang = null;
        blockDepth = 0;
      }
    }
  }

  return findings;
}

// ---------- Full repository runner ----------

function matchesFilter(filePath, filters) {
  if (!filters || filters.length === 0) return true;
  const rel = toRel(filePath);
  const abs = resolve(filePath).replace(/\\/g, '/');
  return filters.some((f) => {
    const norm = f.replace(/\\/g, '/');
    return rel.includes(norm) || abs.endsWith(norm);
  });
}

export function lintAll({ root = ROOT, filters = [], includeDrafts = false } = {}) {
  const findings = [];
  const checkedFiles = new Set();

  // 1. Blog posts (EN & JA compared against ZH)
  const zhPostsDir = join(root, 'src/content/posts/zh');
  if (existsSync(zhPostsDir)) {
    const zhFiles = readdirSync(zhPostsDir)
      .filter((f) => /\.mdx?$/.test(f))
      .sort();

    for (const file of zhFiles) {
      const zhPath = join(zhPostsDir, file);
      const zhText = readFileSync(zhPath, 'utf8');
      const zhParsed = parseFrontmatter(zhText);
      const isDraft = frontmatterScalar(zhParsed.entries, 'draft') === 'true';

      for (const lang of ['en', 'ja']) {
        const targetPath = join(root, 'src/content/posts', lang, file);
        if (!matchesFilter(targetPath, filters)) continue;

        if (!existsSync(targetPath)) {
          if (!isDraft || includeDrafts) {
            findings.push({
              file: toRel(targetPath),
              line: 1,
              rule: 'missing-translation',
              severity: 'warn',
              message: `Missing ${lang.toUpperCase()} translation for published zh/${file}`,
            });
          }
          continue;
        }

        checkedFiles.add(toRel(targetPath));
        const text = readFileSync(targetPath, 'utf8');
        findings.push(
          ...lintMarkdownContent({
            filePath: targetPath,
            lang,
            text,
            zhText,
            isAbout: false,
            checkSync: !isDraft || includeDrafts,
          }),
        );
      }
    }
  }

  // 2. About pages
  const zhAboutPath = join(root, 'src/about/zh.md');
  const zhAboutText = existsSync(zhAboutPath) ? readFileSync(zhAboutPath, 'utf8') : null;
  for (const lang of ['en', 'ja']) {
    const targetPath = join(root, 'src/about', `${lang}.md`);
    if (!existsSync(targetPath) || !matchesFilter(targetPath, filters)) continue;
    checkedFiles.add(toRel(targetPath));
    findings.push(
      ...lintMarkdownContent({
        filePath: targetPath,
        lang,
        text: readFileSync(targetPath, 'utf8'),
        zhText: zhAboutText,
        isAbout: true,
        checkSync: true,
      }),
    );
  }

  // 3. AI-Native JSON files
  const zhJsonPath = join(root, 'src/data/ai-native/zh.json');
  const zhJsonText = existsSync(zhJsonPath) ? readFileSync(zhJsonPath, 'utf8') : null;
  for (const lang of ['en', 'ja']) {
    const targetPath = join(root, 'src/data/ai-native', `${lang}.json`);
    if (!existsSync(targetPath) || !matchesFilter(targetPath, filters)) continue;
    checkedFiles.add(toRel(targetPath));
    findings.push(
      ...lintJsonContent({
        filePath: targetPath,
        lang,
        text: readFileSync(targetPath, 'utf8'),
        zhText: zhJsonText,
      }),
    );
  }

  // 4. Key i18n source files
  for (const relPath of I18N_SOURCE_FILES) {
    const fullPath = join(root, relPath);
    if (!existsSync(fullPath) || !matchesFilter(fullPath, filters)) continue;
    checkedFiles.add(relPath);
    findings.push(...lintSourceFile(fullPath));
  }

  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warn').length;
  return {
    findings,
    summary: {
      filesChecked: checkedFiles.size,
      errors,
      warnings,
      total: findings.length,
    },
  };
}

// ---------- CLI entrypoint ----------

function formatReport(result) {
  const { findings, summary } = result;
  if (findings.length === 0) {
    console.log(`✓ lint:i18n passed (${summary.filesChecked} files checked, 0 errors, 0 warnings)`);
    return;
  }

  const byFile = new Map();
  for (const item of findings) {
    if (!byFile.has(item.file)) byFile.set(item.file, []);
    byFile.get(item.file).push(item);
  }

  for (const [file, items] of byFile) {
    console.log(`\n${file}`);
    items.sort((a, b) => a.line - b.line || a.rule.localeCompare(b.rule));
    for (const item of items) {
      const tag = item.severity === 'error' ? 'ERROR' : 'WARN ';
      console.log(`  L${String(item.line).padEnd(4)} [${tag}] (${item.rule}) ${item.message}`);
    }
  }

  console.log(
    `\nSummary: ${summary.filesChecked} files checked, ${summary.errors} error(s), ${summary.warnings} warning(s).`,
  );
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const includeDrafts = args.includes('--include-drafts');
  const filters = args.filter((a) => !a.startsWith('--'));

  const result = lintAll({ filters, includeDrafts });
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    formatReport(result);
  }
  process.exit(result.summary.errors > 0 ? 1 : 0);
}

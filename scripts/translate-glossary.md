# Translation Specification & Glossary (ZH → EN / JA)

Author voice: Rami0291 — a Forward Deployed Engineer living in Japan writing candid, sharp, sometimes sarcastic field notes and industry analysis about putting AI agents to work in real companies.

---

## 1. Voice, Register & Localization Rules

### Japanese (`ja`)
- **Blog posts (`src/content/posts/ja/*.md`)**: Strictly **plain style (`だ・である`)** throughout — including intros, analysis pieces, and closing CTAs. Never mix `です・ます` into blog posts.
- **Interactive UI, tools & diagnostic quizzes** (`src/i18n.ts`, `src/data/ai-native/ja.json`, `src/data/graph-workflow.ts`, `src/components/*.astro`): Use **consistent polite style (`です・ます`)** across questions, explanations, and hints. Never mix `〜ていませんか？` with casual `〜ない？` in the same tool.
- **Pronouns (strict)**:
  - First person: `私` (or omit when natural in Japanese).
  - Second person: omit when natural, or use `あなた` / `読者` / `チーム`.
  - **BANNED**: `お前`, `俺`, `我は`, `貴様`, `てめえ`, rough imperative endings like `〜思うなよ`.
- **Typography**: Use full-width Japanese punctuation (`。`, `、`, `「」`, `（）`, `：`), with a half-width space between Japanese text and Latin words or digits (`AI Agent を企業の現場へ`, `3 年以内`).
- **No Simplified Chinese leaks**: Never emit Simplified-only Chinese glyphs (`乐`, `网`, `脏`, `坛`, `词`, `窝`, `剧`, `云`, `汇`, `采`, `迁`, `炼`, `侥`, `弯`, `单`, `实`, `发`, `们`, `这`, `进`, `过`, etc.) or untranslated Chinese phrases (`上下文`, `回滚`, `单据`, `附件`, `流程`, `汇总`, `漫剧`, `网文`).
- **No stray English words mid-sentence** when natural Japanese terms exist (`owner` → `責任者` / `オーナー`, `burn` in workflow context → `破棄`).

### English (`en`)
- **Style**: American spelling. Write as a native technical writer — natural, direct, and idiomatic, never word-for-word Chinglish.
- **No bowdlerization / sanitization**: Preserve the author's candid, opinionated, sometimes irreverent or NSFW-adjacent phrasing. Do **not** sanitize topics (`搞瑟瑟的` → `the NSFW / erotica crowd`, never `the image generation crowd`).
- **No CJK or full-width punctuation leaks**: Never emit CJK characters or full-width punctuation (`——`, `｜`, `【`, `】`, `。`, `　`, `、`, `，`, `：`) in English prose, titles, JSON, or SEO metadata. Use standard ASCII punctuation (`—`, `|`, `[ ]`, `.`, `,`, `:`, normal space).
- **Currency localization**: **Never leak Japanese yen (`yen` / `円`) into English** when translating from Chinese (`块` / `元`). For RMB figures in Chinese originals:
  - In analytical/factual claims: write `RMB 200` / `CNY 200` (optionally with an approximate USD equivalent in parentheses if helpful).
  - In illustrative hypothetical examples (e.g., `不要超过 200 块`): localize cleanly to USD (e.g., `\$30`) or `RMB 200` — never copy JA's `5,000 yen`.

### Markdown, Links, Math & Mermaid (Both Languages)
- **Internal blog links**: Always localize same-site links on `rami0291.com` or root-relative paths (`/notes/...`, `/analysis/...`, `/lab/...`, `/odd/...`, `/about/`):
  - EN: prefix with `/en` (e.g., `https://rami0291.com/en/notes/...` or `/en/notes/...`).
  - JA: prefix with `/ja` (e.g., `https://rami0291.com/ja/notes/...` or `/ja/notes/...`).
  - Preserve `#fragment` anchors unchanged.
- **KaTeX math & currency `$`**: On this site a bare `$` opens math mode. Never add padding spaces inside inline math (`$Y - X > 20$`, NOT `$ Y - X > 20 $`). Always escape literal currency dollar signs as `\$` (e.g., `\$10 billion`, `\$20`).
- **Mermaid diagrams**: Preserve node IDs and arrows. If a Chinese Mermaid label has a bilingual line break like `变更提案<br/>Change proposals`, translate it into a single clean target-language label — **never** duplicate the label (`Change proposals<br/>Change proposals`).
- **Formatting integrity**: Preserve blockquotes (`>`), horizontal rules (`---`), heading levels, and valid italic/bold nesting (never nest `*...*` inside `*...*`).

---

## 2. Numerals, Units & Polarity Rules (High-Risk Errors)

Always double-check every number, unit, scope, and negation against the Chinese original:

| Chinese | Exact Value | Common Error to Avoid |
|---|---|---|
| `1 亿` | 100 million (10^8) | Confusing `亿` with billion (10^9) |
| `10 亿` | 1 billion (`\$1B`) | Writing `\$10B` |
| `100 亿` / `一百多亿` | 10 billion / over `\$10 billion` | Writing `\$100 billion` (10x error!) |
| `几万` | tens of thousands (10^4) | Inflating to `millions` (100x error!) |
| `八成` / `六成` | 80% / 60% (`成` = 10%) | Writing `six percent` for `六成` (10x error!) |
| `百八十` | roughly 80 to 100 (~100) | Writing `100–200` |
| `不到三十分之一` | less than 1/30th | Weakening to vague `a fraction` |
| `大约 100 份` | roughly 100 | Inventing an unstated range (`50–100`) |
| `三个 20 美元档订阅的周额度` | weekly quotas of three `\$20`-tier subscriptions | Writing `three weeks' worth of \$20 subscriptions` |
| `这类企业八成的核心规则` | 80% of the core rules in these companies | Shifting scope to `In 80% of these companies` |
| `刚上小学的孩子` | kids who just started elementary school (~6–7 yrs) | Reversing to `barely out of elementary school` |

- **Negation & polarity lock**: Never drop `不` / `没` / `未` / `非` / `不止` / `撤回`. Double-check:
  - `必须字节级不变` = must remain byte-for-byte **unchanged** (NEVER `変わらなければならない`).
  - `前几个字不拒答` = **not** refusing in the first few tokens (NEVER `refusing in the first few tokens`).
  - `连……都不止这个数` = even X would **exceed** that number (NEVER `それ以上は伸びなかった`).
  - `从核心生产链路撤回辅助位` = pull back from core production **to** an assistive role (NEVER withdraw the assistive role).

---

## 3. False-Friends & Anti-Calque Banlist (ZH → JA & ZH → EN)

| Chinese | Context / True Meaning | BANNED Rendering | Canonical EN | Canonical JA |
|---|---|---|---|---|
| `调度` / `调度循环` | task/session scheduling loop | JA: `調度` / `調度ループ` (JA `調度` = furniture!) | scheduling / dispatch loop | スケジューリング / 制御ループ / スケジューリングループ |
| `高校` | university / higher education | EN: `High school`; JA: `高校` | university / academic | 大学 |
| `人工` | human / manual (by people) | JA: `人工審査` / `人工が` / `人工確認` / `人工調整` / `人工否決` / `人工ラベル` (JA `人工` = artificial!) | human / manual | 人手による / 人間による / 手動（人手確認・人間による審査・手動調整・人間による拒否権・人手ラベリング） |
| `旧库` / `正式库` | legacy / production database | EN: `old repo`; JA: `古いライブラリ` / `正式なライブラリ` | legacy database / production database | 旧データベース / 本番データベース |
| `编码` | (1) master-data SKU/ID code; (2) text/Base64 encoding | EN: `encoding` (for SKU IDs); JA: `コーディング` / `コーディング迂回` | (1) ID / SKU code / master-data code; (2) encoding bypass | (1) 識別コード / マスタコード; (2) エンコーディング迂回 |
| `敏感` / `敏感词` | NSFW / taboo / content-moderated terms | JA: `機密情報` / `機密情報単語` / `敏感词` | sensitive / NSFW / restricted / blocked terms | センシティブ / 規制対象 / NG ワード |
| `管用` | effective / actually works | JA: `管用` (JA `管用` = for plumbing pipes!) | works / is effective | 効く / 有効だ |
| `正则` | regular expression (regex) | JA: `正則` / `正則スクリプト` | regex / regular expression | 正規表現 |
| `工程` | software/systems engineering | JA: `工程` (manufacturing step) | engineering | エンジニアリング |
| `线上` | production environment (live) | EN: `online` | in production / live | 本番環境 |
| `广度搜索` | broad exploratory research | EN: `Breadth-First Search` (graph algorithm) | broad exploratory search / wide search | 広範な探索 / 幅広の調査 |
| `计入营业成本` | allocate expense to COGS | EN: `capitalize` (opposite accounting effect!) | allocate to cost of revenue (COGS) | 売上原価に計上する |
| `大人` (`AI 大人`) | Lord / Overlord (humorous) | JA: `AI 大人` (JA `大人` = adult!) | our AI overlords | AI 様 |
| `终端` (`落日终端`) | computer terminal | JA: `終端` / `落日終端` (cable termination) | terminal (`Solar Terminal`) | 端末 / ターミナル (`落日ターミナル` / `Solar Terminal`) |
| `微调` | model fine-tuning | JA: `マイクロチューニング` | fine-tuning | ファインチューニング |
| `交接单` | handoff document / sheet | JA: `ハンドオーバー単` | handoff doc / handoff sheet | 引き継ぎ書 |
| `稳健蓄势区` | quadrant with solid foundations building momentum | JA: `堅実な蓄力ゾーン` (`蓄力` is a CN calque) | Steady Buildup Zone / Ready-to-Scale Zone | 堅実な準備ゾーン / 基盤充実ゾーン |
| `幻觉裸奔区` | deploying AI into prod without guardrails or clean data | EN: `hallucination run-naked zone`; JA: `幻覚の丸腰ゾーン` | Hallucination Danger Zone / Unguarded Hallucination Zone | ハルシネーション暴走ゾーン / 無防備なハルシネーション領域 |
| `上 Agent` | adopt / roll out an agent | JA: `Agent をアップロード` | roll out / deploy an Agent | Agent を導入する |
| `逃票` | fare evasion / bypassing a gate | JA: `乗り越し` | fare evasion / bypassing the gate | キセル / 無賃乗車 / ゲートすり抜け |
| `专注计时器` | focus timer | JA: `焦点タイマー` | focus timer | 集中タイマー / フォーカスタイマー |
| `跑` (tests/code) | run / execute | JA: `走行する` | run / execute | 実行する / 動かす |
| `报错堆栈` | error stack trace | JA: `エラースタック対戦` | error stack trace | エラースタックトレース |
| `从物理上` (model weights) | at the weight / parameter level | EN: `at the hardware level` | at the weight level / in the weights | 重みレベルで / パラメータレベルで |
| `自己调数据` | query / pull data | EN: `adjust their own data` | query / pull their own data | 自分でデータを抽出・取得する |
| `重新放权` | re-delegate autonomy | EN: `Reset permissions` | gradually re-delegate autonomy | 段階的に権限を委譲し直す |
| `逆向闭环` | reverse/refund/rollback flow | EN: `feedback loops` | reverse flow / rollback & refund loop | 逆フロー（返品・キャンセル・ロールバック）の完結 |

---

## 4. Chinese Idioms, Slang & Cultural References

Translate by meaning and comedic/rhetorical punch — never word-for-word:

| Chinese | True Meaning | Canonical EN | Canonical JA |
|---|---|---|---|
| `XP` / `开发自己的 XP` | CN internet slang (`性癖`): kinks, niche tastes, personal obsessions (NOT game XP!) | develop your own kinks / niche tastes | 自分だけの性癖・こだわりを開拓する |
| `牛马` | overworked corporate drone / wage slave | corporate drone / wage slave | 社畜 |
| `纸片人` | 2D anime/game characters | 2D characters / anime characters | 二次元キャラ（NEVER `ペーパーフロア` / `paper people`） |
| `替你把板拍了` | make the executive/final call on your behalf | make the final call for you | 勝手に最終決定を下す（NEVER `pat down a board`） |
| `能工智人` | pun on `人工智能` (AI): human doing grunt work disguised as "AI" | human-powered "AI" / Mechanical Turk | 人力 AI / 人間 AI（NEVER `skilled artisan` / `職人さん`） |
| `招安` (`招安影子 AI`) | bring rebels/Shadow AI under official governance | bring Shadow AI under governance / co-opt Shadow AI | シャドー AI を管理下に収める・正規化する（NEVER `採用する`） |
| `裸奔` | operating unprotected, without guardrails or controls | running unprotected / without guardrails | 無防備なまま突っ走る / ガードレールなしで運用する |
| `打通关节` | crack a stubborn bottleneck / make everything click | crack the bottleneck / get everything clicking | 詰まりを解消してようやく通す（NEVER `関節がほぐれた`） |
| `刷医保` | covered by national health insurance | covered by health insurance | 保険適用になる（NEVER `医保をスワイプ`） |
| `流沙包` | Cantonese salted egg yolk molten custard bun | salted egg yolk custard buns / molten custard buns | カスタードまん / とろけるカスタードまん（NEVER `flowing custard buns`） |
| `狠狠接住你` | meet you head-on / fiercely have your back | meet you head-on / solidly have your back | 真正面からがっちり受け止める（NEVER `catch you`） |
| `搞瑟瑟的` | the NSFW / erotica / adult roleplay community | the NSFW / erotica crowd | エロ・NSFW 勢（NEVER `image generation crowd`） |
| `屎山` | legacy spaghetti codebase | a mountain of spaghetti code | クソコードの山 |
| `脏活累活` | unglamorous, hands-on grunt work | unglamorous grunt work | 泥臭い仕事 |
| `给大脑降温` | cool down hype / sober up | pour cold water on the hype / sober up | 頭を冷やす（NEVER `cool your brain`） |
| `不贩卖焦虑` | without fearmongering / hype-driven anxiety | without the fearmongering | 不安を煽らない（NEVER `peddle anxiety`） |
| `打嘴炮` | be all talk / armchair arguing | be all talk / lip service | 口先だけの議論（NEVER `trash-talking`） |
| `自嗨` | self-congratulatory echo chamber / fooling oneself | fooling themselves / building for an audience of one | 自己満足に陥る（NEVER `hallucinate`） |
| `鬼点子` | clever, mischievous, or unconventional ideas | wild / clever ideas | 奇抜なアイデア / 面白い発想（NEVER `dumb ideas`） |
| `先查家底` | audit what you actually have on hand first | take stock of what you actually have | まず手元の資産・現状を棚卸しする（NEVER `家の底を確認`） |
| `赛博华佗` | Cyber Hua Tuo (legendary Chinese physician → AI doctor) | Cyber Hua Tuo (keep consistent across title & body!) | サイバー華佗（タイトルと本文で統一） |
| `AI 大小姐` | pampered, demanding AI diva / princess | AI princess / pampered AI diva | AI お嬢様（NEVER `AI 嬢`） |
| `一顿像样点的盒饭钱` | the cost of a decent crew meal | the cost of a decent crew meal | まともなロケ弁 1 食分（NEVER `a decent lunch box`） |
| `最终幻想` | *Final Fantasy* (game franchise pun) | *Final Fantasy* | ファイナルファンタジー（NEVER `最終幻想`） |
| `潜空间指鹿为马` | redirecting concepts in latent space (idiom: calling a deer a horse) | hijacking concepts in latent space | 潜在空間での概念すり替え（指鹿為馬） |
| `民间` (security researchers / community) | grassroots / independent community | independent / grassroots community | 民間の有志 / コミュニティ（NEVER `civilian`） |
| `腿子要长在屁股上` | anatomically correct (legs attach to the hips, not floating) | legs have to attach to the hips properly | 脚はちゃんと腰・お尻から生えていなければならない |

---

## 5. Canonical Domain Glossary

### Site, Series & Author Identity
- `落地` (putting AI into real enterprise work) → EN: `deploy` / `put to work` / `enterprise deployment`; JA: `導入` / `現場導入`
- `实战笔记` → EN: `Field Notes`; JA: `実践ノート`
- `行业分析` → EN: `Industry Analysis` (nav short label: `Analysis`); JA: `業界分析`
- `Agent 落地课程` → EN: `AI Agent Deployment Course` (do not drop "Course"); JA: `Agent 導入コース`
- `奇物志` → EN: `Oddities`; JA: `ヘンなもの`
- `赛博游民` → EN: `cyber nomad`; JA: `サイバー遊牧民`
- `Forward Deployed Engineer (FDE)` → keep as `Forward Deployed Engineer (FDE)` / `FDE` in both EN and JA (never drop `FDE` when present in ZH)
- `能力边界` → EN: `capabilities and limits` / `what AI can and cannot do`; JA: `能力の限界` / `できることとできないこと`
- `业务负责人` → EN: `business leads` / `functional leads` (NOT `business owners`); JA: `事業責任者` / `業務責任者`

### AI Agents, Workflows & Enterprise Data
- Keep verbatim in both languages: `Agent`, `Skill`, `Prompt`, `Vibe Coding`, `FDE`, `MCP`, `RAG`, `LLM Wiki`, `Main`, `Coder`, `Tester`, `Punk`, `worktree`, `SillyTavern`, `BASI PROMPT1NG`, product & company names.
- `上下文` → EN: `context`; JA: `コンテキスト` / `文脈` (NEVER raw `上下文`)
- `幻觉` → EN: `hallucination`; JA: `ハルシネーション` (use consistently; avoid medical `幻覚`)
- `冷启动` → EN: `cold start`; JA: `コールドスタート`
- `回滚` → EN: `rollback`; JA: `ロールバック` (NEVER raw `回滚`)
- `护栏` → EN: `guardrails`; JA: `ガードレール` (NEVER `手すり`)
- `数据沼泽` → EN: `data swamp`; JA: `データスワンプ`
- `脏数据` → EN: `dirty data`; JA: `ダーティデータ` / `汚れたデータ` (NEVER `脏データ`)
- `影子 AI` → EN: `Shadow AI`; JA: `シャドー AI`
- `数据中台` → EN: `centralized data platform` / `enterprise data hub`; JA: `全社データ基盤` / `統合データプラットフォーム`
- `表面高分假象` → EN: `Vanity Metrics`; JA: `見かけだけの成果指標` / `バニティメトリクス`
- `人力 API` → EN: `human API`; JA: `人力 API`
- `明题` / `暗题` (testing) → EN: `visible tests` / `held-out tests`; JA: `可視テスト` / `隠しテスト`
- `把验收交给规则` → EN: `enforce acceptance with rules` (do not narrow to `code` unless ZH says `代码`); JA: `受け入れ検証をルールに任せる`
- `多 Agent` → EN: `multi-agent`; JA: `マルチ Agent`
- `附件 III` (EU AI Act) → EN: `Annex III`; JA: `付属書 III`
- `单据` → EN: `business documents` / `vouchers` / `forms`; JA: `伝票` / `帳票`
- `实时数据` → EN: `real-time data`; JA: `リアルタイムデータ`
- `流程` → EN: `workflow` / `process`; JA: `業務フロー` / `プロセス`
- `返工` → EN: `rework`; JA: `手戻り`
- `闭环` → EN: `closed loop` / `end-to-end loop`; JA: `完結したループ` / `エンドツーエンドの循環`

### Finance, Governance & Safety/Jailbreak
- `模型福利` → EN: `model welfare` (NEVER `model benefits`); JA: `モデル福祉` / `モデル・ウェルフェア`
- `衍生毛利率` → EN: `derived gross margin` (NOT `incremental gross margin`); JA: `派生粗利益率` / `試算粗利益率`
- `股东绝对多数` → EN: `shareholder supermajority`; JA: `株主の特別決議` / `絶対多数`
- `章程` (Delaware corporate charter, Ex. 3.3) → EN: `Certificate of Incorporation` / `corporate charter` (NOT `bylaws`); JA: `基本定款`
- `攻防博弈` → EN: `cat-and-mouse game` / `adversarial game`; JA: `攻防戦` / `いたちごっこ`
- `酒馆` (community name for SillyTavern) → EN: `SillyTavern`; JA: `SillyTavern` (keep consistent throughout — NEVER mix `酒場`, `酒馆`, `タバーン`, `Tavern`)
- `采样` → EN: `sampling`; JA: `サンプリング` (NEVER `採样`)
- `迁移性` → EN: `transferability`; JA: `転移性` (NEVER `迁移性`)
- `迭代查询成本` → EN: `total iterative query cost`; JA: `反復クエリの総コスト`
- `漫剧` → EN: `motion comics` / `animated comic shorts`; JA: `モーションコミック` / `コミック動画`
- `网文` → EN: `web fiction` / `Chinese web novels`; JA: `Web 小説`

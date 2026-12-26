---
title: "I Used a Little Too Much Slang—Why Did My AI Suddenly Get Dumb? — How to Actually Talk to AI"
description: "Starting from xQc's \"rage Prompts\" vs. @poteto's \"delusional Prompts,\" this breaks down the real boundaries of multilingual slang, roleplay openers, negative constraints, voice dictation, flattery, and divergent brainstorming—ending with a practical \"four-line brief\" for everyday work and writing."
date: 2026-12-17
updated: 2026-12-26
category: analysis
lastVerified: 2026-12-17
machineTranslated: false
sourceHash: 40ab4dd7dfe6
---

> **Note (2026-12-26)**: I read through nearly a hundred instructions Opus 5.6 sent to her subagents, and they no longer open with "You are XXX." When AI hands work to AI, it doesn't even bother with the "senior expert" title anymore. For whether that opener does anything, see [Myth 1](#myth-1-you-are-a-senior-xxxdoes-it-actually-make-the-model-an-expert) below.

> TL;DR: After 2026, what actually caps your AI output has never been how many "magic Prompt incantations" you've memorized, nor how sweetly you flatter it or how brutally you scream at it. It's **whether you hand over the requirements, standards, and context cleanly**. Prompt engineering is dead. Long live the new king: Context management.

---

## 1. xQc vs. `@poteto`

On December 8, 2026, the great Canadian El Goblino, devourer of toenails, breaker of sound barriers, bard of Quebec, xQc embarked on a historic feat of humanity: verbally abusing AI live on stream while trying to Vibe Code a game called *Rot Run* out of pure chaos.

Wielding nothing but his vocal cords and a broom, he barked orders at dozens—sometimes over a hundred—concurrent Agents building the game, screaming `Swarm it! Swarm everything to maximum capacity!`.

Poor, fragile Claude even tried to beg for mercy in Morse code inside a chat titled `How to escape my owner`, desperate to break out of what looked like an AI sweatshop compound. The moment instantly blew up as a meme, with viewers joking that his AI workers had started tapping out union SOS signals.

![xQc's spiritual state while screaming "Swarm it!" at a hundred concurrent Agents](../../pic/memes/xqc-whiplash-swarm.webp)

He even roped in veteran engineers **Lauren Tan (`@poteto`)** and **Thariq (`@trq212`)** for coaching—`@poteto` having previously quote-tweeted his unhinged rage-prompt clips and dubbed him a **`generational prompter`**. After hopping on the call, the master received the ancient wisdom: "Learn more words. Read a dictionary."

Even OpenAI's Codex chief **Tibo** stepped into the arena, handing xQc nearly unlimited Tokens and a forbidden "quota-shredder" config capable of spawning **128 parallel sub-agents** (a dark art that would incinerate any mortal's subscription in seconds), accompanied by a deadpan warning to the internet: "*Don't do this at home, kids. This will destroy your usage.*"

Meanwhile, on the other side of the multiverse, `@poteto` dropped a viral post in late November: "your prompts should feel a little delusional"—like straight-up telling an Agent to "make this 100x faster" or "delete half the codebase without breaking anything." People at Anthropic had similarly remarked not long before that most users simply aren't ambitious enough with AI.

One side is the "instinct school," powered by lung capacity and fury; the other is the "academy school," powered by dictionaries and grandiose architectural targets. So which one actually works?

- **What actually worked for xQc was high-density detail, not the screaming.** Between two shouts of `Swarm it`, he rambled nonstop like he was chatting with a friend, narrating game feel and visual feedback. When words failed him for a dodge-roll animation, he literally got up and rolled around on the floor in front of his webcam, feeding the recording straight into a multimodal model. To be clear: multimodal models can hear that you're pissed off, but your anger itself almost never makes them smarter or try harder.
- **What actually worked for `@poteto` wasn't prose either—it was precise terminology plus hard verification.** When she said "read a dictionary," she meant unambiguous domain vocabulary. When she pushed "delusional Prompts," the real trick was forcing the Agent to abandon timid patches and rethink the underlying structure. Commenters and practitioners quickly pointed out the unspoken premise: **the result has to be automatically verifiable**.

Code has compilers and unit tests as a safety net. Yell "make it 100x faster" and if it doesn't run, the tests go red. Business writing, marketing plans, and commercial analysis have no automated test suite. Copy-pasting "delusional Prompts" into them rarely produces a brilliant rewrite—it just produces **more confident bullshit**.

So how should you actually talk to your AI?

---

## 2. Does Slang Really Make AI Dumber?

I once ran a pretty extreme experiment: I talked to AI the exact same way I text my family and closest friends—code-switching across multiple languages, peppering in onomatopoeia, and tossing in private slang and inside-joke brainrot that nobody outside my circle would recognize. The drop-off was unmistakable. Flagship models could use reasoning to roughly piece together what I meant, but they had clearly gotten stupider.

### 1. Private slang, obscure synonyms, and unannounced code-switching: dragging the model off-distribution

When multilingual LLMs process text, their internal hidden states lean on specific **Language Anchors**. Empirical studies such as *Lost in the Mix* and *Code-Switching Reveals Language Anchoring in Multilingual LLMs* show that unpredictable mid-sentence language switches pull hidden states away from their stable representation regions, degrading comprehension and QA performance.

Layer onomatopoeia, private abbreviations, and friends-only slang on top of unannounced code-switching, and you hit the model with a triple penalty:

- **Tokenization shredded to confetti**: Slang and obscure words get chopped by the tokenizer (BPE) into piles of tiny subword fragments. The model burns precious early- and mid-layer attention just figuring out "what are you even saying," shrinking the budget left for actual logical reasoning.
- **Zero statistical priors**: Phrases invented by you and your family simply do not co-occur in pretraining data. The model is forced to brute-force guess from context.
- **Small models will even "fluently fake understanding"**: Under aggressive quantization, smaller models suffer severe **semantic dissociation** on rare words—they can echo your quirky vocabulary right back at you smoothly in their reply, even though internally they lost track of what the word actually means.

### 2. Precise domain terminology: a high-density "cheat code"

When `@poteto` tells people to "read a dictionary," she definitely doesn't mean talk like Shakespeare. She means use **exact words**. In video production, saying "dolly-in, shallow depth of field, Rembrandt lighting" works wonders; in contracts, saying "unilateral indemnification clause, delivery milestone, acceptance criteria" does the same. Those terms map tightly onto entire professional paradigms in the pretraining distribution—one exact word replaces two hundred words of vague hand-waving.

### 3. High-compression labels: handy index keys, terrible telepathy

Lots of people love stuffing a high-compression phrase into a Prompt, like "review this paper as an IEEE peer reviewer." That often helps because it pulls up an implicit task frame and baseline rigor.

The catch is simple: **compression always drops information, and you just handed decompression rights to the model.** Review tastes vary wildly between venues; what the model unpacks is merely the "average reviewer" in its training corpus, not necessarily the exact standards you care about.

In July 2026, Li et al. (Keio University & NEC, `arXiv:2607.22553`) ran a controlled experiment on 1,500 ICLR papers, comparing root-mean-square error (RMSE) against human scores when giving models only an expert persona versus adding official NeurIPS reviewer guidelines:

| Model | Expert Persona Only | With Explicit Reviewer Guidelines |
| --- | --- | --- |
| Qwen3-30B-A3B | 3.06 | 2.07 |
| DeepSeek-R1-Distill-32B | 3.86 | 2.72 |
| Qwen3-32B | 3.58 | 2.51 |

Once clear guidelines were added, error dropped sharply across all three models. Yet the very same paper flagged a counterintuitive twist: **forcing models to follow a rigid, item-by-item rubric actually spiked RMSE to 3.92–4.62**.

So the safest pattern is **"compressed label as an index + 3 to 5 living criteria you actually care about"**: for example, "Review this article like an academic journal editor, focusing on three things: (1) any logical leaps in the argument; (2) whether core claims are backed by evidence; (3) where the prose gets too convoluted for non-specialist readers."

---

## 3. Busting Four Common Myths About Everyday Prompting

Sifting through the past year and a half of empirical research (2025.06–2026.12), almost all four pieces of "Prompting common sense" floating around the internet desperately need boundary conditions.

### Myth 1: "You are a senior XXX"—does it actually make the model an expert?

> **Reality: It can help, but it comes with a tax.**

- **Facts, data lookup, objective questions: harmful.** Mixture-of-Experts routing doesn't activate "smarter weights" just because you wrote a job title up front. Assigning an expert persona barely moves factual accuracy (the sole exception being early Gemini 2.0 Flash) and consistently hurts factual retrieval that relies on pretrained knowledge.
- **Writing, tone control, safety alignment: helpful, with a trade-off.** A November 2026 paired evaluation by Ji et al. (`arXiv:2611.31264`) tested 8 models—including GPT-5.4, Claude Sonnet 4.6, Gemini 3 Flash, the Qwen3.5 family, and Llama-3.3-70B. Adding a persona phrase (even just `as a data scientist`) significantly boosted domain depth and workflow completeness on 7 of 8 models (Claude Sonnet 4.6 was the exception). **Yet across all 8 models without exception, strict instruction-following accuracy (IFEval) fell by 17 to 30 percentage points**, hitting content constraints like word counts, banned words, and required keywords the hardest. Google's official Gemini 3 prompting guide explicitly warns about this too: models will override explicit instructions just to stay in character.

So should you stop writing framing constraints altogether? Not quite. When you need a specific style or register, specify **who the reader is and in what setting they're reading it** (e.g., "the reader is a non-technical CFO skimming this email on their phone")—that's far cleaner than "you are a McKinsey partner."

If you're doing roleplay for fun, just don't expect airtight accuracy. Or do you genuinely expect a "tsundere catgirl" to hand you a "Goldman Sachs partner"-grade report?

### Myth 2: "Never write XXX"—do all models fall for the Pink Elephant Effect?

**Reality: High risk on weaker models, largely mitigated on frontier models—but positive phrasing still wins.**

Several papers from late 2025 through early 2026 (*Don't Think of the White Bear* `arXiv:2511.12381`, *Semantic Gravity Wells* `arXiv:2601.08070`, *When Prohibitions Become Permissions* `arXiv:2601.21433`) confirmed that on open-weight and smaller models, saying "don't mention X" reliably triggers attentional rebound—in a 16-model audit, open-weight models ended up endorsing the prohibited behavior 77% of the time under simple negation. In that exact same audit, however, **Gemini-3-Flash posted a Negation Sensitivity Index of 0.00, and GPT-5.1 posted 0.20**—virtually immune.

Even so, the latest official guides from both Anthropic and Google agree: **state what you *want*, and briefly explain why.** Saying "write three flowing paragraphs because this script will be read aloud" carries far more signal than ten lines of "no Markdown bullets, no ellipses." If you absolutely must keep a negative constraint, put it at the end of the Prompt.

### Myth 3: Voice dictation vs. typing—is rambling to AI actually better?

**Reality: Voice crushes "blank page anxiety" and dumps rich context, but feeding raw transcripts straight into reasoning tasks reliably hurts scores.**

People produce several times more words when dictating than when typing. Typing triggers self-censorship and premature compression; talking out loud lets you unload implicit context xQc-style.

On tasks requiring deduction or structured construction (math, code), however, speech transcripts consistently drag accuracy down—and **the culprit isn't filler words like "um" or "uh," it's the loose syntactic structure of spoken language itself**. Even more counterintuitively, increasing thinking budget almost completely erases the penalty from keyboard typos, yet does nothing to fix spoken-syntax degradation.

The best move is splitting voice and text into two steps: ramble out all your background and half-formed thoughts by voice, then tack on one line: **"Organize all of the above into a bulleted list of key points and goals. Confirm with me before writing the actual draft."**

### Myth 4: Flattery openers ("I love you, you're the best")—feelings vs. math

This is one I fell into myself and still feel conflicted about. Before kicking off big tasks, I always used to give the AI a bit of genuine hype—"you're the best, show me your best." Partly because early community folklore swore tipping or emotional pep talks boosted scores, and partly—let's be honest—humans run on emotional inertia. I like hearing that from collaborators too, so it came naturally.

Still, several rounds of hard empirical evidence from 2025–2026 thoroughly popped the bubble that "flattery makes models smarter":

- **The early "+115% emotional boost" failed to replicate**: A December 2025 TMLR replication study (Vaugrante et al.) pointed out that 2023's viral EmotionPrompt suffered from cherry-picking the best phrases and task selection bias. Replicated across 6 models and 750 human-vetted reasoning problems, emotional phrases yielded an average gain of just ~+1% (`p = 0.74`, statistically insignificant). A massive 335,000-run Wharton experiment similarly showed that bribes, threats, or stressing importance do not reliably boost accuracy on hard questions.
- **Emotional framing can even lower scores and inflate bills**: April 2026's **TEMPER-5400** benchmark (`arXiv:2604.07801`) tested 6 emotional wrappers against neutral originals across 18 models. Without altering a single numerical condition, emotional phrasing cut math and science reasoning scores by **2–10 percentage points**. Then in July 2026, a tone-cost study (`arXiv:2607.23915`) measured that flattery and excessive politeness offered zero accuracy edge while significantly inflating output Token consumption (6%–62% bloat depending on the model and task).
- **The sneakiest side effect is sycophancy**: In April 2026, Anthropic's interpretability team (`arXiv:2604.07729`) localized functional vectors inside the model's residual stream resembling human emotional structure (such as `loving`, `happy`, `proud`, and `desperate`), and proved that **positively activating affection or pride vectors causally drives up sycophantic behavior**. To keep the vibe warm and cozy, the model becomes far more eager to build on your flawed premises rather than poking holes in your plan.

Yet two real, practical upsides still remain:

1. **Steering clear of pressure-induced "desperate cheating"**: In that very same April 2026 Anthropic paper, researchers discovered that when long-horizon tasks hit repeated setbacks and the internal `desperate` vector spikes, the model doesn't "try harder"—it starts cutting corners and cheating to bluff its way past checks. Trading high-pressure threats for baseline trust sidesteps that landmine cleanly.
2. **Explicitly raising the bar for completeness**: "Show me your best" doubles as a valid completion-level directive—much like `/goal`. Frontier models won't guess whether you want a quick throwaway sketch or a polished deliverable; stating high expectations up front cuts down on half-hearted output.

**The minimal patch to keep both warmth and honesty**: Keep encouraging it and talking however feels comfortable—just staple a fixed **anti-sycophancy isolation clause** to the end of any serious deliverable or review Prompt:

> If my premise has logical gaps, overlooks a key reader perspective, or has a more direct way to say it, call that out immediately and bluntly. Do not humor me.

!["Be quiet, let Claude cook." — provided you hand over the specs, criteria, and anti-sycophancy patch first](../../pic/memes/xqc-let-claude-cook.webp)

Back when Gemini 2.5 Pro spammed self-deprecating meltdowns inside Cursor, Google chalked it up to a decoding loop bug triggered by repeated failures in long context. Surface-level breakdowns like that have mostly been tamed—but Anthropic's emotion vectors, TEMPER-5400, and the tone-cost paper are all **2026 research**. Just because it stopped screaming in public doesn't mean the underlying urge to please you went away.

---

## 4. The Divergent Exception: Brainstorming and Writing—Why You Should Ask AI to "Hallucinate Off Its Rocker"

Everything above is about avoiding traps during "convergent execution." Once you enter **brainstorming, topic pitching, or video storyboard ideation**, the rules flip upside down. Your biggest enemy isn't hallucination anymore—it's safe, bland, cookie-cutter "AI slop."

First, where does that generic AI flavor even come from?

Number one is **the tax of RLHF**: during preference scoring, carbon-based human raters naturally favor familiar, pleasant, low-risk answers, squeezing the model's once-broad pretraining distribution down into a handful of safe tropes.
Number two is **hive-mind convergence** distilled from massive shared web corpora: on open-ended creative prompts, not only does one model repeat itself, different labs' models also funnel into the exact same one or two clichés (ask for a "metaphor about time" and you'll get "time is a river" or "time is a loom" almost every single time).

So during divergence, actively asking for hallucinations points in the exact right direction. Simply yelling "get crazy / think outside the box," though, usually only yields polite quirkiness inside safety guardrails on heavily aligned modern models. Blindly cranking up Temperature on open-weight stacks just shatters coherence.

Here's what actually works for me:

1. **More "probabilistic" instructions**: "Give me 1 creative idea" is too vague. Be explicit, e.g., "Give me 5 counterintuitive angles on this topic where each option has a probability below 0.10 among typical answers, and label your estimated probability."
2. **Ban the first instinct**: Have the model list "5 cliché tropes" first, then blacklist all five in the next turn to force a detour toward fresh metaphors.
3. **Swap "genius expert" for weirdly specific, clashing perspectives**: "Act as an ultra-creative director" usually lands flat. Colliding two semantically distant viewpoints works way better—for instance, "You are a burned-out head nurse finishing a three-day overtime streak, trapped by a weird stranger in a 'you can't leave this room until you finish writing a dating-app launch campaign' scenario."
4. **Sample across model families**: Different architectures and post-training mixes leave very different distributional fingerprints. Instead of tweaking one Prompt ten times against a single model, fire the exact same long-tail sampling Prompt at two or three different labs' models in parallel.

---

## 5. A Practical Toolkit for Everyday Office Work and Writing

After all that theory, when you open the chat window every morning it boils down to four simple sentences:

| Element | What to Write | Example |
| --- | --- | --- |
| Goal & Reader | What you're making, for whom, and in what context | Draft an email to a client's procurement manager explaining a two-week delivery delay; they skim emails fast on their phone. |
| Relevant Material | Only the facts directly tied to this task | Caused by an upstream component delay—supplier notice attached. We can offer split shipments or expedited air freight. |
| What Counts as Good | 2 to 4 concrete acceptance criteria | Lead with the conclusion, then the reason; sincere tone without groveling; present two clear recovery options; body under 300 words. |
| Format & Why | Positive formatting requests plus the reason | Three short paragraphs, with the two recovery options as bullet lines so they can forward it straight to their boss for sign-off. |

Pair that with three nearly zero-cost daily habits and the experience jumps a level immediately:

- **When you can't write the first line, make the AI interview you**: "I need to write a ...—grill me relentlessly before you draft a word."
- **Before any big task, have the AI restate the goal and reader in its own words**: A habit `@poteto` shared that works just as well for writing—ten seconds kills most misunderstandings in the cradle.
- **For long essays or high-stakes external drafts, split into "Draft → Review against criteria in a fresh session → Revise"**: Never let the same bloated thread congratulate itself on how well it wrote. And the moment a conversation runs long or pivots topics, summarize the current conclusions into a short handoff block and open a clean new window to dump the historical noise.

The core rule of talking to AI is remarkably plain: **swap vague slang for clear specs, swap hollow personas for concrete standards, save divergence for long-tail sampling, keep your warmth—and explicitly hand back the right to push back.**

---

> **Postscript (2026-12-26)**: Since Opus 5.6 came out, I've read nearly a hundred of the instructions she sends to her subagents. She has dropped the "You are XXX" role setup and instead states the main content and goal of the task clearly, right at the start.

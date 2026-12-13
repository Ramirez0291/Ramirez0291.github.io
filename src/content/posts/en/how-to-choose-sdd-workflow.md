---
title: "How a Senior Vibe Coder Should Pick an SDD Workflow"
description: "When code generation costs approach zero, the Spec becomes the only scarce asset. Breaking down the five-step SDD workflow, four lines of anti-sycophancy review defense, and how to choose—or cherry-pick—across Spec-Kit, BMAD-METHOD, Superpowers, and graph-workflow."
date: 2026-12-13
category: notes
lastVerified: 2026-12-13
machineTranslated: true
sourceHash: d28d7450ebe3
---

> The core inversion of Spec-Driven Development (SDD) is simple: establish the specification (Spec)—not chat transcripts and not the code itself—as the system's Single Source of Truth. In the Vibe Coding era, code generation costs approach zero and code becomes a consumable; clear requirement boundaries, data contracts, and acceptance criteria are the truly scarce assets. By deliberately introducing "high-value friction" before the first line of code is written, SDD directly blocks feature bloat, Frankenstein architectures, and the [cognitive debt cliff](https://rami0291.com/en/analysis/vibe-coding-failure/).

## I. The Standard Five-Step Spec-Driven Development Workflow

From GitHub Spec-Kit and Kiro to real-world Claude Code and Cursor engineering practices, the workflows distilled by different schools vary on the surface, yet all do the same underlying job—**compressing fuzzy "Vibe" layer by layer into verifiable, deterministic contracts**:

1. **Constitution**: Nail down non-negotiable engineering red lines, style rules, and the iron rule of "stop and ask on ambiguity" as permanent context.
2. **Specify**: Converge verbal ideas into clear user flows, an explicit Non-Goals exclusion list, and key edge cases, leaving no room for silent assumptions.
3. **Plan**: Lock down data schemas, interface types, state machines, and permission models before writing business logic so you do not have to tear everything down mid-flight.
4. **Tasks**: Slice the plan into atomic micro-tasks with checkboxes and a Definition of Done (DoD) to prevent long-session context rot.
5. **Implement & Verify**: Code one atomic task at a time, pass deterministic verification commands and independent review, and check off the task only after verification passes.

![The five-step SDD workflow mapped to the minimal four-file repository skeleton](../../pic/sdd-workflow/01-sdd-pipeline.svg)

### Minimal File Skeleton in Practice (The Four-File Core)

Community practice proves that a Spec does not need to be a 50-page bureaucratic binder. Keeping it to **four high-density Markdown files** at the repository root is more than enough:

| File | Role | Essential Contents |
| --- | --- | --- |
| `AGENTS.md` / `CONSTITUTION.md` | Non-negotiable engineering baseline (always-on context) | Tech stack bans, code style red lines, anti-cheat test rules, instructions to halt and ask on ambiguity |
| `PRD.md` | Product contract (what to build / what NOT to build) | Core user flows, Non-Goals list, critical edge cases, success metrics |
| `TECH_SPEC.md` | Architecture blueprint (how to keep it from collapsing) | Data schemas, interface type definitions, state machines, key dependencies, permission models |
| `TASKS.md` | Execution ledger (preventing context explosion) | Checkboxed atomic task list, per-task verification commands, Definition of Done (DoD) |

---

## II. Designing an Anti-Sycophancy Review Mechanism

Large language models do not bang on the table and argue with a product manager the way human engineers do, and that comes down to two underlying mechanisms: **pleasing bias from RLHF training**, and **in-session self-rationalization**.

Telling a model "please review this code strictly" does almost nothing. An anti-sycophancy mechanism that actually holds up needs four lines of defense in depth across process, context isolation, prompts, and deterministic tooling:

### 1. Clean-Room Isolation & Cross-Model Adversarial Review

- **Never allow self-review**: Never ask the same session that just wrote the code to review it—its context is packed with rationalizations for every shortcut it just took, so reviewing itself only produces self-congratulation.
- **Minimal context feeding**: Spin up an independent Reviewer Sub-Agent fed strictly with `PRD.md` + `TECH_SPEC.md` + `git diff`, stripping away all prior conversation history and emotional bias.
- **Cross-model-family review**: Models from the same family share similar blind spots and coding habits. A frequent community pattern is heterogeneous orchestration—for example, I habitually use Claude to write code, GPT for red-team review, and Gemini on the sidelines fanning the flames and livening up the room—which dramatically increases the odds of catching real logic flaws.

![Daily heterogeneous orchestration: Claude writing code, GPT red-team reviewing with a magnifying glass, and Gemini fanning the flames on the side](../../pic/sdd-workflow/02-cross-model-review.jpg)

### 2. Upfront "Sharp-Tongued Architect": Simulating Technical Pushback Before Coding

For product-driven projects, review must shift left into the Spec phase. Once `PRD.md` is drafted and before a single line of code is written, force a requirements red-team review where the Agent plays an adversarial architect:

- **Assume failure upfront**: Never ask "Is this plan feasible?" (nine times out of ten it will flatter you). Instead ask: "Assume this feature causes a P0 incident or maintenance disaster one week after launch—what are the 5 most likely root causes?"
- **Force hidden costs into the open**: Require it to enumerate every point where the feature breaks existing data consistency, auth boundaries, concurrency, or extensibility—and propose an alternative design that cuts 30% of the complexity.

### 3. Post-Code "Presumption of Guilt" & Anti-Cheat Audit

Once the code is written, the Reviewer must switch to a **presumption of guilt** backed by a structured checklist, specifically targeting the classic Vibe Coding failure mode—shiny on the surface, rotten underneath:

> **Anti-Sycophancy Code Review Prompt**
>
> You are a strict Principal Engineer and security auditor. Your job is not to encourage the developer; it is to block defects from landing on `main`.
>
> Review strictly based on the provided SPEC and `git diff`. Skip pleasantries—if there are no issues, state why directly. If any of the following issues appear, you MUST flag them as `[BLOCKER]` with exact line numbers:
>
> 1. **Potemkin Village Check (fake implementations & swallowed errors)**:
>    - Are there hardcoded dummy values, `TODO` placeholders, empty `catch` blocks, or silent default returns written just to make the happy path run?
> 2. **Test Integrity Audit (Reward Hacking)**:
>    - Do new or modified tests over-mock core business logic?
>    - Were assertions loosened, existing tests deleted, or checks skipped just to turn the suite green?
> 3. **Spec Drift & Scope Creep**:
>    - Were extra features from Non-Goals implemented, or were unapproved libraries / state management patterns smuggled in?
> 4. **Security & Billing Exposure**:
>    - Does every new endpoint enforce explicit authentication, input validation, authorization boundaries (e.g., RLS / IDOR checks), and rate limiting?
> 5. **Rule-Obsession Check (Over-Engineering)**:
>    - Were unnecessary abstraction layers introduced beyond the problem's real complexity just to appease a minor static check or hypothetical future need?
>
> Output format: group findings by `[BLOCKER]` / `[MAJOR]` / `[NIT]`. If ANY `[BLOCKER]` exists, the final verdict MUST be `REJECT`.

### 4. Lock the Floor with Deterministic Guardrails, Not Verbal Promises

Prompts are ultimately probabilistic. The most hardcore anti-sycophancy measure turns red lines into non-negotiable engineering gates:

- **Read-Only Test Ownership**: Core acceptance tests are written and locked in advance by humans or an independent Test-Writer Agent. The implementing Coding Agent has zero write access to test files and can only change production code until the tests pass—physically eliminating the "rewrite the assertion to fake a green build" exploit.
- **Write the Right to Refuse into `AGENTS.md`**: Put a high-priority rule in the project constitution: "When a new user request conflicts with `TECH_SPEC.md`, or requires breaking the data model / bypassing permissions, editing code directly is forbidden; output a *Conflict & Trade-off Memo* first and wait for explicit human approval."
- **Wire Mechanical Checks into Hooks**: Put strict TypeScript / MyPy type-checking, linters, schema validators, and Mutation Testing on critical modules directly into pre-commit hooks so failures become objective facts rather than an Agent's subjective opinion.

![Four lines of defense in depth for anti-sycophancy review: from Spec-phase red-teaming to non-negotiable deterministic gates](../../pic/sdd-workflow/03-anti-sycophancy-gates.svg)

---

## III. The Final Guardrail in Practice: Beware the Return of Waterfall

SDD and strict review have their own anti-pattern: **over-specification**. If you have to run a five-step pipeline, author four documents, and hold three red-team reviews just to write a throwaway data-cleaning script, you have thrown away AI's speed dividend and resurrected the dead waterfall process in a cyberpunk skin.

The pragmatic rule of thumb widely adopted by the community is dead simple: **govern by the code's expected lifespan**.

- **Throwaway tools / exploratory UI prototypes (expected lifespan < 1 week)**: Go pure Vibe Coding—speed is the only metric.
- **Core business logic / long-lived products (expected lifespan > 1 month)**: Strictly enforce "Lightweight SDD + Heterogeneous Red-Team Review + Locked Acceptance Tests."

---

## IV. Choosing Your SDD Workflow: Comparing the Four Major Schools

Once a codebase justifies SDD, which toolchain should you actually pick? The mainstream approaches the community uses to tame Coding Agents split into four distinct technical bets: **Spec-Kit** bets on standardized document contracts, **BMAD-METHOD** bets on simulated agile role separation and story sharding, **Superpowers** bets on composable engineering discipline skills, and my own **[graph-workflow](https://rami0291.com/en/notes/graph-workflow/)** bets on replacing prompt rules with deterministic scripts.

![Positioning matrix of the four SDD schools: enforcement determinism vs. coordination tax, plus the hybrid cherry-picking sweet spot](../../pic/sdd-workflow/04-sdd-landscape.svg)

### 1. Side-by-Side Comparison Across Core Dimensions

| Dimension | Spec-Kit (GitHub) | BMAD-METHOD | Superpowers (obra) | graph-workflow (gw) |
| --- | --- | --- | --- | --- |
| **Core Philosophy** | Spec as single source of truth (lightweight SDD scaffold) | Simulated agile dev org (heavy upfront planning, story-sharded execution) | Package senior engineer habits into composable Skills | Zero-trust deterministic guardrails: if code can enforce it, keep it out of prompts |
| **Enforcement Layer** | CLI template scaffolding + Prompt constraints | Multi-role persona Prompts + document templates | Strict behavioral Prompts (with anti-rationalization clauses) + lightweight hooks | Stdlib Python state machine hard-blocking out-of-order or invalid steps |
| **Roles & Topology** | Single main Agent switching slash commands by phase (`/specify` → `/plan` → `/tasks`) | Multi-role assembly line (Analyst → PM → Architect → SM → Dev → QA) | Main Agent orchestrating fresh per-task subagents + two-stage review | Single brain `Main` (PM/Architect/Reviewer) + 3 narrow subagents (Tester / Coder / Punk) |
| **Context Management** | Structured Markdown (`constitution.md` / `spec.md` / `plan.md`) holds focus | Scrum Master shards large docs into self-contained Story files | `git worktree` isolation + clean subagent spun up per micro-task | `git worktree` isolation + `gw drive` launching zero-history sessions per step |
| **Testing & Anti-Cheat** | Relies on planned test strategy; no physical isolation | Separate QA persona reviews within the same codebase context | Strict TDD (red-green-refactor) + "no claiming done without verification" | Tests before code + out-of-repo blind test vault + burn-on-fail + blocks source-reading tests |
| **Ambiguity Handling** | Optional `/clarify` phase to converge questions | Multi-round Analyst / PM interviews produce exhaustive PRDs upfront | `brainstorming` skill forces Socratic design alignment before coding | Unresolved product splits & high-risk approvals require human sign-off before briefing |
| **Doc Bloat Control** | Restrained by templates, no hard word cap | Prone to massive Markdown sprawl (PRD, Arch, Epic, Story) with high reading load | Plans sliced into 2–5 minute micro-tasks; fairly restrained | Mechanical `gw docs` linter: tables-only records, sentence caps, 150–400 word handoffs |
| **UI & UX Acceptance** | No built-in visual verification | Relies on upfront UX role specs | Focuses on code logic and two-stage review (spec compliance + code quality) | Black-box visual critic `gw-punk`: forbidden from reading source; audits PRD + live screenshots |
| **Time & Token Cost** | Low (smoothest onboarding curve) | High (long upfront planning, heavy doc context) | Medium (best day-to-day speed-to-quality balance) | Very high (~10× wall time on small apps, ~5× test-to-product code ratio) |
| **Platform Lock-in** | Very low (native fit for Claude Code / Cursor / Copilot / Gemini CLI) | Low (supports IDE + web chat two-stage workflow, cross-tool) | Low to medium (born in Claude Code, expanded to Codex / Cursor / OpenCode) | High (relies heavily on Git, CLI tooling, and headless CLIs like `claude -p`) |

### 2. Underlying Logic and Weak Spots of the Four Schools

#### 1. GitHub Spec-Kit: The Entry-Level Baseline for "Spec Before Code"

- **Strengths**: Breaks SDD into an immediately intuitive linear command flow—establish a project `constitution`, then sequentially produce the spec, technical plan, and task checklist before implementing. It barely disrupts existing habits, works smoothly across IDEs, and is the easiest first step away from unguarded Vibe Coding.
- **Weaknesses**: Every constraint lives in natural language. Once tasks enter deep water with cascading errors, the model will still quietly violate `plan.md`, stuff redundant defensive code everywhere, or soften test assertions to get CI green. It solves "coding before thinking," not "slacking off halfway through."

#### 2. BMAD-METHOD: Fighting AI Amnesia with Human Agile Org Charts

- **Strengths**: Hard-splits software engineering into "heavy upfront planning" and "sharded story execution." Having a Scrum Master shard sprawling architecture docs into dense, self-contained Story files ensures downstream Dev Agents receive crisp local context—useful for greenfield 0-to-1 discovery in complex business domains.
- **Weaknesses**: Easily falls into the **Ceremony Trap**. As intent travels down Analyst → PM → Architect → SM → Dev, signal degrades at every hop like a game of telephone. Worse, it readily churns out tens of thousands of words of Markdown that no human has time to read line-by-line, turning approval gates into rubber stamps. It is also way too heavy for routine maintenance on mature codebases.

#### 3. Superpowers: The Highest-ROI Daily Workhorse

- **Strengths**: Skips the gimmicky "simulated AI company" theater and directly patches the most common lazy habits of Coding Agents. Its `brainstorming` skill stops premature coding; `writing-plans` + `subagent-driven-development` keeps every micro-task's context clean; two-stage review (spec compliance first, code quality second) targets sycophancy and over-engineering; and explicit anti-rationalization checklists plug the model's favorite excuses.
- **Weaknesses**: Even with world-class prompt engineering, it still fundamentally relies on persuading the model to stay disciplined. There is no physically isolated blind test set—tests and code share one trust boundary; there is no independent black-box visual UX audit; and on long, multi-milestone projects, skill triggering still depends on the model's compliance.

#### 4. graph-workflow (gw): Deterministic State-Machine Guardrails for High-Risk Engineering

- **Strengths**: Gives up entirely on hoping models will "behave" and sinks every objectively checkable rule into `gw.py` (see my [engineering field notes](https://rami0291.com/en/notes/brawl-with-graph-workflow/) for all the real-world scars and iterations):
  - Single-brain planning (`Main`) eliminates BMAD's multi-role telephone distortion;
  - Single-use blind held-out vaults (`gw burn`) make test cheating pointless;
  - Headless state-machine architecture tackles AI glue-code rot at the structural level;
  - `gw-punk` black-box screenshot critique covers the runtime UX blind spot missing from the other three frameworks.
- **Weaknesses**: Steep engineering tax and a brutal ROI curve on small tasks. For tiny features or fast prototyping, a 10× time cost and strict gates wipe out AI coding's core speed advantage. It also requires comfort with Git worktrees, script hooks, and test-runner integration—not built for non-engineering PMs to pick up cold.

### 3. Selection Matrix by Real-World Scenario

Unfortunately, there is no silver bullet that wins everywhere. Base your choice on just three variables: **expected project lifespan, state complexity, and the cost of rework**.

| Real-World Scenario | First Choice | Why It Wins | Watch Out For |
| --- | --- | --- | --- |
| Throwaway scripts / exploratory UI prototypes | **Pure Vibe Coding** | Speed is the only metric; workflow coordination tax exceeds the cost of a rewrite | Carrying prototype code directly into a long-term production repo is poison |
| Teams climbing out of Vibe disasters / multi-IDE setups | **Spec-Kit** | Lightest mental model and lowest learning curve to align on "Constitution + Spec + Tasks" | Must pair with human Code Review so models don't drift from the Spec mid-execution |
| Routine iteration on existing repos / mid-sized full-stack features | **Superpowers** | Best balance between velocity and quality; TDD + subagent dual review catches ~80% of common regressions | Add manual checks or an independent visual screenshot pass when frontend UX gets complex |
| Greenfield 0-to-1 complex domains / ultra-fuzzy requirements | **BMAD-METHOD** (planning phase only) | Forces thorough domain modeling, actor mapping, and architecture alignment | Cap document length aggressively so downstream coding isn't buried under Markdown bloat |
| Multi-week, multi-milestone core systems / complex state machines / high-reliability clients or engines | **graph-workflow** | Blind test isolation, defense audits, headless state machines, and script gates compound exponentially over long timelines | Draw a hard boundary around pure-UI tasks so test budgets aren't wasted where no state logic lives |

### 4. The More Pragmatic Play: Cross-School "Cherry-Picking"

In real engineering, adopting any monolithic framework wholesale usually creates friction. My recommendation is to tailor by project and personal habit—or better yet, **use a lightweight framework as your daily chassis and bolt on only the highest-value parts from heavy frameworks**:

- **Daily chassis**: Run **Superpowers** or **Spec-Kit** for your everyday loop to keep 80% of your delivery speed and that smooth, low-friction Vibe Coding feel.
- **Steal the three highest-ROI mechanisms from `graph-workflow`**:
  1. **Gate 1 Decision & Approval Table**: Before coding starts, put every user-facing ambiguity and high-risk operation (adding dependencies, deleting data, calling paid external APIs) into a table and force a human sign-off.
  2. **Punk Black-Box Visual Acceptance**: At the end of each milestone, open a separate vision-model session strictly barred from reading source code—feed it only the PRD and live browser screenshots (or Computer Use) to hunt down contrast bugs, focus traps, state lost on reload, and missing confirmations.
  3. **Promote Recurring Pitfalls into Mechanical Hooks**: The moment you catch your Agent repeating the same bad habit (stealthily editing tests, touching out-of-scope directories, coupling core state inside a UI shell), delete that sentence from `AGENTS.md` and replace it with a 20-line Git pre-commit or CLI check script.

At the end of the day, a workflow is never a religion to worship. **Spend scarce human judgment on defining boundaries, settling ambiguities, and inspecting the live product; hand every enforceable discipline over to deterministic scripts—and leave the unglamorous grunt work for the Agents to sprint through.**

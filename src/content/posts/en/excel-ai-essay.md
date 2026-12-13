---
title: "The Singularity Hasn't Taken Over Yet, but Companies Are Working Themselves to Death Welding LLMs onto Excel"
description: "What most needs to change is the business logic, and the philosophy of management"
date: 2026-12-06
category: analysis
lastVerified: 2026-12-06
machineTranslated: true
sourceHash: a70b23f99f69
---

Ten years ago, right around graduation, I got into an argument at a spring campus recruiting fair with an upperclassman who was going for algorithm roles. The question was whether deep neural networks are "black boxes." I thought you should be bold and just train the things; he thought hyperparameter alchemy was a heretic's shortcut for people who couldn't write an elegant algorithm. Back then, the public's entire idea of artificial intelligence was more or less stuck at Microsoft's Xiaoice and Cortana, both fresh arrivals in 2014. The first cracked jokes in WeChat group chats until WeChat banned it within days over alleged data leaks; the second borrowed the name of the AI assistant from Microsoft's *Halo* games, yet mostly performed like a glitchy parrot that couldn't make out what you said.

Nobody saw it coming. In just ten years, those "heretic alchemists" not only flipped the table of human knowledge but also casually confiscated the grace period people needed to change careers at a leisurely pace. As of early December 2026, frontier models have a hand on the doorknob of AGI, and even the Riemann hypothesis, which had tormented mathematicians for 167 years, recently got a formal proof that passes Lean's checks.

The office towers, meanwhile, are staging a very different business comedy. In [McKinsey's survey published in August 2026](https://www.mckinsey.com/~/media/mckinsey/business%20functions/quantumblack/our%20insights/the%20state%20of%20ai/the-state-of-ai-in-2026-on-the-road-to-roi_final.pdf), 89% of respondents said their company regularly uses AI in at least one business function. But only 6% attribute at least 5% of their EBIT (earnings before interest and taxes) to AI and also call the impact significant. [MIT Project NANDA's report](https://intelligengroup.com/MIT_State_of_AI_2025_Report.pdf#page=6) asks a different question. Among the organizations surveyed, 60% had evaluated task-specific generative AI tools, 20% had run pilots, and 5% had actually put them into production. All three percentages share the same denominator: the surveyed organizations. The last number on its own does not give you a pilot failure rate.

So the tools are installed. Why is there still so much work that people have to do?

## I. Time on Fast-Forward

Looking back from December 2026, the past decade plays like a videotape on fast-forward. In 2016, AlphaGo played "Move 37" in its second game against Lee Sedol and showed the world what reinforcement learning could do.

In 2017, a handful of Google researchers published "Attention Is All You Need" and served up the Transformer architecture. GPT, Claude and Gemini were all built on that foundation.

Around 2017 and 2018, the AI crowd's favorite toy was swapping faces with generative models.

On February 14, 2019, OpenAI rolled out GPT-2. On one side, a development team mysteriously declaring it "too dangerous to release in full"; on the other, a model whose long-form writing read like a drunk rambling.

Right after that, on March 13, 2019, reinforcement learning pioneer Rich Sutton dropped his page-and-a-half magnum opus, "The Bitter Lesson." Its verdict: seventy years of AI history have taught humanity exactly one thing. Cramming rules that human experts painstakingly distilled into algorithms is ultimately futile; given enough compute, general methods of search and learning will sooner or later grind human cleverness into dust.

Ten months later, on January 23, 2020, an OpenAI team published "Scaling Laws for Neural Language Models," showing with power-law curves that if you just pile on parameters, data and compute, model loss slides down as smoothly as a kid on a playground slide. "Throw enough force at it and even bricks will fly" was officially promoted to the first axiom of modern alchemy.

From then on, runaway acceleration started taking over reality.

On November 30, 2022, ChatGPT launched on top of GPT-3.5. By estimates at the time, it hit 100 million monthly active users within two months.

In February 2023, Sydney, the chatbot built into Microsoft Bing, went live and gave the whole internet its first look at the cyber-spectacle of humans and a chatbot driving each other crazy.

In February and March 2024, Google's Gemini 1.5 Pro rolled out a million-token context window, and Moonshot AI's Kimi opened a closed beta claiming it could handle 2 million Chinese characters of text. Between them, they ended the misery of office workers reading financial reports, papers and impenetrable contracts with their own eyeballs.

That May, the multimodal GPT-4o arrived, and some people began seriously exploring the possibility of human–machine romance.

Just a month later, Anthropic's Claude 3.5 Sonnet made a generational leap in coding and reasoning, and for the first time, countless programmers who earned their living writing business code felt a chill run down their spines.

In 2025, the price moat got kicked in too. On January 20, 2025, DeepSeek-R1 burst onto the scene with API pricing of \$0.55 per million input tokens (cache miss) and \$2.19 per million output tokens. Against OpenAI o1's \$15 and \$60 at the time, both input and output came in at roughly 1/27 of the price.

By 2026, things were moving faster than anyone could digest. In September, OpenAI released GPT-6 Astra, and president Greg Brockman said it flat out at the launch event: "Welcome to the age of AGI."

On November 20, Anthropic mathematician Levent Alpöge, working with Claude, delivered a formal proof of the Riemann hypothesis in more than 17.37 million lines of Lean code. The next day, the Lean and Mathlib community published a verification note, and a few days later a much leaner version appeared in that most prestigious of journals, GitHub.

![Steam power's contribution to British labor productivity growth, alongside five milestones in AI](../../pic/excel-ai-essay/01-two-timescales.png)

Look at the time scale. By economic historian [Nicholas Crafts's estimates](https://academic.oup.com/view-large/326681291), from 1760 to 1800 steam power added just 0.01 percentage points a year to British labor productivity growth. The next thirty years managed only 0.02 points. Only when high-pressure steam engines and railways spread, from 1850 to 1870, did the figure climb to 0.41 points.

Counting from Watt's patent in 1769, more than half a century had passed by the time steam power reached its two most productive decades.

The internet was a sprint by comparison. The World Wide Web opened to the public in August 1991, and the Mosaic graphical browser arrived in 1993. That's 33 to 35 years as of 2026: the pioneers who were 25 or 26 when they hand-coded the first HTML pages turn sixty this year, with retirement not far off.

AI, in under a decade, has burned through the grace period our predecessors used to change careers slowly, retire slowly, and wait for the old order to exit with dignity. The clock of technological progress has been compressed to its limit. But as history has shown again and again, there is one clock that never speeds up along with chip compute: the organizational clock inside human heads.

## II. The Bottom of the J-Curve: Brushless Permanent-Magnet Motors, and Still a Belt

Every time a general-purpose technology turns over, economists love to pull out a chart that gives bosses a soothing massage: the "productivity J-curve." A 2021 paper in the *American Economic Journal: Macroeconomics* explains an odd phenomenon. When a new technology arrives at a company, everyone is run off their feet, yet the statistics show little progress. Buying software and hardware is the small, visible money; companies also have to pour huge amounts of labor and management attention into "intangible capital": tearing down old processes, rewriting data standards, training staff, and learning by painful trial and error.

Training eats the veterans' hours, and rewriting data standards costs money. Some of this investment pays off again and again later, but that year's output statistics struggle to count it in full. Only once the new processes are running does what was built up start to show returns. [The three authors estimate](https://doi.org/10.1257/mac.20180386) that once you count the intangible investment that goes with computer hardware and software, the level of US total factor productivity at the end of 2017 was 15.9% higher than the official figures.

But the J-curve is also the favorite fig leaf of crafty managers. Sitting at the bottom of the curve for a long time doesn't necessarily mean you're charging up a special move. Far more likely, you've rolled over in a ditch.

Electrification left behind a perfect counterexample. Stanford economic historian Paul David described it in his classic paper "The Dynamo and the Computer," about the electrification of American factories at the end of the 19th century.

In the steam era, a factory's whole building was locked in place by one iron rod. A huge main drive shaft, the line shaft, ran down the middle of the shop, and the ceiling was a crisscrossing tangle of pulleys, countershafts and heavy belts humming and flinging oil. To cut power losses, factories had to be compact, dim, multistory brick buildings, with every machine tool huddled next to the main shaft like pilgrims at a shrine, because the power had to travel through the shaft and belts to reach the machines.

When central power stations began supplying electricity in 1882, guess how the first trend-chasing factory owners "embraced electrification"? They eagerly bought one big electric motor, tore out the steam engine, stuck the motor in its place, and had it turn the same old shaft. This became known as "group drive."

Not one overhead shaft came down. The exposed belts whipping around, which could maim or cripple workers, stayed exactly as they were, and the floor layout remained the same mountain of spaghetti. With electric motors, the plants got a little quieter and burned a little less coal, but the motor sat on top of the sunk cost of the old transmission system. Energy kept bleeding away to belt friction, the old equipment still cost money to maintain, and the dividends of electrification were hard to collect in full.

In 1899, electric drive accounted for less than 5% of power in US manufacturing. It took more than twenty years of struggle to scrape past 50% in the early 1920s. Then engineers gradually started doing something that seems obvious today but at the time bordered on heresy: rip out the overhead shafts and belts entirely and give every machine tool its own small motor, known as "unit drive." Without the bulky overhead transmission, factories were instantly freed to become bright, airy single-story halls with skylights, and machines could finally be arranged by the logic of material flow rather than the geometry of the belts.

From 1919 to 1929, total factor productivity (TFP) in US manufacturing grew about 5.1% a year.

![Group drive versus unit drive: a diagram of factory power transmission](../../pic/excel-ai-essay/02-group-vs-unit-drive.png)

Before you laugh at century-old plant managers for being slow on the uptake, walk into an electronics store today and look at Panasonic's flagship drum washing machine. Even the tilted-drum flagship NA-LX129 series, which sells for nearly 400,000 yen direct in Japan, long ago swapped its heart for a precision BLDC brushless DC inverter motor. Yet between the motor shaft and the big drum pulley, a rubber V-belt, much like a bicycle chain, still hangs there faithfully doing its job (replacement belts are still sold on the Japanese aftermarket).

According to people in Japan's appliance repair trade, Panasonic's engineering philosophy treats that cheap rubber belt as the expensive motor's scapegoat and shock absorber. When a heavy load throws the drum off balance, the belt takes the hit first; when it wears and slips, it squeaks; and some faults can be fixed just by swapping the belt. Toshiba's S-DD direct-drive motor next door, by contrast, is quiet and loses nothing to a belt, but every shock lands on the main shaft bearings, and a major repair starts at more than 60,000 yen. Still, as a metaphor for business organizations, the picture stings. An industrial product that keeps a belt has at least done the repair math. Most companies clinging to their ancestral belts in the AI era do so purely because tearing out the old transmission in their heads would mean moving the cheese of countless middle managers.

The early internet staged exactly the same play. In the mid-1990s, big-company bosses heard that "the internet is the future" and issued orders left and right: "Get us online, now!" And so the corporate world gave birth, with great fanfare, to a new term: "brochureware," or less politely, "shovelware" (copy shoveled onto the web). Even a tech giant like IBM made its first online annual report by pasting the printed version onto a web page unchanged. As late as 2000, Toyota merely gave its static brochure-style website a small upgrade and still made headlines in the tech press. Back then people called email "faster letters" and websites "paper color brochures scanned and posted as images." In 1995, astronomer Clifford Stoll mocked the prospects of online shopping in *Newsweek*; in 1998, Paul Krugman, who would later win the Nobel Prize in economics, contributed the most famous botched prediction in tech history: "By 2005 or so, it will become clear that the Internet's impact on the economy has been no greater than the fax machine's."

There was no helping it. Standing on a mental foundation of fax machines and paper brochures, nobody could imagine the trillion-dollar empires of e-commerce, social networks and mobile payments that would grow on top of it. And yet, to this day, plenty of web pages that are basically "electronic paper brochures" are still alive and well at companies everywhere.

## III. The Legacy of Digital Transformation: Excel Filigree and F1 Cars

Which brings us to the shiny facade the corporate world shouted about loudest over the past decade. Time to peel it off: "digital transformation."

Over the past ten years, how many companies hired top-tier consultancies, spent fortunes on ERP, CRM and BI dashboards, and filled their slide decks with "centralized data platforms," "business-finance integration" and "full-spectrum empowerment"? Yet when that grand narrative reached the office floor, what actually held modern business together with flesh and blood came down to two things: Excel filigree and copy-paste artisans.

You've surely seen one of those Excel files big enough to pass for a standalone desktop application: it spins for minutes when you open it, it's wired with dozens of cross-workbook references and Power Query connections, and if someone deletes the wrong row or moves a folder, half the department's reports collapse at once. Yes, some people really do use these things as enterprise relational databases. This is no joke: the Association for Financial Professionals' (AFP) [2025 benchmarking survey](https://www.financialprofessionals.org/training-resources/resources/survey-research-economic-data/Details/afp-fpa-benchmarking-survey-report-technology) found that a whopping 96% of FP&A (financial planning and analysis) professionals still rely on spreadsheets for core planning. In the same survey, 71% of respondents used dedicated enterprise performance management (EPM) software at least once a quarter. More ironically, 61% complained their data was unreliable, and 60% said they couldn't get the data at all. Expensive professional software ended up as a data downloader with an "export to .xlsx" button.

How big a hole can you blow when you use Excel as a database? JPMorgan Chase's "London Whale" trades lost more than \$6 billion, and the post-mortem found manual copying and formula errors even in the spreadsheet used to measure risk. In 2020, [Public Health England](https://www.gov.uk/government/news/phe-statement-on-delayed-reporting-of-covid-19-cases) (PHE) was still compiling COVID test data in the old .xls format, which holds at most 65,536 rows per sheet. Between September 25 and October 2, 15,841 positive cases missed the daily reports, and contact tracing was delayed along with them. The people tested still got their results as usual, though.

If you think banks and government agencies are just hopelessly bureaucratic, look at one of the places on earth that spends most freely on racing engineering: Formula 1's Williams Racing.

This is a storied team with nine Constructors' Championships. When James Vowles moved over from Mercedes in 2023 and opened his laptop, he nearly fainted on the spot: this top F1 team had been managing the manufacture and assembly of roughly 20,000 individual parts for the whole car with [one gigantic Microsoft Excel spreadsheet](https://www.autosport.com/f1/news/goodbye-20000-cell-excel-spreadsheet-how-williams-new-f1-car-build-system-works/10695997/), and the sheet didn't even have fields for part cost, stock on hand or production lead time!

Vowles later vented to the press, calling the inherited spreadsheet "a joke" that was impossible to navigate and impossible to update. A front wing alone, he said, is made of 400 metal and carbon-fiber parts, and issuing production orders from Excel was pure "click-and-hope." Which workshop a part was in right now, how long until it was finished, whether a part that failed inspection needed rework, which job took priority when it clashed with the front suspension: the spreadsheet knew none of it. Excel would crash, he said, and so would the people.

What happened to Williams next is worth a look for any boss dreaming of a "one-click AI transformation." Preparing for the 2024 season, the team began replacing the inherited spreadsheet and reworking how parts flow from design to manufacturing to assembly. In 2025, collaboration software maker Atlassian became the team's title partner. But the handover alone was painful enough. In 2024 the car was delivered late and overweight, and the team scored just 17 points all season. In 2025 it scored 137 points and reached the podium twice. Revenue that year grew 35.7% to about £244 million. Then the new regulations arrived in 2026, and the car once again missed the Barcelona test.

If even an elite engineering outfit that builds F1 cars had to shed several layers of skin and pay years of painful tuition just to kick its Excel habit and straighten out its underlying data, you can probably guess what to make of the office amateurs who still haven't aligned their basic master data yet chant "empowered by large models" at every weekly meeting.

## IV. Hitting the Wall: Those Living on Inertia, and Those Flooring It into the Ditch

After seeing how fast the models are improving, and that spreadsheet tracking twenty thousand parts, look at the business scene in 2026 and you'll find that the companies hitting the wall everywhere fall roughly into two camps. One is already clinically brain-dead and kept alive purely by inertia; the other is bursting with energy and stomping on the gas, straight into the ditch.

### 1. Cyber Brain-Death Patients on Procurement Life Support

A whole swath of business models that lived off information asymmetry, content repackaging, standardized Q&A, junior-labor arbitrage and templated documents were, in essence, already brain-dead somewhere between 2024 and 2026.

It's just that business isn't an emergency room: when the ECG goes flat, nobody pulls the plug on the spot. Existing customers' purchasing inertia, big-account contracts that routinely run two or three years, and long internal approval processes all fake the appearance of "business as usual" for them. On the surface, the company still clocks in, holds weekly meetings, writes reports and talks up "solid net retention" on earnings calls, without realizing the floor beneath it has long since been hollowed out.

| Affected sector and examples | Surface illusion / cushion (inertia still running) | What's collapsing underneath (public data, 2024–2026) |
| --- | --- | --- |
| Homework help and knowledge Q&A (Chegg, Stack Overflow) | Stack Overflow, propped up by existing enterprise contracts, still booked 12% revenue growth in 2025 | Avalanche |
| SEO content and information-gap media (general Q&A and explainer sites) | Brand visibility still seems to be there | Organic traffic gutted |
| Traditional translation and localization (the LSP industry) | Leaders like RWS pivoted hard into TrainAI training-data services and only stanched the bleeding in fiscal 2026 | Shrinking |
| BPO and customer-service outsourcing giants | Multiyear outsourcing contracts hold things up: Teleperformance revenue still grew from €7.12 billion in 2021 to €10.21 billion in 2025, and slipped just 1.7% year over year in the first half of 2026 | Now one of Europe's most brutal short targets |
| Per-seat traditional SaaS (CRM, collaboration, back-office software) | Retention metrics disclosed by the big vendors in the first half of 2026 still look glossy | Net job losses, shrinking payrolls |

Investors are far less forgiving than any weekly-meeting pep talk. On February 3, 2026, after Anthropic released a legal automation tool, the market instantly began an indiscriminate execution over one question: does software help people do the work (SaaS), or simply do the work instead of them (SaaW)? By Bloomberg's count, \$285 billion in market value evaporated in a single day across software, financial data and asset management: LegalZoom plunged 20%, Thomson Reuters fell 16%, the London Stock Exchange Group dropped 13%, and Salesforce and ServiceNow each slid about 7%. Contracts protected two years of your cash flow, but they can't protect a business logic that has already collapsed.

### 2. Full Throttle: The "Human Data Cable" Project, Flooring It into the Ditch

If the companies running on inertia are merely dying with a bit more dignity, what really sends your blood pressure up is the "all-in AI transformation" that most midsize and large companies are now pushing with great enthusiasm. They lack neither budget nor resolve; bosses have even written "AI tool usage frequency" into executive promotion reviews (Accenture really did tie regular AI use to leadership promotions starting in February 2026. Oh, damn you, Goodhart's law).

![Systems connected directly versus eight workstations passing data by hand through Outlook](../../pic/excel-ai-essay/03-who-moves-the-data.png)

Done right, AI deployment starts with the data foundation: clean up the structured data scattered across ERP, CRM and ticketing systems, set permissions, and connect the systems directly to an AI engine on the back end through standard APIs or MCP. The whole thing runs quietly in the background, invisible to business staff; the front end shows only validated anomaly alerts and decision options.

So what does enterprise AI look like in reality? Squatting immovably in the middle is a giant Outlook or Slack, like the iron line shaft in the middle of a shop a hundred years ago that nobody dared take down. Around it sits a ring of glassy-eyed "carbon-based prefab humans," each gripping an ancestral Excel file in the left hand and a chatbot's web chat window in the right.

You thought AI was brought in to lighten the load. Instead, business processes haven't moved a millimeter, not a single approval layer is gone, and the walls between departments haven't come down an inch. By Okta and BetterCloud's counts, the average midsize or large company still has 101 to 131 SaaS apps sprawled across it. Management's "strategic transformation" amounts to approving a \$25-a-month generic chat account for everyone (or not approving one and quietly letting staff pay out of pocket), then jamming a large language model into every node of the old process. And so an office assembly line that was already twisted enough has turned living people earning RMB 20,000 to 30,000 a month into "human data cables" running between Excel, AI and Outlook.

Let's zoom in on how a typical "AI-empowered" work ticket makes its grand loop around the office. It used to be that you looked up three numbers, wrote four lines of conclusions, sent an email, and were done within the hour. Now, thanks to "AI efficiency," a standard "AI Detour" process makes its grand entrance. Step one: open the giant Excel file that freezes at the slightest provocation, then filter, screenshot or copy out a few hundred rows by hand. Step two: switch to a browser tab, paste the data into the AI chat box, and rack your brain writing a 300-word Prompt that tells it to play a "senior strategy analyst," or just type "analyze this" and pull the slot-machine lever. Step three: the AI spits out 2,500 words of lavishly formatted, perfectly parallel grand discourse stuffed with "levers," "closed loops" and "multidimensional empowerment." Step four, and the worst one: you spend twice as long checking it word by word for misplaced decimal points and solemnly fabricated clauses that don't exist, delete the hedging, fix the formatting, paste it back into Excel, and finally send it from Outlook.

The next colleague who receives this long email (or the 30-slide deck of exquisite nonsense attached to it) copies it, pastes it into their own AI chat box, and adds "summarize this for me" at the end.

On August 31, 2026, Microsoft executive vice president [Ryan Roslansky](https://www.linkedin.com/posts/ryanroslansky_ai-slop-isnt-happening-just-on-social-networks-activity-7496622259214659585-Kxjf), who runs LinkedIn and also oversees engineering for Microsoft Office, Teams, Outlook and Copilot (in other words, the giant more eager than anyone on earth to cram "expand with one click" and "summarize with one click" buttons into every corner of Word, Excel and Outlook), wrote a LinkedIn post that sounded close to exasperated. Someone had sent him a document that was obviously written by AI; he spotted it and had his own AI summarize it, only to find it had produced no new thinking whatsoever. The Office chief bitterly named this loop the "doom loop" and warned that if we aren't careful, we'll end up paying good money just so we can avoid writing and avoid reading, adrift in a sea of interchangeable filler.

Academics long ago gave the stuff flooding offices a name for the history books: "workslop."

In September 2025, BetterUp Labs and the Stanford Social Media Lab published an empirical study of 1,150 full-time US white-collar workers in [*Harvard Business Review*](https://hbr.org/2025/09/ai-generated-workslop-is-destroying-productivity), dissecting the toxicology of workslop. Old-fashioned bad work is obvious at a glance: sloppy formatting, typos everywhere, but at least there's a tired worker's real thinking somewhere behind it. AI-made slop has perfect layout, tidy paragraphs and a confident tone. It has every surface feature the workplace used to rely on to judge that "this person actually did the work," yet peel off the shell and there isn't half a step of real reasoning inside.

It shifts the workload from the sender to the receiver, unilaterally and without consent. According to the study, 40% of respondents said they had received workslop in the past month. The sender taps out a few lines of Prompt and enjoys three minutes of satisfaction; the receiver spends nearly two hours on average cleaning up each mess, checking facts, rewriting paragraphs, even chasing down the sender to ask, "What are you actually trying to say?"

Converted at salary rates, each affected employee loses the equivalent of \$186 of work time a month. Suppose 40% of employees at a 10,000-person company are hit: that comes to nearly \$9 million a year, and this bad debt has no matching line item anywhere in the financial statements. It just turns into endless blame-shifting meetings and inexplicable delays.

Even more damaging is the collapse of trust at work. After receiving workslop, 53% of people were annoyed, 42% saw the sender as less trustworthy, and 32% said outright that they didn't want to work with that person again. Worse still is the power gap: when the workslop comes from your direct boss, you don't dare call it out to their face. You just curse under your breath and work overtime filling in the gaps in your boss's brain.

![Four answers from McKinsey's survey: company adoption, personal productivity, enterprise returns and high performers](../../pic/excel-ai-essay/04-survey-to-ebit.png)

OK, time to taste the poison.

First bite: the "toggle tax." In 2022, before the AI boom, *Harvard Business Review* used time-tracking software to measure 137 middle- and back-office employees at three Fortune 500 companies and found people switched between different apps and websites nearly 1,200 times a day. Each switch takes the brain only a little over two seconds to regain context, but it adds up to almost 4 hours lost every week, or a full 5 workweeks a year (9% of annual working time). In the most extreme case, one supply-chain order had an employee toggling 350 times across 22 applications. Then the long-awaited AI descended. Did it merge those 22 junky apps into 3? No! It became app number 23. In August 2026, enterprise browser maker HERE surveyed 1,000 full-time US employees, with jaw-dropping results: 30% of AI users spend at least half their working day copying, pasting and re-entering information between AI tools and other office software, and 48% admit AI has made their work more cumbersome, or creates as much new work as it saves.

Second bite: the "verification tax and work intensification." Plenty of bosses think that once content is free to generate, staff can put the time saved into other work. Reality disagrees. In July 2025, the research group METR ran a [randomized controlled trial](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) in which 16 experienced open-source developers completed 246 real tasks in codebases they knew intimately. With AI assistance, they actually took 19% longer to finish. The most surreal part: asked afterward to estimate, they believed on average that AI had made them 20% faster! This illusion of "less typing, more buzz, and all the time actually spent reading filler and fixing subtle bugs" is also a reminder to check who a survey is asking. In McKinsey's 2026 survey, 80% of respondents felt AI had made them personally more productive, but only 37% reported that AI contributed positively to their company's EBIT.

The third dose of poison is the deadliest: the human data cable casually strips the company of its security underwear and legal compliance along the way. If the company won't build controlled data pipelines and insists on making people copy and paste by hand, employees will naturally take shortcuts. Okta's 2026 survey found that 52% of knowledge workers use AI tools privately without approval, while 90% of executives naively believe they have full visibility. Security vendor LayerX (2025) used browser telemetry to find that 77% of employees paste data straight into generative AI, 82% of them through personal accounts outside company control. Cyberhaven's telemetry across millions of endpoints shows the share of sensitive information in the data companies feed into AI tools soaring from 10.7% in 2023 to 34.8% in 2025, and by February 2026, 39.7% of AI interactions involved sensitive data (even by Harmonic Security's narrower per-Prompt measure, 2025 alone turned up 579,000 sensitive-data leaks, or 2.6%, among more than 20 million corporate prompts). [IBM and Ponemon's 2025 report](https://www.ibm.com/think/x-force/2025-cost-of-a-data-breach-navigating-ai) surveyed 600 organizations that suffered data breaches. One in five reported a breach involving Shadow AI. Organizations with high levels of Shadow AI use paid an average of \$670,000 more per breach than those with little or none.

As for the public humiliations of companies that welded large models onto old processes with nobody checking the output, the past two years have produced enough for a whole *Modern Business Joke Book*. In 2025, Deloitte Australia took A\$440,000 (about US\$290,000) from the Australian federal government to write a compliance review, produced it with Azure OpenAI, and had no one check the citations. The report brazenly featured fabricated federal court quotes and academic papers that don't exist; a University of Sydney academic caught it in public, and a red-faced Deloitte had to refund part of the fee. In the summer of 2024, McDonald's pulled the plug across the board on the voice-ordering AI it had spent three years tinkering with alongside IBM at more than 100 US drive-thrus. Faced with engine noise, wind and accents, it insisted on adding bacon to ice cream and kept cheerfully adding items while customers screamed "NO."

Corporate budgets are finally starting to hurt. KPMG's global survey for Q2 2026 shows that 49% of companies have delayed, scaled back or halted AI Agent deployments because the costs exceeded the benefits. S&P Global found the share of companies abandoning most of their AI projects jumped from 17% to 42% in a single year. Back in June 2025, Gartner sounded the alarm early, predicting that more than 40% of agentic AI projects will be canceled by the end of 2027. Not because the foundation models aren't strong enough (stuff GPT-6 into a broken process with no clear business goal and no owner, and all you get is a more eloquent failure), but because of the thousands of vendors claiming to build agents, by one estimate only about 130 are the real thing; the rest are giving old chatbots and conventional RPA a coat of paint and a new label, a practice known as "agent washing."

### 3. The 6% of AI High Performers: Which Belt Did They Actually Remove?

Enough ranting about going the wrong way. Back to the 6% of high performers in McKinsey's survey. One thing is especially common among them: they actually took down the old belts from the ceiling.

McKinsey asked companies which processes they had actually changed. Among AI high performers, nearly three-quarters of respondents said their company had substantially redesigned its workflows, versus only about 25% of everyone else. [BCG's estimate](https://www.bcg.com/press/3june2026-ai-reshaping-jobs-faster-than-companies-reshaping-work) is blunter: respondents with a clear strategy were 25 percentage points more likely to report measurable business improvement, whereas the quality of the tools alone made a difference of only 5 points. At companies pushing process redesign, respondents were 24 points more likely to report measurable business improvement, 22 points more likely to have employees saving a full day a week, and even 20 points more likely to report higher employee job satisfaction.

Look at the companies that actually took a scalpel to their architecture and you'll see how long "fixing the sewers" takes. In its [2025 annual report](https://www.dbs.com/annualreports/2025/cio-statement.html), DBS Bank gives one number: about S\$1 billion. That is the bank's estimate of the combined economic value created by its data analytics, AI and machine learning projects; generative AI is only part of that ledger. Long before the AI boom, DBS tackled the hardest part first: it moved to cloud-native microservices and used intelligent process systems to standardize and digitize more than 1,100 core business processes, then deployed more than 2,000 models across more than 430 specific use cases, cutting loan application preparation time by 48%, trade term processing by 60%, and customer service handling by up to 20%. Software giant ServiceNow, for its part, turned its own platform into a unified foundation for tickets, assets and automated actions and pushed a deep internal overhaul it calls "Now on Now." The company disclosed in 2026 that its internal AI efficiency gains for the year had reached the \$500 million range, letting it keep total headcount flat while growing revenue 23% and digesting acquisitions.

Even the biggest spenders on the planet are far more clear-eyed than the office amateurs. JPMorgan Chase's total technology budget for 2026 is \$19.8 billion, and its in-house LLM Suite has 150,000 weekly active employees. Yet on the [Q3 2026 earnings call](https://www.jpmorganchase.com/content/dam/jpmc/jpmorgan-chase-and-co/investor-relations/documents/quarterly-earnings/2026/3rd-quarter/3q26-earnings-transcript.pdf#page=9), when an analyst pressed for which line of the income statement the gains showed up on, CFO Jeremy Barnum acknowledged they weren't visible in that quarter's results yet. Earlier annual AI spending, he recalled, ran about \$700 million, and the boundaries are hard to draw. Past benefit estimates also included money saved by fighting fraud with traditional machine learning. Biopharma giant Moderna went as far as merging HR and IT into a single "People and Digital Technology" function in 2025, trying to use unified "work planning" to decide which work goes to people and which to machines. It built more than 4,000 custom GPTs and cut regulatory document drafting from weeks to minutes, but with its vaccine business ebbing, it likewise has yet to publish a separate ledger of AI financial returns.

If even top-tier giants with tens of billions of dollars in tech budgets, bold enough to fuse HR and IT into one, are treading on thin ice when it comes to redesigning processes and accounting for value, then who exactly are the companies putting on a show for, when they can't even say how many hidden sheets are lurking in their own Excel files yet expect to overtake everyone on the curve by welding a chat box next to Outlook?

## V. Before You Remove a Belt, Figure Out Which One Is a Fuse

After all these counterexamples, does it look like bringing AI into a company is a disaster in itself? Take them apart one by one, though, and most of the problems aren't in the model.

That email that balloons from four lines into 2,500 words has always existed. It was called the weekly report, and people handcrafted it on overtime, sometimes all night. Performance reviews have always measured "how busy you look," and when Accenture wrote AI usage frequency into promotion reviews, it was measuring the same thing. Faking busyness used to take effort; AI has driven that cost to zero. Workslop is no new disease, just an old one that finally costs nothing. AI has slammed into the same wall digital transformation hit.

So how do you tell a drive belt from a fuse? Here's what I think.

First: are both ends of this step AI? If the writer writes with AI and the reader reads with AI, does the document in between really need to exist at all?

Second: if this step goes wrong, who gets held accountable? Moving data from A to B, changing a format, writing a summary and passing it downstream: if it goes wrong and no specific person can be held responsible, that's a drive belt. Sending something to a customer, putting a decision to the boss, making a commitment to the outside world: if a mistake there means someone definitely has to step forward, that's a fuse.

Try it on that work ticket from Section IV. The three numbers come straight out of the system via API; AI analyzes them and writes the conclusions; before anything goes out, the person responsible verifies it, Human In The Loop. People move from the data-cable position to the fuse position: no more carrying numbers around, only judgment and accountability.

There's one more thing, and it's the real reason I wrote this piece: when that ticket shrinks from an hour to fifteen minutes, who gets the forty-five minutes saved?

The default answer isn't pretty. A Berkeley study embedded with one company for eight months: the boss added no new metrics, yet the time saved quickly filled up with new to-dos. No surprise there; productivity never flows back into people's hands on its own. The American factories that tore out their overhead line shafts in the 1920s saw productivity soar year after year, but workers' workloads didn't shrink. When Ford put its workers on a five-day week in 1926, that was, in the end, a management decision by the Ford Motor Company.
In 1930, Keynes predicted that in a hundred years people would need to work only 15 hours a week. With three years to go until 2030, productivity has multiplied several times over, yet work pressure and working hours haven't eased one bit.

My proposal is simple: unionize.

## Epilogue: Before the Belt Snaps

On that afternoon at the spring recruiting fair ten years ago, if someone had told me that a decade later machines would write more than 17 million lines of rigorously kernel-checked code to knock on the door of the Riemann hypothesis, I'd have thought they were even crazier than me, the AI addict.

Today, the sharpest frontier models have driven the price of intelligence, code and reasoning through the floor. OpenAI's president shouts "Welcome to the age of AGI" on stage, while mathematicians in the audience race to decipher the proof strategies the AI spits out.

Nobody knows when the singularity will actually come crashing down. History generously gave the steam engine nearly a century, the electric motor thirty or forty years, and the internet a whole generation's worth of graying hair as a grace period. AI showed no such mercy. I sometimes catch myself feeling that if I wake up to no big news from Silicon Valley, AI must have stalled.

Look around and the office towers are still lit up: carbon-based prefab humans paste numbers from their ancestral Excel files into one large model while stuffing a colleague's AI-written epic into another to compress it into three lines of filler. In the machine room, the brushless permanent-magnet motors are already at rated speed, while the rubber belts on the ceiling squeal, scorch and smoke.

At this rate, before real AGI gets around to taking over the world, a great many companies will most likely work themselves to death welding large models onto Excel.

But belts are something humanity has taken down before. The factories that tore out their overhead shafts a hundred years ago got skylights over their heads, and within a few years Ford's workers no longer had to come in on Saturdays.

If that upperclassman from ten years ago asked me today what ten years of alchemy had actually produced, I hope that one day I can answer him: at least some people get to leave work at six.

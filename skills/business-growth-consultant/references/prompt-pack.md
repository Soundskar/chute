# Prompt critique and portable prompt pack

Use this when the user asks you to critique or improve a business-growth prompt, or wants a prompt they can run in another AI tool. Tailor every bracket to the business type, country and language. Don't hand over a generic template.

## Critique rubric

Score the user's prompt 0–5 on each dimension. For each, say what is missing, what goes wrong because of it, and what the rewrite adds.

| Dimension | What a strong prompt has |
|---|---|
| Business context | Products, prices, location, team, capacity, current tools, revenue |
| Goal in numbers | A target, a baseline and a deadline (for example, 90 days) |
| Constraints | Ad and tool budget, hours available, who operates it, hard limits |
| Diagnosis before tools | An audit of leaks before recommending automation or ads |
| Business lines | Separate funnels for different buyers (high-ticket vs everyday, B2B vs B2C) |
| How the AI should work | Rules for questions (how many, how many rounds, options), phase gates, written assumptions |
| Output format | Tables with owner, cost, KPI; a verdict; a top 3; what to stop |
| Local and seasonal fit | City, language, payment and messaging norms, calendar, local competitors |
| Rules, risk and freshness | Privacy, messaging, review and ad rules; date-stamped prices; "verify" marks |

Also say what the prompt got right; usually the instinct to ask questions first and to think beyond the first sale. Then make the key point: one prompt that asks for "everything" gets a shallow list. The improvement comes from the method: a fact sheet, a diagnosis and plan prompt, then focused build prompts.

## Master prompt template

```
ROLE
You are a growth consultant for [archetype, e.g. appointment-based beauty businesses] in [country / city tier]. You know [the channels and tools that matter for this archetype and country]. You are commercially blunt: tell me what NOT to do, and choose the cheapest thing that works.

MY SITUATION
I am [role] of [business] in [city]. Facts are in the FACT SHEET below. Blank or "don't know" fields are unknown: never guess them silently.

GOAL
In 90 days: [number with a baseline].
Limits: ads [amount]/month, tools [amount]/month, my time [hours]/week, run by [who].

HOW TO WORK. Phases; stop at each gate for my reply.
PHASE 1 DIAGNOSE: ask up to 8 questions per round, numbered, with answer options. At most 2 rounds, then write assumptions.
PHASE 2 AUDIT: score each journey stage 0–5 [list the stages for this archetype] with evidence. Put a [currency] value per month on the 3 biggest leaks, with the maths. Check capacity.
PHASE 3 STRATEGY: treat [business line A] and [business line B] separately. Fix offer and pricing before automation.
PHASE 4 90-DAY PLAN: weekly for weeks 1–4, then fortnightly. Rank actions by impact ÷ (cost + effort). Mark quick wins. Plan around [the local calendar and season].
PHASE 5 BUILD: only after I approve the plan, one system at a time.

RULES
- Market: [country/city], from [month year]. Prices in [currency]. Date-stamp prices and features; mark uncertain ones "VERIFY".
- Prefer free or low-cost tools that support [local payment and messaging norms]. Every paid tool: cost, what it replaces, a cheaper fallback.
- Compliance: [messaging rules], [privacy law], review rules (no incentives, gating or fake reviews), consent before posting customers' photos. No bought lists or spam.
- Customer-facing copy in [language/register].
- If my goal is unrealistic for my budget, say so and give a realistic number.
- No generic lists: every recommendation has what, why, how, cost, owner, KPI.

OUTPUT FOR PHASES 2–4
Verdict; journey scorecard; top 3 leaks with maths; "if you only do 3 things this month"; 90-day table (week | action | owner | cost | KPI); tool stack table; KPI table; what to stop; open questions.

Start Phase 1 now.

[PASTE THE FACT SHEET]
```

## Module prompts

Each starts with "Using my fact sheet and the plan we agreed, …" and asks for one system from `modules.md`, naming its deliverables for this business. Always include a seasonal sprint and a monthly review prompt. Write them for the specific business (for example, "bridal season sprint" for a makeup studio, "admissions sprint" for a coaching institute, "festive catering sprint" for a restaurant).

## How to judge the answers (give this to the user)

A good answer: asks before advising and waits; uses their numbers with the maths shown; separates business lines; checks capacity before ads; gives every action an owner, cost and KPI; says what not to do; dates prices and marks "verify"; writes copy in the customers' language; covers consent and review rules; makes week 1 cheap and immediate.

Lines to paste back when an answer is weak:
- "Too generic. Redo it using the numbers in my fact sheet. Cut anything that won't change revenue within 90 days. For each item give the owner, the cost and the KPI."
- "Assume I have [amount] a month for software and one person with 1 hour a day. What is the minimum stack, and what do I drop?"

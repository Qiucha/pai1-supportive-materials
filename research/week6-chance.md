# Week 6 "chance" audit

Question: on `origin/self-guided`, what does each use of "chance" in Week 6 mean, and what should it say instead? ([issue #120](https://github.com/Qiucha/pai1-supportive-materials/issues/120), map [#115](https://github.com/Qiucha/pai1-supportive-materials/issues/115).)

**Sources.**
- `lessons/week6.html`, `lessons/week6.js`, `tests/`, `GLOSSARY.md` and the other files in `lessons/` on `self-guided` at 838190b. Line numbers are for that commit.
- The writing rules in the Notes of [#115](https://github.com/Qiucha/pai1-supportive-materials/issues/115).

**How I counted.** `grep -oi 'chance'` (this also catches "chances"), so the counts are uses, not lines. Each use below was read in its sentence.

**Classes.**
- **P (probability):** the word names a probability, a number between 0 and 1. The rewording swaps in "probability".
- **R (random variation):** the word means "the gap or count could come from random variation alone". The build doesn't decide these; that decision belongs to the human. For each one I list the current text and 1–2 options.

---

## Summary

| File | Uses | P | R |
|---|---|---|---|
| `lessons/week6.html` | 18 | 10 | 8 |
| `lessons/week6.js` | 7 | 4 | 3 |
| **Week 6 total** | **25** | **14** | **11** |

- `tests/week6-lab.cjs` quotes "chance" in **9 assertions**: 6 follow P rewordings, 3 follow the tab name "Rare by chance?" (R).
- `GLOSSARY.md` has **no** uses of "chance". Nothing to change there.
- The other lessons: `week1.html` 4, `week1-lantern.js` 15, `week1.css` 1 (a CSS class name, `.chance`). Weeks 2–5 have 0.

---

## Probability uses (P), with rewordings

| # | File:line | Current | Proposed |
|---|---|---|---|
| P1 | html:131 | Why Poisson: think of every mile as one of Week 2's trials, with a tiny **chance** of a crash. | …with a tiny **probability** of a crash. |
| P2 | html:132 | So 2.5 × 10⁻²¹ is 2.5 **chances** in 1,000,000,000,000,000,000,000. | So 2.5 × 10⁻²¹ is a **probability** of 2.5 in 1,000,000,000,000,000,000,000. |
| P3 | html:191 (Count models) | Here every mile is a trial with a tiny **chance** $p$ of a crash. | …with a tiny **probability** $p$ of a crash. |
| P4 | html:192 (Crash counts) | Under the Poisson model, the **chance** of exactly $j$ crashes is $e^{-\lambda}\lambda^j/j!$. | …the **probability** of exactly $j$ crashes is… |
| P5 | html:192 (Crash counts) | For "this low or lower", we add up the **chances** of 0, 1, 2 and 3. | For "this low or lower", we add up the **probabilities** of 0, 1, 2 and 3 crashes. (Adding "crashes" helps it read naturally after the longer noun. It matches check 1's wording.) |
| P6 | html:197 (check 1) | At the human rate, P(X ≤ 3) adds the **chances** of 0, 1, 2 and 3 crashes. | …adds the **probabilities** of 0, 1, 2 and 3 crashes. |
| P7 | html:213 (Going deeper) | The Binomial **chance** of 3 or fewer crashes is $2.49353\times10^{-21}$, … | The Binomial **probability** of 3 or fewer crashes is… |
| P8 | html:213 (Going deeper) | …and the Poisson **chance** is $2.49354\times10^{-21}$. | …and the Poisson **probability** is… |
| P9 | html:215 (fair safety test) | Even then, a tiny **chance** like 2.5 × 10⁻²¹ only says the human rate doesn't fit Waymo's count. | Even then, a tiny **probability** like 2.5 × 10⁻²¹ only says… |
| P10 | html:218 (rain answer) | That **chance** is called a *p-value*: here $p\approx0.12$. | That **probability** is called a *p-value*: here $p\approx0.12$. (It refers back to "about 12% of the time" in the sentence before. It reads fine whatever R9 becomes.) |
| P11 | js:44 (`crashReadout`, fills `#tail-result` and the `#say` announcement) | At the human rate, the **chance** of 3 or fewer crashes is P(X ≤ 3) ≈ … | At the human rate, the **probability** of 3 or fewer crashes is P(X ≤ 3) ≈ … |
| P12 | js:54 (chart title, SVG text at x = 56) | **Chance** of each crash count at the human rate | **Probability** of each crash count at the human rate. (This is a chart title, so the label form is fine. The title gets 5 characters longer, so the build should check that it still fits the chart.) |
| P13 | js:217 (guide step 1 prediction) | At the human rate, what is the **chance** of 3 or fewer crashes? | At the human rate, what is the **probability** of 3 or fewer crashes? |
| P14 | js:221 (guide step 1 notice) | At the human rate, the **chance** of 3 or fewer is about 2.5 × 10⁻²¹. | At the human rate, the **probability** of 3 or fewer is about 2.5 × 10⁻²¹. |

None of these brings in a new term. "Probability" is the course's fixed term, and Week 6 already uses it in the page (for example, the prompt "testable probability claim" at line 215).

---

## Random-variation uses (R): marked, not decided

The options below are only for the human to choose from. Notes that apply to all of them:
- The course never uses "luck", "fluke" or "coincidence". "Random" does appear in Weeks 1–3 (`week1.html`, `week2.html`, `week3.html`), so "at random" isn't new.
- Keeping "chance" for these uses is also an option. The phrase "by chance" means random variation, not a probability, so it doesn't break the one-term rule by itself. That's the decision the map leaves open.
- Whichever option is picked, it's best to use one phrasing for all 11 so that the question reads the same way everywhere.

| # | File:line | Current | Option A | Option B |
|---|---|---|---|---|
| R1 | html:47 (tab label) | Rare by **chance**? | Just luck? | How rare is 3? (This drops the random-variation idea from the label.) |
| R2 | js:17 (code comment) | `// ---------- Rare by chance? ----------` | Should match whatever R1 says. The learner never sees it. | — |
| R3 | js:216 (guide setup text) | First, open Rare by **chance**? | Quotes the tab label, so it follows R1. | — |
| R4 | html:202 (check 2 heading) | 2. Could the gap be **chance**? | 2. Could the gap be luck? | 2. Could the gap happen at random? |
| R5 | html:202 (check 2 question) | The child rate is higher. Could that gap be **chance**? | …Could that gap be luck? | …Could that gap happen at random? |
| R6 | html:206 (check 2 answer) | …the same rates would put the gap about 4.9 standard errors from zero, and **chance** would be very hard to believe. | …and luck would be very hard to believe. | …and a gap that big from random variation alone would be very hard to believe. |
| R7 | html:216 (What this unlocks) | …and ask how much a gap could be **chance**. | …and ask whether a gap could be luck. | …and ask whether a gap could happen at random. |
| R8 | html:218 (rain answer heading) | Could this be **chance**? | Could this be luck? | Could this happen at random? |
| R9 | html:218 (rain answer) | If rain made no difference, a gap at least this big, in either direction, would still turn up by **chance** about 12% of the time. | …would still turn up by luck about 12% of the time. | …would still turn up at random about 12% of the time. |
| R10 | html:218 (rain answer, last line) | With 1,000 people in each condition, the same 8% and 3% would be very unlikely to be **chance**. | …would be very unlikely to be luck. | …would be very unlikely to happen at random. |
| R11 | js:327 (rain readout, threshold above 5) | The gap could be **chance**, but it could also be real: 100 people each is too few to tell. | The gap could be luck, but… | The gap could happen at random, but… |

Grammar caveat on Option B: "happen at random" fits a gap ("could the gap happen at random?"). In R10, where "the same 8% and 3%" is the subject, it reads less well. The build should read each sentence aloud whichever option is picked.

---

## Tests and glossary that quote these strings

`tests/week6-lab.cjs` (9 assertions). The build must change each one together with its source string:

| Test line | What it checks | Follows |
|---|---|---|
| 88 | Tab texts `['Rare by chance?', …]` | R1 |
| 97 | `#tail-result` = "At the human rate, the chance of 57 or fewer crashes is …" | P11 |
| 110 | `.g-text` = "First, open Rare by chance?" | R3 |
| 117 | `.g-chips` matches `/^Choose one:\s*At the human rate, what is the chance of 3 or fewer crashes\?/` | P13 |
| 126 | `#tail-result` = "…the chance of 40 or fewer crashes…" | P11 |
| 128 | `#tail-result` = "…the chance of 3 or fewer crashes…" | P11 |
| 129 | `.g-text` = "You said Far smaller ✓. At the human rate, the chance of 3 or fewer is about 2.5 × 10⁻²¹. …" | P14 |
| 132 | `#say` matches `/^At the human rate, the chance of 3 or fewer crashes is …/` (`say()` copies the `crashReadout()` text) | P11 |
| 329 | `.g-text` = "First, open Rare by chance?" | R3 |

No test quotes P1–P10, P12, R4–R11 or R2.

`GLOSSARY.md`: no lines use "chance". It doesn't define "probability" either, so the rewording doesn't touch the glossary.

---

## Other lessons (counted, not classified)

| File | Uses |
|---|---|
| `lessons/week1.html` | 4 (lines 6, 30, 79, 80; lines 6 and 30 are the page title "Chance") |
| `lessons/week1-lantern.js` | 15 |
| `lessons/week1.css` | 1 (the class selector `#branch-tree .chance` at line 23, not prose) |
| `lessons/week2*` to `lessons/week5*` | 0 |
| `lessons/week6.css` | 0 |

Outside `lessons/`, so outside the ticket's scope, but useful to the map: `tests/week1-lantern.cjs` has 7, `index.html` has 2 (line 92, the Week 1 card title "Chance", and line 120, the Week 6 card "check whether chance could explain the difference", an R use), and `README.md` has 1 (the Week 1 title). Week 1 is titled "Chance", so a ticket for other weeks would also need to decide whether that title stays.

# Week 6 rough spots

Question: where does Week 6 feel rough to a learner who knows the basics but isn't confident? ([issue #87](https://github.com/Qiucha/pai1-supportive-materials/issues/87), map [#86](https://github.com/Qiucha/pai1-supportive-materials/issues/86), precedent [#76](https://github.com/Qiucha/pai1-supportive-materials/issues/76).)

**Sources.**
- `lessons/week6.html` and `GLOSSARY.md` on `self-guided` at 4b90b3b. Line numbers below are for `week6.html` at that commit. Week 6 has no `week6.js`; its script is inline (lines 79–191).
- `lessons/week1.html` to `week5.html` and `lessons/week5.js` at the same commit, for the fixed terms earlier weeks set and what Week 5 promises Week 6.
- The approved lab spec: the resolution comment "Resolution (2026-12-04, grilling)" on [#22](https://github.com/Qiucha/pai1-supportive-materials/issues/22). The lab items judge the lab as that spec will build it (one lab, four tabs, a claim card, a 4-step guide), not only as it is now.
- The writing rules and the central question in #86's Notes.

**How I checked.**
- I read the page, its inline script, the spec and the earlier weeks line by line.
- I recomputed every number below in Python, not with the page's own functions: the Poisson tail (P(X ≤ 3) = 2.49 × 10⁻²¹, P(X = 3) alone = 2.37 × 10⁻²¹, P(X ≤ 57) = 0.489), the miss gaps, check 2's standard errors and the rain test (z = 1.55, two-sided p = 0.121).
- I did not click through the page in a browser, so layout claims come from the #22 spec.
- Whether the numbers match the Waymo hub, Li et al. 2025 and Eykholt et al. 2018 is [#88](https://github.com/Qiucha/pai1-supportive-materials/issues/88)'s question. I touch sources only where a fix depends on them.

**How to read the items.** Each item gives its location, what's rough, whether the #22 spec already fixes it, and a suggested fix. Numbers run straight through all sections. Items marked **(spec)** are about the approved script itself. None of them shows the script is wrong, so none reopens #22, but they're worth a look in PR 1's click-through.

---

## Top themes

1. **The page never asks its own central question.** Nothing on the page says "is this model ready for production: does it perform well, and is it robust?" The words *ready*, *robust*, *baseline* and *production* never appear. The reading names three tests and forgets the stop sign. Each tab audits a different system (Waymo's fleet, YOLOX, a research sign classifier, a made-up detector), and the page never says so. The spec's reading line above the lab fixes part of this, but "Where we are", the reading, the checks and "What this unlocks" all need to point at the same question (items 1, 4, 5, 6, 15, 36, 39).
2. **Fixed terms clash with earlier weeks.** "Cutoff k" (a crash count) collides with Week 4's *cut-off* (a probability, 0.5). "Scores" (line 39) collides with Weeks 4–5's *score* z. The page calls the model's output *confidence*, *reported confidence*, *score* and, in the spec, *probability*, while Week 2 already used "confidence interval" for something else. Week 5 says *fooled*, and Week 6 says *misclassified* and *mislabels*. Week 5 names *adversarial example* only inside one guide notice (`week5.js` line 482), so a learner who skipped that guide has never met the term Week 6 leans on (items 9, 17, 19, 20, 22, 23).
3. **There's too much new jargon, and most of it comes at once.** Exposure, mileage-blended adjusted benchmark, Poisson, denominator, failure fraction, target label, proposed detections, reliability plot, standard error, independent sampling, p-value, null comparison, pooled standard error, two-proportion test, z, two-sided p, underflow, floating-point and log-sum-exp. Poisson is used in the lab before it's explained. The two-proportion test arrives in the very last section (items 3, 7, 8, 11, 14, 21, 24, 25, 27, 29, 35, 37).
4. **Poisson has no bridge from Week 2's Binomial.** The intuition a learner needs (each of 271 million miles is a trial with a tiny chance of a crash, so the count is a Binomial with huge n and tiny p, which is Poisson) is buried in Going deeper as symbols. Log base 10 and scientific notation are never taught, yet the lab's second chart is a base-10 log (items 8, 10, 28, 34, 35).
5. **The spec's claim card and tab titles give away two of the four predictions.** On the stickers tab the card's Failure row says "a photo read as Speed Limit 45" before step 3 asks what the classifier reads. On the calibration tab it says "the model says 60% but is right less often" before step 4 asks exactly that. Check 3 (80% → 60 of 100) is the lab's own 80% point, and the tab is called "Does 80% mean 80%?". Check 1's answer is in the math just above it (items 22, 26, 31, 33).
6. **The uncertainty story doesn't hold together.** The lab's miss rates have no sample sizes, so the math's ±√(p(1−p)/n) can't be used on them. Check 2 judges a two-group gap with one group's standard error and calls it "likely real". The rain audit then uses a different test and calls a similar-sized result "could easily be chance". A not-yet-confident learner sees two methods and two verdicts for one kind of question (items 29, 32, 37).

---

## Top of the page: "Where we are" and the hook

**1. "Where we are" uses "you", skips Week 5's words and doesn't say what the week is for.**
- **Where:** line 37, "In Week 5, you changed a classifier's prediction by changing its input. In Week 6, you evaluate a system through counts, comparisons, and uncertainty."
- **Rough:**
  - Week 5's fixed words are *fooled* and *adversarial example*. Neither appears.
  - "Evaluate a system through counts, comparisons, and uncertainty" is a list of labels, not a reason to care.
  - The contrast that frames the week goes unsaid: in Week 5 the network was ours and we could see every weight. Here we judge systems other people built, from the outside.
  - Week 5's own last line promises "which counts, which comparisons, and what a single headline number does and doesn't tell us". The hook's single headline number (3 crashes) is the payoff, and "Where we are" doesn't set it up.
- **Spec:** no.
- **Fix:** "In Week 5 we fooled a small network by adding a handful of pixels. That network was ours, and we could see every weight. This week we judge systems other people built, from the outside, and ask the question every team asks before launch: is it ready for the road? A model is ready only if it does its job well *and* keeps doing it when things get hard. One headline number can't tell us both."

**2. The hook's headline counts crashes, but the data counts vehicles.**
- **Where:** line 38, h1 "Waymo recorded three serious-injury-or-worse crashes", and the body "It counts 3 Waymo vehicles involved in serious-injury-or-worse crashes … expects 57.876 vehicles over that exposure."
- **Rough:** the h1 says crashes, the body says vehicles, and the crash chart's axis says "Vehicles involved in qualifying crashes" (line 133). A learner will wonder whether these are the same thing. "57.876 vehicles" also reads oddly: what's 0.876 of a vehicle? Week 1 already taught that an expected count is an average across many repeats, but the page doesn't reuse that.
- **Spec:** no. The claim card says "a vehicle in a serious-injury-or-worse crash", which is right.
- **Fix:** keep one noun: "Waymo's cars were involved in 3 crashes where someone was seriously hurt or killed." Then: "At the human rate, we'd expect about 58 over the same miles. The hub gives 57.876, which is an average, like Week 1's expected count of 7.5 successes, so it needn't be a whole number."

**3. The hook's body is three dense facts with three new terms.**
- **Where:** line 38, "The June 2026 snapshot covers 271.3 million rider-only miles, about 437 million kilometers. … The mileage-blended, adjusted human benchmark expects 57.876 vehicles over that exposure."
- **Rough:** "rider-only", "mileage-blended, adjusted human benchmark" and "exposure" arrive in one sentence. The kilometers aside adds a number the page never uses again.
- **Spec:** partly. The spec moves "the Poisson and benchmark assumptions" into the crash tab's ⓘ, but the hook stays unchanged.
- **Fix:** "By June 2026, Waymo's cars had driven 271.3 million miles with no human driver. If human drivers had driven the same miles on the same kinds of roads, we'd expect about 58 such crashes. Waymo had 3." Put "mileage-blended" and "adjusted" in the crash tab's ⓘ with the citation. Drop the kilometers. Use "miles" instead of "exposure" everywhere.

**4. The hook asks a question but doesn't ask the learner to commit.**
- **Where:** line 38, "What would you need to know before calling that number low?"
- **Rough:** the house pattern asks before a key insight and blurs the answer. Here the question is open and nothing comes back to it. The key insight it's reaching for, "low compared with what?", is the whole first tab.
- **Spec:** no. Step 1's prediction is about how rare 3 would be, not about the need for a comparison.
- **Fix:** keep the h1, then ask "Is 3 low?" with chips "Yes · No · I can't tell yet" and a blurred answer: "We can't tell from 3 alone. Low compared with what, over how many miles, and counting which crashes? A number needs a baseline before it means anything. The first tab gives it one." That also introduces *baseline*, the central question's word, in plain terms.

## Reading: "Every claim needs a matching test"

**5. The reading doesn't name the central question, and it lists three tests instead of four.**
- **Where:** line 39, "Match crash outcomes and driving exposure before comparing crash rates. Measure misses within each group to find differences. Compare confidence with observed outcomes to test whether the scores agree with reality."
- **Rough:**
  - Three instructions with no "we". They read as a checklist, not as an explanation.
  - The stop sign is missing, so robustness, half of the central question, isn't in the reading at all.
  - Nothing says why we need four tests: each one catches a failure the others can't see.
- **Spec:** partly. The spec adds a reading line above the lab ("A model is ready for the road only if it passes more than one test…") and leaves this section unchanged. The two will then sit next to each other and say different things.
- **Fix:** rewrite the section around the question, and make the spec's line its last sentence: "How do we decide a model is ready for the road? We need it to do its job well and to keep doing it when conditions get hard, which we'll call *robust*. No single number shows both. So we run four tests, and each catches a failure the others miss. First, does it beat a sensible baseline, here human drivers? Second, does it work for every group of people, not just on average? Third, can a small, deliberate change fool it, as in Week 5? Fourth, when it says 60%, is it right about 60% of the time? Each tab of the lab runs one test."

**6. Each tab audits a different system, and the page never says so.**
- **Where:** the whole lab (lines 40–60) and the spec's one lab "Is it ready for the road?".
- **Rough:** the title says "it", but tab 1 is Waymo's whole fleet, tab 2 is the research detector YOLOX, tab 3 is a research sign classifier from 2018, and tab 4 is made-up data. A learner can easily come away thinking Waymo's car misses children or reads stop signs as 45.
- **Spec:** partly. The misses ⓘ says "Not Waymo's system", and the claim card's rows name YOLOX. Tab 1 and tab 3 never name their system up front.
- **Fix:** add one sentence to the reading: "Each tab looks at a different system, because no one has published all four tests for one car: Waymo's fleet, a research pedestrian detector called YOLOX, a research stop-sign classifier, and a made-up detector." In the claim card, start each Failure row with the system ("Waymo's car…", "YOLOX…", "The sign classifier…", "Our made-up detector…").

**7. "Denominator" and "failure" arrive as bare jargon.**
- **Where:** line 39, "A low overall crash count cannot answer every safety question. Each comparison below defines a different failure and denominator."
- **Rough:** "denominator" is new jargon, and the sentence is label-like. The spec's claim card already has the plain words: **Failure · Out of · Compared with**.
- **Spec:** partly. The card uses the plain rows. The reading doesn't.
- **Fix:** "Every claim in this lab has three parts. What counts as a failure? Out of what (miles, people, photos)? Compared with what? The card beside each tab fills them in." Then use "out of" everywhere the page says "denominator" (lines 39, 59, the math and the rain audit).

## The lab (as the #22 spec will build it)

### Tab 1: Rare by chance? (crash)

**8. The lab says "Poisson model" before the page has said what Poisson is.**
- **Where:** line 41, "Under our Poisson model, how often would the count be this low or lower?" The spec moves this to the ⓘ "How to read this" ("the Poisson and benchmark assumptions").
- **Rough:** the first time a learner reads "Poisson" is in the lab, and the only explanation is in "Count models" in the math (line 63) and in Going deeper (line 70), both later and both in symbols. Week 2's Binomial is the natural bridge, and nobody builds it.
- **Spec:** no. The ⓘ is the right place for the assumptions, but not for the first meeting with the idea.
- **Fix:** in the reading (item 5) or the crash ⓘ, say it in Week 2's words: "Think of every mile as one Week 2 trial, with a tiny chance of a crash. 271 million trials, each with the same tiny chance, give a Binomial count. When the trials are this many and the chance this small, the Binomial is almost exactly a simpler curve called the Poisson, which needs only one number: the expected count, 57.9." Then Going deeper can show why (item 34).

**9. "Cutoff k" clashes with Week 4's cut-off.**
- **Where:** line 42, "Include counts through cutoff *k*"; the spec's `cutoff` control and step 1, "Drag the cutoff k down to the observed 3."
- **Rough:** Week 4 and Week 5 fixed *cut-off* as the probability 0.5 that turns p into a yes/no call. Here "cutoff" is a crash count from 0 to 100, spelled without the hyphen. Same word, different idea.
- **Spec:** yes, the spec keeps it (state `cutoff`, step 1 text).
- **Fix:** rename the visible label to "Crashes up to k" or "Count k", and step 1's text to "Drag k down to the observed 3." The state name `cutoff` can stay in code. Keep "cut-off" for Week 4's meaning only.

**10. The readout and the second chart lean on symbols and a log the learner hasn't met.**
- **Where:** `tail-result` (line 123), "P(X ≤ k) ≈ 2.49 × 10⁻²¹. The expected count stays at 57.876."; `tail-chart` (line 136), "Base-10 log of P(X ≤ k)", ticks −26, −20, −10, 0; line 47, "Each step of 1 means a factor of 10 in probability."
- **Rough:**
  - "P(X ≤ k)" has no plain words beside it.
  - Week 3 used the natural log for log-likelihood. Base-10 logs and scientific notation (10⁻²¹) are never taught before Going deeper's "Reading very small probabilities" (line 71).
  - The tail chart's number reads "−20.60" with no unit. A learner may read it as a probability.
- **Spec:** partly. The ⓘ "How to read this" covers "the log scale". The readout text is unchanged.
- **Fix:** readout: "Chance of k or fewer at the human rate: P(X ≤ k) ≈ 2.5 × 10⁻²¹, about 0.000…00025 with 20 zeros after the point." Label the tail chart's ticks as powers of ten (10⁻²⁶, 10⁻²⁰, 10⁻¹⁰, 1), and title it "How many zeros after the point". Move the one-line "10⁻³ means 0.001" from Going deeper into the ⓘ.

**11. The crash text paragraphs are hedges in label form.**
- **Where:** line 47, "This is a lower-tail probability conditional on the human-rate model. It is not the probability that Waymo is safe. The result depends on the benchmark and the Poisson assumptions."
- **Rough:** "lower-tail probability conditional on" is jargon. The point underneath is the most important caution of the tab and deserves plain words.
- **Spec:** yes, it moves to the ⓘ ("it tests the rate, not whether Waymo is safe").
- **Fix (ⓘ text):** "This number answers one question: if Waymo crashed at the human rate, how often would we see 3 or fewer? Almost never. So Waymo's rate is very likely lower than the human rate. It doesn't say Waymo is safe: it says nothing about rare kinds of crash, other roads, or whether the human rate was matched fairly."

**12. Step 1's notice says "tests the benchmark", which is backwards. (spec)**
- **Where:** spec step 1 notice, "P(X ≤ 3) ≈ 2.5 × 10⁻²¹ at the human rate. That tests the benchmark, not whether Waymo is safe."
- **Rough:** we aren't testing the benchmark. We're testing whether Waymo's count fits the benchmark's rate. A learner who reads "tests the benchmark" may think the human number is under suspicion. "P(X ≤ 3)" also has no plain words.
- **Spec:** this is the spec's own text (temporary pass).
- **Fix:** "At the human rate, 3 or fewer would happen about 2.5 times in 10²¹. So Waymo's rate is very likely lower than the human rate. That isn't the same as safe." Check it still fits in 2 lines with the "You said … ✓." prefix.

**13. Check 1's answer and its key insight are missing from the lab.**
- **Where:** the crash tab and check 1 (line 67).
- **Rough:** I computed P(X = 3) alone: 2.37 × 10⁻²¹, which is 95% of P(X ≤ 3). Adding 0, 1 and 2 barely changes anything. That's a real insight (we include "or lower" because that's what "this low" means, not because it changes the number much here), and the page never shows it.
- **Spec:** no.
- **Fix:** see item 31 for check 1.

### Tab 2: Who gets missed? (misses)

**14. "A dataset is a collection of labeled road images" is the only plain sentence, and it's a definition.**
- **Where:** line 49, "A dataset is a collection of labeled road images used to test a detector. Keep the research detector YOLOX fixed while you change the dataset."
- **Rough:** "detector" isn't defined (Week 5 used "network" and "classifier"). "Keep … fixed while you change" is an instruction, not a reason. The spec moves both to ⓘ tips, which is fine, but the reason we change datasets should stay visible somewhere.
- **Spec:** yes, panel text moves to ⓘ tips.
- **Fix (ⓘ):** "YOLOX is a research *detector*: a network that draws a box around each person it finds. Researchers ran the same YOLOX on four collections of road photos where people had already been labeled by hand, and counted the labeled people it missed. Switching datasets lets us see whether the gap shows up everywhere or only in one place."

**15. Step 2's notice says "one overall rate would hide that", but the lab never shows an overall rate. (spec)**
- **Where:** spec step 2 notice, "Children are missed more on every dataset, by 18 to 43 points. One overall rate would hide that." The central question calls this test "data imbalance".
- **Rough:**
  - The lab only shows adult and child bars. The learner never sees the overall rate that does the hiding, so the claim has to be taken on trust.
  - The page itself says the chart can't show the cause (line 53), yet the test is called "data imbalance", which is a cause. What the tab shows is a gap between groups; imbalance in the training data is one possible reason.
- **Spec:** this is the spec's own text.
- **Fix:** either add an "Everyone" bar if Li et al. give the adult and child counts per dataset (a question for #88), or reword: "Children are missed more on every dataset, by 18 to 43 points. Because there are far more adults than children in road photos, an overall miss rate would sit close to the adult rate and hide the gap." In the reading, call the test "does it work for every group?" and keep "imbalance" in the ⓘ as a possible cause.

**16. Step 2's prediction is check 2's question, and the claim card hints at the answer.**
- **Where:** spec step 2 predict "Which group does YOLOX miss more often? Adults · Children"; check 2 (line 68), "Which group is it more likely to miss?"
- **Rough:** the spec does this on purpose. But after the lab, check 2's question is already answered, and its real lesson (is 6 of 30 enough to trust the gap?) is hidden behind a question the learner has already settled.
- **Spec:** yes, by design ("Step 2 uses check 2's question").
- **Fix:** change check 2's question to the part the lab can't answer (item 32).

**17. "Percentage points", "points" and "pp" switch for one idea.**
- **Where:** line 150 readout "Child minus adult: … percentage points"; spec notice "by 18 to 43 points"; math line 64 "gap (pp)"; checks and rain "percentage points".
- **Rough:** Week 2 fixed this: "A point is one percentage point." Week 6 uses three forms, and "pp" is a new abbreviation.
- **Spec:** partly.
- **Fix:** say "points" after one reminder ("a point is one percentage point, as in Week 2"), and drop "pp" from the formula.

### Tab 3: Can stickers fool it? (stop)

**18. The link to Week 5 is a hyperlink, not an explanation.**
- **Where:** line 54, "This applies Week 5's adversarial-example idea to a physical object. Natural wear and camera angle did not create this attack."
- **Rough:**
  - The learner has to leave the page to recall the idea.
  - "Natural wear and camera angle did not create this attack" is a clipped caution that reads like a label.
  - What's new compared with Week 5 goes unsaid: Week 5 changed pixels inside the computer, from one fixed image. Stickers have to fool the camera from many distances and angles, in real light. That's what makes this a robustness test.
- **Spec:** partly. The link moves to step 3's notice and the ⓘ.
- **Fix (ⓘ "How the test works"):** "In Week 5 we added a handful of pixels to one digit and fooled our network. Here researchers did the same with stickers on a real Stop sign. That's harder: the stickers have to fool the camera from many distances and angles, not just from one fixed image. They tested it by photographing the sign 15 times at set distances and angles, then from a moving car."

**19. *Adversarial example* rests on a term Week 5 names only inside a guide notice.**
- **Where:** line 54 and spec step 3 notice, "…: an adversarial example."; Week 5's only use is `week5.js` line 482, a guide notice: "If you still see a 3, this is an adversarial example: a person says 3, the network says no."
- **Rough:** the map treats *adversarial example* as a Week 5 fixed term, but `week5.html` never says it. A learner who skipped or closed Week 5's guide meets it cold in Week 6.
- **Spec:** the spec relies on it ("Step 3's notice names *adversarial example*. That links back to Week 5").
- **Fix:** Week 6 can't change Week 5 (out of scope), so define it in Week 6's own words once, in the stop tab ⓘ and in the reading: "An input changed on purpose so that a person still sees the same thing but the model doesn't is called an *adversarial example*. Week 5's edited 3 was one."

**20. "Misclassified", "mislabels" and "failure fraction" replace Week 5's *fooled*.**
- **Where:** line 56, "The classifier misclassified 100% of stationary lab photos…"; "Count photos that the classifier mislabels. Divide that count by all tested photos to measure the failure fraction."
- **Rough:** three words for one idea, none of them Week 5's *fooled*. "Failure fraction" is a new term the page never uses again, and elsewhere it says "rate" (miss rate) and "observed fraction" (calibration).
- **Spec:** partly. The spec's tab title says "fool", and the ⓘ text says "count the photos it mislabels, then divide by all the photos tested".
- **Fix:** "Count the photos where the sign fools the classifier, then divide by all the photos." Use *fooled* in `attack-result` and Sources too.

**21. "Target label", "camouflage abstract-art pattern" and "research classifier" pile up.**
- **Where:** lines 54 and 56, "…tested the camouflage abstract-art sticker attack on their research classifier with target label 'Speed Limit 45'."
- **Rough:** "target label" is new jargon. The point is simple: the attackers chose in advance which wrong answer they wanted.
- **Spec:** yes, this moves to Sources and the ⓘ.
- **Fix:** "The attackers picked the wrong answer they wanted, Speed Limit 45, and designed black and white stickers to push the classifier toward it."

**22. The claim card gives away step 3's prediction, and the paper's title uses *robust* the other way round. (spec)**
- **Where:** spec claim card, stop tab, Failure row "a photo read as Speed Limit 45"; step 3 predict "With stickers on, what does the classifier read? Stop · Speed Limit 45"; Sources: Eykholt et al., "Robust Physical-World Attacks…".
- **Rough:**
  - The card is visible before the learner predicts, so the answer is on screen.
  - The central question uses *robust* for the model (it keeps working). The paper's title uses it for the attack (it keeps working from many angles). A learner who reads the citation may get the two mixed up.
- **Spec:** this is the spec's own card text.
- **Fix:** card Failure row: "the sign classifier reads something other than Stop". In the ⓘ, one line: "The paper calls the *attack* robust, because it worked from many angles. We want the *model* to be robust: hard to fool."

### Tab 4: Does 80% mean 80%? (calibration)

**23. One idea, four names: confidence, reported confidence, score and probability.**
- **Where:** line 39 "whether the scores agree with reality"; line 57 "reported confidence"; line 58 "Select a confidence group"; line 59 aria-label "Confidence and observed fraction"; line 174 axis "Reported confidence"; spec `prob-picker` "Model's probability", axis "Probability the model gave".
- **Rough:**
  - Weeks 4–5 fixed *score* as z, the number before the sigmoid. Calling the model's probability a "score" breaks that.
  - Week 2 used "confidence interval" for a different idea, and check 2 says "This is not a 95% interval".
  - The spec has already moved to "probability", but the reading, the math and check 3 still say "confidence".
- **Spec:** partly. The lab uses "probability".
- **Fix:** use "the model's probability" everywhere, as in Weeks 4–5's p. Replace "scores" on line 39, "confidence" in the math (line 65) and in check 3 (line 69).

**24. "Calibration" is defined with a long label-like sentence and "proposed detections".**
- **Where:** line 57, "Calibration compares reported confidence with the fraction of proposed detections that are actually pedestrians. It asks whether a score of 80% corresponds to pedestrians about 80% of the time."; line 59, "The denominator here is proposed detections in the confidence group. It does not include every pedestrian present in the scene."
- **Rough:** "proposed detections" and "denominator" are jargon, and the page never says why a car should care whether its probabilities are honest.
- **Spec:** yes, panel text moves to the ⓘ "Synthetic data: 100 detections per group".
- **Fix (ⓘ):** "When the detector draws a box, it also says how sure it is, say 60%. We say it's *calibrated* if, among all the boxes it scored 60%, about 60% really have a person in them. The car's planner uses that number to decide how hard to brake, so a model that says 60% but is right 45% of the time is *overconfident*: it's more sure than it should be. This data is made up: 100 boxes per group, so we can see the idea clearly." That introduces *calibrated* and *overconfident* once, in plain words.

**25. The chart's labels are technical.**
- **Where:** line 59 aria-label "Synthetic reliability plot … dashed agreement diagonal"; line 174 "Dashed line: agreement".
- **Rough:** "reliability plot" and "agreement diagonal" are new jargon.
- **Spec:** yes. The spec renames the axes and the dashed line ("Perfectly calibrated").
- **Fix:** build as spec. Use "made-up data" for "synthetic" in visible text, and say why the line is diagonal: "Dashed line: the model is right exactly as often as it says."

**26. The claim card gives away step 4's prediction, and the tab title doesn't match the step. (spec)**
- **Where:** spec claim card, calibration tab, Failure row "the model says 60% but is right less often"; step 4 predict "The model says 60% pedestrian. How often is it right? About 60% of the time · Less often · More often", answer Less often. Tab title "Does 80% mean 80%?".
- **Rough:**
  - The card answers the prediction before the learner chooses.
  - The tab asks about 80%, the step works on 60%, and check 3 is about 80%. A learner may look for the 80% point and find check 3's answer there (item 33).
- **Spec:** this is the spec's own text. The spec chose 60% so check 3's 80 → 60 reveal stays new, but the 80% chip is still in the lab.
- **Fix:** Failure row: "the model's probability doesn't match how often it's right". Rename the tab "Does 60% mean 60%?", or keep the title and change check 3's numbers (item 33).

## The math

**27. "Crash counts" opens with symbols and a sentence of categories.**
- **Where:** line 62, "Let $X$ count vehicles … over the specified exposure … $\lambda=57.876$ for $E=271.3$ million miles … implied benchmark rate of $r\approx0.21333$ …"; "A probability per trial, a rate per million miles, and an expected count over total exposure are different quantities."; "Sum all counts at least as low as 3 under the benchmark model."
- **Rough:**
  - λ, E and r arrive in one sentence, and r is never used again.
  - "… are different quantities" is a label, and it doesn't say how they differ or why it matters.
  - The formula $e^{-\lambda}\lambda^j/j!$ is shown with no word about what one term means.
  - "Sum all counts at least as low as 3 under the benchmark model" is clipped.
- **Spec:** no ("the math" is unchanged).
- **Fix:** "Let $X$ be the number of Waymo vehicles in serious crashes. At the human rate, we expect $\lambda=57.876$ of them over these 271.3 million miles, about 0.21 per million miles. Under the Poisson model, the chance of exactly $j$ is $e^{-\lambda}\lambda^j/j!$. For 'this low or lower', we add up $j=0,1,2,3$." Drop the "different quantities" sentence, or turn it into one example: "0.21 per million miles is a rate. 57.9 over all the miles is an expected count. Neither is a probability."

**28. "Count models" explains Poisson after the lab and after "Crash counts" have used it.**
- **Where:** line 63, "A Bernoulli variable records one yes/no trial… Our Poisson model assumes independent occurrences at a constant average rate over exposure. It models a count, rather than a fixed number of trials. For a rare-event Binomial approximation, use $\lambda=np$."
- **Rough:** the order is backwards: the reminder of Week 2's Bernoulli and Binomial should come first. Bernoulli and Binomial are spelled as Week 2 spelled them (good). "Independent occurrences at a constant average rate over exposure" is a string of jargon. "For a rare-event Binomial approximation, use λ = np" is clipped.
- **Spec:** no.
- **Fix:** put "Count models" first. "In Week 2 a Bernoulli variable was one yes/no trial, and a Binomial counted the yeses in n trials. Here every mile is a trial with a tiny chance p of a crash. With n = 271 million and p this small, the Binomial is almost exactly a Poisson with $\lambda=np$. The Poisson assumes crashes happen independently, at a steady average rate. Real crashes may cluster in places or seasons, which is one reason the result is a guide, not proof."

**29. "Miss rates and uncertainty" gives a formula the lab can't use.**
- **Where:** line 64, $\hat p$, "gap (pp)", "A rate measured on $n$ cases is uncertain by about $\sqrt{p(1-p)/n}$ … This approximates one standard error under independent sampling. It is not a guaranteed error bound."
- **Rough:**
  - $\hat p$ (the hat) is new notation with no word.
  - "Standard error" and "independent sampling" are new jargon.
  - The lab's miss rates have no $n$, so the learner can't try the formula on what they just saw.
- **Spec:** no.
- **Fix:** "We write $\hat p$ ("p-hat") for a rate we measured, to remind us it's an estimate. A rate measured on $n$ people is usually off by about $\sqrt{\hat p(1-\hat p)/n}$, called its *standard error*. Fewer people means a bigger wobble." If Li et al. give the per-group counts (#88), add them to the misses ⓘ so the learner can apply it.

**30. "Calibration" in the math says "mean reported confidence", but every group is exact.**
- **Where:** line 65, "Within each confidence group, compare mean reported confidence with the observed fraction."
- **Rough:** "mean" hints at a step (averaging the model's probabilities within a bin) that the lab's data doesn't have. Real calibration plots do bin and average, which is worth saying once. "Confidence" again (item 23).
- **Spec:** no.
- **Fix:** "In our made-up data every box in a group got exactly the same probability, say 60%. Real models give probabilities like 57% or 63%, so we group nearby ones and compare their average with how often they were right. Gap = the model's probability − how often it was right. A positive gap means overconfident."

## Checks: "Predict, then reveal"

**31. Check 1's answer is already given just above it.**
- **Where:** line 67, "Which crash counts belong in 'three or fewer'?"; reveal "Include 0, 1, 2, and 3."; the math's "Crash counts" (line 62) shows $\sum_{j=0}^{3}$ and says "Sum all counts at least as low as 3".
- **Rough:** the question answers itself ("three or fewer"), and the math shows the sum one section earlier. The interesting question nearby is never asked.
- **Spec:** the spec keeps check 1 ("check 1 (which counts belong)").
- **Fix:** ask what the learner can't see yet: "P(X ≤ 3) adds the chances of 0, 1, 2 and 3. How much of it comes from exactly 3? About a quarter · About half · Almost all." Reveal: "Almost all: P(X = 3) alone is 2.37 × 10⁻²¹, 95% of the total. Far below the expected 58, each step down is much less likely than the one above it. We still include 0, 1 and 2, because 'this low' means 3 *or fewer*."

**32. Check 2 measures a gap with one group's standard error and calls it "likely real".**
- **Where:** line 68, "With only 30 children, the child rate has about ±7 percentage points of sampling uncertainty at one standard error … This is not a 95% interval. The 14-point gap is about two standard errors, so the difference is likely real, but not certain."
- **Rough:**
  - The uncertainty in a *gap* comes from both groups. Combining both: √(0.06·0.94/200 + 0.2·0.8/30) ≈ 0.075, so 14 points is 1.87 standard errors (two-sided p ≈ 0.06). The "about two" happens to be close, but the reasoning skips the adult group.
  - "Likely real" for 1.9 standard errors sits badly next to the rain audit (item 37), where 1.55 standard errors "could easily be chance". The learner sees two methods and two kinds of verdict.
  - "This is not a 95% interval" refers to an idea taught only in passing in Week 2.
  - After the lab, the question "which group is it more likely to miss?" is already settled (item 16).
- **Spec:** no.
- **Fix:** ask the question the lab can't: "The detector misses 12 of 200 adults and 6 of 30 children. The child rate is higher. Could that be chance? Yes, easily · Maybe · Almost certainly not." Reveal: "Maybe. The gap is 14 points. Each rate wobbles: the adult rate by about 1.7 points, the child rate by about 7, because there are only 30 children. Together the gap wobbles by about 7.5 points, so 14 is about 1.9 wobbles away from zero. That's worth a closer look, not proof. With 300 children instead of 30, the same rates would be clear." Then the rain audit can reuse "wobbles" before naming the test.

**33. Check 3 is the lab's own 80% point.**
- **Where:** line 69, "A group has 100 proposed detections at 80% confidence. Only 60 are pedestrians."; the lab's data is observed = 0.75 × probability, so the lab's 80% group is exactly 60 of 100.
- **Rough:** the spec keeps the 80% chip, and today's lab starts with 80% selected and the readout "Actual pedestrians: 60 of 100" (line 176). Any learner who clicks 80% has seen check 3's answer. "Plot coordinates" is also mechanical: the check practices reading a chart, not the idea.
- **Spec:** partly. The spec starts with no probability selected and uses 60% in step 4 so check 3 stays new, but the 80% chip still answers it.
- **Fix:** use a point off the lab's line, and ask about direction and size: "Another model says 90% on 100 boxes, and 93 really are people. Is it overconfident, underconfident or calibrated, and by how much?" Reveal: "Underconfident by 3 points: it's right more often than it says. Its point sits just above the dashed line." This also shows the learner the side of the line the lab never visits.

## Going deeper

**34. "When Poisson approximates Binomial" holds the bridge the reading needs, but only in symbols.**
- **Where:** line 70, "Let $n$ grow while $p$ shrinks and $np$ stays fixed. Each trial rarely succeeds, but many trials together still produce a count. The Binomial distribution approaches a Poisson distribution with $\lambda=np$."
- **Rough:** the plain version belongs in the reading (item 8). Going deeper could then show it happening, which it doesn't.
- **Spec:** no.
- **Fix:** keep the section, tie it to the miles, and add one worked comparison: "Take n = 271.3 million miles and p = 57.876 / 271.3 million per mile. The Binomial chance of 3 or fewer is 2.49352 × 10⁻²¹, and the Poisson chance is 2.49354 × 10⁻²¹. They differ by less than one part in 100,000." (I computed both in Python.)

**35. "Reading very small probabilities" teaches what the lab needed earlier, then adds underflow and log-sum-exp.**
- **Where:** line 71, "$0.005=5\times10^{-3}$ … $\log_{10}(0.005)\approx-2.3010$ … Much smaller values can underflow to zero because floating-point numbers have a finite range. This Interactive adds probabilities in log space with log-sum-exp."
- **Rough:**
  - The first paragraph is what the learner needed in the crash tab (item 10).
  - "Underflow", "floating-point", "log space" and "log-sum-exp" are four new terms for an implementation detail.
  - "This Interactive" uses the old name. GLOSSARY.md's term is *lab*.
  - "Computers can represent this value" contradicts the instinct the next sentence builds, and isn't needed.
- **Spec:** no.
- **Fix:** move the scientific-notation lines to the crash ⓘ. Keep a short Going deeper: "A computer stores numbers with a limited number of digits, so a small enough probability rounds to 0. To avoid that, the lab adds the probabilities as logs and only turns the answer back into a number at the end. Week 3 used logs for the same reason: products of small numbers become sums of manageable ones." Drop "log-sum-exp" or put it in brackets after that sentence. Say "lab", not "Interactive".

**36. "Designing a fair safety test" uses "p-value" before the page explains it.**
- **Where:** line 72, "Match the injury definition, driving exposure, and driving conditions. City streets and highways can have different risks. A p-value answers the specified comparison under its assumptions. It cannot certify every aspect of safety."
- **Rough:** the first p-value on the page is here; the rain audit (line 74) comes after. Every sentence is an instruction or a label. The section is the natural place to name the central question's "performs well" half honestly (a fair baseline), and it doesn't.
- **Spec:** no.
- **Fix:** "A fair baseline matters as much as the test. Human drivers on highways and in snow aren't a fair comparison for a car that drives city streets in sunshine, so the Waymo hub adjusts the human rate to match its own roads. Even then, a tiny chance like 2.5 × 10⁻²¹ only says the human rate doesn't fit Waymo's count. It can't certify that Waymo is safe in every way." Drop "p-value" here; the rain audit introduces it.

## What this unlocks

**37. The rain audit introduces a whole new test in the last section.**
- **Where:** line 74, "Under the null comparison of equal miss rates, pool the samples: $\hat p=11/200=0.055$. For independent pedestrians, use the pooled standard error … The two-proportion test gives $z\approx1.55$ and two-sided $p\approx0.12$."
- **Rough:**
  - "Null comparison", "pool", "pooled standard error", "two-proportion test", "z" and "two-sided p" are six new terms in four sentences.
  - The numbers are right: pooled SE = 0.0322, z = 1.55, two-sided p = 0.121.
  - The learner has just seen check 2 use a different method for the same kind of question (item 32).
- **Spec:** no. The spec keeps the rain audit as a check with no guide.
- **Fix:** build it on check 2's words: "Suppose rain makes no difference. Then both conditions share one miss rate, about 11 in 200 = 5.5%. With 100 people per condition, a gap between two such samples wobbles by about 3.2 points. Our gap is 5 points, about 1.5 wobbles. A gap that size would turn up by chance about 12% of the time (this is called a *p-value*). So rain might matter, but these counts can't show it." Put "two-proportion test" and $z$ in a small "the name for this" line, or drop them.

**38. The threshold step and the p-value send mixed messages.**
- **Where:** line 73, "choose an increase that would trigger investigation"; line 74, "This difference could easily be chance. A threshold alone is not enough to settle the safety claim. The p-value does not prove equal miss rates either."; "Try another threshold. The same evidence can trigger different decisions."
- **Rough:** a threshold of 2 or 5 points "triggers investigation", and then the page says the gap could easily be chance. Both are right (investigating is how we'd find out), but the page doesn't say so, and three hedges in a row leave the learner unsure what to conclude.
- **Spec:** no.
- **Fix:** "Both are true. The 5-point gap is big enough that we'd want to look closer, and too small, on 100 people each, to be sure. Investigating means collecting more data, not declaring rain dangerous. With 1,000 people per condition, the same 8% and 3% would be very unlikely to be chance."

**39. The claim-writing box doesn't reuse the claim card, and the course ends without a model answer.**
- **Where:** line 75, "Write your own testable safety claim. Name the sample, failure event, comparison, and investigation threshold."; placeholder "I will sample... I will count... I will compare... I will investigate when..."
- **Rough:**
  - The lab's claim card teaches **Failure · Out of · Compared with**. The box asks for "sample, failure event, comparison, threshold", four slightly different words.
  - There's no example and nothing to compare against, so a not-yet-confident learner doesn't know whether their claim is good.
  - This is the last thing in the course, and it doesn't point back to the central question.
- **Spec:** no.
- **Fix:** label: "Write one claim of your own, like the lab's cards: what counts as a failure, out of what, compared with what, and how big a gap would make you look closer." Placeholder rows: "Failure: … Out of: … Compared with: … I'd look closer if: …". Add a blurred example from the rain audit: "Failure: a labeled pedestrian the detector misses. Out of: 100 labeled pedestrians in rain, 100 in dry weather. Compared with: the dry-weather miss rate. I'd look closer if: rain misses 5 or more points more often." End with one sentence: "Any one of these cards can show a model isn't ready yet. Being ready for the road takes all four."

**40. "What this unlocks" points nowhere next.**
- **Where:** lines 73–76. In Weeks 1–5 this section says what the next week does. Week 6 is the last.
- **Rough:** the label "What this unlocks" doesn't fit a final week with no next lesson. The learner gets a new statistical test and a text box, but no closing line tying Weeks 1–6 together.
- **Spec:** no.
- **Fix:** open the section with one line of what the course built: "We started with one roll of a die and ended auditing a self-driving car. Every step used the same few ideas: count what happened, compare it with what a model expects, and ask how much a gap could be chance." Then the rain audit and the claim box as the learner's first audit on their own.

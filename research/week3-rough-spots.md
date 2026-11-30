# Week 3 rough spots

Question: where does Week 3 feel rough to a learner who knows the basics of fitting but isn't confident? ([issue #45](https://github.com/Qiucha/pai1-supportive-materials/issues/45), map [#44](https://github.com/Qiucha/pai1-supportive-materials/issues/44), precedent [#28](https://github.com/Qiucha/pai1-supportive-materials/issues/28).)

**Sources.** `lessons/week3.html` and `lessons/week3.js` on `self-guided` at abb3ffe. The approved specs are the final resolution comments of [#9, the terrain lab](https://github.com/Qiucha/pai1-supportive-materials/issues/9), and [#15, the phone lab](https://github.com/Qiucha/pai1-supportive-materials/issues/15). For the house style I compared `lessons/week1.html` and `lessons/week2.html`. For the Week 4 bridge I checked `lessons/week4.html`. The writing rules come from pstack unslop (`skills/unslop/SKILL.md`, v0.15.46) and the standing principles in #44's Notes.

**How I checked.** I read the page source, the scripts and both spec bodies line by line. I also ran the lesson's own `terrain`, `towerModel`, `model` and `computedPath` functions in node to get every number quoted below. I did not click through the page in a browser, so the layout and fit claims come from the specs, not from measurements.

Each item gives its location, what's rough, whether a spec already fixes it, and a suggested fix. Item numbers run straight through all the sections. Line numbers are for `week3.html` at abb3ffe, taken with `grep -n`, unless the item names `week3.js`.

---

## Top of the page: "Where we are" and the hook

**1. "Where we are" uses "parameters" and skips Week 2's bridge.** (line 177)
- **Rough:** "Now we fit a model's parameters to observations." "Parameters" is new here. Week 2 ends with "You tried a rate by hand. Week 3 asks what makes one parameter value fit the data better than another." Week 3 doesn't pick that thread up.
- **Spec:** no.
- **Fix:** "In Week 2 we moved a yes rate by hand until the model matched the survey. This week the model has two unknown numbers, the phone's x and y, and we let the slope tell us which way to move."

**2. The hook's second paragraph reads like two labels.** (line 182)
- **Rough:** "Compare candidate locations by how likely they make the observed counts. Then use a gradient to improve a candidate." These are two imperatives, and "gradient" appears before anything explains it.
- **Spec:** no.
- **Fix:** "We'll guess a location and ask how likely the counts we saw would be if the phone were there. Then we'll follow the slope of that number toward a better guess."

## Reading: "A position and a score" (lines 185–190)

**3. The specs leave this section with no home.**
- **Rough:** both specs say the reading above each lab is "the problem statement only". The section's gradient ideas then have nowhere to go.
- **Spec:** the specs move it but don't say where it goes.
- **Fix:** keep one short problem paragraph above the labs. Move the gradient ideas into a section after the labs, as Week 1's "Why would we want a model to choose less likely tokens?" does, and rewrite them there (items 4–7).

**4. Every sentence is clipped and label-like.**
- **Rough:** "The candidate parameter pair is $(x,y)$. Each position has a score. In a height plot, height represents that score." It has no "we" and no reason to care.
- **Spec:** no.
- **Fix:** "We don't know where the phone is, so we guess a spot $(x,y)$. For each guess we compute one number, the score, that says how well that spot explains the packet counts. Picture the score as the height of a landscape. Finding the phone means finding its highest point."

**5. It gives away answers that both labs ask for.**
- **Rough:** "A long move can pass a peak and land lower" answers phone step 3 and check 2. "A zero gradient … does not certify the highest score" answers terrain steps 3–4 and check 1. A learner reads both answers before the chips ask.
- **Spec:** no.
- **Fix:** cut both sentences from the pre-lab text and state them after the labs, once the learner has seen them happen.

**6. Jargon.**
- **Rough:** "magnitude", "steepest local increase", "interior point", "saddle", "certify" and "stopping cue" are all new to this audience.
- **Spec:** no.
- **Fix:** "The arrow points the way the ground rises fastest. Its length says how steep the ground is." Keep "saddle" for Going deeper only, and replace "certify" with "prove".

**7. There is no ask-before-insight.**
- **Rough:** Week 1's reading has a blurred think-first ("Would you ever design a language model to choose a less likely token?"). Week 3 has none.
- **Spec:** no.
- **Fix:** add a think-first that the labs don't already ask (items 14 and 25 explain why those questions are taken): "We can compute the score at any spot on the phone map. Why climb step by step instead of checking every spot?" The blurred answer: "With two numbers, checking a grid is easy: 81 × 81 is 6,561 spots. Week 4's neuron has more numbers, and real models have millions. A grid that size is impossible, but the slope still tells us which way to go." This also backs #15's line that "gradient ascent is used here for efficiency".

## Interactive 1: terrain lab (as #9 will build it)

**8. The current 8-direction prediction and "Reveal gradient" are rough, but the spec fixes them.** (lines 218–233; `week3.js` 456–472)
- **Spec:** yes. The spec removes both and shows the gradient at once. I list this only for completeness.

**9. Figcaption "The left peak is lower" gives the week's answer away.** (line 200)
- **Spec:** partly. The spec relabels the views ("Outside view: the climber can't see this"), and its accepted trade-off is that the 3D view shows both peaks.
- **Fix:** make sure the new caption doesn't say which peak is lower. Seeing the peaks is accepted, but being told the answer is not.

**10. The readout's "Steepness" is a third name for the gradient's length.** (spec readout row 3)
- **Rough:** the terrain readout says Steepness, the phone readout says Magnitude, and the reading says "magnitude measures local steepness".
- **Spec:** no. The two specs disagree with each other.
- **Fix:** use one word in both readouts and in the reading. "Steepness" is the plainer one.

**11. The west climb's steepness barely changes, so step 2's notice doesn't match what the learner sees.** (spec steps 2 and 4)
- **Rough:** the west preset (−20, −12) starts at steepness 0.51. On the full-gradient path, steepness rises to 0.72 and then falls. doneWhen fires at the first point with steepness below 0.5 and height above 10, which is steepness 0.45 and height 10.12 at (−18.5, −0.7). Hand clicks can finish anywhere just under 0.5.
  - So the learner is told "Keep clicking along the arrow until it almost vanishes", and the notice says "Steepness is near 0". But the readout stays between about 0.45 and 0.72 the whole climb, and it ends close to the 0.51 they started with.
  - In `week3.js` (lines 248–252 and 320–326) the arrow is drawn at a fixed length of 8 or 7 units, whatever the steepness. If the build keeps that, the arrow never "almost vanishes".
  - Step 4's notice says "height 16 here, against 11 in the west". At east done, the readout shows about 15.6 (steepness 0.41 at (18.3, −0.8)), and west shows about 10.1.
- **Spec:** this is the spec's own text. See item 37.
- **Fix:** see item 37.

**12. "Show whole terrain" ⓘ: "Gradient ascent only knows the slope where it stands."**
- **Rough:** "gradient ascent" names the method for the first time in a tooltip, and the sentence personifies it.
- **Spec:** this is the spec's text.
- **Fix:** "The climber knows only the slope where they stand." Name "gradient ascent" once, in the post-lab section.

**13. The terrain has a "height", but the phone page also says "Each tower has height 8".**
- **Rough:** see item 17. On the terrain, height is the thing being climbed. On the phone page, the same word means how tall the towers are.
- **Spec:** no.
- **Fix:** see item 17.

## Interactive 2: phone lab (as #15 will build it)

**14. Step 1's chips are clipped.** (spec step 1)
- **Rough:** "Highest for Tower A alone?" with choices "A ring / At Tower A" has no verb and no subject. "Highest" of what? The terrain lab never called its height a "score", so the strip's "This score is a hill too" introduces "score" in passing.
- **Spec:** this is the spec's text.
- **Fix:** "Where is Tower A's score highest?" is 32 characters, which fits the 48-character strip. The step text should name the bridge: "On the terrain we climbed height. Here we climb the score." Use the term that [#47](https://github.com/Qiucha/pai1-supportive-materials/issues/47) picks.

**15. Step 1's notice uses a colon as a connector and "beats" for "is more than".** (spec step 1)
- **Rough:** "Expected near 1 beats observed 0.32: too near scores low." It mixes rates (0.32) with the counts the buttons show (16 of 50), "beats" sounds like winning, and the colon breaks unslop rule 14.
- **Spec:** this is the spec's text.
- **Fix:** "This close, the model expects almost all 50 packets, but Tower A got 16. Too near scores low. The best spots lie on the dashed ring."

**16. Only part of Tower A's ring fits on the map.**
- **Rough:** with 16 of 50 received, the ring's horizontal radius is about 34.5 units around (−24, −18). On the ±40 map, only about 44% of that ring is visible (angles −40° to 118°). The learner predicted "a ring" and sees an arc. The notice then says "on the dashed ring". Tower B's ring (about 28.3) and Tower C's (about 22.4) fit better.
- **Spec:** no.
- **Fix:** add a word to the notice or the ⓘ ("the dashed ring, which runs off the map"), or check on the build that the visible arc reads as part of a circle.

**17. "Height" means two things.** (line 246 "Each tower has height 8"; `week3.js` 446 "Towers have height 8"; line 258 "The height view rescales the score"; Math "distance including tower height")
- **Rough:** the same paragraph area uses height for the towers' physical height and for the score drawn as a surface. On the terrain, height is the score.
- **Spec:** the ⓘ keeps both "tower coordinates" and "the height-rescale note".
- **Fix:** say "Each tower is 8 units tall". Keep "height" for the 3D surface only.

**18. The score is negative, and nothing says so.**
- **Rough:** the terrain's heights run from 0 to 16. The phone readout's Score runs from −167.9 at (−12, 0) to −84.3 at the phone. A learner who thinks "highest" means a big number sees only negatives, and the 3D surface (rescaled) doesn't match the readout. Neither spec mentions it.
- **Spec:** no.
- **Fix:** one ⓘ line: "Each tower's score is the log of a probability, so it is negative. Closer to 0 is better." Also add to the rescale note: "The 3D surface is rescaled; read the Score row for the real number."

**19. The "Tri / Collinear" and "Expected / Resample" labels are abbreviation and jargon.** (spec tower group)
- **Rough:** "Tri" is an abbreviation (unslop rule 33), and "Collinear" and "Resample" are new terms.
- **Spec:** this is the spec's text.
- **Fix:** "Triangle / In a line" and "Expected counts / New random counts". Keep the ⓘ explanations.

**20. The stop line says "This doesn't prove a maximum."** (spec stop-line, flat state)
- **Rough:** "maximum" is a fourth word for the top, after peak, highest and hill.
- **Spec:** this is the spec's text.
- **Fix:** "Stopped: the gradient is almost flat. That doesn't prove it's the highest peak." Check that it fits on one line.

**21. Readout symbols "gx, gy".** (spec readout row 2)
- **Rough:** the symbols are never linked to words.
- **Spec:** no.
- **Fix:** "Gradient (east, north)", or an ⓘ that says "gx is how fast the score rises as we move east; gy, as we move north."

**22. α appears in the strip without its plain name.** (spec steps 3–4)
- **Rough:** "Type 5 in the α box." The control label carries "Step size α", but the strip doesn't.
- **Spec:** no.
- **Fix:** name it once in step 3: "Type 5 in the step size α box". Check that it still fits.

**23. "fitted estimate" in step 4's notice.**
- **Rough:** the page uses "candidate", "position", "start", "point", "endpoint", "estimate" and "fitted estimate" for the guessed location (see the term table).
- **Spec:** this is the spec's text.
- **Fix:** "Stopped where the gradient is flat. This is our best guess for the phone." Use one word for the guessed location throughout.

**24. The current lab text is jargon-heavy, but the spec replaces it.** (lines 239, 258, 265, 289; old 8-step guide `week3.js` 665–672)
- **Rough:** "These synthetic rounded expected counts stay fixed during this exploration", "unscaled log-likelihood", and "Run continues at the current endpoint".
- **Spec:** mostly. The spec rewrites the problem statement. The ⓘ texts are not yet written, so this item stands as a rule for them: say "made-up counts that the model expects", not "synthetic rounded expected counts".

## Predict, then reveal (checks, lines 346–400)

**25. Once both labs are built, every check repeats a guide prediction.**
- **Rough:** check 1 is terrain step 3, check 2 is phone step 3 and check 3 is phone step 1. The learner has already seen each answer happen. Weeks 1 and 2 use transfer questions (the coin flips, a survey total of 3 or 5).
- **Spec:** no. The specs create the overlap.
- **Fix:** replace them with transfer questions in the house format (numbered h3, a question paragraph, `<details>` reveal). Some ideas:
  - "Tower B received 50 of 50 packets. Where is the best spot for Tower B alone?" (Answer: as close as possible, at the tower itself, because no ring exists when nothing is missing.)
  - "We remove Tower C. Can the climb still find one spot?" (Answer: two rings cross at two points, so there can be two peaks.)
  - "A climb stops with steepness 0. Is it at the phone?" (Answer: it could be a lower peak, the valley or a saddle. Check the score.)

**26. The checks use selects and Reveal buttons, not the house format.**
- **Rough:** Weeks 1 and 2 use `<details><summary>Reveal …</summary>`. Week 3 uses select menus with disabled Reveal buttons and canvases.
- **Spec:** no.
- **Fix:** move to the Week 1/2 pattern, and keep a canvas inside the `<details>` where it helps.

**27. Check 2's question and choices don't match what it tests.** (lines 367–380; `week3.js` 724–728)
- **Rough:** "Does a larger step always score higher?" offers only "The larger step wins / The smaller step wins", and it compares only α 0.5 against α 5. From (−12, 0), α = 1 scores −100.9 and α = 1.5 scores −91.1, both higher than α = 0.5's −126.9. So "the smaller step wins" is false in general.
- **Spec:** no. The same flaw sits in phone step 3 (item 38).
- **Fix:** if the check survives item 25, ask "From (−12, 0), will α = 5 score higher than α = 0.5?"

**28. Check 3's answer uses "posterior" and "count likelihood".** (line 397)
- **Rough:** "It is not a posterior." Posterior is never introduced and isn't needed here.
- **Spec:** no.
- **Fix:** "This is the probability of the counts we saw if the phone were at (x, y). It is not the probability that the phone is there." The same fix applies to item 31.

**29. The math disclosure right above the checks gives check 2's answer.** (line 340 `numeric-update`; `week3.js` 721–723)
- **Rough:** "Take one uphill step" prints the α = 0.5 move from (−12, 0), and its last line says "A finite step can lower the score." This repeats #28's Week 1 finding.
- **Spec:** no.
- **Fix:** move that sentence after the checks, or let item 25's transfer checks avoid the overlap.

## The math (lines 313–344)

**30. "Score one tower" skips the Week 2 link and leaves 32 and 4.5 unexplained.**
- **Rough:** the count likelihood is exactly Week 2's binomial, $\binom{n}{k}p^k(1-p)^{n-k}$ with n = 50, but the page never says so. "Midpoint distance is 32 and scale is 4.5" are bare numbers, and the plain idea (farther towers get fewer packets) is never stated. "Receipt probability" and "trials" also drift from Week 2's "success probability" and "trial".
- **Spec:** no.
- **Fix:** "Each packet either arrives or doesn't, like Week 2's even rolls. So a tower's count is a Binomial count with n = 50 and success probability $p_i$." Then: "$p_i$ falls as the phone gets farther away. At 32 units it is 1/2, and 4.5 sets how quickly it drops."

**31. "Combine towers" says "conditionally independent" and "posterior".** (lines 327–333)
- **Rough:** Week 1 taught "independent" and "given", but this text adds "conditionally". "Posterior" is new.
- **Spec:** no.
- **Fix:** "We assume that, given the phone's location, one tower's count tells us nothing more about another's. So their probabilities multiply, and their logs add." Drop "posterior" (see item 28).

**32. "Take one uphill step" introduces θ for one use, and ∇ gets no words.** (lines 336–342)
- **Rough:** $\boldsymbol\theta$ and $\nabla\ell$ appear with no plain-word link. "Why take the log" is stated as "preserves the maximizing location", with no reason a beginner can follow.
- **Spec:** no.
- **Fix:** write $(x,y)_{\text{next}}=(x,y)+\alpha\,\nabla\ell(x,y)$ and say "$\nabla\ell$ is the gradient, the arrow on the map". For the log: "The log turns a product of tiny probabilities into a sum we can read, and the highest point stays in the same place."

## Going deeper (lines 402–449)

**33. "Where the gradient comes from" uses "partial derivative" with no plain words.**
- **Rough:** "x partial derivative", and the formulas aren't labeled with the "count slope, receipt slope, distance slope" names given below them.
- **Spec:** no.
- **Fix:** "how fast the score changes as we move east". Put each slope's name beside its formula.

**34. "Why the fitted location can miss the phone" spells out the random number generator.**
- **Rough:** $s_{j+1}=(1664525s_j+1013904223)\bmod 2^{32}$ is a rigour note this audience doesn't need. #28 cut the same kind of note from Week 1.
- **Spec:** #15 says Going deeper "keeps seed 2026".
- **Fix:** keep "the same random draws every time (seed 2026)" and drop the formula. The numbers check out: the noisy counts are 21, 35 and 42, and Fit 2 lands at (3.31, 0.18), 1.95 from the phone. Fit 1 lands at (4.04, 2.01) after 26 steps.

**35. "What a small gradient tells you": "axis distance 1" and "axis neighbors" are clipped.**
- **Spec:** no.
- **Fix:** "Step 1 unit east or north from the center and compare heights." Describe a saddle in plain words once ("like a mountain pass").

## What this unlocks (lines 451–460)

**36. The bridge uses Week 4's jargon, and "score" means something else in Week 4.**
- **Rough:** "Week 4 fits a neuron's weights and bias to data … A score and its gradient still determine each update." "Neuron", "weights" and "bias" are assumed. Week 4 uses "score" for the neuron's weighted sum ("Two clues, one score"), and climbs "average log-likelihood" ("Gradient ascent takes small steps that raise $L$, as in Week 3"). So Week 3's "score" collides with Week 4's.
- **Spec:** no.
- **Fix:** "We climbed one number over two unknowns, x and y. Week 4 climbs the same kind of number over a neuron's settings." Weigh the Week 4 collision when [#47](https://github.com/Qiucha/pai1-supportive-materials/issues/47) picks the term.

---

## Spec questions to decide on (should a spec be reopened?)

Per #44, any reopening becomes its own ticket. I opened none.

**37. Terrain steps 2–4 ([#9](https://github.com/Qiucha/pai1-supportive-materials/issues/9)): the notices don't match the readout.** (detail in item 11)
- **Rough:** step 2 ends at steepness 0.45, against 0.51 at the start, while the text says "almost vanishes" and the notice says "near 0". Step 4 quotes heights 16 and 11, while the readout shows about 15.6 and 10.1. This is the one most likely to confuse.
- **Fix options:**
  - Preferred: reword step 2's text and notice to "Steepness is small and Height has almost stopped rising", and have step 4 say "about 16 here, against about 10 in the west" or quote the live readout. Also scale the arrow with steepness so it really shrinks.
  - Not recommended: tighten doneWhen. The 0.5 threshold is shared with step 3's east climb. The east peak's steepness is 0.45 at 2 units, so a threshold of 0.3 would shrink the east target to about 1.3 units, roughly a 4px radius on a 266px map. That is why #9 chose 0.5.

**38. Phone step 3 ([#15](https://github.com/Qiucha/pai1-supportive-materials/issues/15)): "Does a larger step score higher? → No" teaches a false rule.**
- **Rough:** from (−12, 0), α = 1 and α = 1.5 both score higher than α = 0.5 (item 27). The question also doesn't say "higher than what". doneWhen compares the score before and after one α = 5 step: −167.9 to −234.3.
- **Fix:** "Will a step with α = 5 raise the score?" with Yes / No (answer No, 38 characters). Alternatively, narrow the notice the way #28 narrowed Week 1's "Here, …".

**39. Phone step 1 ([#15](https://github.com/Qiucha/pai1-supportive-materials/issues/15)): the chip question and notice need rewording.** Items 14–16 cover it. This is low risk and probably a wording fix during the build, not a reopen.

---

## Terms for "the thing being climbed"

[#47](https://github.com/Qiucha/pai1-supportive-materials/issues/47) picks the term, so this list only records where each one appears.

| Term | Where it appears |
|---|---|
| **score** | Reading h2 "A position and a score" and its sentences (185–190). Phone h2 "Build and climb the phone-location score" (238). 3D aria-label "Combined score height plot" (250). Figcaption "Fixed score height view" (251). Line 258 "rescales the score". `week3.js` 446 "three-dimensional score view", 617 "Score change", 622, 668 "high-score overlap", 725 "the score is". Math "A finite step can lower the score" (341). Checks: "always score higher" (368), "high-score region" (397). Week 4 bridge (453). Specs: phone readout "Position · Score", step 1 "This score is a hill too", step 2 "the tower scores add", step 3 "Watch Score", "Score fell". |
| **height** | Reading "In a height plot, height represents that score" (187). Terrain 3D aria "Fixed height view" (199). `week3.js` 458/470 "Height", 482 "Height change", 713 "height". Going deeper mini terrains "height 0", "height -1" (425–433). Phone "The height view rescales" (258), and tower height "Each tower has height 8" (246, `week3.js` 446), which is a different concept (item 17). Specs: terrain readout "Position · Height", "Last move · Height change", steps 1–2 "Watch Height", step 4 "height 16 here". |
| **log-likelihood** | Line 258 "unscaled log-likelihood". Rates column "Log-likelihood" (274). `week3.js` 522 "Combined log-likelihood". Math "a log-likelihood rather than a probability" (323), "Their log-likelihoods add" (329), "gradient of the combined log-likelihood" (338). Spec phone `rates` column. Week 4 "Average log-likelihood". |
| **likelihood / count likelihood** | Math "the count likelihood is" (322), "Their likelihoods multiply" (329). Check 3 "a ring of equal count likelihood", "The count likelihood is $P(\ldots)$" (397). |
| **contribution** | Math "The displayed contribution is …" (323). `week3.js` 669 "the three contributions", 798 "adds its contribution", 805 "Three contributions now sum to the combined score". |
| **symbols** | $\ell(x,y)$ (331, 339, Going deeper), $L_i(x,y)$ (322, 330), $P(\text{packets}\mid x,y)$ (330), $h$ in the Going deeper captions (425–433). |
| **terrain / hill / peak / mountain** | Terrain h2 "Walk a two-peak terrain" (195), "Restart terrain". Spec "Show whole terrain", "the whole mountain" (#9 core change), phone step 1 "a hill too". "Peak" throughout. |
| **maximum / maximizing** | Math "preserves the maximizing location" (332). `week3.js` 599 "does not certify a maximum". Spec stop line "doesn't prove a maximum". |

Related splits worth fixing at the same time:
- **The gradient's length:** magnitude (reading 188; `week3.js` 472, 523; Going deeper 445), steepness (reading 188; terrain spec readout), and Magnitude (phone spec readout).
- **The guessed location:** candidate, candidate position, position, point, start, endpoint, estimate, fitted estimate, and Fit 1 / Fit 2.
- **One move:** move, step, step size, α, move length, and distance moved.
- **Packets arriving:** receipts, receipt probability, receipt rate, received, observed rate, and expected rate.

## What works fine

- The math is faithful to the code. The Going deeper gradient formula $\nabla\ell_i=\frac{50p_i-k_i}{4.5d_i}(x-x_i,y-y_i)$ matches `towerModel` and follows from the chain rule as shown.
- The expected counts round correctly. At the phone (4, 2) the model expects 16.16, 32.04 and 43.11, which become 16, 32 and 43.
- Both specs' quoted numbers check out:
  - α = 5 from (−12, 0) lands at (33.2, 18.7), and the score falls from −167.9 to −234.3.
  - Run at α = 0.5 ends at (4.04, 2.01).
  - The check 1 paths end at (−18.0, 3.0), height 11.00, and (18.0, 1.0), height 16.01.
- The two-peak terrain and its flat valley (steepness 0.06 at (0, 2)) teach the stopping idea well, and the spec's height-above-10 condition correctly keeps the valley from counting as a peak.

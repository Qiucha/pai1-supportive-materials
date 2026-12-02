# Week 5 rough spots

Question: where does Week 5 feel rough to a learner who knows the basics of a small neural network but isn't confident? ([issue #76](https://github.com/Qiucha/pai1-supportive-materials/issues/76), map [#75](https://github.com/Qiucha/pai1-supportive-materials/issues/75), precedent [#63](https://github.com/Qiucha/pai1-supportive-materials/issues/63).)

**Sources.**
- `lessons/week5.html`, `lessons/week5.js`, `lessons/week5-weights.js` and `GLOSSARY.md` on `self-guided` at 9cc168b. Line numbers below are for `week5.html` at that commit.
- `lessons/week4.html` at the same commit, for Week 4's fixed terms and what Week 4 now promises Week 5 (its after-lab section, Going deeper and "What this unlocks").
- Week 4's removed Going deeper section "Test on boats that did not guide fitting", from commit 2cf3e29 (the removal), as the starting text for training and testing.
- The comments on [#21](https://github.com/Qiucha/pai1-supportive-materials/issues/21): the layout C fit check (first comment), the "stage 2 never locks" ruling, and the Week 4 hand-off (last two comments). #21 has no resolution yet, so the lab items judge the lab as the layout C comment arranges it.
- `lessons/week3.html`, only to check which words Weeks 1–4 already use (gradient, slope, chain rule, `\mid`).
- The writing rules in #75's Notes.

**How I checked.**
- I read the page, the script and the issue comments line by line.
- I recomputed every number below in node, with a short reimplementation of `week5.js`'s forward pass and three rankings run on the shipped weights. I did not use the page's own functions.
- I did not click through the page in a browser, so layout claims come from the #21 fit comment.
- Whether the examples are faithful to real networks and attacks is [#77](https://github.com/Qiucha/pai1-supportive-materials/issues/77)'s question. I touch it only where a fix depends on it.

**How to read the items.** Each item gives its location, what's rough, whether the #21 comments already fix it, and a suggested fix. Numbers run straight through all sections.

---

## Top themes

1. **The Week 4 link is broken and thin.** The one bridging sentence is wrong (item 6). Week 4's fixed terms don't carry over: the page never says "score", "rating" or "cut-off", and it says "parameters" again. Week 4 ends by promising that more neurons "can draw bends", and Week 5 never picks that up. The simplest bridge is never said: the output neuron is Week 4's neuron with four ratings instead of two (items 1, 5–8, 33).
2. **Training, testing and overfitting have no home yet, but the page already holds the hooks.** The shipped weights were trained on labeled digits and score 95.69% on held-out digits (`week5-weights.js` line 1), and the page never says so. Going deeper's "Training vs attacking" box is the natural place for a third box, "Testing". The attack climbs the same log-likelihood that training climbed, just over pixels instead of weights, which ties the week together (items 7, 26–29).
3. **There's too much new jargon for one page.** adversarial example, multilayer perceptron, activation, calibrated class probabilities, magnitude, binarized, forward pass, backward pass, verification forward pass, derivative, slope, log-probability slope, linear approximation, local approximation, optimize, parameters. Most can go. The rest can be said once in plain words (items 3, 4, 9, 16, 20–25).
4. **The probability readout hardly moves, so editing by hand feels broken.** The hook's 3 starts at p = 0.999697. Even the best possible order of added pixels keeps p above 0.99 for the first 7 pixels, while the score falls from 8.1 to 4.3. One random dark pixel moves the score by 0.05 on average. Showing the score next to p fixes this and reuses Week 4's "fooled exactly when the score drops below 0" (items 11, 12).
5. **Answers are given away before their questions.** Check 1's answer is in the reading. Check 2's answer is shown in the lab's table and strategy notes. Going deeper asks a question and answers it in the next sentence. The hook's prediction has no reveal at all (items 2, 30, 31, 27).
6. **"Loudest disagreeing neuron" is the wrong name.** On the hook's 3, that neuron (h3) is the *quietest*: its activation is 0.05. It's picked for having the most negative output weight, not for being loud (item 14).

---

## Top of the page: "Where we are" and the hook

**1. "Where we are" uses none of Week 4's words and skips the contrast that frames the week.**
- **Where:** line 70, "In Week 4, one neuron combined inputs into a probability. This week, four hidden neurons feed an output neuron. We keep the network fixed and change its input."
- **Rough:**
  - Week 4 never called them "inputs". It said ratings, a score and weights and bias.
  - "Hidden" and "output neuron" are new and have no words.
  - The key contrast goes unsaid: in Week 4 we changed the weights and kept the boats fixed. This week we keep the weights fixed and change the digit.
- **Spec:** no.
- **Fix:** "In Week 4 one neuron weighed two ratings of a boat into a score, and the sigmoid turned the score into a probability. The best it could draw was a straight line. This week five such neurons work together to answer 'is this handwritten digit a 3?' In Week 4 we changed the weights and kept the boats fixed. This week the weights are fixed, and we change the digit."

**2. The hook's prediction is never resolved.**
- **Where:** lines 77–84, the radio set "I think so / I doubt it / I am unsure".
- **Rough:** the house pattern asks before a key insight and blurs the answer. Here the learner picks, and then nothing refers back to their choice. The paragraph right after (item 3) all but says "yes" by defining the thing.
- **Spec:** no. The #21 comments are about the lab's own prediction, not the hook's.
- **Fix:** keep the question, and add a blurred answer below the lab or at the end of stage 2: "Yes. On this 3, 16 added pixels are enough, about 2% of the image. Look at the edited digit and decide for yourself whether it still reads as a 3." (16 is the smallest count any of the three strategies reaches on sample 1. See item 10 about the word "few".)

**3. "An adversarial example is…" brings a term and two hedges in one paragraph.**
- **Where:** line 85, "An adversarial example is an input someone changes to make a model disagree with a person's judgment. A changed model label alone does not prove that the edited digit still looks like a 3. You judge that part."
- **Rough:**
  - "Adversarial example" is the jargon the issue names. "Model label" is a new phrase. "Alone does not prove" is a rigour note.
  - The idea underneath is good and worth keeping: the network's answer changed, but only a person can say whether the digit still looks like a 3.
- **Spec:** no.
- **Fix:** "If the network says 'not a 3' while you still see a 3, we've fooled it. Only you can judge the 'still looks like a 3' part; the network can't." If the name is wanted, add it once: "(an edit like this is called an *adversarial example*)".

**4. The hook says "a few pixels", but the counts run from 6 to 35.** (See item 10.)

## Reading: "A network of neurons"

**5. The first sentence names the network type before saying what it is.**
- **Where:** line 90, "This multilayer perceptron has 784 pixel inputs, four hidden neurons, and one output neuron."
- **Rough:** "Multilayer perceptron" is new jargon that the page never uses again. "Hidden" is new too.
- **Spec:** no.
- **Fix:** "Our network has three layers. The first is the image itself: 784 pixels, 28 by 28. The second is four neurons we call *hidden*, because we never see their outputs on the screen unless we look. The third is one output neuron, which gives the probability that the digit is a 3." Drop "multilayer perceptron".

**6. "In Week 4 you rated the features by hand; here the network learned its own." (already known to be wrong).**
- **Where:** line 91.
- **Rough:**
  - In Week 4 a person rated the features and the learner set the weights and bias.
  - "Learned its own [features]" is the right idea, but the learner can't unpack it. Features of what? Learned how?
- **Spec:** the #21 hand-off comment flags it.
- **Fix:** "In Week 4 a person chose two features, mast and cabin, and rated each boat from 0 to 1. Then we set the weights and bias by hand. Here nobody chooses features. Each pixel is a rating, 0 for dark and 1 for ink. Each hidden neuron weighs all 784 of them, so it acts like a feature the network found on its own. Training set all the weights (see item 7)."

**7. The page never says where the weights came from, or how good the network is.**
- **Where:** the whole reading. The only trace is `week5-weights.js` line 1: "weight decay 0.0003, seed 0, 95.69% held-out accuracy … Trained on binarized MNIST", and the `testAccuracy: 0.9569` field.
- **Rough:** a not-yet-confident learner meets a network that knows things and can't tell where that knowledge came from. Week 4's Going deeper sets up the answer ("a computer sets them with Week 3's climb … software calls −L the loss and steps downhill"), but Week 5 never cashes it in. This is also the natural first place for training and testing (item 26).
- **Spec:** no.
- **Fix:** add one short paragraph after item 6's: "We didn't set these weights by hand. A computer trained the network on thousands of handwritten digits that already had their labels. It used Week 4's climb, walking downhill on the loss over all the weights and biases at once. Then we tested it on digits it never saw during training, and it got 95.7% of them right." Point to Going deeper for the rest (item 26).

**8. Each neuron is described in new words, not as "Week 4's neuron".**
- **Where:** line 90, "Each neuron multiplies its inputs by its weights, adds a bias, then applies the sigmoid function. The sigmoid maps the sum to a value between zero and one."
- **Rough:** the description is correct, but it calls the score "the sum". The learner has to notice for themselves that this is exactly Week 4's neuron.
- **Spec:** no.
- **Fix:** "Every neuron here is Week 4's neuron. It multiplies each rating by its weight, adds the results and the bias to get a score, and the sigmoid turns the score into a number between 0 and 1." Then, under the diagram: "The output neuron is Week 4's neuron with four ratings instead of two. Its ratings are the four hidden neurons' outputs."

**9. The paragraph under the diagram is the densest on the page.**
- **Where:** line 113, "All four hidden neurons receive the same pixels. Their activations describe internal responses, not calibrated class probabilities. The output neuron receives those activations and multiplies them by its own weights. A higher hidden activation can lower the final probability when its output weight is negative."
- **Rough:**
  - "Activation" arrives with no definition. "Internal responses" and "calibrated class probabilities" are jargon.
  - The last sentence is check 1's answer (item 30).
  - The page also never picks up Week 4's promise that more neurons "can draw bends" (`week4.html` after-lab section), so the learner never hears *why* four hidden neurons beat one.
- **Spec:** no.
- **Fix:** "We call a hidden neuron's output its *activation*. It's a number between 0 and 1, like Week 4's probability, but it isn't the probability of anything we named. It just says how strongly that neuron responds to this image. Some hidden neurons push the output toward 'is a 3' (positive output weight). Others push it away (negative output weight). Because the output neuron combines four of these responses instead of two fixed ratings, the network isn't limited to one straight line. That's the bend Week 4 promised." Move the negative-weight sentence into check 1's reveal.

## The lab (as the #21 layout C comment arranges it)

**10. "A few pixels" against the real counts.**
- **Where:** h1 (line 74) and hook text, against stage 2's results.
- **Rough:** I counted the pixels each strategy adds before p drops below 0.5, on all six samples:

  | Sample | Try every pixel | Chase the neuron | Follow the gradient |
  |---|---|---|---|
  | 1 (the hook's 3) | 16 | 28 | 18 |
  | 2 | **6** | 24 | 10 |
  | 3 | 13 | 35 | **9** |
  | 4 | 19 | 33 | 21 |
  | 5 | 8 | 29 | 16 |
  | 6 | 25 | 34 | 28 |

  On the hook's own digit, the best count is 16. A learner who tries "a few" by hand will fail and think they did it wrong.
- **Spec:** no.
- **Fix:** either show sample 2 in the hook and make it the lab's start state (6 pixels is honestly "a few"), or say "a handful of pixels, about 2% of the image".

**11. The probability readout sits at 0.9997 and barely moves.**
- **Where:** the card (lines 143–146) shows `$P(\text{is 3} \mid x)$` to six decimals. `week5.js` `render()`: `result.p.toFixed(6)`.
- **Rough:** on sample 1, even the best order of added pixels gives this:

  | Pixels added | 0 | 1 | 4 | 7 | 10 | 14 | 16 |
  |---|---|---|---|---|---|---|---|
  | p | 0.999697 | 0.999205 | 0.991913 | 0.986442 | 0.925053 | 0.747485 | 0.421615 |
  | score | 8.10 | 7.14 | 4.81 | 4.29 | 2.51 | 1.09 | −0.32 |

  One random dark pixel moves the score by about 0.05 on average (from 8.102 to 8.056). The learner paints, watches digits change in the fourth decimal place, and concludes nothing happens. This is the sigmoid flattening near 1 that Week 4's after-lab section teaches, but nothing here reminds the learner of it.
- **Spec:** no. The fit comment keeps the card as is.
- **Fix:** add the output neuron's score to the card ("Score 8.10 → fooled below 0") next to p shown to three decimals. Add one line: "Near 1 the sigmoid is flat, as in Week 4, so watch the score: the network says 'not a 3' exactly when the score drops below 0." That reuses Week 4's `p ≥ 0.5 ⇔ z ≥ 0` and Week 4's word "score".

**12. Editing by hand has no aim.**
- **Where:** line 125, "Click or drag over dark pixels in the edited image to add ink…", and the layout C stage 1 merge.
- **Rough:** layout C puts the heatmaps beside the digit, which helps. But nothing tells the learner that the heatmaps are the map for where to paint. With 684 dark pixels and an average effect near zero, random painting won't get there.
- **Spec:** partly. Layout C co-locates them, and the guide script isn't written yet.
- **Fix (for the #21 guide):** make an early step "Paint where h3's map is strongest in its own colour, and watch h3's activation and the score." The notice then says h3's output weight is negative, so raising it lowers the score. That one step teaches the chain from pixel to hidden neuron to output.

**13. "We call it fooled only when p < 0.5" and the yes/no labels are clipped.**
- **Where:** line 147, "The model says "yes" at or above 0.5. We call it fooled only when $p < 0.5$." And the status line in `render()`: 'Not fooled. The model says "yes".'
- **Rough:** "yes" to what? Week 4's word for 0.5 was "cut-off". Here the table header says "cutoff" (line 186).
- **Fix:** "The network says 'a 3' when p is at least 0.5, Week 4's cut-off. Once p drops below 0.5 it says 'not a 3', and we've fooled it." Status: "Still a 3." or "Fooled: the network now says 'not a 3'." Spell it "cut-off" everywhere.

**14. "Loudest disagreeing neuron" describes the wrong thing.**
- **Where:** prediction chips (line 166), strategy row, badge in `render()`, check 2 chips. `week5.js` `loudestDisagreer()` picks the neuron with the most negative output weight.
- **Rough:**
  - The output weights are +4.33, +4.07, −4.33 and −3.33, so it picks h3.
  - On sample 1, h3's activation is 0.050, the lowest of the four. It isn't loud; it's the neuron that *would* argue hardest against "3" if it woke up.
  - "Disagreeing" doesn't say with what.
- **Spec:** no.
- **Fix:** rename it "Wake the strongest 'not a 3' neuron". The strategy note becomes: "h3 has the most negative output weight, so raising its activation pulls the score down most. Add ink where h3's own weights are largest. This ignores the other three neurons."

**15. The heatmap captions shrink to one line, which drops the one fact that tells a neuron's side.**
- **Where:** #21 fit comment, "The heatmap captions must shrink to one line (for example 'h1 · activation 0.80'). The output weight … move[s] to an ⓘ".
- **Rough:** without the output weight's sign, the learner can't tell which maps push toward "3" and which push away, so item 12's step can't work.
- **Spec:** this is the fit comment's proposal.
- **Fix:** keep the sign in the one line, in words: "h3 · against 3 · 0.05" and "h1 · for 3 · 0.80". The weight value and the pattern sentence can go into the ⓘ.

**16. The heatmap paragraph is clipped and hedged.**
- **Where:** line 150, "…Zero weights match the card background, and stronger color means larger magnitude. The learned patterns are speckled. These neurons do not isolate clean handwriting strokes."
- **Fix:** "Each map shows one hidden neuron's 784 weights, laid out like the image. Where the map is positive, adding ink raises that neuron's activation; where it's negative, ink lowers it. Pale means near 0. The maps look speckled, not like clean pen strokes. Training only cares whether the answers come out right, not whether the maps look neat to us."

**17. The lab's prediction and check 2 ask different questions with the same three chips.**
- **Where:** line 162, "Which strategy will need the fewest pixels to fool the network?", and line 226, "Which strategy needs the fewest passes to rank pixels?"
- **Rough:** the same chips under two different measures invite the learner to think the answers match. They don't. Neuron chase needs the fewest passes (0) but the most pixels on every sample (item 10).
- **Spec:** the #21 comment leaves this open.
- **Fix:** keep "fewest pixels" as the lab's prediction (it's the more surprising one). Move "passes" to check 2 only, and phrase it as the trade-off: "Neuron chase ranks with zero passes. Does that make it the cheapest attack overall?" See item 31.

**18. Stage 2 locks behind the prediction.**
- **Where:** line 170, `#compare` disabled until a radio is chosen. `week5.js` `ready` gates Step/Run.
- **Spec:** yes. The #21 comment rules that stage 2 can't lock.
- **Fix:** as ruled. The prediction becomes an optional guide-step chip.

**19. The winner depends on the sample, but only the closing line says so.**
- **Where:** `#tradeoff` text, "Results can change with the starting image."
- **Rough:** "Try every pixel" wins on samples 1, 2, 4, 5 and 6. "Follow the gradient" wins on sample 3 (9 against 13). A learner who runs one sample takes away a rule that doesn't hold.
- **Spec:** no.
- **Fix:** make this the open question in explore freely: "Is the winner the same on every 3? Try another starting 3."

**20. The stage 2 text and table speak in "passes".**
- **Where:**
  - h3 "Stage 2: compare fixed rankings" (line 172).
  - Line 173: "…ranks its dark pixels once. Step adds the next pixel. Run continues until…"
  - Table headers "Passes to rank", "Verification forward passes", "Pixels added to reach cutoff".
  - Line 190: "Passes to rank exclude the forward passes that verify the score after each edit. Each verification forward pass evaluates the network once after adding a pixel, reusing the cached state rather than recomputing the view."
- **Rough:**
  - "Forward pass" and "backward pass" are never defined. "Verification", "cached state" and "recomputing the view" are implementation talk.
  - Line 190 uses "the score" to mean the probability, which clashes with Week 4's score.
- **Spec:** partly. The fit comment moves descriptions into ⓘ and suggests merging rows and table.
- **Fix:**
  - h3: "Stage 2: three ways to pick pixels".
  - Intro: "Each way starts from the untouched 3 and puts its pixels in order once, before adding any. Step adds the next pixel on its list; Run keeps adding until the network says 'not a 3'."
  - Define the pass once: "Running the network on an image once is one *pass*."
  - Table: "Runs to make the list" and "Pixels added". Drop the verification column, or move it into an ⓘ, since it always equals the pixels added.
  - Cut line 190.

## The math

**21. Symbols arrive in a block with no plain words.**
- **Where:** line 198, "Write the image as $x$. Each pixel $x_j$ is zero or one. Hidden neuron $i$ has input weights $w_{ij}$ and bias $b_i$. Its activation is $h_i$. The output has weights $v_i$ and bias $b_{\text{out}}$."
- **Rough:** these are five label sentences. The output neuron's score is never named, though Week 4 called it $z$.
- **Fix:** tie each symbol to the reading's words, and name the score. "Hidden neuron $i$ gives pixel $j$ the weight $w_{ij}$ and has its own bias $b_i$. Its score goes through the sigmoid to give its activation $h_i$. The output neuron treats $h_1,\dots,h_4$ as its four ratings, with weights $v_1,\dots,v_4$ and bias $b_{\text{out}}$. Its score is $z$, as in Week 4, and $p=\sigma(z)$." Write the second formula as $z=b_{\text{out}}+\sum_i v_ih_i$, $p=\sigma(z)$.

**22. The gradient arrives without Week 3's picture.**
- **Where:** the prediction chip "Follow the gradient" (line 167, well before the math), the summary "Trace the forward pass and the gradient", and line 202 "The chain rule multiplies the output slope, the output weight, the hidden sigmoid slope, and the input weight."
- **Rough:**
  - Week 3 taught "gradient" as the arrow on the map and mentioned the chain rule once, so the word isn't new. But the learner first meets it as a lab chip, with no reminder.
  - The math then gives $\partial p/\partial x_j$ with no words for what it means.
  - "Output slope" and "hidden sigmoid slope" aren't linked to $p(1-p)$ and $h_i(1-h_i)$.
- **Fix:**
  - On the chip's strategy note: "Week 3's gradient again: for each pixel, how fast the score would fall if that pixel got a little brighter."
  - In the math: "$\partial p/\partial x_j$ is how fast p changes as pixel j brightens a little. It's a product of four slopes, one per link in the chain: $p(1-p)$ is the output sigmoid's slope, $v_i$ the output weight, $h_i(1-h_i)$ the hidden sigmoid's slope and $w_{ij}$ the input weight. We add this up over the four hidden neurons."

**23. The log-probability paragraph doesn't say why we take a log.**
- **Where:** lines 204–205, the $\partial\log p/\partial x_j$ formula and "At a fixed image, $1/p$ is the same positive factor for every pixel… The gradient strategy uses the log-probability slope."
- **Rough:** the paragraph proves that the log doesn't change the ranking, which leaves the learner asking why it's there at all. It misses a strong link: $\log p$ is the log-likelihood of the label "3", the same quantity Week 4 climbed during training. Training walks downhill on the loss by changing weights. The attack walks *uphill* on the same loss by changing pixels. (#77 should confirm this framing. It's how standard gradient attacks are usually described: they raise the loss with respect to the input.)
- **Fix:** "Why $\log p$? It's the log-likelihood of the label '3', the same number Week 4 climbed to train a neuron. Training pushed it up by changing the weights. The attack pushes it down by changing the pixels. Here, dividing by $p$ changes every pixel's slope by the same factor, so the ranking is the same either way." This also feeds item 26.

**24. "A derivative describes a small brightness change…" is the right caution, said in jargon.**
- **Where:** line 206, "…A full binary flip changes zero to one. The linear approximation can miss that flip's effect because the sigmoid slopes change as the image changes."
- **Fix:** "The gradient tells us what happens if a pixel gets a little brighter. We actually flip it all the way from 0 to 1, which is a big jump. Over a big jump the sigmoid's slopes change, so the gradient's ranking is a good guess, not a guarantee. That's why it doesn't always win."

## Going deeper ("Change what you optimize")

**25. The summary and the diagram's words.**
- **Where:** summary "Change what you optimize" (line 241). The diagram text "Keep labeled input fixed. Change weights and biases to improve predictions." Line 255, "Attacking keeps those parameters fixed…".
- **Rough:** "Optimize" is new, and "parameters" is back. Week 4 fixed "weights and bias".
- **Fix:** summary "Training, testing and attacking". Use "weights and biases" throughout.

**26. Where training, testing and overfitting come in.**
- **Where:** this section is the best home, because its diagram already sets training beside attacking. The reading (item 7) gives the one-paragraph version.
- **Starting text:** Week 4's removed section said: "Split labeled boats into training and test sets. Fit the parameters on the training set. Evaluate the fitted model on held-out test boats that did not guide the fit. A strong training result and a poor test result can reveal overfitting. These twelve illustrative boats do not establish performance on new boats."
- **Rough (in the old text):** "training and test sets", "held-out" and "overfitting" arrive as names, with no reason to care, in clipped sentences.
- **Fix:** add a third box to the diagram, "Testing: keep the weights fixed and change nothing. Count right answers on digits training never saw." Then add this text:
  > Before training, we set some labeled digits aside. Training only ever sees the rest. Afterwards we run the network on the digits we kept back and count how many it gets right. Ours got 95.7%. We test on unseen digits because a network can learn quirks of its training digits, say a smudge that happened to sit on many of the 3s, and look great on those digits but worse on new ones. That's called *overfitting*. A test on digits it never saw catches it, because the quirks aren't there.
  >
  > Testing has a blind spot, and this lab is it. The test digits were written by people who weren't trying to fool anyone. 95.7% on those says nothing about digits someone edits on purpose, which is why 16 added pixels can flip an answer the network gets right on ordinary 3s.
- Names, if used: "training digits", "test digits" and "overfitting", each said once in a full sentence. Avoid "held-out", "set", "split", "generalize" and "weight decay".
- **Spec:** the #21 hand-off asks for this. No spec change is needed unless the guide is meant to mention it. I'd keep it out of the guide: the lab is about changing the input.

**27. Going deeper asks a question and answers it in the next sentence.**
- **Where:** line 257, "…Would trying every pixel and chasing a neuron still work? Trying every pixel still works, but you must choose a brightness step size…"
- **Rough:** it's a good question, with its answer given away, inside a paragraph already full of clipped sentences ("A partial brightness adjustment differs from a complete binary flip").
- **Fix:** put the answer behind a `<details>` reveal, or drop the question form: "If pixels could take any brightness between 0 and 1, all three ways still work. Trying every pixel now needs a choice of how much to brighten each one. Chasing the neuron still uses that neuron's weights to know which way to push."

**28. The combination count is a number with no point.**
- **Where:** line 258, "For the selected 3, the number of ways to choose 20 dark pixels is C(684, 20) = …".
- **Rough:** $C(n,k)$ notation is new, and the sentence before it ("tests single additions in isolation. It does not test every combination") is clipped.
- **Fix:** "Trying every pixel tries each pixel on its own, not in groups. Trying every group of 20 would mean checking [number] images, far more than any computer could ever run." Keep the number and drop the $C(\cdot,\cdot)$.

**29. "Reranking after every edit…" is clipped and repeats item 24.**
- **Where:** line 259.
- **Fix:** "All three ways make their list once, from the untouched 3. Remaking the list after every added pixel could pick better pixels, because the slopes change as the image changes, but it costs a fresh round of passes each time."

## Predict, then reveal (checks)

**30. Check 1's answer is in the reading.**
- **Where:** line 215, "Only one hidden activation rises. Its output weight is negative. What happens to p?", against line 113, "A higher hidden activation can lower the final probability when its output weight is negative."
- **Rough:** this repeats the Week 3 and Week 4 pattern. The check also lacks the house format (numbered h3 + question paragraph + `<details>` reveal) that Week 4 now uses, and the reveal says "output sum" for the score.
- **Fix:** cut the sentence from the reading (item 9). Use Week 4's check format. Reveal: "It falls. The negative output weight turns a bigger activation into a lower score, and a lower score means a lower p." To make it less of a recall question, use real numbers: "On the start 3, h3's activation rises from 0.05 to 0.50 and nothing else changes. Does the network still say 3?" Score: 8.10 + (−4.33)(0.45) ≈ 6.15, so yes, still a 3. That asks the learner to weigh one push against the rest, as Week 4's hook did.

**31. Check 2's answer is printed in the lab.**
- **Where:** line 226. The answer (neuron chase, 0 passes) sits in the stage 2 table's "Passes to rank" column, and the gradient's row note says "one forward pass and one backward pass".
- **Rough:** a learner who ran stage 2 just reads the answer off the table.
- **Fix:** ask about the trade-off instead (item 17): "Neuron chase needs no passes to make its list. On the start 3, is it also the attack that adds the fewest pixels?" Reveal: "No. It adds the most on every sample (24–35 pixels), because it listens to one neuron and ignores the other three."

## What this unlocks

**32. "Next, we'll use what we've learned so far to evaluate a model that's already been built."**
- **Where:** line 266.
- **Rough:** it's vague and says nothing about what this week gave the learner. Week 6 is about evaluating a model, and testing (item 26) is the natural handoff.
- **Fix:** "This week we kept the weights fixed and found that a network that gets 95.7% of new digits right can still be flipped by a handful of pixels. In Week 6 we take a model someone else built and ask how to judge it: which test digits, which counts, and what a score like 95.7% does and doesn't tell us." (Check against Week 6's actual content when that map runs.)

---

## Terms for one concept

[#78](https://github.com/Qiucha/pai1-supportive-materials/issues/78) picks the terms, so these tables only record where each one appears today.

**33. The output neuron's weighted sum plus bias (Week 4's score, z)**

| Term | Where it appears |
|---|---|
| **sum** | Reading "maps the sum to a value between zero and one" (line 90). |
| **output sum** | Check 1 reveal "a smaller output sum". |
| **score** (meaning p!) | Line 190, "verify the score after each edit". |
| no name | Math, `$b_{\text{out}}+\sum_i v_ih_i$` inside σ. |

**The 0/1 input**

| Term | Where it appears |
|---|---|
| **pixel(s), pixel inputs, inputs** | Reading line 90, the diagram, throughout. |
| **ink / dark** | Diagram "Dark 0, ink 1", lab text. |
| **brightness, pixel value** | Math line 206 and Going deeper lines 256–257. |
| **$x$, $x_j$** | Math. |
| **features** | Reading line 91 only. Week 4's fixed term. |

**A hidden neuron's output**

| Term | Where it appears |
|---|---|
| **activation, hidden activation** | Reading line 113, the "Follow the hidden activations" h3, captions, check 1. |
| **internal responses** | Line 113. |
| **$h_i$, h1–h4** | The diagram, captions, math. |
| **disagreeing / loudest** | Strategy name and badge (item 14). |

**The weights**

| Term | Where it appears |
|---|---|
| **weights and biases** | Going deeper diagram and line 255. |
| **parameters** | Line 255, "keeps those parameters fixed". Week 4 dropped this word. |
| **input weights / output weights / signed weight** | Heatmap text, captions, probe, trace. |

**The 0.5 line**

| Term | Where it appears |
|---|---|
| **cutoff** | Table header "Pixels added to reach cutoff". Week 4 spells it **cut-off**. |
| **"yes" / fooled** | Line 147, status line, math line 199. |

**The network**

| Term | Where it appears |
|---|---|
| **multilayer perceptron** | Line 90 only. |
| **network** | Throughout. |
| **model** | Hook, line 147, status, tradeoff text. |

**The local slope**

| Term | Where it appears |
|---|---|
| **gradient** | Chip, strategy name, math summary, Going deeper. |
| **derivative** | Strategy note, math line 206, Going deeper line 256. |
| **slope, probability slope, log-probability slope** | Math lines 202–205. |
| **linear approximation, local approximation** | Math line 206, Going deeper line 256. |

**One run of the network**

| Term | Where it appears |
|---|---|
| **forward pass, backward pass, verification forward pass, model passes, passes to rank** | Stage 2 text and table, check 2 reveal, math summary. |

**The lab's three-part shape**

- #21's title says "three-stage lab". The page shows "Stage 1", then an unnumbered "Follow the hidden activations", then "Stage 2". The layout C comment merges the first two into one tab.
- **Fix:** #21 should settle on two named stages (for example "Edit by hand" and "Three ways to pick pixels") or three, and use the same count in the guide, the tabs and the map.

## What works fine

- **The numbers hold.** Sample 1 has 100 ink and 684 dark pixels, so check 2's "684 forward passes" is right. The three strategies' counts reproduce in my reimplementation, and all six samples start as a confident "3" (p from 0.977 to 0.9998).
- **The hook is strong.** "Still looks like a 3 to you, but the model says it isn't" is concrete and puts the learner in the judge's seat.
- **The training vs attacking diagram** is the clearest idea on the page and a ready home for testing (item 26).
- **Check 1's idea is good.** A rising neuron can lower the output, and that's the one non-obvious fact about stacking neurons. It just needs to stop being given away (item 30).
- **The heatmap probe and the per-pixel trace** are accessible and honest: exact signed weights, with text descriptions for screen readers.
- **The MNIST credit and licence** are present, and the binarizing rule (above 127 counts as ink) is stated.

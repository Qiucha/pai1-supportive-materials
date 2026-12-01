# Week 4 rough spots

Question: where does Week 4 feel rough to a learner who knows the basics of a single neuron but isn't confident? ([issue #63](https://github.com/Qiucha/pai1-supportive-materials/issues/63), map [#62](https://github.com/Qiucha/pai1-supportive-materials/issues/62), precedent [#45](https://github.com/Qiucha/pai1-supportive-materials/issues/45).)

**Sources.**
- `lessons/week4.html`, `lessons/week4.js` and `GLOSSARY.md` on `self-guided` at 07b2ec4.
- The approved boat lab spec, which is the [last resolution comment on #20](https://github.com/Qiucha/pai1-supportive-materials/issues/20#issuecomment-7299151020).
- Its prototype, `prototype/week4-boat.js` on `prototype/week4-boat` at e6cfdb2. Guide strings are on lines 160–182.
- For the Week 3 link, `lessons/week3.html` on `self-guided` (the reading and "What this unlocks", lines 98–117 and 341). I also read Week 5's "Where we are".
- The bias sketch `assets/mental-image-for-bias.png`, which I opened and looked at.
- The writing rules are the standing principles in #62's Notes and the course writing style used in the Week 3 audit.

**How I checked.**
- I read the page source, the script, the spec and the prototype's guide strings line by line.
- I recomputed every number quoted below in node. I used a short reimplementation of `week4.js`'s `score`, `sigmoid` and match rule with the same 12 boats, not the page's own functions.
- I did not click through the page or the prototype in a browser, so fit and layout claims come from the spec.

**How to read the items.** Each item gives its location, what's rough, whether the spec already fixes it, and a suggested fix. Numbers run straight through all sections. `week4.html` packs each section onto one or two very long lines, so I locate items by section, element id or quoted text, not by line number.

---

## Top of the page: "Where we are" and the hook

**1. "Where we are" doesn't pick up Week 3's thread, and brings back "parameters".**
- **Where:** `aside.context`, "Week 3 fitted model parameters to data. This week, two weights and a bias let one neuron estimate a boat's class probability."
- **Rough:**
  - Week 3 itself no longer says "parameters". It says "two unknown numbers, the phone's x and y", and the thing it climbs is the log-likelihood.
  - "Class probability" is new.
  - Nothing tells the learner that this week the numbers are set by hand first and the climb comes back only in Going deeper.
- **Spec:** no.
- **Fix:** "In Week 3 we climbed the log-likelihood to find a phone's x and y. This week one neuron turns two ratings of a boat into the probability that it's a sailboat. We set the neuron's numbers, two weights and a bias, by hand. Going deeper shows how Week 3's climb would set them for us."

**2. The hook's question points at "this", but the hook shows three boats.**
- **Where:** `h1` "What makes a single neuron call this a sailboat?" above `#hook-boats` (Open sailboat, Cabin motorboat, Sailboat with a cabin).
- **Rough:** "This" has no clear referent. The paragraph below then asks a second, better question: "What happens when a sailboat has both?"
- **Spec:** no.
- **Fix:** make the second question the h1 ("A sailboat with a cabin has a mast and a cabin. What does one neuron call it?"), or say "this one" and put a ring around the third silhouette.

**3. The hook's question has no blurred answer, and the page has no think-first anywhere.**
- **Where:** the hook paragraph; the whole reading.
- **Rough:** Weeks 1 and 3 each ask a question before a key insight and blur the answer. Week 4 asks "What happens when a sailboat has both?" and never answers it in place. The answer shows up only in the math section ("the two clues almost cancel").
- **Spec:** no. The spec's guide steps take three questions (rating 0, flip at z = 0, tilt or slide), and the checks take two more. This one isn't taken.
- **Fix:** turn the hook's question into the page's think-first. "Mast weight 3 pushes toward sailboat, and cabin weight −2 pushes away. This boat has mast 0.55 and cabin 0.65. Which push wins?" Blurred answer: "Almost a tie. The score is 1.65 − 1.30 − 0.5 = −0.15, so the probability is 0.463, just under a half. The neuron calls it not a sailboat, even though it is one. The lab starts on this boat." This matches the lab's start state and step 2's setup ("is called not a sailboat") without giving step 2's answer.

## Reading: "Two clues, one score"

**4. Once the spec shrinks the reading to a problem statement, its ideas lose their home.**
- **Where:** the whole `section.model`, against the spec's "Reading above the lab (problem statement only)".
- **Rough:** the reading now carries four ideas that nothing else on the page states in words:
  - the sign of a weight;
  - "a larger weight gives a larger change";
  - the sigmoid squeezing changes near 0 and 1;
  - the 0.5 rule.

  The spec replaces the reading with two lines and doesn't say where these go. This is the same gap as Week 3 item 3.
- **Spec:** the spec moves the reading but doesn't place its content.
- **Fix:** keep the spec's two problem lines above the lab, plus one sentence that defines the neuron in words (item 5). Move the sign, size and squeeze ideas to a short section after the lab, where the learner has just seen them on the card, and rewrite them there (items 7–9).

**5. The formula arrives before any plain-word picture of the neuron, and σ has no words at all.**
- **Where:** "The neuron multiplies each input by a weight, then adds a bias. The input features are $x_1$ and $x_2$. The parameters are $w_1$, $w_2$, and $b$." Then $z=w_1x_1+w_2x_2+b,\ p=\sigma(z)$.
- **Rough:**
  - Weeks 1–3 never mention a sigmoid. Here σ appears in the formula, but its shape and formula wait until the math disclosure below the lab.
  - The two "The … are" sentences are labels, not explanations.
  - "Input features" and "parameters" are new (item 6).
- **Spec:** partly. The spec's card adds the sigmoid curve, and its ⓘ says "the sigmoid curve turns z into the probability p". The reading still has no words for σ.
- **Fix:** "The neuron gives each rating a weight. It multiplies each rating by its weight, adds the results, and adds one more number, the bias. That total is the score $z=w_1x_1+w_2x_2+b$. A score can be any number, so the neuron passes it through the sigmoid $\sigma$, an S-shaped curve that turns any score into a probability between 0 and 1. A score of 0 lands exactly on 0.5." The last sentence feeds step 2 (see item 37).

**6. One concept, several names: the two inputs.**
- **Where:** the reading and the lab.
- **Rough:** the two numbers a boat brings are called:
  - input features, inputs, features;
  - clues (h2 "Two clues, one score", "conflicting clue");
  - ratings ("illustrative ratings", the spec's "rating 0");
  - prominence ("Mast prominence");
  - $x_1$ and $x_2$;
  - "Mast" and "Cabin" on the card.
- **Spec:** the spec uses "rating" and "Mast/Cabin prominence" on the axes.
- **Fix:** use "rating" in prose ("the mast rating", "the cabin rating"). Keep "prominence" only on the axis labels, where it says what was rated. Say once "we write the two ratings as $x_1$ and $x_2$". Drop "input features" and "clues" from body text. The h2 can stay playful if the first sentence says "two ratings".

**7. "On comparable scales, a larger weight magnitude…" is a rigour note.**
- **Where:** the 7th paragraph of the reading.
- **Rough:** "On comparable scales, a larger weight magnitude gives a larger score change for the same input change. This does not establish a feature's importance in every setting." "Magnitude", "comparable scales" and "establish … importance" are hedges this audience doesn't need, and the idea is never shown with numbers.
- **Spec:** no.
- **Fix (after the lab, item 4):** "Both ratings run from 0 to 1, so their weights compare fairly. Mast weight 3 means a full mast adds 3 to the score; cabin weight −2 means a full cabin takes 2 away." Drop the importance caveat.

**8. "The sigmoid compresses probability changes near 0 and 1" is the right idea in the wrong place, with no example.**
- **Where:** the same paragraph.
- **Rough:** "Compresses" is abstract, and it sits before the learner has seen the curve. The page has a good number for it: raising the bias by 0.5 adds 0.124 to the Sailboat with a cabin's probability (0.463 → 0.587) but only 0.037 to the Open sailboat's (0.900 → 0.937).
- **Spec:** the sigmoid curve on the card shows it.
- **Fix (after the lab):** "Near the middle of the curve, a small change in score moves the probability a lot. Near 0 or 1 the curve flattens, and the same change barely moves it. Raising the bias by 0.5 adds 0.12 to the Sailboat with a cabin's probability, but only 0.04 to the Open sailboat's."

**9. "A separate decision rule calls the boat a sailboat when $p\geq0.5$."**
- **Where:** the reading's last paragraph.
- **Rough:** "Decision rule" is a label-like phrase, and "separate" is unclear: separate from what?
- **Spec:** no.
- **Fix:** "Then we make the call: the neuron predicts sailboat when $p$ is at least 0.5."

**10. "The Interactive reads these supplied numbers. It does not extract them from pixels."**
- **Where:** the reading's 2nd paragraph ("These illustrative ratings share the same 0 to 1 scale…").
- **Rough:**
  - These are three clipped sentences.
  - "The Interactive" is used as a noun here and in two more places (item 29). The glossary's word is "lab".
  - "Supplied", "extract" and "illustrative" are stiff.
- **Spec:** the spec's problem statement ("A human rated twelve boats…") covers who rated the boats.
- **Fix:** "A person looked at each picture and gave it these two ratings. The lab uses their numbers; it doesn't look at the pictures itself." This also sets up Week 5, where the network does read pixels.

**11. "A known label records the boat's class, even when the neuron predicts otherwise."**
- **Where:** the reading's 3rd paragraph.
- **Rough:** "class" is a new word for what the page elsewhere calls the label. The paragraph's first two sentences (the cabin and the antenna) are good and concrete.
- **Spec:** no.
- **Fix:** "Each boat also has a known label: whether it really is a sailboat. The neuron's prediction can disagree with it."

**12. The spec's "decision boundary" and "logistic regression" line.**
- **Where:** spec, "Reading above the lab".
- **Rough:** these two names are new terms, but the human asked for them, so they stay. The risk is drift: the lab says "the line", the checks say "boundary", and the math says "line". That gives one concept three names.
- **Spec:** the spec says the checks keep "boundary" because this line defines it.
- **Fix:** keep the line as approved. After it, the page says "the line" everywhere except the checks, as the spec decides. Wherever the checks say "boundary", make it "the line (the decision boundary)" once, so the two names visibly join.

## The lab (as the #20 spec will build it)

**13. The current lab's heading and intro are clipped. The spec doesn't say what replaces the heading.**
- **Where:** `#interactive-title` "Choose a boat. Change its score.", then "The known labels and ratings stay fixed. The parameters control the predictions."
- **Spec:** partly. The spec moves the intro line into the card's ⓘ but doesn't mention the h2.
- **Fix:** an h2 that asks the lab's question, for example "Can we set the weights and bias so the predictions match the labels?" This matches the spec's problem statement and its open question.

**14. Many current-lab rough spots are fixed by the spec.** I list these only for completeness:
- "Linear score $z$" becomes "Score z".
- "Estimated sailboat probability" becomes "Probability p".
- "Fixed threshold: 0.5." is gone.
- The jargon in `#region-note` ("Constant probability … No boundary line", "the visible region") is removed.
- The axis label "Cabin prominence increases upward" becomes "Cabin prominence ↑".
- The plot notes move into an ⓘ.
- The probability bar's "0.5 threshold" becomes the sigmoid curve with a dashed line at p = 0.5.
- The picker cards drop their label lines.

**15. Step 1's notice is clipped and packs two ideas.**
- **Where:** prototype line 165, "Cabin rating 0 keeps the Open sailboat's score fixed. The line turns about a bottom-edge point, never crossing the boat."
- **Rough:** "a bottom-edge point" is a noun stack, and "never crossing the boat" is a dangling participle. The notice also doesn't say *why* the rating matters (0 times any weight is 0), which is the step's idea.
- **Spec:** this is the spec's text.
- **Fix:** "Its cabin rating is 0, and 0 times any weight is 0, so its score never moved. The line turned around a point on the bottom edge and never crossed it." Check that this fits in 2 lines with the "You said …" prefix. If it doesn't, drop the second sentence.

**16. Step 2 says "is called not a sailboat".**
- **Where:** prototype line 171, "The Sailboat with a cabin is called not a sailboat. Raise the mast weight w₁ until it is called a sailboat."
- **Rough:** "Called not a sailboat" reads oddly. The card says "Prediction:", so the matching verb is "predict".
- **Spec:** this is the spec's text.
- **Fix:** "The neuron predicts the Sailboat with a cabin is not a sailboat. Raise the mast weight w₁ until it predicts sailboat. Watch the dot on the curve."

**17. Step 3 points at the matches count, but the count can stay put.** (Detail and fix in item 38.)

**18. The open question has no way out for a learner who keeps trying.**
- **Where:** spec `open: "Can any setting get all 12 boats right? Watch the matches count."`
- **Rough:** no setting does. I checked all 101³ settings on the 0.1 grid, and the best is 9 of 12, which 2,221 of them reach. The glossary says an open question isn't answered in the lab. But a not-yet-confident learner who stalls at 8 or 9 can't tell whether they failed or the task is impossible.
- **Spec:** the spec states the 9-of-12 fact but not where the learner meets it.
- **Fix:** answer it after the lab, behind a reveal in the bridge paragraph or at the top of Going deeper: "No straight line gets all twelve. The best any setting reaches is 9 of 12, because some sailboats and non-sailboats sit on the wrong side of every line. Week 5 adds more neurons, and they can draw bends."

**19. The plot's ⓘ and the card's ⓘ give away step 2's answer.**
- **Where:** spec. The plot ⓘ says "The solid line is where z = 0". The card ⓘ says "A boat is called a sailboat when p ≥ 0.5, which is exactly when z ≥ 0."
- **Rough:** a learner who opens either tip before step 2 reads the answer to "flips when its score z reaches what?"
- **Spec:** this is the spec's text.
- **Fix:** this is low risk, because the tips are optional. Either accept it, or shorten the card's ⓘ to "…turns z into the probability p. A boat is predicted a sailboat when p ≥ 0.5." and leave "exactly when z ≥ 0" to step 2's notice. See item 37 for the bigger question.

## The bridge below the lab, and the Week 3 link

**20. The bridge calls the training climb "scoring", but "score" is z.**
- **Where:** `p.bridge`, "A computer finds them with the same uphill climb as Week 3, scoring how well they explain labeled boats. Going deeper shows how."
- **Rough:** on this page "score" means z. Here "scoring" means the log-likelihood, which is the exact clash Week 3 removed. The sentence also doesn't name what is climbed.
- **Spec:** no. The spec keeps this paragraph.
- **Fix:** "We set these numbers by hand. A computer sets them with Week 3's climb: it climbs the log-likelihood of the known labels. Going deeper shows how."

**21. Week 3 promises a loss, a downhill walk and a learning rate. Week 4 delivers none of them.**
- **Where:** `week3.html` line 341 ("Week 4 … turns the log-likelihood upside down, calls it the loss, and walks downhill on it. That's the same step as here, and α gets the name learning rate."), against Week 4's bridge ("the same uphill climb") and Going deeper ("Gradient ascent takes small steps that raise $L$", "The positive step size $\eta$").
- **Rough:**
  - The two weeks contradict each other. Week 4 never says "loss" or "learning rate", climbs up, not down, and renames α to η, still calling it "step size".
  - A learner arriving from Week 3 looks for the loss and doesn't find it.
  - This is the most important Week 3 → Week 4 gap, and it ties to the map's open line "Week 3 → Week 4 link".
- **Spec:** no.
- **Fix (pick one in [#65](https://github.com/Qiucha/pai1-supportive-materials/issues/65)):**
  - **A. Week 4 keeps climbing, and Week 3's unlock changes.** Week 4 uses α (not η) and "step size", as Week 3 does. Week 3's unlock becomes "Week 4 climbs the same log-likelihood, this time over a neuron's weights and bias." This adds no new terms, but it touches one line of `week3.html`.
  - **B. Week 4 does what Week 3 promised.** In Going deeper: "Machine learning usually flips this number and calls $-L$ the *loss*. Climbing $L$ is the same as walking downhill on the loss. The step size α is then called the *learning rate*." This is faithful to how logistic regression is trained in practice, but it adds two terms (Week 3 already used them once).
  - Either way, one symbol: α, not η.

## The math

**22. σ's definition comes last, after it has been used twice.**
- **Where:** the math disclosure's first formula block: $z=3(0.55)-…$, then $p=\sigma(-0.15)\approx0.463$, then $\sigma(z)=\frac{1}{1+e^{-z}}\in(0,1)$.
- **Rough:** the learner meets σ(−0.15) before σ is defined. "$\in(0,1)$" and "For finite scores, sigmoid stays strictly between 0 and 1" are rigour notes.
- **Spec:** no.
- **Fix:** define it first: "The sigmoid is $\sigma(z)=\frac{1}{1+e^{-z}}$. A big positive z gives almost 1, a big negative z almost 0, and z = 0 gives exactly 1/2." Then the worked example. Drop "for finite scores… strictly".

**23. "The score is the log-odds" is a third name for z.**
- **Where:** "The score is the log-odds, $\log(p/(1-p))$. Bias adds a constant to this score."
- **Rough:** "Odds" and "log-odds" appear nowhere in Weeks 1–3. Going deeper adds "marginal log-odds" (item 33).
- **Spec:** no.
- **Fix:** drop it from the main math. If it stays, put it in Going deeper in words: "Run the sigmoid backwards and you get $z=\log\frac{p}{1-p}$. So the score measures how much more likely sailboat is than not, on a log scale."

**24. The bias paragraph gives away check 2 right above it.**
- **Where:** "Changing only $b$ moves the line parallel to itself", the sketch, and its caption, all just above "Predict, then reveal".
- **Rough:** check 2 asks "Which way does the boundary move?" Guide step 3 has already shown it, and the math states it again one screen above the check. This repeats Week 3 item 29.
- **Spec:** the spec keeps the checks as a recap of the guide (accepted). The math overlap isn't mentioned.
- **Fix:** move the bias paragraph and sketch into check 2's reveal, or below the checks.

**25. "Setting $b=0$ forces the line through the origin" and "At zero-valued input features, the probability is $\sigma(b)$."**
- **Where:** the same paragraph.
- **Rough:** these are clipped. "Origin" is new, and "zero-valued input features" is a noun stack.
- **Spec:** no.
- **Fix:** "A boat rated 0 for both mast and cabin gets score $b$, so its probability is $\sigma(b)$. With $b=0$ that boat sits right on the line, at the bottom-left corner of the plot."

**26. The bias sketch uses different axes and words from the lab.**
- **Where:** `assets/mental-image-for-bias.png` and its alt text ("…across the mast and cabin feature space, matching the line shift in the live plot above").
- **Rough:**
  - The sketch puts $x_1$ on the vertical axis and $x_2$ across. The lab puts mast ($x_1$) across.
  - It labels points "Ground Truth (label)", "Green = Yes / Red = No" and "x = sample". It calls the model a "regression model" and plots $P(E\mid\text{Image})$.
  - Its right panel shows distributions of outputs with a fixed 0.5 threshold, which the page never explains.
  - The alt text claims it matches the live plot, which it doesn't quite. It's a good picture, but the learner must translate it.
- **Spec:** no.
- **Fix:** keep the sketch, which is the human's own, and make the caption do the translating. "In this sketch $x_1$ runs up and $x_2$ across, the reverse of our plot. Green marks known sailboats and red the rest. Each dashed line is the line for a different bias; they're parallel. On the right, a positive bias pushes every probability up, so more boats pass 0.5." Fix the alt text to match.

**27. The caption's "nonlinearly" sentence hides a good example.**
- **Where:** `#bias-caption`, "The sigmoid maps the changed scores to probabilities nonlinearly, so the probability increases differ between boats."
- **Spec:** no.
- **Fix:** use the numbers from item 8 instead of "nonlinearly".

## Predict, then reveal (checks)

**28. Both checks repeat a guide step, as the spec accepts. Their questions can still ask something new.**
- **Where:** check 1 ("Change the cabin weight to −3. Does the sailboat with a cabin, the open sailboat, or both get a lower probability?") repeats step 1's idea. Check 2 ("Which way does the boundary move? Which boats change predictions?") repeats step 3's.
- **Rough:** the spec keeps the checks "as a recap" with different numbers, so I'm not proposing new checks. The first half of check 2 ("Which way does the boundary move?") is fully answered by step 3 and by the math (item 24). The second half ("Which boats change?") is new and the better question.
- **Spec:** yes, the recap was decided.
- **Fix (wording only):**
  - Check 2: drop "Which way does the boundary move?" and ask "Raise the bias from −0.5 to 0. Which boats change prediction, and do they all change for the better?" Answer: boats 2 (Sailboat with a cabin) and 7 become sailboats, which is right. Boat 12, a known non-sailboat, also crosses and becomes wrong. Matches go from 7 to 8. The reveal currently lists the flips but never says that one of them is a mistake.
  - Check 1 can stay. Its reveal already gives the reason (rating 0).

**29. The check intro says "Interactive", and its sentences are clipped.**
- **Where:** "Each check uses the starting settings. The checks leave your Interactive unchanged." Also Going deeper's "The main Interactive always uses threshold 0.5" and the reading (item 10).
- **Fix:** "Each check starts from the lab's start settings (weights 3 and −2, bias −0.5). Answering doesn't move your sliders." Use "lab" everywhere. Also use a real minus sign: the checks print "-2" and "-0.5" with a hyphen.

**30. Check 2's reveal: "At a fixed mast rating, the line moves toward higher cabin prominence."**
- **Rough:** it's abstract and clipped. A learner wants to know which way on the picture.
- **Fix:** "The line moves up the plot. Boats just under it cross into the sailboat side."

## Going deeper

**31. "Maximum likelihood training" brings new names for Week 3's idea, and "contributes" clashes with the card.**
- **Where:** h3 "Maximum likelihood training", "Maximum likelihood estimation chooses parameters…", "A known sailboat contributes $\log p$."
- **Rough:**
  - "Maximum likelihood estimation" is new. Week 3 called the same act "climbing the log-likelihood".
  - "Contributes" collides with the card's "contribution" (a weight times a rating).
  - "Parameters" appears again (item 1).
- **Spec:** no.
- **Fix:** h3 "Let a computer climb". "Week 3 climbed the log-likelihood of the counts we saw. Here we climb the log-likelihood of the known labels. For a known sailboat, add $\log p$; for a known non-sailboat, add $\log(1-p)$. Better weights make the known labels more probable, so the total goes up."

**32. The average log-likelihood paragraph is jargon-dense.**
- **Where:** "It is non-positive and is not a probability. Its exponential is the geometric mean of those label probabilities." Also `#likelihood-example`: "the average of the natural logs is … Its exponential is …, the square root of the product of their known-label probabilities."
- **Rough:** "non-positive", "exponential" and "geometric mean" are all new. The two-boat example is a nice idea but uses only 2 of the 12 boats, without saying why.
- **Spec:** no.
- **Fix:** "Each log is negative, because each probability is below 1, so the average is negative too. Closer to 0 is better." This mirrors Week 3's fix for negative scores. Keep the two-boat example, but open it with "Take just two boats to keep the sum short." Drop the geometric-mean line, or say "$e^L$ is a typical probability the neuron gives the right label" and leave it there.

**33. The update rule uses η, "step size" and "score offset".**
- **Where:** $w_j\leftarrow w_j+\eta\frac1n\sum_i(y_i-p_i)x_{ij}$; "The positive step size $\eta$ controls the adjustment. A fitted bias is a score offset. With other input features present, it need not equal the dataset's marginal log-odds."
- **Rough:**
  - η is Week 3's α under a new letter (item 21).
  - $x_{ij}$ has no words.
  - "Score offset" and "marginal log-odds" are rigour notes.
  - The formula's best feature is never said: $y_i-p_i$ is "how far the prediction was from the label".
- **Spec:** no.
- **Fix:** use α. "$y_i-p_i$ is how far boat $i$'s probability is from its label: positive if we should have said sailboat more strongly. Each weight moves by that gap times the boat's rating $x_{ij}$ (rating $j$ of boat $i$), averaged over the boats." Cut the last two sentences.

**34. "Test on boats that did not guide fitting" brings in the training/test split and overfitting.**
- **Where:** h3 and its two paragraphs ("training and test sets", "held-out test boats", "overfitting", "do not establish performance").
- **Rough:** these are four new terms in two short paragraphs, all of them clipped.
- **Spec:** no.
- **Fix:** keep the idea in plain words, with no names: "A neuron fitted to these twelve boats might do worse on boats it never saw. To find out, we'd set some boats aside, fit on the rest, and check the predictions on the ones we kept back. Twelve made-up boats can't tell us how it would do on real photos." If a name is wanted, add "overfitting" once, in parentheses, as the reading does for decision boundary.

**35. "Bias and threshold do different jobs" adds sensitivity, recall, specificity and precision.**
- **Where:** the third h3, especially "More sailboat decisions can raise sensitivity, also called recall, while reducing specificity. Recall measures… Specificity measures… Precision measures… Precision need not change in a fixed direction."
- **Rough:**
  - That's four new terms, two of which are synonyms, in one paragraph.
  - "At fixed weights and threshold" and "At fixed parameters" are clipped.
  - "Cabin sailboat" is yet another name for the Sailboat with a cabin.
  - The idea, that bias moves the probabilities while a threshold moves the cut-off, is good and worth keeping.
- **Spec:** no.
- **Fix:** keep the idea and the worked numbers (they check out: σ(−0.5) = 0.378, and score 0.35 gives 0.587). Replace the four terms with plain counts: "Calling more boats sailboats catches more real sailboats, but also calls more non-sailboats sailboats by mistake." Use "Sailboat with a cabin" throughout.

## What this unlocks

**36. The unlock is accurate but thin, and "input features" and "output" are bare.**
- **Where:** `footer.unlock`, "A single neuron turns input features into one output. In Week 5, that output becomes an input to other neurons."
- **Rough:** Week 5's "Where we are" says "four hidden neurons feed an output neuron", and Week 5 reads pixels. The unlock doesn't prepare for either, or say why more neurons help. Item 18's answer (no line gets all twelve) is the natural reason.
- **Spec:** no.
- **Fix:** "One neuron turned two ratings into one probability, and the best it could draw was a straight line. In Week 5, four neurons like this one read the pixels of a handwritten digit, and a fifth neuron combines what they found."
- **Outside Week 4:** Week 5's reading says "In Week 4 you rated the features by hand", but in Week 4 a person rated the boats and the learner set the weights. This belongs to #10, not this map.

---

## Spec questions to decide on (should the #20 spec be reopened?)

Per #62, any reopening becomes its own ticket. I opened none.

**37. Step 2's prediction relies on a fact the page teaches only below the lab.**
- **Where:** spec step 2, `predict: {q: "…flips when its score z reaches what?", choices: ["0", "0.5"]}`, with the note "Step 2's prediction comes from the math section (p ≥ 0.5 ⇔ z ≥ 0)".
- **Rough:** the math section sits below the lab, so a learner going in page order hasn't read it. The only rule they have seen is the reading's "a sailboat when $p\geq0.5$", which primes the wrong chip, 0.5. That can be a fair trap, because the notice explains it ("On the curve, p crossed 0.5"). But it only works if the learner knows z and p are different numbers on the curve. Otherwise it feels like a trick.
- **Fix options:**
  - Preferred: add item 5's sentence to the problem statement ("A score of 0 lands exactly on 0.5"). Then the prediction tests reading the curve, not recall of the math.
  - Alternatively, keep the trap and lengthen the notice: "It flipped as z crossed 0. The curve turns z = 0 into p = 0.5, so 'p reaches 0.5' and 'z reaches 0' are the same moment." Check that it fits in 2 lines.

**38. Step 3 tells the learner to watch the matches count, but the count barely moves.**
- **Where:** spec step 3, "Drag the bias b by 1 or more and watch the line on the plot and the matches count", with `matches` highlighted.
- **Rough:** from the start settings:
  - Bias −0.5 → −1.5: boats 6 (a sailboat) and 10 (not one) swap sides, so matches stays at 7 of 12. Two boats changed, and the count shows nothing.
  - Bias −0.5 → +0.5: five boats flip (2 and 7 become right; 4, 9 and 12 become wrong), and matches drops only from 7 to 6.

  The notice is still true ("only boats crossing the line changed prediction"). But the highlighted count doesn't show the change the learner was told to watch.
- **Fix options:**
  - Preferred: "Drag the bias b by 1 or more and watch which boats the line passes." Highlight `feature-plot` and `card`, not `matches`, and leave the matches count to the open question, where it belongs.
  - Alternatively, keep `matches` and have the notice say why it hardly moved: "Boats crossed both ways, so the matches count barely changed."

---

## Terms for one concept

[#65](https://github.com/Qiucha/pai1-supportive-materials/issues/65) picks the terms, so these tables only record where each one appears today (plus the spec).

### z (the weighted sum plus bias)

| Term | Where it appears |
|---|---|
| **score** | Reading h2 "Two clues, one score", "raise the score", "a larger score change", "turns the score into". Lab h2 "Change its score". Math "For finite scores", "this score". Check 1 reveal "Score …". Going deeper "score -0.15", "score 0.35". Spec card "Score z", status "z −0.15", step 2 "its score z". |
| **linear score** | Current card "Linear score $z$" (the spec drops it). |
| **log-odds** | Math "The score is the log-odds". Going deeper "marginal log-odds". |
| **score offset** | Going deeper "A fitted bias is a score offset". |
| **$w_1x_1+w_2x_2+b$** | Plot note "The solid line marks $w_1x_1+w_2x_2+b=0$" (the spec says "where z = 0"). |
| **scoring** (meaning the log-likelihood) | Bridge "scoring how well they explain labeled boats" (item 20). |

### $w_1$, $w_2$, $b$ together

| Term | Where it appears |
|---|---|
| **parameters** | Where we are ("model parameters"), reading "The parameters are", lab intro "The parameters control", Going deeper h3 summary "Fit the parameters", "chooses parameters", "Fit the parameters on the training set", "At fixed parameters". |
| **weights and bias** | Reading, slider labels, spec problem statement, bridge "these weights". |
| **settings** | "starting settings" (math, checks, Going deeper), spec "start settings", open question "any setting", Week 3's unlock "a neuron's settings". |

### The two numbers a boat brings

| Term | Where it appears |
|---|---|
| **rating(s)** | Reading "illustrative ratings", check 1 reveal "cabin rating is 0", spec ideas "only through its rating", card ⓘ "a weight times its rating". |
| **prominence** | Reading "Mast prominence runs…", plot axes, check 2 reveal "higher cabin prominence". |
| **input features / inputs / features** | Reading "two input features", "each input", "its input"; math "zero-valued input features"; Going deeper "other input features"; unlock "input features". |
| **clues** | Reading h2, "conflicting clue"; math "the two clues almost cancel". |
| **$x_1$, $x_2$, $x_{ij}$** | Reading, formulas, Going deeper. |

### The line on the plot

| Term | Where it appears |
|---|---|
| **the line / the solid line** | Plot note, math "defines a line", spec everywhere in the lab. |
| **boundary / starting boundary / changed boundary** | Check 2 question and reveal, `#bias-plot` aria-label, current SVG title "decision boundary". |
| **decision boundary** | Spec reading line (defined once). |

### Splits worth fixing at the same time

- **The 0.5 cut-off:** decision rule, threshold, "0.5 threshold", "Fixed threshold: 0.5", and $t$ in Going deeper.
- **The probability:** class probability, estimated sailboat probability, probability $p$.
- **The boat names:** "Sailboat with a cabin", "sailboat with a cabin", "cabin sailboat", "the open sailboat" and "Open sailboat".
- **The lab:** "Interactive" (three times), against the glossary's "lab".
- **One move of the climb:** η and "step size" here, against α and "step size" in Week 3.

## What works fine

- **The numbers are all correct.** Every number the spec and the page quote checks out:
  - 7 of 12 matches at the start, and 9 of 12 at best over the 0.1 grid.
  - The Sailboat with a cabin starts at z = −0.15, p = 0.463, and flips at mast weight 3.3 (z = +0.015).
  - Step 1's pivot is at mast = 0.17 on the bottom edge.
  - The step 2 Reset note holds: the boat flips once the cabin weight rises above about −1.77, which the spec rounds to −1.7.
  - Check 1: the Sailboat with a cabin drops from 0.463 to 0.310, and the Open sailboat stays at 0.900.
  - Check 2 flips boats 2, 7 and 12.
  - Going deeper: open sailboat 0.900, cabin motorboat 0.119, the average of the two logs is −0.1160 and its exponential is 0.8905, σ(−0.5) = 0.378, and σ(0.35) = 0.587.
- **The model is faithful.** It is a real logistic regression: the update rule is the true gradient of the average log-likelihood, and bias does slide the line parallel to itself.
- **The hook's boats work.** The mast-only boat, the cabin-only boat and the boat with both set up exactly the conflict the lab explores.
- **The checks already use the house format.** They have numbered h3s, a question paragraph and a `<details>` reveal, unlike Week 3 before its fixes.
- **The spec's three ideas are well chosen.** Each one holds on any slider path, as the spec shows.

# Week 3 faithfulness: do the examples match real models and maximum-likelihood fitting?

Answers [#46](https://github.com/Qiucha/pai1-supportive-materials/issues/46) (map [#44](https://github.com/Qiucha/pai1-supportive-materials/issues/44)), in the same shape as Week 1's audit ([#29](https://github.com/Qiucha/pai1-supportive-materials/issues/29)).

**Sources checked**
- `lessons/week3.html` and `lessons/week3.js` on `self-guided` at `abb3ffe`. This is still the **pre-spec page**: an 8-step guide, the "My uphill prediction" menu and a fixed-length arrow.
- The approved specs are the final resolution comments of [#9](https://github.com/Qiucha/pai1-supportive-materials/issues/9) (terrain lab) and [#15](https://github.com/Qiucha/pai1-supportive-materials/issues/15) (phone lab). They are not built yet.
- Each claim below is tagged **page** or **spec** to say where it lives.

**How the numbers were checked:** [`research/week3-verify.js`](week3-verify.js) (`node research/week3-verify.js`). It cuts `terrain`, `towerModel`, `model` and `computedPath` out of `week3.js` as text and runs them unchanged, so every number comes from the shipped code.

## Verdict

1. **The maths is right.** The Binomial count likelihood, the log-likelihood shown on screen, the chain-rule gradient, the update θ + α∇ℓ, and the peak/valley/saddle statements all match the textbooks. The analytic gradients agree with finite differences to 2e-8.
2. **Almost every spec number reproduces.** Peak heights are 11.001 and 16.005, at (−17.99, 3.00) and (17.99, 1.00). "At a peak" is reachable. The two starts reach different peaks. α = 5 from (−12, 0) overshoots to (33.19, 18.74), with the score falling from −167.9 to −234.3. Run at α = 0.5 from there stops flat at (4.04, 2.01) after 39 steps, and α = 3 hits the 300-step limit. Expected counts give a fit 0.04 from the phone. Seed 2026 gives counts 21/35/42 and a fit 1.95 away.
3. **One spec line is wrong as worded, so #15 needs a one-line reopen.**
   - Step 3 asks "Does a larger step score higher?" and gives the answer "No".
   - From (−12, 0), every α from 0.5 up to 3.28 scores *higher* than α = 0.5. That covers the whole 0.1–3 slider.
   - Only α values typed in the box (about 3.3 and up) do worse.
   - The current page asks "Does a larger step **always** score higher?", which is correct. See P1.
4. **#9 needs no reopening.** There are three build risks, though: the arrow must shrink as the slope flattens, the east target is small, and "valley" names a saddle. See B1 to B3.
5. **The missing link to real models is the Week 4 bridge.**
   - Real training *minimises* the negative log-likelihood (the "loss") by gradient descent, and α is called the learning rate. That is the same move as here with the sign flipped.
   - Week 4's single neuron has a convex loss, so it has none of the local-peak trap from the terrain.
   - Local peaks and saddles are a problem for deeper networks. See W1 and W2.

## Claims, one by one

| # | Claim | Where | Holds? | Basis |
|---|---|---|---|---|
| C1 | With 50 independent packet trials and receipt probability pᵢ, the count is Binomial: L = C(50,k) pᵏ(1−p)^(50−k) | page | **Holds** | Bishop, *PRML* §2.1, eq. 2.9: Bin(m∣N,µ) = C(N,m) µᵐ(1−µ)^(N−m) |
| C2 | The binomial coefficient is fixed for an observed count, so it can be dropped, and the displayed k log p + (50−k) log(1−p) is a log-likelihood | page | **Holds** | The coefficient doesn't depend on (x, y). `towerModel`'s softplus form equals k log p + (50−k) log(1−p) to 3e-13 (verify script). |
| C3 | Taking the log keeps the maximising location | page | **Holds** | Goodfellow et al., *Deep Learning* §5.5: "taking the logarithm of the likelihood does not change its arg max but does conveniently transform a product into a sum" (eq. 5.58) |
| C4 | The tower counts are assumed conditionally independent given location, so the likelihoods multiply and the log-likelihoods add | page | **Holds, as a stated assumption** | Bishop §8.2 (observing z blocks the path, so xᵢ and xⱼ are conditionally independent given z). The page says "we assume" and later "these results depend on … conditional independence". **Real-world caveat:** measured links break both independence assumptions. See R1. |
| C5 | ℓ scores the counts given a location and is not a posterior | page | **Holds** | Definition of likelihood. Goodfellow §5.5 vs §5.6 (Bayesian) |
| C6 | Reception falls with distance as a logistic curve in 3-D distance (midpoint 32, scale 4.5, tower height 8) | page | **Caveat: a stylised model** | Measured packet-reception-rate-vs-distance curves do have a connected / transitional / disconnected shape (Zúñiga and Krishnamachari, SECON 2004), so a decreasing sigmoid is a fair cartoon. Real phone positioning uses signal strength and timing, not packet counts. The page says "synthetic" and "a different model can change the fit", which covers this. |
| C7 | The gradient points to the steepest local increase, and its magnitude is the local steepness | page | **Holds** | Goodfellow §4.3: "the gradient points directly uphill, and the negative gradient points directly downhill" |
| C8 | Update θ_next = θ + α∇ℓ; move length is a separate choice; a long move can pass a peak and land lower | page, spec #15 | **Holds** | Goodfellow §4.3, eq. 4.5 (x′ = x − ε∇f, "ε is the learning rate … determining the size of the step") and eq. 4.9: "steps that are too large can actually increase the function". Numbers: see N2. |
| C9 | The chain-rule formulas in Going deeper (∂ℓ/∂p, ∂p/∂d, ∇d, ∇ℓᵢ = (50pᵢ − kᵢ)/(4.5dᵢ)·(x−xᵢ, y−yᵢ)) | page | **Holds** | Derived by hand. The code's gradient matches central differences to 1.9e-8 over a 9×9 grid. |
| C10 | A zero gradient at an interior point can be a peak, a valley or a saddle, and does not certify the highest score | page | **Holds** | Goodfellow §4.3 ("Points where f′(x) = 0 are known as critical points, or stationary points … Some critical points are neither maxima nor minima. These are known as saddle points") and §4.3.1 (a saddle needs "both positive and negative eigenvalues") |
| C11 | The stop line "gradient below 0.001 … doesn't prove a maximum" | spec #15 | **Holds** | The same source as C10. The Collinear layout actually shows it (N4). |
| C12 | The fit can miss the phone because of packet noise, and even rounded expected counts need not recover it exactly | page, spec #15 | **Holds** | Rounding 16.16/32.04/43.11 to 16/32/43 moves the maximum to (4.04, 2.01). Seed-2026 counts 21/35/42 move it to (3.31, 0.18), 1.95 away. The MLE is a random estimator that is only *consistent* as data grows (Goodfellow §5.4.5, eq. 5.55). |
| C13 | The west start ends on the lower peak (11 vs 16): "a flat gradient says stop, not highest" | spec #9 | **Holds** | N1 |
| C14 | Week 4: weights and bias replace (x, y); "a score and its gradient still determine each update" | page | **Holds, but the link is incomplete** | Goodfellow §5.7.1: logistic regression has "no closed-form solution … we must search for them by maximizing the log-likelihood. We can do this by minimizing the negative log-likelihood using gradient descent." See W1 and W2. |

## The numbers (from `week3-verify.js`)

**N1. Terrain (#9)**
- **Peaks.** The west peak is at (−17.99, 3.00), height 11.001; the east peak is at (17.99, 1.00), height 16.005. The Hessian eigenvalues at both are negative (−0.13, −0.13 and −0.23, −0.23), so both are true local maxima. The two bumps barely overlap, so the peaks sit at their nominal centres.
- **"At a peak"** (steepness < 0.5 and height > 10) **is reachable.**
  - The west region covers every point within 4.00 units of (−18, 3), reaching out to 4.04.
  - The east region covers every point within 2.25 units of (18, 1), reaching out to 2.28. This matches the spec's "about 4 … 2 units".
  - A learner who clicks 3 units along the arrow each time gets there in 4 clicks from either start. The west climb ends at (−18.41, −0.11), height 10.38; the east climb ends at (18.17, −0.14), height 15.85.
- **The starts reach different peaks.** The buttons place (−20, −12) and (20, −12). The page's α = 1 comparison paths end at (−17.99, 2.99), height 11.00, after 64 steps, and at (17.99, 1.00), height 16.01, after 36 steps.
- **The height rule works.** Between the peaks, the point near (−0.44, 2.05) is flat (|∇| ≈ 0.001) but only 3.18 high, so "height > 10" correctly stops it from counting. It is a **saddle**, not a valley: its Hessian eigenvalues are −0.041 and +0.133 (B3).

**N2. Phone, Tri layout, expected counts (#15)**
- **Counts.** At the phone (4, 2), pᵢ = 0.3231, 0.6409 and 0.8622, so 50pᵢ = 16.16, 32.04 and 43.11, which round to **16, 32, 43** ✓.
- **Rings.** The ring radii are 34.48, 28.30 and 22.45. The phone's horizontal distances to the towers are 34.41, 28.28 and 22.36, so all three rings pass within 0.1 of the phone.
- **Step 1.** Within 12 units of Tower A the expected rate is ≥ 0.980, and 0.995 at the tower itself, so "Expected near 1 beats observed 0.32" holds ✓.
- **Step 3.** From (−12, 0) the score is −167.9 and the gradient is (9.04, 3.75).
  - α = 5 moves to **(33.19, 18.74)**, which is on the map, with score **−234.3** ✓.
  - α = 0.5 moves to (−7.48, 1.87), with score −126.9.
- **Step 4.** Run at α = 0.5 from the α = 5 endpoint stops flat at **(4.04, 2.01) after 39 steps** ✓. Run at α = 3 hits the **300-step limit** ✓.
  - From (−12, 0) itself, α = 0.5 takes 26 steps, as do the page's Fit 1 and the seed-2026 fits.
- **Why α = 3 fails while 2.5 works: the step-size limit.**
  - At the maximum, the Hessian eigenvalues are −0.725 and −0.569.
  - On the local quadratic model, each step multiplies the error by (I + αH). The step converges only when |1 + αλ| < 1 for every eigenvalue, that is, when α < 2/|λmax| = **2.76**.
  - Above 1/|λmax| ≈ 1.38, each step overshoots but still converges, which is why α = 2.5 needs 39 steps.
  - Goodfellow §4.3, eq. 4.9–4.10 gives the same picture: the second-order term ½ε²gᵀHg grows with ε, and the worst-case best step is 1/λmax.
- **There is one maximum.** Small-step ascent from 400 starts on a grid over the map all end at (4.0, 2.0). The Tri score has no second peak to trap a climb.

**N3. The seed-2026 fit (page, Going deeper)**
- The LCG in `comparisonDraw` gives counts **21, 35, 42**.
- Fit 1 (expected counts) ends at (4.04, 2.01), 0.042 from the phone. Fit 2 (seed 2026) ends at (3.31, 0.18), **1.95** from the phone.

**N4. Collinear layout (#15 "can stall between them")**
- **Assumption:** "Expected" for Collinear means the rounded expected counts from the phone (4, 2) with the towers at (−26, 0), (0, 0) and (26, 0). That gives **27, 50, 43**.
- **Mirror peaks.** The two peaks are at (3.97, ±2.04), both with score −55.082.
- **The stall.** Run at α = 0.5 from (−12, 0) stops "flat" at (3.99, 0.00) after 18 steps. The Hessian eigenvalues there are −0.823 and +0.002, so it is a **saddle** ✓.
- **It holds for any counts.** The score is symmetric in y, so on y = 0 the y-gradient is exactly zero, and a start on the line stays on it. This holds for any counts whose peaks lie off the line.
- **A caveat for the 3D view:** the saddle is only 0.003 below the peaks. The view will show one flat ridge, not two distinct hills.

## Problems in the spec

**P1. The #15 step-3 prediction (reopen #15, one line).**
- One step from (−12, 0) scores −158.6 at α = 0.1, −126.9 at 0.5, −100.9 at 1, −91.1 at 1.5 (best near 1.59), −94.3 at 2, −104.6 at 2.5 and −118.3 at 3.
- A step only scores below α = 0.5 from α ≈ 3.28, and below the starting score only from α ≈ 4.21.
- So "Does a larger step score higher? → No" is false for every α a learner can reach on the slider. It is only true for the α = 5 the text asks for.
- `doneWhen: "a Step with α above 3 lowers the score"` also never fires for α between 3 and 4.21: the score rises there.
- **Fix, either one:**
  - (a) Ask "Does α = 5 score higher?" (5 words, so it fits the strip) and set doneWhen to "a Step with α above 4.2 lowers the score".
  - (b) Keep the page's "Does a larger step always score higher?". It is 7 words, so check the strip fit.
- The notice "Score fell: α = 5 jumped past the peak" is right as written.

**P2. The design note's "mostly leaves the map" (#15, internal note only, no reopen).**
- From 264 points within 12 units of Tower A, α = 5 is refused 106 times, raises the score 155 times and lowers it 3 times.
- The conclusion stands (α = 5 almost never *lowers* the score there, so the setup at (−12, 0) is needed). But "mostly raises the score" is the accurate wording.

## Build risks (not spec errors)

**B1. The arrow never shrinks.**
- `mapDraw` normalises the gradient to a fixed 8 units, `isoDraw` to 7, and the three.js `gradArrow.setLength(8, 2, 1)` is also fixed.
- #9 steps 2 and 3 say "until the arrow almost vanishes", which only works if the arrow's length scales with steepness.
- Scaling it is also the faithful picture, since in C7 the arrow's length *is* the steepness. Cap the length for long arrows, and the arrow will shrink as the slope flattens.

**B2. The east target is small.** A 2.25-unit disc on a 266 px map spanning 80 units is about 7–8 px in radius. It can be reached by clicking (N1), but a learner may need two or three tries. Typing in `move-form` is the fallback.

**B3. "Valley" means two different things.** #9 calls the flat low ground near x ≈ 0 "the valley", but it is a saddle (N1). Going deeper's mini-terrain uses "valley" for a minimum (x² + y²). Under the one-term-per-concept rule:
- either call the low ground between the peaks a **"pass"** (the button labels "Start west/east of the valley" could stay, since a pass is a valley on the walk between the peaks);
- or add one Going deeper line: "The low ground between the two peaks is a saddle: lowest along the walk between the peaks, highest across it."

**B4. The Collinear middle tower gets 50/50.**
- With k = 50, the page's ring radius uses 32 + 4.5 log(50/k − 1) = log 0, so `mapDraw` would draw a NaN ring.
- Resample gives 50/50 for that tower about 73% of the time (0.9938⁵⁰).
- No expected rate reaches 1, so a 50/50 tower has no matching ring: its score just rises toward the tower. The build should skip that ring, and the ⓘ could say so.

## Links to real models that are missing

**W1. The sign and the name (Week 4 bridge).**
- Software minimises a *cost*. Goodfellow §5.5: "Maximum likelihood thus becomes minimization of the negative log-likelihood (NLL), or equivalently, minimization of the cross-entropy". §6.2.1.1: "Most modern neural networks are trained using maximum likelihood. This means that the cost function is simply the negative log-likelihood".
- θ − α∇(−ℓ) is the same move as θ + α∇ℓ, and α is what Week 4 will call the **learning rate** (Goodfellow eq. 4.5).
- Real training also uses minibatch *stochastic* gradient descent (§5.9), so each step uses a random subset of the data.
- Suggested line for "What this unlocks": *"Week 4 turns the score upside down: it calls −ℓ the loss and walks downhill on it. That is the same step as here, and α gets the name learning rate."*

**W2. Where local peaks matter.**
- Week 4's single sigmoid neuron trained on NLL is logistic regression, and its loss is convex. Bishop §4.3.3 says the error function has "a unique minimum"; his word "concave" there is a known erratum for "convex". So the terrain's wrong-peak trap can't happen for that neuron. (With perfectly separable data the minimum can sit at infinity, but that is beyond Week 4.)
- Deeper networks are nonconvex (Bishop §5.2: "local maxima of the likelihood may be found"; Goodfellow §8.2). In high dimensions most stationary points are saddles, not local minima: "the expected ratio of the number of saddle points to local minima grows exponentially with n" (Goodfellow §8.2.3, citing Dauphin et al. 2014).
- The terrain lab's lesson therefore applies to real networks, but mainly through saddles. One Going deeper sentence would make the bridge faithful without overclaiming: *"Week 4's single neuron has only one peak, so the start can't trap it. Bigger networks have many flat points, and most are saddles."*

**R1. Real packet losses are not independent (optional caveat).**
- Srinivasan, Dutta, Tavakoli and Levis, *An Empirical Study of Low-Power Wireless* (ACM Trans. Sensor Networks, 2010), measured 802.15.4 links. They found "Links have temporally correlated reception. Assuming independent reception over time is not always valid", and "External interference from 802.11 can cause losses at multiple nodes. Assuming no spatial correlation of losses is not always valid."
- Both C1's "independent packet trials" and C4's "conditionally independent given location" are therefore modelling choices. The page already says the results "depend on the reception model and conditional independence", so no change is needed. A Going deeper reader could be told: "real links lose packets in bursts, so real counts vary more than the Binomial predicts."

## Does either script need reopening?

- **#15 (phone): yes, one line.** Step 3's predict question (P1). Change it to "Does α = 5 score higher?" and its doneWhen threshold to α above 4.2, or restore "always". Nothing else in #15 is wrong.
- **#9 (terrain): no.** Every number holds. B1 (a length-scaled arrow) must be handled in the build for "until the arrow almost vanishes" to work. B3 ("valley" vs saddle) is a wording choice for the human.

## Sources

- I. Goodfellow, Y. Bengio, A. Courville, *Deep Learning*, MIT Press 2016, https://www.deeplearningbook.org: §4.3 (gradient, critical points, saddles, eq. 4.5, 4.9, 4.10), §5.4.5 (consistency), §5.5 (MLE, log, NLL), §5.7.1 (logistic regression by gradient descent on NLL), §5.9 (SGD), §6.2.1.1 (networks trained by NLL), §8.2.3 (saddle points).
- C. M. Bishop, *Pattern Recognition and Machine Learning*, Springer 2006 (free PDF from Microsoft Research): §2.1 eq. 2.9 (binomial), §4.3.3 (logistic regression error has a unique minimum), §5.2 (network error nonconvex), §8.2 (conditional independence).
- K. Srinivasan, P. Dutta, A. Tavakoli, P. Levis, "An Empirical Study of Low-Power Wireless", *ACM Transactions on Sensor Networks* 6(2), 2010, https://people.eecs.berkeley.edu/~prabal/pubs/papers/srinivasan10empirical.pdf.
- M. Zúñiga, B. Krishnamachari, "Analyzing the transitional region in low power wireless links", IEEE SECON 2004, pp. 517–526, doi:10.1109/SAHCN.2004.1381954. Cited for the shape of the reception-vs-distance curve only; the abstract was checked, not the full text.
- Y. Dauphin et al., "Identifying and attacking the saddle point problem in high-dimensional non-convex optimization", NeurIPS 2014 (as cited by Goodfellow §8.2.3).

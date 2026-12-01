# Week 4 faithfulness: do the examples match real neurons and logistic regression?

Answers [#64](https://github.com/Qiucha/pai1-supportive-materials/issues/64) (map [#62](https://github.com/Qiucha/pai1-supportive-materials/issues/62)), in the same shape as the Week 3 audit ([#46](https://github.com/Qiucha/pai1-supportive-materials/issues/46)).

**Sources checked**
- `lessons/week4.html` and `lessons/week4.js` on `self-guided` at `07b2ec4`. This is still the **pre-spec page**: a probability bar, no matches count, no sigmoid curve and no guide.
- The approved spec is the final resolution comment of [#20](https://github.com/Qiucha/pai1-supportive-materials/issues/20) (boat lab), prototyped on `prototype/week4-boat` (`prototype/week4-boat.js`). The matches count and the guide exist only there.
- `lessons/week3.html` on `self-guided`, for the Week 3 → Week 4 bridge.
- Each claim below is tagged **page**, **spec** or **proto** to say where it lives.

**How the numbers were checked:** [`research/week4-verify.js`](week4-verify.js) (`node research/week4-verify.js`). It cuts the boat array and `sigmoid`, `score` and `signed` out of `week4.js` as text and runs them unchanged. It also reads the prototype with `git show` and confirms its 12 boats are **identical** to `week4.js`. The scikit-learn cross-check was run separately (command in the script's comment; scikit-learn 1.9.1).

## Verdict

1. **The model and the maths are right.** z = w₁x₁ + w₂x₂ + b, p = σ(z), the 0.5 rule ⇔ z ≥ 0, z as the log-odds, the line z = 0, bias as a parallel shift, the average log-likelihood and the update rules all match the sources. The page's gradient matches finite differences to 1.3e-10.
2. **Every number in the #20 spec reproduces.** The start gives 7 of 12 matches. The best slider setting gives 9 of 12, and so does the best line in the whole plane, so no line gets all 12. The Sailboat with a cabin starts at z = −0.15, p = 0.463 and flips at w₁ = 3.3 (z = +0.015, shown +0.01). The pivot is at mast 0.17. All three notices hold.
3. **#20 needs no reopen.**
4. **The one real problem is the bridge between Week 3 and Week 4 (route to [#65](https://github.com/Qiucha/pai1-supportive-materials/issues/65)).** Week 3 now promises that Week 4 "turns the log-likelihood upside down, calls it the loss, and walks downhill on it … α gets the name learning rate". Week 4's Going deeper does none of that. It says "gradient ascent", calls the step "step size η" (Week 3 used α), and never says loss or learning rate. The maths is the same; the words are not. See G1.
5. **Three caveats worth a line each** (G2–G4): training maximises likelihood, not matches (the fit gets 8, a hand setting gets 9); real tools add regularisation and use other solvers by default; and "neuron" means an artificial neuron, whose hidden-layer cousins in Week 5 usually use ReLU, not the sigmoid.

## Claims, one by one

| # | Claim | Where | Holds? | Basis |
|---|---|---|---|---|
| C1 | One neuron computes z = w₁x₁ + w₂x₂ + b and p = σ(z) = 1/(1+e^(−z)); with a sigmoid this is logistic regression | page, spec | **Holds** | Goodfellow §5.7.1 eq. 5.81, p(y = 1 ∣ x; θ) = σ(θᵀx), "This approach is known as logistic regression". scikit-learn user guide §1.1.11.1: p̂(Xᵢ) = expit(Xᵢw + w₀). |
| C2 | Call it a sailboat when p ≥ 0.5, which is exactly z ≥ 0 | page, spec | **Holds** | σ is increasing and σ(0) = 0.5. Tie convention differs from scikit-learn, whose `predict` uses `scores > 0` (`sklearn/linear_model/_base.py`). Points exactly on the line are measure-zero, so this is harmless. |
| C3 | The score is the log-odds, log(p/(1−p)) | page | **Holds** | Algebraic inverse of σ (checked numerically). Goodfellow §6.2.2.2 calls this z "a logit". |
| C4 | A positive weight makes a rise in its input raise the score; a negative one lowers it | page | **Holds** | ∂z/∂xⱼ = wⱼ, with the other input fixed. |
| C5 | On comparable scales a larger \|w\| gives a larger score change; this is not feature importance in every setting; σ compresses changes near 0 and 1 | page | **Holds, already caveated** | The page's own caveat is the right one. |
| C6 | z = 0 is a line when a weight is nonzero; b = 0 puts it through the origin; changing only b moves it parallel; at x = 0 the probability is σ(b); both weights 0 gives every boat the same p | page | **Holds** | Direct from z = wᵀx + b. Check 2: raising b from −0.5 to 0 moves y = (3x − 0.5)/2 up by 0.25 at every mast rating, as the page says. |
| C7 | Bias raises every probability, but only boats that cross the line change prediction | page, spec step 3 | **Holds** | Every p rises (verify script). At b = 0 three boats flip: Sailboat with a cabin, Boat 7, Boat 12. Matches go 7 → 8. |
| C8 | Maximum likelihood: a known sailboat contributes log p, a non-sailboat log(1−p); L = (1/n)Σ[yᵢ log pᵢ + (1−yᵢ) log(1−pᵢ)]; L ≤ 0; e^L is the geometric mean of the known-label probabilities | page | **Holds** | Goodfellow §5.5 and §6.2.1.1. −L is exactly PyTorch's `BCEWithLogitsLoss` with the default `reduction='mean'` (docstring in `torch/nn/modules/loss.py`) and scikit-learn's cost (eq. 1, §1.1.11.1) with no penalty and unit sample weights. |
| C9 | Update: wⱼ ← wⱼ + η(1/n)Σ(yᵢ − pᵢ)xᵢⱼ, b ← b + η(1/n)Σ(yᵢ − pᵢ) | page | **Holds** | This is the exact gradient of L: max error vs central differences 1.3e-10. Gradient descent on −L with learning rate η gives the same step. |
| C10 | "Gradient ascent takes small steps that raise L, as in Week 3" | page | **Holds, but words clash with Week 3** | Correct maths, and maximising the log-likelihood is standard statistics language. Software phrases it the other way round: Goodfellow §5.5, "In software, we often phrase both as minimizing a cost function. Maximum likelihood thus becomes minimization of the negative log-likelihood (NLL), or equivalently, minimization of the cross-entropy." §5.7.1: "we must search for them by maximizing the log-likelihood. We can do this by minimizing the negative log-likelihood using gradient descent." See G1. |
| C11 | "A computer finds them with the same uphill climb as Week 3" (bridge below the lab) | page | **Caveat** | True of plain gradient ascent. Real tools differ by default (G3), and the fit maximises likelihood, not matches (G2). |
| C12 | A fitted bias need not equal the dataset's marginal log-odds | page | **Holds** | The boats are 6 sailboats of 12, so the log-odds is log(6/6) = 0, but the fitted b is −1.324. |
| C13 | Split into training and test sets; a good training result and poor test result can reveal overfitting; 12 boats don't establish performance on new boats | page | **Holds** | Goodfellow §5.1.2 ("evaluate these performance measures using a test set of data that is separate from the data used for training") and §5.2 (generalization error, also called the test error). |
| C14 | p ≥ t ⇔ z ≥ log(t/(1−t)); adding 0.5 to b at threshold 0.5 gives the same decisions as threshold σ(−0.5) ≈ 0.378, but different probabilities | page | **Holds** | No disagreement on any slider-grid weights except 2 floating-point ties at z = 0 exactly. Worked numbers: 0.463 vs 0.378 → sailboat; z = 0.35, p = 0.587 → sailboat; threshold 0.6 needs z ≥ 0.405, so 0.463 → not a sailboat. |
| C15 | More sailboat decisions can raise recall and lower specificity; precision need not move in a fixed direction; definitions of recall, specificity, precision | page | **Holds** | scikit-learn `recall_score` (tp/(tp+fn)), `precision_score` (tp/(tp+fp)), and the balanced-accuracy entry (specificity = TN/(TN+FP)). On these boats, b = −0.5 → 0 → 0.5 gives recall 3/6 → 5/6 → 5/6, specificity 4/6 → 3/6 → 1/6, and **precision 3/5 → 5/8 → 5/10**: up, then down. |
| C16 | "A single neuron … In Week 5 that output becomes an input to other neurons" | page | **Caveat** | An artificial neuron, "loosely inspired by neuroscience" (Goodfellow ch. 6 intro). Sigmoid hidden units are "now discouraged"; "Rectified linear units are an excellent default choice of hidden unit" (§6.3, §6.3.2). The sigmoid stays standard for a yes/no output unit. See G4. |

## The numbers (from `week4-verify.js`)

**N1. Matches (spec #20 "Facts", proto)**
- At the start (3, −2, −0.5): **7 of 12** ✓.
- Best over the whole slider grid (−5 to 5, step 0.1, 1,030,301 settings): **9 of 12** ✓, reached by 2,221 settings, e.g. (0.3, −0.1, −0.1).
- Best over every line in the plane (200,000 directions, every threshold, no slider limits): also **9**. So "no line gets every boat right" holds for real lines, not just the grid, and the boats are not linearly separable.

**N2. Sailboat with a cabin (spec, steps 2 and the math section)**
- Start: z = 3(0.55) − 2(0.65) − 0.5 = **−0.15**, p = **0.463** ✓ (σ(−0.15) = 0.4626).
- w₁ = 3.1 → −0.095, 3.2 → −0.04, **3.3 → +0.015**, which `signed` shows as **+0.01** ✓ (the float is 0.01499…). So the flip takes three key presses.
- Without Reset, with w₁ = 3 and b = −0.5, it is already a sailboat once w₂ ≥ −1.769. On the 0.1 grid that is **−1.7 or more** ✓, which is why step 2's Reset setup is needed.

**N3. Step 1 (spec)**
- The Open sailboat has cabin 0, so z = 0.9w₁ + b whatever w₂ is: 2.2 at the start, p = 0.900. It stays a sailboat for every w₂ ✓.
- The line meets the cabin-0 edge at mast −b/w₁ = **0.1667** ✓, independent of w₂, so it turns about that point.

**N4. Checks (page)**
- Check 1, w₂ −2 → −3: Sailboat with a cabin 0.463 → **0.310**; Open sailboat 0.900 → **0.900** ✓.
- Check 2, b −0.5 → 0: flips are Sailboat with a cabin, Boat 7, Boat 12; every probability rises ✓.

**N5. Going deeper (page)**
- Open sailboat p = 0.900; cabin motorboat p = 0.119, so 1 − p = 0.881 ✓.
- Two-boat average log = −0.1160, e^L = 0.8905 = √(0.900 × 0.881) ✓.
- Average log-likelihood over all 12: −0.6162 at the start.

**N6. The maximum-likelihood fit (not on the page; for G2 and G3)**
- The page's own update rule, run to convergence and polished with Newton steps, ends at **(w₁, w₂, b) = (3.252, −0.580, −1.324)**, gradient 3e-17. That is inside the sliders. Average log-likelihood −0.6013.
- **It has one peak.** The Hessian's leading minors at the fit are −6.3e-2, +2.2e-3, −3.6e-5 (negative definite), and ascent from 5 different starts, including the slider corners, ends within 2e-14 of the same point. This backs Week 3's "Week 4's single neuron has only one peak". A finite peak exists because the boats are not separable (N1).
- **It matches only 8 of 12** (so does the nearest slider setting, 3.3, −0.6, −1.3), while a hand setting reaches 9.
- scikit-learn 1.9.1 `LogisticRegression()` (default L2 penalty, C = 1, lbfgs) gives **(0.513, −0.294, −0.111), 7 of 12**. With `C=np.inf` it reproduces (3.252, −0.580, −1.324).

## Problems and caveats

**G1. Week 3's promise and Week 4's Going deeper disagree (route to #65; not a #20 reopen).**
- Week 3 (`week3.html`, What this unlocks): "Week 4 climbs the same kind of number over a neuron's settings. It turns the log-likelihood upside down, calls it the loss, and walks downhill on it. That's the same step as here, and α gets the name learning rate."
- Week 4 Going deeper: "Gradient ascent takes small steps that raise L, as in Week 3", "The positive step size η". Week 4's bridge: "the same uphill climb as Week 3". No "loss", no "learning rate", and the symbol changes from α to η.
- The maths on both pages is right (C9, C10). The words break one term per concept and leave Week 3's promise unkept.
- **Suggested fix**, either one:
  - (a) Keep the ascent formulas and add one line after them: *"Software turns this upside down. It calls −L the loss, also called cross-entropy, and steps downhill on it. That's the same step, and η is called the learning rate."* Then use α instead of η, or say "η, Week 3's α".
  - (b) Soften Week 3's line so it doesn't promise words Week 4 doesn't use.
- (a) is better: −L is exactly what PyTorch's `BCEWithLogitsLoss` (mean reduction) and scikit-learn (no penalty) compute, so the learner meets the real name.
- Going deeper sits outside the #20 lab spec, so this is a polish fix, not a spec reopen.

**G2. Maximum likelihood is not maximum matches (optional caveat, fits the open question).**
- The fit gets 8 of 12; a hand setting gets 9 (N1, N6). Likelihood rewards confident right answers and punishes confident wrong ones; it does not count matches.
- This sits next to the explore-freely question "Can any setting get all 12 boats right? Watch the matches count." and the bridge "A computer finds them…". A learner who finds 9 by hand might expect the computer to find 9 too.
- Suggested Going deeper line: *"The best-likelihood setting for these boats matches 8 of 12, one fewer than the best you can find by hand. Training rewards confident, correct probabilities, not the count."*

**G3. Real tools don't run plain, unpenalised gradient ascent by default (optional caveat).**
- scikit-learn: "Note that regularization is applied by default" (`C=1.0`, `solver='lbfgs'`, a quasi-Newton method). On 12 boats that pulls the weights to (0.51, −0.29, −0.11), 7 matches (N6).
- Deep-learning libraries use (stochastic) gradient descent on the loss, which is the page's step with the sign flipped (Goodfellow §5.9).
- The page's "A computer finds them with the same uphill climb" is fair as a picture. If the reading names real tools, it should not imply their defaults give the plain maximum-likelihood fit.

**G4. "Neuron" (optional, mainly Week 5).**
- The page never claims biology, so nothing is wrong. "Single neuron" means an artificial neuron (Goodfellow ch. 6).
- The sigmoid is the right choice for this neuron, because it is a yes/no output unit (Goodfellow §6.2.2.2). Week 5's hidden neurons will usually use ReLU in real networks (§6.3, §6.3.2). Week 4's unlock line "that output becomes an input to other neurons" is true; Week 5 should not imply real hidden layers use sigmoids.

## Build notes (not spec errors)

- **B1.** The prototype's step 3 doneWhen uses |Δb| ≥ 0.95, while the spec says "1 or more". This is a float tolerance and is fine; keep it in the build.
- **B2.** The spec's flip value "+0.01" depends on the float 0.01499…; if the build changes `signed` or the rounding, it may show +0.02. Either is honest.
- **B3.** Points on the line count as sailboats (z ≥ 0). That is the page's own rule and differs from scikit-learn's `> 0` (C2). No change needed.

## Does the script need reopening?

- **#20 (boat lab): no.** Every number and notice reproduces (N1–N4), and the ideas taught are faithful. B1–B3 are build notes.
- **Polish for #65:** G1 (the loss / learning-rate wording, recommended). G2 and G3 are optional Going deeper lines; G4 is a note for Week 5.

## Sources

- I. Goodfellow, Y. Bengio, A. Courville, *Deep Learning*, MIT Press 2016, https://www.deeplearningbook.org (HTML chapters fetched 2026-12-01): §5.1.2 and §5.2 (test set, generalization error), §5.5 (NLL, cross-entropy, "In software, we often phrase both as minimizing a cost function"), §5.7.1 (logistic regression, eq. 5.81, "minimizing the negative log-likelihood using gradient descent"), §5.9 (SGD), ch. 6 intro ("loosely inspired by neuroscience"), §6.2.1.1 (networks trained by NLL), §6.2.2.2 (sigmoid output units, logit), §6.3 and §6.3.2 (ReLU default; sigmoid hidden units "now discouraged").
- scikit-learn 1.9 documentation: `sklearn.linear_model.LogisticRegression` (defaults `C=1.0`, `solver='lbfgs'`, "regularization is applied by default"), user guide §1.1.11.1 (binary cost function, eq. 1), `recall_score`, `precision_score`, model evaluation §balanced accuracy (specificity). Source: `sklearn/linear_model/_base.py` (`predict` uses `scores > 0`).
- PyTorch: `BCEWithLogitsLoss` docstring in `torch/nn/modules/loss.py` on `main` (lₙ = −wₙ[yₙ log σ(xₙ) + (1−yₙ) log(1−σ(xₙ))], default `reduction='mean'`). The rendered docs page returned a stub, so the source docstring was read instead.

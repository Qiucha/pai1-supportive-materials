# Week 5 faithfulness: do the examples match real networks and input-changing attacks?

Answers [#77](https://github.com/Qiucha/pai1-supportive-materials/issues/77) (map [#75](https://github.com/Qiucha/pai1-supportive-materials/issues/75)), in the same shape as the Week 4 audit ([#64](https://github.com/Qiucha/pai1-supportive-materials/issues/64)).

**Sources checked**
- `lessons/week5.html`, `lessons/week5.js` and `lessons/week5-weights.js` on `self-guided` at `9cc168b`. This is the pre-spec page; the [#21](https://github.com/Qiucha/pai1-supportive-materials/issues/21) spec is not written yet.
- `lessons/week4.html` on `self-guided` for the bridge, and the Going deeper text removed from Week 4 in `2cf3e29` ("Test on boats that did not guide fitting"), which #21's hand-off names as the starting point for training and testing.
- Primary sources listed at the end: Goodfellow, Shlens & Szegedy 2015 (FGSM), Szegedy et al. 2014, Papernot et al. 2016 (JSMA), Su, Vargas & Sakurai 2019 (one-pixel attack), and Goodfellow, Bengio & Courville, *Deep Learning* (2016).

**How the numbers were checked:** [`research/week5-verify.js`](week5-verify.js). It loads the shipped weights and cuts the `Attack` module out of `week5.js` as text, so it runs the page's own `forward`, `tryEvery`, `chaseNeuron`, `gradient` and `pixelsToFool` unchanged. Run `node research/week5-verify.js` for the lab numbers. Pass a folder holding the uncompressed MNIST idx files (from `https://ossci-datasets.s3.amazonaws.com/mnist/`) as the first argument to also measure accuracy on the 10,000 test digits and 60,000 training digits.

## Verdict

1. **The network and the maths are right.** It is a real (small) multilayer perceptron: 784 inputs, 4 sigmoid hidden neurons, 1 sigmoid output. Each neuron is exactly Week 4's neuron. The forward pass, the chain-rule gradient and the "same signs and ranking for p and log p" claim all hold; the page's gradient matches finite differences to 1.3e-10.
2. **The weights file's 95.69% reproduces exactly** on the MNIST test set, binarised at > 127 as the page says. Training-set accuracy is 95.86%, so the network does not overfit. All six sample 3s are MNIST *test* digits, so the network never trained on them.
3. **"A few pixels flips the answer" holds, with one honest caveat.** The page's rankings need 6 to 28 added pixels (0.8–3.6% of 784). That is the same scale as the real few-pixel attack on MNIST, JSMA (4.02% on average). But the added pixels are ink strokes a person can see, not the invisible noise of FGSM. Whether the result "still looks like a 3" is a real question, and the page is right to leave it to the learner.
4. **The three stage-2 strategies are described faithfully, and every count the page computes is correct.** "Follow the gradient" is a one-shot cousin of JSMA; "Try every pixel" is a query-only search; "Chase the loudest disagreeing neuron" is a teaching device, not a published attack. On 5 of 6 samples "try every pixel" needs the fewest pixels; "chase the neuron" always needs the most. Real attacks re-rank after each change; doing so roughly halves the counts.
5. **Needs fixing or a caveat:** the line "In Week 4 you rated the features by hand" (G1); Week 5 never says that training is Week 4's climb (G2); real hidden neurons usually use ReLU, not the sigmoid (G3); accuracy needs its base rate (G4); and the attack is not caused by overfitting (G5).

## Claims, one by one

| # | Claim | Where | Holds? | Basis |
|---|---|---|---|---|
| C1 | "This multilayer perceptron has 784 pixel inputs, four hidden neurons, and one output neuron. Each neuron multiplies its inputs by its weights, adds a bias, then applies the sigmoid function." | reading | **Holds** | `W1` is 4×784, `b1` 4, `w2` 4, `b2` 1. A feedforward network of layers of such units is an MLP (Goodfellow ch. 6). Each unit is z = w·x + b, σ(z), as in Week 4. |
| C2 | Inputs are 28×28 binary pixels, "Dark 0, ink 1", "Pixels above 127 count as ink" | reading, credit | **Holds** | The six samples match MNIST test images 30, 32, 51, 68, 87 and 90 exactly after thresholding at > 127, and the 95.69% accuracy reproduces with that rule (N1). |
| C3 | "In Week 4 you rated the features by hand; here the network learned its own." | reading | **Wrong** | In Week 4 a person rated the features (mast, cabin); the learner set the weights and bias. See G1. |
| C4 | Hidden activations "describe internal responses, not calibrated class probabilities"; a higher hidden activation can lower p when its output weight is negative | reading | **Holds** | `w2` = (+4.33, +4.07, −4.33, −3.33); h3 and h4 vote against "3". Nothing trains the hidden units to be probabilities of anything. |
| C5 | Heatmaps show each hidden neuron's input weights; "The learned patterns are speckled. These neurons do not isolate clean handwriting strokes." | reading | **Holds** | 659 of 3,136 weights are exactly 0 (border pixels that are never ink); the rest are mixed in sign. Szegedy et al. 2014 found single units are no more meaningful than random combinations of units, which supports not over-reading them. |
| C6 | p = σ(b_out + Σ vᵢhᵢ), hᵢ = σ(bᵢ + Σ wᵢⱼxⱼ); fooled when p < 0.5, "yes" at exactly 0.5 | math, lab | **Holds** | Matches `forward` and `fooled`. Same tie rule as Week 4 (p ≥ 0.5 means yes). |
| C7 | ∂p/∂xⱼ = p(1−p) Σ vᵢhᵢ(1−hᵢ)wᵢⱼ and ∂log p/∂xⱼ = (1−p) Σ vᵢhᵢ(1−hᵢ)wᵢⱼ; same signs and rankings | math | **Holds** | Chain rule. `gradient()` computes exactly the second line; central differences agree to 1.3e-10 (N3). 1/p > 0 is the same for every pixel, so the ranking is identical. |
| C8 | "A derivative describes a small brightness change … The linear approximation can miss that flip's effect" | math | **Holds** | On sample 1, the top-ranked pixels' predicted change in log p is about −2.2e-4; the real 0 → 1 flip gives about −4.7e-4, roughly twice as big (N3). Same sign, wrong size. |
| C9 | The gradient costs "one forward pass and one backward pass" | lab, check 2 | **Holds** | Back-propagation's cost "is of the same order as the number of computations for the forward propagation" (Goodfellow §6.5). FGSM: "the required gradient can be computed efficiently using backpropagation." |
| C10 | Try every pixel costs one forward pass per dark pixel; chasing a neuron costs 0 passes | lab, check 2 | **Holds** | 684, 684, 635, 630, 679, 684 dark pixels on samples 1–6 (N2). The neuron ranking reads `W1` only. |
| C11 | "Fewest ranking passes need not mean fewest added pixels. Results can change with the starting image." | lab | **Holds** | Neuron chase is cheapest to rank and always needs the most pixels; try-every is dearest and usually needs the fewest; the gradient wins on sample 3 (N2). |
| C12 | An adversarial example is "an input someone changes to make a model disagree with a person's judgment. A changed model label alone does not prove that the edited digit still looks like a 3." | hook | **Holds, slightly broader than the papers** | The papers add "small" and "intentionally worst-case": "inputs formed by applying small but intentionally worst-case perturbations … the model outputting an incorrect answer with high confidence" (Goodfellow et al. 2015); "a human observer cannot tell the difference" (Goodfellow §7.13). The page's own caveat is the right one; see G6. |
| C13 | "Can you add a few pixels … so … the model says it isn't [a 3]?" | hook | **Holds** | 6–28 pixels with the page's rankings, 5–11 when re-ranked after each pixel (N2). One pixel is never enough here: the best single pixel leaves p ≥ 0.92 on every sample (N4). |
| C14 | Training changes weights and biases with the input fixed; attacking changes pixels with weights fixed | Going deeper | **Holds** | This is the FGSM framing: the same cost J(θ, x, y) used to train, differentiated with respect to x instead of θ (Goodfellow et al. 2015 §4). See G2 for the link to Week 4. |
| C15 | Add ink where the derivative is negative; remove ink where it is positive; "Both rules use a local approximation" | Going deeper | **Holds** | First-order Taylor reasoning. JSMA uses the same idea with a two-pixel saliency rule. |
| C16 | With partial brightness, try-every needs a step size; neuron chase still works from the signed weights; keep values in [0, 1] | Going deeper | **Holds** | FGSM's ε is exactly such a step size, and attacks clip to the valid pixel range. |
| C17 | Try-every tests single additions, not combinations; C(dark, 20) for the selected 3 | Going deeper | **Holds** | C(684, 20) ≈ 1.56 × 10³⁸ for sample 1; BigInt arithmetic checked (N2). |
| C18 | "Reranking after every edit can change the next choice … Our comparison ranks once at the starting image." | Going deeper | **Holds; real attacks re-rank** | JSMA's saliency map "is constructed and updated between each iteration … using the DNN's forward derivative" (Papernot et al. §IV.A). Re-ranking cuts try-every from 16 to 8 pixels and the gradient from 18 to 10 on sample 1 (N2). |
| C19 | Weights file: "weight decay 0.0003, seed 0, 95.69% held-out accuracy. Trained on binarized MNIST" | weights comment | **Accuracy holds; training details unverifiable** | 95.69% reproduces exactly on the 10,000 test digits (N1). No training script is in the repo, so the decay, seed, and whether the test set was used to choose them cannot be checked. See G4. |
| C20 | MNIST credit and CC BY-SA 3.0 | credit | **Not re-checked** | Out of scope for faithfulness; the attribution names the right authors. |

## The numbers (from `week5-verify.js`)

**N1. The network on real MNIST**

| Set | Digits | Accuracy | Always-"no" accuracy | Recall on 3s | Precision | Average log-likelihood |
|---|---|---|---|---|---|---|
| Test | 10,000 | **95.69%** | 89.90% | 0.973 | 0.709 | −0.134 |
| Train | 60,000 | 95.86% | 89.78% | 0.980 | 0.718 | −0.126 |

- The train–test gap is 0.17 points: **no meaningful overfitting.** With only four hidden neurons, the model's limit is capacity, not memorising.
- The model says "3" too easily: about 29% of its "yes" answers are other digits. Accuracy is only 5.8 points above always answering "no", because only about 1 digit in 10 is a 3.
- The six samples are test images 30, 32, 51, 68, 87, 90. **The lab's 3s are new to the network**, which is a true sentence the spec can use.

**N2. The stage-2 counts** (pixels added until p < 0.5; the page ranks once at the start)

| Sample | Ink | Start p | Try every | Neuron chase (h3) | Gradient | Re-ranked: every / gradient |
|---|---|---|---|---|---|---|
| 1 | 100 | 0.999697 | 16 | 28 | 18 | 8 / 10 |
| 2 | 100 | 0.998650 | 6 | 24 | 10 | 5 / 6 |
| 3 | 149 | 0.999828 | 13 | 35 | **9** | 9 / 9 |
| 4 | 154 | 0.999366 | 19 | 33 | 21 | 9 / 10 |
| 5 | 105 | 0.976754 | 8 | 29 | 16 | 6 / 6 |
| 6 | 100 | 0.999359 | 25 | 34 | 28 | 11 / 12 |

- The loudest disagreer is h3 (output weight −4.330; h4 is −3.331). Every strategy fools the network on every sample.
- Ranking passes: 684 / 684 / 635 / 630 / 679 / 684 forward passes for try-every; 0 for neuron chase; 1 + 1 for the gradient.
- For check 2 and the stage-2 prediction, the honest answer to "fewest pixels" is "usually try every pixel, sometimes the gradient, never the neuron chase". The spec should not promise a single winner.

**N3. Gradient check (sample 1)**
- Analytic ∂log p/∂xⱼ vs central differences on a relaxed pixel: max error 1.3e-10 over 112 pixels.
- Top five gradient pixels: predicted change in log p −2.29e-4 … −1.91e-4; actual change from a full flip −4.71e-4 … −3.75e-4. The linear estimate gets the sign right and the size about half.

**N4. One pixel is not enough here.** The best single added pixel leaves p at 0.9992, 0.9951, 0.9996, 0.9980, 0.9234, 0.9980 on samples 1–6.

**N5. Where the pixels go.** On sample 1, try-every and the gradient both add short horizontal strokes on the open left side of the 3, above the middle bar and across the lower bowl. That is visible ink that starts to close the 3's left side. The neuron chase scatters pixels into the corners and the left margin.

## How this compares with real attacks

| | This lab | FGSM (Goodfellow et al. 2015) | JSMA (Papernot et al. 2016) | One-pixel (Su et al. 2019) |
|---|---|---|---|---|
| What changes | add ink to a few binary pixels (0 → 1) | every pixel moves by at most ε: η = ε·sign(∇ₓJ) | a few pixels, raised to full intensity, two at a time | 1 pixel of a colour image, any value |
| Budget | count of pixels (L0) | max change per pixel (L∞), e.g. ε = 0.25 on MNIST | ≤ 14.5% of pixels; 4.02% on average | 1 pixel |
| How it ranks | once at the start: by single-pixel tests, one neuron's weights, or the gradient | one gradient, one step | gradient-based saliency map, recomputed every iteration | black-box search (differential evolution), no gradient |
| Model | 4-hidden-unit sigmoid MLP, "3 or not" | shallow softmax, maxout nets, GoogLeNet | LeNet, 10 classes, targeted | CIFAR-10 and ImageNet CNNs |
| Result | 6–28 pixels flip "3" to "not 3" | MNIST error 99.9% (softmax), 89.4% (maxout) at ε = 0.25 | 97.1% of targets reached | 67.97% of CIFAR-10 test images moved to at least one target class |
| Visible to a person? | yes, as added strokes | no ("imperceptibly small vector" on ImageNet) | humans still classed 90% correctly below 14.29% distortion | a single visible pixel on a 32×32 image |

So the lab's "follow the gradient" is a fair one-shot, binary version of what JSMA does, and its pixel counts are realistic for an L0 attack on MNIST. The lab does not show FGSM's version, where every pixel changes by an invisible amount. Going deeper's "Brightness can take any value between zero and one" paragraph is the natural place to say so (G6).

## Problems and caveats

**G1. "In Week 4 you rated the features by hand" is wrong (already flagged in #21's hand-off).**
- In Week 4 a person rated each boat's two features; the learner set the **weights and bias** by hand. Week 4's fixed terms are features, ratings, weights and bias, and score (z).
- Suggested line: *"In Week 4 a person rated two features of each boat, and we set the weights and bias by hand. Here a computer set all the weights and biases from labeled digits, and the hidden neurons respond to patterns of pixels that no one chose."*
- Avoid saying the hidden neurons "learned their own features" without care: C5 shows the patterns are speckled, not clean strokes.

**G2. The bridge from Week 4 is half-built.**
- What lines up: Week 4 ends with "four neurons like this one read the pixels … and a fifth neuron combines what they found". Week 5 has exactly that, and every neuron is Week 4's z = w·x + b, p = σ(z). Both pages say yes at p ≥ 0.5.
- What's missing: Week 4's Going deeper says a computer sets weights by climbing the log-likelihood with step α, and that software calls −L the loss and α the learning rate. Week 5 says only "Training changes weights and biases to improve predictions on labeled examples." It never says that this is the same climb.
- What would make it line up, all true:
  - Training a network is Week 4's climb, applied to every weight and bias at once. The chain rule (the same one in Week 5's math section) carries the slope back through the hidden neurons; software calls this back-propagation (Goodfellow §6.5).
  - Week 5's attack uses the same log p. Training climbs log p of the right label by changing weights. The attack goes downhill on log P(is 3) by changing pixels. FGSM is defined exactly this way: the gradient of the training cost J(θ, x, y) with respect to x.
  - The score: Week 5's maths never names z. Keeping Week 4's term, "the score inside each sigmoid", would keep one term per concept.
- Week 4 also promises "they can draw bends". That is true of a hidden layer (universal approximation, Goodfellow §6.4.1), but Week 5 never shows a bend. Either Week 5 says one line about it or Week 4's promise is softened. This is a #78 decision.

**G3. Sigmoid hidden neurons are a teaching choice, not today's practice.**
- "Rectified linear units are an excellent default choice of hidden unit"; sigmoid hidden units' "use as hidden units in feedforward networks is now discouraged" (Goodfellow §6.3, §6.3.2). The sigmoid output is still standard for a yes/no answer.
- The choice is sound for this course: it keeps every neuron identical to Week 4's. One sentence is enough: *"Most networks today use a simpler curve in the hidden neurons, but we keep Week 4's sigmoid so every neuron works the same way."*
- Likewise, real digit classifiers usually answer "which of 10 digits?", not "is it a 3?". The page already says "is it a 3?"; it should not imply that this is how MNIST classifiers usually look.

**G4. Accuracy needs its base rate, and the training details can't be checked.**
- If #21 shows 95.69% anywhere, it should add that answering "no" to everything scores about 90%, because only 1 digit in 10 is a 3. Otherwise 95.69% sounds stronger than it is.
- The comment says "held-out". The repo has no training script, so we cannot see whether the weight decay (0.0003) or the seed was chosen by looking at the test set. If it was, the test number is slightly optimistic (Goodfellow §5.3.1: "the test examples are not used in any way to make choices about the model, including its hyperparameters"). Worth one line in the build notes, not in the page.

**G5. Adversarial examples are not overfitting.**
- This network fits training and test digits almost equally well (N1) and is still fooled by 6–28 pixels. Goodfellow et al. 2015: "Early attempts at explaining this phenomenon focused on nonlinearity and overfitting. We argue instead that the primary cause … is their linear nature."
- Since Week 5 introduces overfitting, the page must not suggest that the attack works because the network overfit, or that good test accuracy means the network is hard to fool. Both would be false. The contrast is worth a sentence: *"This network does almost as well on new digits as on the ones it trained on. A few chosen pixels still fool it. Doing well on new examples is not the same as being hard to fool."*

**G6. "Still looks like a 3" deserves its caveat, and the invisible kind of attack deserves a line.**
- In this lab the added pixels are visible strokes (N5). The published few-pixel MNIST attack (JSMA) also adds visible ink, and its authors ran a human study: below 14.29% distortion, people still identified the original digit about 90% of the time. The page's counts (≤ 3.6%) sit well under that, but the learner's own judgment is still the test. The hook's caveat is right; keep it.
- JSMA's paper also shows that adding ink to a blank image can draw a recognisable target digit (its Fig. 9). Adding ink can make a different digit, not just fool the model; that is why the "you judge" step matters.
- The best-known attacks change every pixel by an amount too small to see (FGSM; Szegedy et al.'s "imperceptible perturbation"). The lab cannot show this with binary pixels. Going deeper can name it in one line next to the partial-brightness paragraph.

**G7. Training, testing and overfitting: what a faithful plain-words account needs** (for #21 and #78).

Required, in plain words:
- **Training:** the computer adjusts weights and biases to make the known labels of the training digits more probable (Week 4's climb). Here: 60,000 labeled MNIST digits.
- **Testing:** measure the trained network on labeled digits it never adjusted itself on. Here: 10,000 test digits, 95.69% right. The six lab samples come from those test digits.
- **Overfitting:** the network does much better on its training examples than on new ones. Goodfellow §5.2 names two goals: make the training error small, and make the gap between training and test error small. Underfitting is failing the first; overfitting is failing the second.
- **Why the test digits must stay untouched:** if we use them to make choices, they stop measuring new-digit performance. Choices use a separate validation set taken from the training data (Goodfellow §5.3.1). This can stay in Going deeper.
- **The assumption behind testing:** test digits come from the same source as training digits (the i.i.d. assumptions, Goodfellow §5.2). Adversarial digits break this assumption on purpose, which ties the two halves of the week together.

Facts the page can state honestly about *this* network: train 95.86%, test 95.69%, a gap of under 0.2 points, so it does not overfit; 4 hidden neurons are few, so if anything it underfits.

Things to avoid:
- Saying the lab shows overfitting. It doesn't; nothing in the lab trains.
- Using "training" for the attack. The attack changes inputs with the weights fixed (C14).
- Week 4's removed text ("A strong training result and a poor test result can reveal overfitting") is correct and can be reused, but with Week 5's real numbers in place of the boats.
- Weight decay (the comment's 0.0003) is a way to discourage overfitting (Goodfellow §5.2.2). Only worth naming if the spec wants it; it is a new term.

## What the #21 spec must take into account

1. **No single winning strategy.** Try-every wins on 5 of 6 samples by pixels; the gradient wins on sample 3; neuron chase always loses on pixels but costs 0 passes to rank. Any guide step, prediction chips or notice must allow for this, and should use the per-sample counts in N2 if it quotes numbers.
2. **The two questions differ.** Today's stage-2 prediction asks about fewest *pixels*; check 2 asks about fewest *ranking passes*. Both answers are correct as computed, but they have different winners (pixels: usually try-every; passes: neuron chase). The spec should name which one each step asks.
3. **"Ranks once" is a simplification.** Real attacks such as JSMA re-rank after every change, and doing so roughly halves the counts (N2). The existing Going deeper paragraph covers it; a number would make it concrete.
4. **Keep the "you judge" caveat** in the hook and wherever the guide says "fooled". "Fooled" in the lab means p < 0.5 only.
5. **Fix G1, add G2's bridge, and place G5 and G7** wherever #78 decides training, testing and overfitting go.
6. **If the spec quotes accuracy, quote the base rate too** (G4).

## Build notes (not spec errors)

- **B1.** The tradeoff sentence after all three runs, "Compare those pixel counts with the ranking costs above", is right for all six samples.
- **B2.** The reading's "Each neuron multiplies its inputs by its weights" is true, but `forward` skips zero pixels for speed. The two are equivalent because 0 × w = 0.
- **B3.** Sample 5 starts at p = 0.977, well below the others (≥ 0.9987). It is the easiest to fool and the only one where a single pixel moves p visibly (0.923). It may make a good guide example.
- **B4.** The weights are rounded to 4 decimals. All numbers above are computed from the rounded weights the page ships, and 95.69% still reproduces.

## Sources

- I. J. Goodfellow, J. Shlens, C. Szegedy, "Explaining and Harnessing Adversarial Examples", ICLR 2015, https://arxiv.org/abs/1412.6572 (abstract; §3 linear explanation, "many infinitesimal changes to the input that add up to one large change to the output"; §4 η = ε sign(∇ₓJ(θ, x, y)), "the required gradient can be computed efficiently using backpropagation", MNIST error 99.9% / 89.4% at ε = 0.25).
- C. Szegedy et al., "Intriguing properties of neural networks", ICLR 2014, https://arxiv.org/abs/1312.6199 (individual units vs random combinations; "imperceptible perturbation").
- N. Papernot, P. McDaniel, S. Jha, M. Fredrikson, Z. B. Celik, A. Swami, "The Limitations of Deep Learning in Adversarial Settings", IEEE EuroS&P 2016, https://arxiv.org/abs/1511.07528 (forward derivative and saliency maps; map "updated between each iteration"; LeNet on MNIST; Υ = 14.5%, θ = +1; 97.1% success, 4.02% of features on average; 349-person human study, 90% correct below 14.29% distortion; Fig. 9 digits drawn from a blank input).
- J. Su, D. V. Vargas, K. Sakurai, "One pixel attack for fooling deep neural networks", IEEE Trans. Evolutionary Computation 23(5), 2019, https://arxiv.org/abs/1710.08864 (differential evolution, black-box; 67.97% of Kaggle CIFAR-10 test images and 16.04% of ImageNet test images to at least one target class).
- I. Goodfellow, Y. Bengio, A. Courville, *Deep Learning*, MIT Press 2016, https://www.deeplearningbook.org (HTML chapters fetched 2026-12-02): §5.2 (generalization/test error, i.i.d. assumptions, "Make the training error small. Make the gap between training and test error small", underfitting and overfitting), §5.2.2 (weight decay), §5.3.1 (validation set built from training data; test examples not used to make choices), ch. 6 intro (MLPs), §6.3 and §6.3.2 (ReLU default; sigmoid hidden units "now discouraged"), §6.4.1 (universal approximation), §6.5 (back-propagation cost "of the same order" as forward propagation), §7.13 (adversarial examples, "a human observer cannot tell the difference", "excessive linearity").
- Y. LeCun, C. Cortes, C. J. C. Burges, MNIST database; idx files from the PyTorch mirror `https://ossci-datasets.s3.amazonaws.com/mnist/` (used only to re-measure accuracy and find the samples).

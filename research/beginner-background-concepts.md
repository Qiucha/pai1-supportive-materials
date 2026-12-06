# Which concepts does each week assume but not define?

Research for [Which concepts does each week assume but not define?](https://github.com/Qiucha/pai1-supportive-materials/issues/100) (map: [Wayfinder: point beginners to resources for the background each week assumes](https://github.com/Qiucha/pai1-supportive-materials/issues/99)).

What was checked: `index.html` and `lessons/week1.html` … `lessons/week6.html` on `origin/self-guided` at `8a2e69e`, all visible text including lab info tips, The math, the checks, Going deeper and the unlock footers. Guide strings in the lab scripts were scanned and add no new concepts. `GLOSSARY.md` defines site terms (lab, guide, step…), not course concepts.

Learner assumed: can do arithmetic, has no definitions for probability, AI, or the math the weeks lean on. General algebra (powers, square roots, the equation of a line, the distance formula) is skipped, as the ticket asks.

Status key:
- **Undefined**: used with no explanation.
- **Half-defined**: named, or described in a clause, but a learner without the idea can't follow the step that uses it.

Concepts a week defines well on its own (for example Bernoulli and Binomial in Week 2, gradient ascent and step size in Week 3, the neuron and the sigmoid in Week 4, calibration in Week 6) are left out.

## Summary

- **Every week assumes a reader knows what a probability is.** Week 1 says the next-token probabilities "add up to one" and starts computing; no page says what the number measures.
- **The math concepts cluster in Weeks 3–5**: logarithms, the number e, derivatives, partial derivatives, the chain rule. Week 3 is the first page that needs any calculus, and it needs most of it at once.
- **The statistics concepts cluster in Weeks 2 and 6**: expected value, sample versus population, confidence intervals, standard error, and the p-value. Week 6's p-value (about 0.12) rests on the normal distribution, which no week names.
- **"Model" means two things and neither is defined in general**: a probability model (Week 2: "A Binomial model counts…") and a trained AI model (Weeks 1, 3, 4, 5, 6). The hub uses both in its first line.
- **Five concepts are better defined in the lesson than linked out** (see the last section): what a probability is, expected value with linearity of expectation, Σ and ∏ notation, what a logarithm is, and the normal approximation behind Week 6's p-value.

## Hub (`index.html`)

The hub names concepts its weeks explain later: "probability model", "parameters", "network", "token", "neuron", "weights and bias". It doesn't need to define them, since the beginner path tells learners to take the weeks in order. It already tells beginners to "use introductory resources on probability and AI alongside them" (Choose a lesson), which is the sentence this map will link from.

## Week 1 · Chance

| Concept | Status | Where | Search keywords |
|---|---|---|---|
| What a probability is (a number from 0 to 1; the shares of all outcomes add to 1) | Undefined | Hook ("A language model gives every possible next token a probability"); A rule for the next token | `what is probability` · `probability intuition introduction` |
| Language model, next-token prediction | Half-defined (token is defined; the model isn't) | Hook; How do real text models differ? (Going deeper) | `how language models predict words` · `next token prediction explained` |
| Drawing at random using given probabilities (weighted random choice) | Half-defined | A rule for the next token ("Sample picks the next token at random, using those probabilities") | `weighted random sampling explained` · `random sampling probability intuition` |
| Outcomes, events, sample space | Half-defined (events via the die; "sample space S" appears once, unexplained) | Count the faces that remain; What if the given event has probability zero? (Going deeper) | `sample space and events` · `probability outcomes events intro` |
| Product notation ∏ and indexed variables t₁ … tₙ | Undefined | How do real text models differ? (Going deeper) | `product notation pi explained` · `sigma and pi notation` |
| Softmax and temperature (scores turned into probabilities) | Half-defined ("The model turns the scores into probabilities"; softmax unnamed) | How do real text models differ? (Going deeper) | `softmax temperature language model` · `LLM temperature explained` |
| Top-k and top-p sampling | Half-defined (one sentence) | How do real text models differ? (Going deeper) | `top-k top-p sampling` |
| Expected value (expected count 20 × 0.375 = 7.5) | Half-defined ("an average across repeated batches") | Return to Sample 20 (Going deeper) | `expected value intuition` · `expected value probability explained` |

## Week 2 · Models

| Concept | Status | Where | Search keywords |
|---|---|---|---|
| Probability distribution and the `~` notation ("Y ∼ Ber(p)") | Undefined (the "~" is never read aloud) | Count even rolls (model outlines); The math: One roll and a count | `probability distribution explained` · `discrete random variable distribution` |
| Combinations "n choose k" and factorial n! | Half-defined (the formula is given; n! isn't explained) | The math: One roll and a count | `combinations n choose k` · `factorial explained` |
| Independence of random variables (Week 1 defines it for events only) | Half-defined | One outcome, then a count ("independent trials"); The math: A count and a hidden rate ("We assume H and S are independent") | `independent random variables intuition` |
| Expected value E[·] and linearity of expectation | Half-defined (E[A] = 4(0.45) + pₛ uses E[Bin(n, p)] = np without saying so; "Linearity of expectation" is named only) | The math: A count and a hidden rate | `linearity of expectation` · `expected value binomial np` |
| Splitting into cases (law of total probability) | Half-defined (done in words, not named) | The math: A count and a hidden rate ("A total of k has two possible causes") | `law of total probability` |
| Model parameter, fitting a model to data | Half-defined | Fit the hidden yes rate; What this unlocks ("parameter value fit the data") | `statistical model parameters explained` · `fitting a model to data` |
| Sample versus population; estimate; sampling variation | Half-defined | Predict, then reveal 3 ("A finite sample estimate can differ from the rate that generated it"); Sample variation (Going deeper) | `sample vs population statistics` · `sampling variability explained` |
| Random assignment, comparable groups | Half-defined | Comparable groups (Going deeper) | `random assignment experiments explained` |
| 95% confidence interval | Undefined (one clause: "describes uncertainty in the study estimate") | Sample variation (Going deeper) | `confidence interval explained` · `95 confidence interval intuition` |

## Week 3 · Fitting

| Concept | Status | Where | Search keywords |
|---|---|---|---|
| Likelihood (probability of the data, read as a function of the unknowns) | Half-defined (described in one sentence) | One number to climb | `likelihood vs probability` · `likelihood function intuition` |
| Logarithm (natural log) | Half-defined: two properties are stated (turns products into sums; keeps the highest spot highest), but not what a log is or which base | One number to climb; The math: Combine towers; lab info tip ("It's the log of a probability, so it's negative") | `logarithms intuition` · `natural log explained` · `log rules product to sum` |
| The number e and the exponential function | Undefined | The math: One tower's count (pᵢ = 1/(1 + e^((dᵢ − 32)/4.5))) | `Euler's number e explained` · `exponential function intuition` |
| Σ and ∏ notation | Undefined | The math: Combine towers | `sigma summation notation` · `product notation pi explained` |
| Conditional independence (given the location, towers tell us nothing more) | Half-defined (said in words, not named) | The math: Combine towers | `conditional independence explained` |
| Expected count (np) | Half-defined ("made-up counts that the model expects") | Find the phone… (lab info tip) | `expected value binomial np` |
| Slope as rate of change (derivative) | Half-defined via the terrain; never called a derivative | One number to climb; What a flat arrow does and doesn't tell us | `derivative intuition slope` · `what is a derivative` |
| Gradient as a vector of partial derivatives; ∂ notation | Half-defined (the arrow is explained; ∂ appears unexplained) | What a flat arrow does…; Where the gradient comes from (Going deeper) | `gradient intuition` · `partial derivatives explained` |
| Chain rule | Half-defined (named in a parenthesis) | Where the gradient comes from (Going deeper) | `chain rule intuition` |
| Contour lines and 3D surface plots | Half-defined ("equal-height lines") | Walk a two-peak terrain; Find the phone… (lab info tips) | `how to read contour maps` · `contour plot explained` |
| Model "numbers to set" (parameters of an AI model) | Half-defined ("Real models have millions of numbers to set") | One number to climb (reveal) | `neural network parameters explained` |
| Random seed | Undefined | Why the guess can miss the phone (Going deeper) | `random seed explained` |

## Week 4 · Single neuron

| Concept | Status | Where | Search keywords |
|---|---|---|---|
| Classification, features, labels | Half-defined ("known label" is explained; "classification" and "feature" are used as words) | Two ratings, one score | `classification machine learning intro` · `features and labels machine learning` |
| The number e inside the sigmoid | Undefined (the sigmoid itself is defined well) | The math: Work through the sigmoid and the line | `sigmoid function explained` · `exponential function intuition` |
| Linear separability ("No straight line gets all twelve") | Half-defined | What one neuron can and can't do | `linearly separable data` |
| Σ notation and the average (1/n) Σ | Undefined | Let a computer set the weights and bias (Going deeper) | `sigma summation notation` |
| Log-likelihood of labels as a loss (binary cross-entropy) | Half-defined ("calls −L the loss"; cross-entropy unnamed) | Let a computer set the weights and bias (Going deeper) | `binary cross entropy intuition` · `log loss explained` |
| Training, gradient step, learning rate | Half-defined (update rules given, not derived) | Let a computer set the weights and bias (Going deeper) | `gradient descent intuition` · `learning rate explained` |
| Log-odds (logit), the inverse of the sigmoid | Undefined | The bias and the cut-off do different jobs (Going deeper) | `log odds logit explained` |
| False positives and false negatives; the threshold trade-off | Half-defined (described; terms unnamed) | The bias and the cut-off do different jobs (Going deeper) | `false positives false negatives` · `classification threshold trade-off` |

## Week 5 · Neural network

| Concept | Status | Where | Search keywords |
|---|---|---|---|
| Digital images as pixel grids, grayscale 0–255 | Half-defined (0 = dark, 1 = ink is explained; "above 127" assumes the 0–255 scale) | A network of neurons; MNIST credit under the lab | `how computers store images pixels` · `grayscale pixel values` |
| Training a network on labelled data | Half-defined ("A computer found them with Week 4's climb, using thousands of labelled digits") | A network of neurons | `how neural networks learn` · `neural network training explained` |
| Partial derivatives ∂p/∂xⱼ | Undefined notation | The math: Trace the forward pass and the gradient | `partial derivatives explained` |
| Chain rule through layers; slope of the sigmoid p(1 − p) | Half-defined (the slopes are listed, not shown) | The math: Trace the forward pass and the gradient | `chain rule intuition` · `sigmoid derivative` |
| Derivative of the log (∂ log p = (1/p) ∂p) | Undefined | The math: Trace the forward pass and the gradient | `derivative of natural log` |
| Forward and backward passes (backpropagation) | Half-defined (lab info tip and Going deeper; "backpropagation" unnamed) | Change the input (info tip); Training and attacking (Going deeper) | `backpropagation intuition` · `forward and backward pass` |
| A gradient as a local, small-step guide | Half-defined ("a good guess, not a guarantee") | The math: Trace the forward pass and the gradient | `linear approximation derivative` |
| Counting groups of pixels (n choose k again) | Half-defined | Training and attacking (Going deeper: "every group of 20 dark pixels") | `combinations n choose k` |
| Vanishing gradients | Half-defined (one sentence) | Training and attacking (Going deeper) | `vanishing gradient problem` |

## Week 6 · Breaking and auditing

| Concept | Status | Where | Search keywords |
|---|---|---|---|
| Poisson distribution (e^(−λ) λʲ / j!) | Half-defined (motivated as a Binomial limit; the formula needs e and factorial) | Rare by chance? (info tip); The math: Count models, Crash counts | `Poisson distribution intuition` |
| Log scale on a chart | Half-defined ("each tick is 10⁵ times smaller") | Rare by chance? (info tip) | `log scale explained` |
| Variance and standard deviation (under the standard error) | Undefined | The math: Miss rates and uncertainty | `variance and standard deviation` |
| Standard error of a proportion | Half-defined ("how much a measured rate wobbles"; formula given without reason) | The math: Miss rates and uncertainty; Predict, then reveal 2 | `standard error of proportion` · `standard error explained` |
| Normal distribution and z-scores ("1.9 standard errors from zero") | Undefined: the p ≈ 0.12 comes from a normal approximation the page never mentions | Predict, then reveal 2; Could this be chance? | `normal distribution intuition` · `z score explained` |
| Hypothesis test, null hypothesis, p-value | Half-defined (p-value gets one sentence; "if rain made no difference" stands in for the null) | Could this be chance? | `p-value explained intuition` · `hypothesis testing introduction` |
| 95% confidence interval | Undefined (again, as in Week 2) | Rare by chance? (info tip: "a 95% confidence interval") | `confidence interval explained` |
| Object detector, classifier | Half-defined (YOLOX "draws a box around each pedestrian") | Who gets missed? (info tip); Can stickers fool it? (info tip) | `object detection explained` · `image classifier explained` |
| Model weights known to the attacker (white-box attack) | Half-defined ("the attacker had its weights") | Can stickers fool it? (info tip) | `white box adversarial attack` |
| Floating-point limits (tiny numbers round to 0) | Half-defined | Reading very small probabilities (Going deeper) | `floating point underflow explained` |

## Concepts that repeat across weeks

In first-needed order. Week numbers in bold are where the concept is first needed.

| # | Concept | Weeks | Search keywords |
|---|---|---|---|
| 1 | What a probability is | **1**, 2, 3, 4, 5, 6 | `what is probability` · `probability intuition introduction` |
| 2 | AI model: language models, training, parameters | **1**, 3, 4, 5, 6 | `how AI models learn` · `machine learning explained` |
| 3 | Random sampling and simulation | **1**, 2, 3 | `random sampling probability intuition` |
| 4 | Expected value (and E[Bin] = np) | **1**, 2, 3, 6 | `expected value intuition` · `expected value binomial np` |
| 5 | Independence, extended from events to variables and conditional independence | **1** (events), 2, 3, 6 | `independent random variables intuition` · `conditional independence explained` |
| 6 | Σ and ∏ notation | **1**, 3, 4, 5, 6 | `sigma summation notation` · `product notation pi explained` |
| 7 | Probability distributions and the `~` notation | **2**, 3, 6 | `probability distribution explained` |
| 8 | Combinations and factorial | **2**, 3, 5, 6 | `combinations n choose k` · `factorial explained` |
| 9 | Sample versus population, estimates, sampling variation | **2**, 3, 6 | `sample vs population statistics` |
| 10 | Confidence interval | **2**, 6 | `confidence interval explained` |
| 11 | Logarithm | **3**, 4, 5, 6 | `logarithms intuition` · `natural log explained` |
| 12 | The number e and the exponential function | **3**, 4, 5, 6 | `Euler's number e explained` · `exponential function intuition` |
| 13 | Likelihood and maximum likelihood | **3**, 4, 5 | `likelihood vs probability` · `maximum likelihood estimation intuition` |
| 14 | Derivative as slope | **3**, 4, 5 | `derivative intuition slope` |
| 15 | Partial derivatives and the gradient | **3**, 4, 5 | `partial derivatives explained` · `gradient intuition` |
| 16 | Chain rule | **3**, 5 | `chain rule intuition` |
| 17 | Sigmoid (appears unnamed in Week 3's tower formula; defined in Week 4) | **3**, 4, 5 | `sigmoid function explained` |
| 18 | Classification, labels, thresholds, false positives and negatives | **4**, 5, 6 | `classification machine learning intro` · `false positives false negatives` |

Single-week concepts (softmax and temperature, contour plots, log-odds, backpropagation, Poisson, standard error, normal distribution, p-value) stay in their week's table.

## Better defined in the lesson than linked out

These are concepts a week leans on for its main step, where a sentence or two in the lesson would serve the learner better than a link. They go to the map's Out of scope section; this effort only adds links.

1. **What a probability is (Week 1).** The course's central word. Week 1 states that probabilities add to one but never says what one measures, so the first page assumes the subject it teaches. Hook and "A rule for the next token".
2. **Expected value and linearity of expectation (Weeks 1–2).** Week 2's estimate of the hidden rate (treatment mean minus control mean = pₛ) is the week's result, and it rests on E[·] and linearity, which are only named. The math: A count and a hidden rate.
3. **Σ and ∏ notation (first at Week 1 Going deeper, then Week 3 The math).** Notation specific to the page; a link can't point at the symbol the learner is looking at. A one-line gloss at first use would cover every later week.
4. **What a logarithm is (Week 3).** "Log-likelihood" is the number the whole week climbs. The lesson gives two of its properties but not what it is. One number to climb; The math: Combine towers.
5. **The normal approximation behind Week 6's p-value.** "1.9 standard errors from zero … about 12% of the time" silently uses the bell curve. Without naming it, the learner can't see where 12% comes from. Predict, then reveal 2; Could this be chance?

## Surprises

- **Week 3 is the cliff.** It is the first page with any calculus, and it needs logs, e, slope, partial derivatives and the chain rule at once (the last two in Going deeper). Weeks 1–2 need none of them.
- **The sigmoid appears in Week 3 before it has a name.** The tower formula 1/(1 + e^((d − 32)/4.5)) is a sigmoid of distance; Week 4 introduces the sigmoid without pointing back to it.
- **Week 6's p ≈ 0.12 depends on an unstated normal approximation**, so even a learner who follows the standard-error formula can't reproduce it from the page.
- **"Model" never gets a general definition** even though the hub's first sentence uses it in both its probability and AI senses.

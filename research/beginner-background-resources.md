# Which free, intuition-first resources cover each assumed concept?

Research for [Which free, intuition-first resources cover each assumed concept?](https://github.com/Qiucha/pai1-supportive-materials/issues/101) (map: [Wayfinder: point beginners to resources for the background each week assumes](https://github.com/Qiucha/pai1-supportive-materials/issues/99)).

Input: the concept list in [`research/beginner-background-concepts.md`](https://github.com/Qiucha/pai1-supportive-materials/blob/research/beginner-background-concepts/research/beginner-background-concepts.md) (issue 100). Every concept there is covered, including the five flagged as better defined in-lesson, because this effort only adds links.

How each link was checked (2026-12-06): every URL below returned HTTP 200 and showed its content with no sign-in. YouTube titles, channels and lengths were read from each video page. Khan Academy pages block scripted fetches, so they were opened in a normal browser that was signed in to Khan; that confirms the pages exist, but their no-sign-up status rests on Khan's public free access, not on a signed-out check. 3Blue1Brown, Math is Fun, Seeing Theory and the CS109 reader return 404 for unknown paths, so a 200 from them means the page exists. Lengths are video running times, or rough reading times for text.

"Official course" means Stanford / CS109 / Code in Place material. Only the CS109 course reader qualifies; it is public and needs no course access.

## Summary

- **Recommended spine: two YouTube channels, StatQuest with Josh Starmer and 3Blue1Brown.** StatQuest covers the probability, statistics and classification concepts in short videos (3–24 min) with almost no algebra. 3Blue1Brown covers the calculus (derivative, chain rule, e) and the AI side (neurons, gradient descent, backpropagation, language models, softmax and temperature) with animation rather than calculation. Together they fully cover 14 of the 18 repeating concepts and most single-week ones.
- **Four repeating concepts need a one-off link:** what a probability is (with outcomes, events, sample space), Σ/∏ notation, combinations and factorial, and partial derivatives. Math is Fun and Khan Academy fill these.
- **Week-specific gaps** (top-k/top-p, contour maps, Poisson, random assignment, log scale, random seed, floating-point underflow, object detection, adversarial attacks, vanishing gradients, linear separability) each have a short, verified page, mostly from Google's Machine Learning Crash Course, Khan Academy and Better Explained.
- **No concept is left without a free resource.** Two are weak: **∏ product notation** (only a short reference entry, Mathwords) and **white-box adversarial attacks** (the OpenAI post shows gradient-based attacks but never uses the term "white-box"). Search keywords should carry more weight there.
- **Tone caveat for the hub wording:** some StatQuest video descriptions call topics "not complicated" or "quite simple". That is the source's voice, not ours, but the hub should name the videos by title only and not quote their blurbs.

## Recommended spine

| Source | Author / org | URL | Format | Official course? | Intuition vs calculation |
|---|---|---|---|---|---|
| StatQuest with Josh Starmer | Josh Starmer | <https://www.youtube.com/@statquest> (index: <https://statquest.org/video-index/>); "Statistics Fundamentals" playlist <https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9> | Video, 3–24 min each | No | Intuition first: pictures and step-by-step toy examples, formulas shown only after the idea |
| 3Blue1Brown | Grant Sanderson | <https://www.3blue1brown.com/> ; "Essence of calculus" <https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr> ; "Neural networks" <https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi> | Video (lesson pages on 3blue1brown.com add text), 8–31 min each | No | Strongly intuition-first: animated geometry, very little symbol pushing |

Gap fillers, used only where the spine is thin:

| Source | Author / org | URL | Format | Official course? | Used for |
|---|---|---|---|---|---|
| Math is Fun | Rod Pierce | <https://www.mathsisfun.com/> | Short text pages with pictures | No | Probability basics, Σ, combinations, factorial, e, z-scores |
| Khan Academy | Khan Academy (multivariable articles by Grant Sanderson) | <https://www.khanacademy.org/> | Video and articles; free to view without an account | No | Partial derivatives, gradient, contour maps, Poisson, experiment design |
| Machine Learning Crash Course | Google for Developers | <https://developers.google.com/machine-learning/crash-course> | Text with interactive widgets | No | Thresholds and false positives/negatives, sigmoid and log-odds, vanishing gradients, nonlinear (non-separable) data |
| Seeing Theory | Daniel Kunin et al., Brown University | <https://seeing-theory.brown.edu/> | Interactive visualisations, very short text | No | Optional hands-on companion for probability, expectation, variance, confidence intervals. The site says it is "archived for reference", so it is stable but no longer updated |
| Probability for Computer Scientists (CS109 course reader) | Chris Piech, Stanford | <https://chrispiech.github.io/probabilityForComputerScientists/en/> | Online book | **Yes** (CS109, public, no access needed) | Fallback for law of total probability, `~` notation, log probabilities and underflow, where neutral sources are thin |

## Repeating concepts (in first-needed order)

### 1. What a probability is; outcomes, events, sample space (Week 1 →) — flagged for in-lesson definition

Spine gap: neither channel has a "what is a probability" video.

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Probability](https://www.mathsisfun.com/data/probability.html), Math is Fun | Text, ~5 min | The whole page: probability as a number from 0 (impossible) to 1 (certain), outcomes, events, sample space | No | Intuition: dice and coin pictures, a probability line, one-line fractions |
| [Chance Events](https://seeing-theory.brown.edu/basic-probability/index.html), Seeing Theory, Brown | Interactive, ~5 min | Chapter 1 "Chance Events": flip a (weightable) coin 100 times and watch the share of heads settle | No | Pure intuition, no calculation |
| [Probability: the basics](https://www.khanacademy.org/math/statistics-probability/probability-library/basic-theoretical-probability/a/probability-the-basics), Khan Academy | Article, ~10 min | Probability as a share of equally likely outcomes, with worked examples | No | Mostly intuition; some counting exercises |

Recommend: Math is Fun.

### 2. AI model: language models, training, parameters (Weeks 1, 3–6)

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Large Language Models explained briefly](https://www.youtube.com/watch?v=LPZh9BOjkQs), 3Blue1Brown | Video, 8 min | Next-token prediction, parameters ("weights") set by training, pretraining | No | Pure intuition |
| [But what is a neural network?](https://www.youtube.com/watch?v=aircAruvnKk) and [Gradient descent, how neural networks learn](https://www.youtube.com/watch?v=IHZwWFHWa-w), 3Blue1Brown (Deep learning ch. 1–2) | Video, 19 + 21 min | What a model's weights and biases are; training as lowering a cost over labelled examples | No | Intuition-first; light notation |
| [Large language models](https://developers.google.com/machine-learning/crash-course/llm), Google ML Crash Course | Text, ~20 min | "What is a language model?", tokens, predicting the missing/next token | No | Intuition, some jargon |

Recommend: the 8-minute 3Blue1Brown video for Week 1; chapters 1–2 before Week 4.

### 3. Random sampling and simulation (Weeks 1–3)

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Sampling from a Distribution, Clearly Explained!!!](https://www.youtube.com/watch?v=XLCWeSVzHUU), StatQuest | Video, 4 min | What it means to draw at random using given probabilities, and why we do it | No | Pure intuition |
| [Chance Events](https://seeing-theory.brown.edu/basic-probability/index.html), Seeing Theory | Interactive, ~5 min | Drag the bars to weight the coin, then sample from it | No | Pure intuition |
| [The Main Ideas behind Probability Distributions](https://www.youtube.com/watch?v=oI3hZJqXJuc), StatQuest | Video, 5 min | Distribution as the thing we sample from | No | Intuition |

### 4. Expected value, E[Bin] = np, linearity (Weeks 1–3, 6) — flagged for in-lesson definition

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Expected Values, Main Ideas!!!](https://www.youtube.com/watch?v=KLs_7b7SKi4), StatQuest | Video, 14 min | Expected value as a long-run average, two examples, and the E[·] and Σ notation | No | Intuition-first, light arithmetic |
| [Expectation](https://seeing-theory.brown.edu/basic-probability/index.html), Seeing Theory (Basic Probability, section 2) | Interactive, ~3 min | Roll a die 100 times and watch the running average approach 3.5 | No | Pure intuition |
| [Expectation](https://chrispiech.github.io/probabilityForComputerScientists/en/part2/expectation/), CS109 course reader | Text, ~15 min | Definition, linearity of expectation, examples | **Yes** | More formula-heavy; use only for linearity |

Gap: no neutral, short source found that shows E[Bin(n, p)] = np by intuition; the StatQuest video and keyword `expected value binomial np` cover it.

### 5. Independence; conditional independence (Weeks 1–3, 6)

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Probability: Independent Events](https://www.mathsisfun.com/data/probability-events-independent.html), Math is Fun | Text, ~5 min | Independent events and multiplying their probabilities | No | Intuition, short arithmetic |
| [Independent & dependent probability](https://www.khanacademy.org/math/statistics-probability/probability-library/multiplication-rule-independent/v/independent-events-1), Khan Academy | Video | Independent vs dependent events | No | Intuition with worked examples |
| [Naive Bayes, Clearly Explained!!!](https://www.youtube.com/watch?v=O2L2Uv9pdDA), StatQuest | Video, 15 min | Treating clues as independent once the class is known (conditional independence in practice, not by name) | No | Intuition |

Conditional independence by name: [Bayesian Networks](https://chrispiech.github.io/probabilityForComputerScientists/en/part3/bayesian_networks/) in the CS109 reader (official course, denser). No neutral beginner page found that names it clearly; keyword `conditional independence explained` stays important.

### 6. Σ and ∏ notation (Weeks 1, 3–6) — flagged for in-lesson definition

Spine gap (StatQuest's expected-value video shows Σ in passing).

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Sigma Notation](https://www.mathsisfun.com/algebra/sigma-notation.html), Math is Fun | Text, ~3 min | Reading Σ with a start and end index | No | Intuition, tiny sums |
| [Understanding summation notation](https://www.khanacademy.org/math/ap-calculus-ab/ab-integration-new/ab-6-3/v/sigma-notation-sum), Khan Academy | Video | Reading and expanding Σ | No | Intuition with examples |
| [Product Notation / Capital Pi](https://www.mathwords.com/p/product_notation.htm), Mathwords | Text, ~2 min | ∏ as "Σ but multiply", one worked example | No | Reference style, short |

Weak spot: ∏ has no friendly explainer; Mathwords is the best short page found.

### 7. Probability distributions and the `~` notation (Weeks 2, 3, 6)

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [The Main Ideas behind Probability Distributions](https://www.youtube.com/watch?v=oI3hZJqXJuc), StatQuest | Video, 5 min | What a distribution is | No | Pure intuition |
| [Probability Distributions](https://seeing-theory.brown.edu/probability-distributions/index.html), Seeing Theory | Interactive | Random variables; Bernoulli, Binomial, Poisson, Normal with sliders | No | Intuition; shows the formulas too |
| [Notation Reference](https://chrispiech.github.io/probabilityForComputerScientists/en/intro/notation/), CS109 course reader | Reference table | Reading `X ∼ Ber(p)`, `Bin(n, p)`, E[X], n!, n choose k | **Yes** | Lookup table, no derivations |

Gap: no neutral page found that reads `~` aloud ("is distributed as"); the CS109 table is the clearest.

### 8. Combinations and factorial (Weeks 2, 3, 5, 6)

Spine gap.

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Combinations and Permutations](https://www.mathsisfun.com/combinatorics/combinations-permutations.html), Math is Fun | Text, ~10 min | Order matters vs not, n choose k, with pictures | No | Intuition, some formula work |
| [Factorial Function !](https://www.mathsisfun.com/numbers/factorial.html), Math is Fun | Text, ~3 min | What n! means | No | Intuition |
| [Counting](https://seeing-theory.brown.edu/compound-probability/index.html), Seeing Theory (Compound Probability, section 2) | Interactive | Permutation vs combination with marbles | No | Pure intuition |
| [Counting, permutations, and combinations](https://www.khanacademy.org/math/statistics-probability/counting-permutations-and-combinations), Khan Academy | Video unit | Full unit; longer | No | Exercise-heavy |

### 9. Sample vs population, estimates, sampling variation (Weeks 2, 3, 6)

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Population and Estimated Parameters, Clearly Explained!!!](https://www.youtube.com/watch?v=vikkiwjQqfU), StatQuest | Video, 15 min | Population vs sample, estimated mean and spread | No | Intuition |
| [Point Estimation](https://seeing-theory.brown.edu/frequentist-inference/index.html), Seeing Theory | Interactive | Drop random points to estimate π and watch the estimate wobble | No | Intuition |
| [The Main Ideas of Fitting a Line to Data](https://www.youtube.com/watch?v=PaFPbb66DxQ), StatQuest | Video, 9 min | "Fitting a model to data" and its parameters (Week 2's parameter, fitting) | No | Intuition |

### 10. Confidence interval (Weeks 2, 6)

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Confidence Intervals, Clearly Explained!!!](https://www.youtube.com/watch?v=TqOeMYtOc1w), StatQuest | Video, 7 min | What a 95% interval means, via resampling | No | Intuition |
| [Interval Estimation](https://seeing-theory.brown.edu/frequentist-inference/index.html), Seeing Theory | Interactive | Generate many intervals and see what share contain the truth (default 90%) | No | Intuition |
| [Confidence Intervals](https://www.mathsisfun.com/data/confidence-interval.html), Math is Fun | Text, ~10 min | Meaning and the usual formula | No | Some calculation |

### 11. Logarithm (Weeks 3–6) — flagged for in-lesson definition

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Logs (logarithms), Clearly Explained!!!](https://www.youtube.com/watch?v=VSi0Z04fWj0), StatQuest | Video, 16 min | What a log is and why statistics uses them | No | Intuition |
| [Using Logarithms in the Real World](https://betterexplained.com/articles/using-logs-in-the-real-world/), Kalid Azad, BetterExplained | Text, ~10 min | Logs count multiplications; log charts | No | Intuition, few calculations |
| [Intro to logarithms](https://www.khanacademy.org/math/algebra2/x2ec2f6f830c9fb89:logs/x2ec2f6f830c9fb89:log-intro/v/logarithms), Khan Academy | Video | Log as the inverse of a power | No | Worked examples |
| [Log Probabilities](https://chrispiech.github.io/probabilityForComputerScientists/en/part1/log_probabilities/), CS109 course reader | Text, ~5 min | Log of a probability is negative; products become sums | **Yes** | Intuition, short |

### 12. The number e and the exponential function (Weeks 3–6)

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [What's so special about Euler's number e?](https://www.youtube.com/watch?v=m2MIpDrF7Es), 3Blue1Brown (Essence of calculus ch. 5) | Video, 14 min | What e is and why eˣ is its own slope | No | Intuition; assumes ch. 2 (derivative) |
| [An Intuitive Guide To Exponential Functions & e](https://betterexplained.com/articles/an-intuitive-guide-to-exponential-functions-e/), BetterExplained | Text, ~15 min | e as continuous growth | No | Intuition |
| [e - Euler's number](https://www.mathsisfun.com/numbers/e-eulers-number.html), Math is Fun | Text, ~5 min | What e is, where it comes from | No | Intuition, a little arithmetic |

Companion for natural log: [Demystifying the Natural Logarithm (ln)](https://betterexplained.com/articles/demystifying-the-natural-logarithm-ln/), BetterExplained (text, ~10 min; ln as "time to grow").

### 13. Likelihood and maximum likelihood (Weeks 3–5)

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Maximum Likelihood, clearly explained!!!](https://www.youtube.com/watch?v=XepXtl9YKwc), StatQuest | Video, 6 min | Sliding a curve to make the data most likely | No | Pure intuition |
| [In Statistics, Probability is not Likelihood.](https://www.youtube.com/watch?v=pYxNSUDSFH4), StatQuest | Video, 5 min | Likelihood vs probability (watch after the one above) | No | Intuition |
| [Likelihood](https://seeing-theory.brown.edu/bayesian-inference/index.html), Seeing Theory (Bayesian Inference) | Interactive | Likelihood of data as the parameter changes | No | Intuition, formulas shown |

### 14. Derivative as slope (Weeks 3–5)

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [The paradox of the derivative](https://www.youtube.com/watch?v=9vKqVkMQHKk), 3Blue1Brown (Essence of calculus ch. 2) | Video, 17 min | Derivative as rate of change / slope | No | Intuition |
| [The essence of calculus](https://www.youtube.com/watch?v=WUvTyaaNkzM), 3Blue1Brown (ch. 1) | Video, 17 min | Big-picture motivation (optional) | No | Intuition |
| [Introduction to Derivatives](https://www.mathsisfun.com/calculus/derivatives-introduction.html), Math is Fun | Text, ~10 min | Slope of a curve, step by step | No | Some calculation |

### 15. Partial derivatives and the gradient (Weeks 3–5)

Spine partly covers this: 3Blue1Brown's gradient-descent chapter explains the gradient as "the direction downhill" but never names partial derivatives.

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Introduction to partial derivatives](https://www.khanacademy.org/math/multivariable-calculus/multivariable-derivatives/partial-derivative-and-gradient-articles/a/introduction-to-partial-derivatives), Khan Academy (Grant Sanderson) | Article, ~10 min | What ∂ means: change one input, hold the rest | No | Intuition, some symbols |
| [The gradient vector](https://www.khanacademy.org/math/multivariable-calculus/multivariable-derivatives/partial-derivative-and-gradient-articles/a/the-gradient), Khan Academy | Article, ~10 min | Gradient as the list of partials, pointing uphill | No | Intuition |
| [Gradient descent, how neural networks learn](https://www.youtube.com/watch?v=IHZwWFHWa-w), 3Blue1Brown | Video, 21 min | The gradient as "which way is downhill" | No | Pure intuition |
| [Partial Derivatives](https://www.mathsisfun.com/calculus/derivatives-partial.html), Math is Fun | Text, ~5 min | ∂ notation with short examples | No | Calculation-leaning |

### 16. Chain rule (Weeks 3, 5)

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Visualizing the chain rule and product rule](https://www.youtube.com/watch?v=YG15m2VwSjA), 3Blue1Brown (Essence of calculus ch. 4) | Video, 16 min | Chain rule as nudges passing through | No | Intuition |
| [The Chain Rule, Clearly Explained!!!](https://www.youtube.com/watch?v=wl1myxrtQHQ), StatQuest | Video, 18 min | Chain rule with a data-science example | No | Intuition, some algebra |
| [Backpropagation calculus](https://www.youtube.com/watch?v=tIeHLnjs5U8), 3Blue1Brown (Deep learning ch. 4) | Video, 10 min | Chain rule through a network's layers (Week 5) | No | More notation; after ch. 3 |

### 17. Sigmoid (Weeks 3–5)

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Calculating a probability with the sigmoid function](https://developers.google.com/machine-learning/crash-course/logistic-regression/sigmoid-function), Google ML Crash Course | Text + exercise, ~10 min | Sigmoid squashes any score into 0–1; z = b + w₁x₁ + …; log-odds | No | Intuition, one formula |
| [StatQuest: Logistic Regression](https://www.youtube.com/watch?v=yIYKR4sgzI8), StatQuest | Video, 9 min | The S-shaped curve turning a score into a probability | No | Pure intuition |
| [But what is a neural network?](https://www.youtube.com/watch?v=aircAruvnKk), 3Blue1Brown | Video, 19 min | Sigmoid as the neuron's squishing function | No | Intuition |

### 18. Classification, labels, thresholds, false positives and negatives (Weeks 4–6)

| Resource | Format, length | Covers | Official? | Intuition vs calculation |
|---|---|---|---|---|
| [Thresholds and the confusion matrix](https://developers.google.com/machine-learning/crash-course/classification/thresholding), Google ML Crash Course | Text + threshold slider, ~10 min | Threshold turns a probability into a label; TP/FP/FN/TN; moving the cut-off | No | Intuition, interactive |
| [Machine Learning Fundamentals: The Confusion Matrix](https://www.youtube.com/watch?v=Kdsp6soqA7o), StatQuest | Video, 7 min | False positives and negatives | No | Intuition |
| [ROC and AUC, Clearly Explained!](https://www.youtube.com/watch?v=4jRBRDbJemM), StatQuest | Video, 16 min | Trading false positives for false negatives as the threshold moves | No | Intuition |

## Single-week concepts

| Concept (week) | Candidates (format, length) | Official? | Intuition vs calculation |
|---|---|---|---|
| Softmax and temperature (1) | [Transformers, the tech behind LLMs](https://www.youtube.com/watch?v=wjZofJX0v4M), 3Blue1Brown, Deep learning ch. 5 (video, 27 min; "Softmax" section near the end covers temperature) · [Neural Networks Part 5: ArgMax and SoftMax](https://www.youtube.com/watch?v=KpKog-L9veg), StatQuest (video, 14 min) | No | Both intuition-first |
| Top-k and top-p sampling (1) | [How do temperature, top-k, and top-p sampling differ?](https://sebastianraschka.com/faq/docs/temperature-topk-topp-sampling.html), Sebastian Raschka (text, ~5 min, diagrams and one worked 5-token example) · [Large language models](https://developers.google.com/machine-learning/crash-course/llm), Google ML Crash Course (mentions picking among tokens above a threshold, not by name) | No | Raschka: intuition plus one formula. Only one strong candidate found |
| Law of total probability / splitting into cases (2) | [Law of Total Probability](https://chrispiech.github.io/probabilityForComputerScientists/en/part1/law_total/), CS109 course reader (text, ~10 min) · [Conditional Probabilities, Clearly Explained!!!](https://www.youtube.com/watch?v=_IgyaD7vOOA), StatQuest (video, 11 min; conditional probability, the building block) | CS109 **yes**; StatQuest no | CS109 shows the rule with a picture and formula; no neutral intuition-first source found by name |
| Random assignment, comparable groups (2) | [Introduction to experiment design](https://www.khanacademy.org/math/statistics-probability/designing-studies/experiments-stats-library/v/introduction-to-experiment-design), Khan Academy (video, ~10 min; control vs treatment, why assign at random) | No | Intuition. Only one candidate checked |
| Contour lines and 3D surfaces (3) | [Contour maps](https://www.khanacademy.org/math/multivariable-calculus/thinking-about-multivariable-function/ways-to-represent-multivariable-functions/a/contour-maps), Khan Academy (article, ~10 min) · [Contour maps](https://www.khanacademy.org/math/multivariable-calculus/thinking-about-multivariable-function/visualizing-scalar-valued-functions/v/contour-maps), Khan Academy (video) | No | Intuition (hills and height lines) |
| Random seed (3) | [Using the seed](https://www.uvm.edu/~cbcafier/cs1210/book/12_randomness/seed.html), Clayton Cafiero, University of Vermont CS1210 textbook (text, ~5 min) · [Random seed](https://en.wikipedia.org/wiki/Random_seed), Wikipedia (text, ~3 min) | No | Intuition; Python snippets in UVM page |
| Log-odds (logit) (4) | [Odds and Log(Odds), Clearly Explained!!!](https://www.youtube.com/watch?v=ARfXDSkQf1Y), StatQuest (video, 12 min) · log-odds box on Google's [sigmoid page](https://developers.google.com/machine-learning/crash-course/logistic-regression/sigmoid-function) | No | Intuition |
| Binary cross-entropy / log loss (4) | [Neural Networks Part 6: Cross Entropy](https://www.youtube.com/watch?v=6ArSys5qHAU), StatQuest (video, 10 min) · [Logistic regression: Loss and regularization](https://developers.google.com/machine-learning/crash-course/logistic-regression/loss-regularization), Google ML Crash Course (text, ~10 min) | No | StatQuest intuition; Google shows the formula |
| Training, gradient step, learning rate (4) | [Gradient descent, how neural networks learn](https://www.youtube.com/watch?v=IHZwWFHWa-w), 3Blue1Brown (21 min) · [Gradient Descent, Step-by-Step](https://www.youtube.com/watch?v=sDv4f4s2SB8), StatQuest (24 min) · [Linear regression: Gradient descent](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent), Google ML Crash Course (text) | No | 3Blue1Brown pure intuition; StatQuest step-by-step arithmetic |
| Linear separability (4) | [Neural networks](https://developers.google.com/machine-learning/crash-course/neural-networks), Google ML Crash Course (text, ~10 min; Figure 1 "a linear function cannot cleanly separate" the dots, without the term) · [Linear separability](https://en.wikipedia.org/wiki/Linear_separability), Wikipedia (lead and pictures only) | No | Google intuition; Wikipedia denser below the lead |
| Images as pixel grids, grayscale (5) | [But what is a neural network?](https://www.youtube.com/watch?v=aircAruvnKk), 3Blue1Brown (19 min; 28×28 digit pixels as numbers) · [Image Classification with CNNs](https://www.youtube.com/watch?v=HGwBXDKFk9I), StatQuest (15 min) · [Grayscale](https://en.wikipedia.org/wiki/Grayscale), Wikipedia | No | Intuition. The 0–255 scale is explained clearly by none of these; keyword `grayscale pixel values` stays useful |
| Backpropagation, forward and backward pass (5) | [Backpropagation, intuitively](https://www.youtube.com/watch?v=Ilg3gGewQ5U), 3Blue1Brown, Deep learning ch. 3 (13 min) · [Neural Networks Pt. 2: Backpropagation Main Ideas](https://www.youtube.com/watch?v=IN2XmBhILt4), StatQuest (18 min) | No | Both intuition-first |
| Derivative of log; sigmoid's slope p(1 − p) (5) | Covered in passing by [Backpropagation calculus](https://www.youtube.com/watch?v=tIeHLnjs5U8), 3Blue1Brown (10 min), and [What's so special about e?](https://www.youtube.com/watch?v=m2MIpDrF7Es) (14 min) | No | No short intuition-first page found for these two formulas; rely on keywords |
| Gradient as a local, small-step guide (5) | [The paradox of the derivative](https://www.youtube.com/watch?v=9vKqVkMQHKk), 3Blue1Brown (17 min) · [The gradient vector](https://www.khanacademy.org/math/multivariable-calculus/multivariable-derivatives/partial-derivative-and-gradient-articles/a/the-gradient), Khan Academy | No | Intuition |
| Vanishing gradients (5) | [Neural Networks: Training using backpropagation](https://developers.google.com/machine-learning/crash-course/neural-networks/backpropagation), Google ML Crash Course ("Vanishing Gradients" section, ~3 min) | No | Intuition, no formulas. One candidate |
| Poisson distribution (6) | [Poisson process 1](https://www.khanacademy.org/math/statistics-probability/random-variables-stats-library/poisson-distribution/v/poisson-process-1), Khan Academy (video; Poisson as a limit of Binomial) · [Poisson](https://chrispiech.github.io/probabilityForComputerScientists/en/part2/poisson/), CS109 reader · [Probability Distributions](https://seeing-theory.brown.edu/probability-distributions/index.html), Seeing Theory (Poisson slider) | CS109 **yes** | Khan derives with algebra; Seeing Theory pure intuition |
| Log scale on a chart (6) | [Logarithmic scales](https://data.europa.eu/apps/data-visualisation-guide/logarithmic-scales), data.europa.eu data-visualisation guide (text, ~5 min) · [Using Logarithms in the Real World](https://betterexplained.com/articles/using-logs-in-the-real-world/), BetterExplained ("Logarithmic Graphs" section) | No | Intuition |
| Variance and standard deviation (6) | [Population and Estimated Parameters](https://www.youtube.com/watch?v=vikkiwjQqfU), StatQuest (15 min) · [Standard Deviation and Variance](https://www.mathsisfun.com/data/standard-deviation.html), Math is Fun (text) · [Variance](https://seeing-theory.brown.edu/basic-probability/index.html), Seeing Theory | No | StatQuest and Seeing Theory intuition; Math is Fun some arithmetic |
| Standard error of a proportion (6) | [Standard Deviation vs Standard Error, Clearly Explained!!!](https://www.youtube.com/watch?v=A82brFpdr9g), StatQuest (3 min; standard error of a mean, the same idea) | No | Intuition. No intuition-first source found for the proportion formula specifically |
| Normal distribution and z-scores (6) — flagged for in-lesson definition | [The Normal Distribution, Clearly Explained!!!](https://www.youtube.com/watch?v=rzFX5NWojp0), StatQuest (5 min) · [Standard Normal Distribution](https://www.mathsisfun.com/data/standard-normal-distribution.html), Math is Fun (z-scores, "how many standard deviations from the mean") · [But what is the Central Limit Theorem?](https://www.youtube.com/watch?v=zeJD6dqJ5lo), 3Blue1Brown (31 min, why sums become bell-shaped) | No | StatQuest and 3Blue1Brown intuition; Math is Fun some table lookups |
| Hypothesis test, null hypothesis, p-value (6) | [Hypothesis Testing and The Null Hypothesis](https://www.youtube.com/watch?v=0oc49DyA3hU), StatQuest (15 min) · [p-values: What they are and how to interpret them](https://www.youtube.com/watch?v=vemZtEM63GY), StatQuest (11 min) | No | Intuition |
| Object detector vs classifier (6) | [What Is Object Detection?](https://www.mathworks.com/discovery/object-detection.html), MathWorks (text, ~5 min; vendor page) · [Object detection](https://en.wikipedia.org/wiki/Object_detection), Wikipedia (lead only) | No | Intuition at the top of each; both drift into technique lists. No strong neutral beginner source found |
| Weights known to the attacker (white-box attack) (6) | [Attacking machine learning with adversarial examples](https://openai.com/index/attacking-machine-learning-with-adversarial-examples/), Goodfellow et al., OpenAI (text, ~10 min; panda → gibbon; attacks that use the model's gradients) · [Adversarial machine learning](https://en.wikipedia.org/wiki/Adversarial_machine_learning), Wikipedia (white-box vs black-box section) | No | OpenAI intuition but never says "white-box"; Wikipedia names it but is dense |
| Floating-point limits, underflow (6) | [Log Probabilities](https://chrispiech.github.io/probabilityForComputerScientists/en/part1/log_probabilities/), CS109 reader (tiny probabilities round to 0, so we store logs) · [The Floating-Point Guide](https://floating-point-gui.de/basic/), floating-point-gui.de · [Floating-Point Arithmetic: Issues and Limitations](https://docs.python.org/3/tutorial/floatingpoint.html), Python docs | CS109 **yes** | CS109 is the only one that ties underflow to probabilities; the other two explain rounding, not underflow |

## The five concepts flagged for in-lesson definition

Learners still need a link for these until a future effort edits the lessons:

| Concept | Link |
|---|---|
| What a probability is | [Probability](https://www.mathsisfun.com/data/probability.html), Math is Fun |
| Expected value and linearity | [Expected Values, Main Ideas!!!](https://www.youtube.com/watch?v=KLs_7b7SKi4), StatQuest |
| Σ and ∏ notation | [Sigma Notation](https://www.mathsisfun.com/algebra/sigma-notation.html), Math is Fun + [Product Notation](https://www.mathwords.com/p/product_notation.htm), Mathwords |
| What a logarithm is | [Logs (logarithms), Clearly Explained!!!](https://www.youtube.com/watch?v=VSi0Z04fWj0), StatQuest |
| Normal approximation behind the p-value | [The Normal Distribution, Clearly Explained!!!](https://www.youtube.com/watch?v=rzFX5NWojp0) then [p-values](https://www.youtube.com/watch?v=vemZtEM63GY), StatQuest |

## Weak or missing coverage

- **∏ notation:** only a reference entry (Mathwords).
- **`~` ("is distributed as"):** only the CS109 notation table, which uses it without reading it aloud.
- **E[Bin(n, p)] = np, standard error of a proportion, the sigmoid's slope p(1 − p), derivative of log:** no short intuition-first source names these; the general videos plus search keywords have to carry them.
- **Conditional independence and the law of total probability:** clearest by name in the CS109 reader (official course); no neutral beginner page found.
- **White-box attacks and object detection:** sources exist but either skip the term (OpenAI) or are a vendor page / dense encyclopedia entry.
- **Grayscale 0–255:** no beginner source states the scale clearly.

## Surprises

- **The two spine channels split the course cleanly:** StatQuest maps onto Weeks 1–2 and 6 (probability and statistics), 3Blue1Brown onto Weeks 3–5 (calculus and networks). Week 4's classification sits in both.
- **3Blue1Brown's own gradient-descent chapter never says "partial derivative"**, so the ∂ symbol in Weeks 3 and 5 needs Khan Academy's article, which Grant Sanderson also wrote.
- **Seeing Theory is archived** (its pages say "This site is archived for reference"). It still loads and needs no sign-up, but it may not be fixed if it breaks, so it is a companion, not the spine.
- **Khan Academy blocks scripted fetches**, so an automated dead-link check in the build PR would report Khan links as failures even when they work.

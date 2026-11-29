# Do Week 1's examples match how real models and probability work?

Research for [Do Week 1's examples match how real models and probability work?](https://github.com/Qiucha/pai1-supportive-materials/issues/29) (map: [Wayfinder: polish Week 1 and build its labs on self-guided](https://github.com/Qiucha/pai1-supportive-materials/issues/27)).

What was checked:
- `lessons/week1.html` on `origin/self-guided`, all of it: reading, both labs and their script, the math, the checks, Going deeper and the unlock footer.
- The approved lantern spec ([What is the full spec for the Week 1 lantern lab: layout and guide script?](https://github.com/Qiucha/pai1-supportive-materials/issues/16)).
- The approved count-faces spec ([What is the full spec for the Week 1 count-faces lab: layout and guide script?](https://github.com/Qiucha/pai1-supportive-materials/issues/17)).
- [Week 1: say "given event" instead of "evidence" in the lesson text](https://github.com/Qiucha/pai1-supportive-materials/issues/26).

Severity scale, for statements: **misleading** (a learner would come away believing something false), **imprecise but fine** (true here, or true with an unstated condition; acceptable for this audience), **fine**. Things the lesson leaves out are listed separately under "Missing connections", because the scale is for statements, not gaps.

## Verdict

- **Nothing in either approved script is false.** No line in the lantern or count-faces guide script is misleading, so **neither spec needs reopening**. Every wording change below is optional.
- **The lesson's statements are correct. The gaps are connections it never makes**, which the standing "faithful examples" rule asks for:
  1. Real assistants *sample* by default, and the reason is that always picking the top word gives bland, repetitive text. That reason is the honest answer to the lesson's own hook question, and the lesson never gives it.
  2. The die lab never says what it stands for in a real model. Crossing out faces and rescaling is the same operation that top-k and top-p sampling perform on a model's next-token chances, and it is the same operation as "light after faint" in the lantern.
  3. "Count the faces left" works only because a fair die's faces are equally likely. Token chances are not equal, so in general you add up the chances that are left.
- **One build risk:** the page's `percent()` rounds to whole percents. If the lantern build reuses it for the leaf products, the tree would show warm glow as **38%** and warm light as **13%**, while the notices say 37.5% and 12.5%.

## Numbers, computed from the page's script

The script's data is `first = [0.5, 0.3, 0.2]` (warm, faint, steady) and `glow = [0.75, 0.4, 0.55]`, with P(light | first word) = 1 − glow. These products were computed with node from those arrays:

| Ending | Chance | 20 × chance | `percent()` would show |
|---|---|---|---|
| warm glow | 0.375 | 7.5 | 38% |
| warm light | 0.125 | 2.5 | 13% |
| faint glow | 0.12 | 2.4 | 12% |
| faint light | 0.18 | 3.6 | 18% |
| steady glow | 0.11 | 2.2 | 11% |
| steady light | 0.09 | 1.8 | 9% |

The six chances sum to 1.
- **Greedy's path:** warm (0.5), then glow (0.75), so warm glow, 0.375. That is also the most likely of the six endings, so the lantern spec's wording constraint holds for this data.
- **Lantern step 1:** P(first word ≠ warm) = 0.5, so it takes 2 presses on average. The chance that Run 20 contains at least one non-warm first word is 1 − 0.5²⁰ ≈ 0.999999. Both match the spec.
- **Warm glow's count in 20 runs:** standard deviation √(20 × 0.375 × 0.625) ≈ 2.17. This is useful for the open question "how far does warm glow stray from 7.5?"

The die script, with F = even {2, 4, 6}:

| E | P(E) | P(E \| even) | P(E \| odd) | Independent of F? (script's test, `|E∩F|·6 === |E|·3`) |
|---|---|---|---|---|
| six {6} | 1/6 | 1/3 | 0 | no |
| multiple of three {3, 6} | 2/6 | 1/3 | 1/3 | yes |
| odd {1, 3, 5} | 3/6 | 0 | 1 | no |
| 1, 2, 3 or 4 | 4/6 | 2/3 | 2/3 | yes |

The script's test is exactly P(E∩F) = P(E)P(F) for P(F) = 1/2. E is independent of F exactly when it is independent of not F, so the same verdict is correct when Given is "Not F: odd".

## Findings: the lantern sentence

| # | Where | Text | Severity | Why |
|---|---|---|---|---|
| L1 | Reading; hook | "Pick the highest chooses the token with the largest probability at each step. We call this rule greedy decoding." | fine | Hugging Face: greedy search "selects the next most likely token at each step" [HF-strat]. |
| L2 | Reading; lab | "Sample chooses a token at random with those probabilities." | fine | This is multinomial sampling: "randomly selects a token based on the probability distribution over the entire model's vocabulary" [HF-strat]. It is also what hosted APIs do at their defaults (see M1). |
| L3 | Reading | "After the assistant appends a token, the full text so far is its updated prefix. That prefix determines the next distribution." | fine | This is the left-to-right factorisation P(x₁:ₘ₊ₙ) = ∏ P(xᵢ \| x₁…xᵢ₋₁) [Holtzman eq. 1]. |
| L4 | Going deeper, "How do real text models differ?" | "A model uses its full prefix at every step." | imprecise but fine | It is true up to the model's context window. That detail doesn't matter for this audience. |
| L5 | Going deeper | "A **sampled** continuation's probability is the product of its successive conditional probabilities." | imprecise but fine | The product rule gives the probability of *any* continuation, sampled or not. "Sampled" suggests the rule depends on the selection method. Suggested fix: drop "sampled". |
| L6 | Reading | "Our fictional assistant uses whole words as tokens." / "Real tokens can be pieces of words." | fine | Real models use subword units, such as byte-pair encoding [Sennrich]. The lesson says this honestly. Whole-word tokens are a fine simplification here. |
| L7 | Math | "Under Sample, warm glow has a 37.5% chance. Pick the highest always chooses warm glow **in this example**." | fine | The "in this example" hedge is correct. See L8 for what it leaves unsaid. |
| L8 | Lesson and lantern spec | Pick the highest lands on warm glow, which is also the likeliest ending. The spec forbids suggesting that Pick the highest misses the best ending. | imprecise but fine (risk by omission) | It is true for this tree. Nothing on the page says greedy *always* finds the likeliest sentence. But it is the only example a learner sees, so they may generalise it. In general it is false: beam search "can 'look ahead' and pick a sequence with a higher probability overall even if the initial tokens have a lower probability" [HF-strat], and finding the most likely whole sequence "is not tractable" [Holtzman §2]. Fix it outside the guide, with one sentence in Going deeper (see wording W2). The spec constraint can stay. |
| L9 | Spec, step 3 notice | "Faint light 18% beats warm light 12.5%: multiply along the path, and light is likelier after faint." | fine | Matches the computed products. It is also a small instance of why greedy can miss: a less likely first word can lead to a likelier continuation. |
| L10 | Spec, step 4 notice | "One batch's counts. 20 × chance is the average over many batches: 7.5 for warm glow." | imprecise but fine | 7.5 is the expected count. The average over many batches *approaches* 7.5 and is rarely exactly 7.5. Optional fix: "…is what the average approaches over many batches: 7.5 for warm glow." |
| L11 | Spec, rule ⓘ and lesson | "These probabilities stay fixed. The selection rule decides how the assistant uses them." | fine | True: the network's output doesn't change with the rule. If temperature is ever added to the lab, say instead that the *model's scores* stay fixed, because temperature reshapes the distribution before the draw [Holtzman eq. 4]. |
| L12 | Spec, steps 1–2 notices | "Sample picked a less likely word. It draws at random, weighted by the branch chances." / "20 of 20 are warm glow: it takes the top word at each step, every run." | fine | Correct. Greedy decoding is deterministic given the same model and prefix. |
| L13 | Going deeper, "Return to Sample 20" | "Each run independently succeeds with probability 0.375." | fine | Separate sampled generations are independent draws, and the lab's `Math.random()` calls are too. |
| L14 | Unlock footer | Bernoulli indicator, and a binomial count over 20 independent runs with the same success probability. | fine | This is the standard binomial setup. |

## Findings: the die and a given event

| # | Where | Text | Severity | Why |
|---|---|---|---|---|
| D1 | Math; spec steps 1–2 | A six goes from 1/6 to 1/3 given even; a multiple of three stays at 1/3; 1, 2, 3 or 4 stays at 2/3. | fine | Matches the computed table. Grinstead & Snell's Example 4.1 is the same move on a die: learning that "X > 4" "leaves only two possible outcomes", which are "still… equally likely" [G&S §4.1]. |
| D2 | Math | P(E \| F) = P(E∩F)/P(F), with P(F) > 0 | fine | This is the textbook definition. G&S derive it by keeping "the same relative magnitudes" inside F and rescaling by 1/P(F) [G&S §4.1]. |
| D3 | Math | "Independence means that the joint probability equals the product of the individual probabilities." | fine | G&S Theorem 4.1: E and F are independent if and only if P(E∩F) = P(E)P(F) [G&S §4.1]. |
| D4 | Math | "Odd and even are mutually exclusive and dependent." P(E \| F) = 0 when P(F) > 0; the reverse needs P(E) > 0. | fine | Correct, and the positivity conditions are stated. |
| D5 | Spec idea 2 | "Independent means the given event leaves E's chance unchanged." | imprecise but fine | This is the conditional form, valid when P(F) > 0. The page's own math gives the product form, and Going deeper covers P(F) = 0. Fine for this audience. |
| D6 | Spec, step 3 notice | "0 of 3: given F, E can't happen. Sharing no faces makes them dependent, not independent." | imprecise but fine | It is true on this die, because every face has a positive chance. In general, events that share no outcomes are dependent only when both can happen. If one has probability 0, they are independent [G&S Def. 4.1, part 2]. The page's Going deeper says the same. The causal "makes them dependent" overgeneralises a little. Optional, same length: "0 of 3: given F, E can't happen. Sharing no faces isn't independence: here it makes them dependent." |
| D7 | Spec, step 2 notice | "1 of 3 faces left, same as 2 of 6. F doesn't change E's chance: they're independent." | fine | Correct. |
| D8 | Spec, `relation` line with Not F | "F" reads "not F". | fine | E is independent of F exactly when it is independent of not F, so the verdicts stay right. |
| D9 | Spec, step 1 bridge | "Last lab, a word's chance hung on the word before." | fine | It is faithful, and closer than it looks. Given faint, cross out the four endings that don't start with faint: faint light is 0.18 of the 0.30 left, which is 60%. That is P(light \| faint), the same operation as the die (see M2). |
| D10 | Lab intro, die | "An event is a subset of those faces." | fine | This holds for a finite sample space. |
| D11 | Going deeper, zero probability | The ratio is undefined when P(F) = 0; the product definition still applies; when 0 < P(F) < 1, independence ⇔ P(E) = P(E \| F) = P(E \| Fᶜ). | fine | Matches G&S Def. 4.1 and Theorem 4.1. |
| D12 | Check 3, coin | "Two fresh flips … are independent… The chance is 1/2." | fine | Correct. It is the same idea as L13's independent runs. A short "like two separate runs of the assistant" would tie it to AI. |
| D13 | Lab box (current build) | "Independence is a property of these events. In another model, you must state it as an assumption and justify it." | fine | Correct. The spec moves it to the math section. |

## Missing connections (gaps, not errors)

**M1. Real assistants sample, and here is why. This is the most important gap.** The hook asks "Why would a writing assistant ever choose its second-favorite word?". The page answers only *that* Sample can, not *why* real systems do.

- **What the sources say about why:**
  - Using likelihood as the decoding objective "leads to text that is bland and strangely repetitive" [Holtzman abstract].
  - Natural language "rarely remains in a high probability zone for multiple consecutive time steps, instead veering into lower-probability but more informative tokens" [Holtzman §4.3].
  - Greedy "breaks down when generating longer sequences because it begins to repeat itself", while sampling "reduce[s] repetition and can generate more creative and diverse outputs" [HF-strat].
- **What real systems default to:**
  - **OpenAI Chat Completions:** `temperature` defaults to 1 and `top_p` to 1 [OpenAI]. That is plain Sample, as in the lab.
  - **Anthropic Messages API, version `2026-10-21`:** `temperature`, `top_p` and `top_k` are removed. Requests "sample with their defaults, including a `temperature` of 1.0" [Anthropic-mig], and sending one "returns a 400 error on every model" [Anthropic-ver]. So the lab's "Sample" is what a Claude request does, and the user can't switch it to greedy.
  - **Hugging Face `generate()`:** greedy is the *library* default ("Greedy search is the default decoding strategy") [HF-strat]. But `temperature`, `top_k` and `top_p` are each read from "a model's `generation_config.json`" [HF-gen], and released chat models ship sampling settings there. For example, Qwen2.5-0.5B-Instruct sets `do_sample: true`, `temperature: 0.7`, `top_p: 0.8`, `top_k: 20` [Qwen-cfg].

  So "real assistants sample" is the accurate general statement, and "Pick the highest" is the special case.
- **Suggested wording:** W1.

**M2. The die never says what it stands for in a real model.** Two faithful links exist:
- **Truncated sampling is conditioning.** Top-p keeps the smallest set V⁽ᵖ⁾ of tokens whose chances add up to at least p. Each kept token's chance is then divided by their total, P(x)/p′, and everything else is set to 0 [Holtzman eq. 3]. Top-k does the same with the k likeliest tokens [Holtzman §3.2]. That is P(E \| F) = P(E∩F)/P(F), with F = "the token is in the kept set". The lab's "cross faces out, then count among the faces left" is this operation with equal weights.
- **The lantern is conditioning too** (D9). Given faint, the 4 other endings are crossed out, and faint light is 18% ÷ 30% = 60% of what is left.

Suggested wording: W3, in the die's reading line or in the math section.

**M3. Counting only works because the faces are equal.** "Count only the faces it leaves" is the equally-likely special case. G&S use the phrase "still regard these outcomes to be equally likely" [G&S Ex. 4.1], and in general they keep "the same relative magnitudes" [G&S §4.1]. A learner coming straight from the lantern's unequal chances may carry "count what's left" over to tokens, where you have to add up the chances that are left. Suggested wording: W4, one sentence in the math section.

**M4. Where the probabilities come from.** The page never says that a network produces a score for every token in its vocabulary and that softmax turns the scores into chances that add up to 1 [Holtzman eq. 4]. "Our fictional assistant has … a small table of probabilities" could suggest that real models store tables. Lower priority. Suggested wording: W5, in "How do real text models differ?", which could also mention temperature in one line.

## Build risk (not a script error)

**B1. Rounding on the leaves.** `percent(p)` is `Math.round(p * 100) + '%'`. Reusing it for `chances-toggle` leaf labels would print warm glow 38% and warm light 13% (see the table above). Step 3's notice says 12.5%, and the spec and math say 37.5%. Leaf products need up to one decimal, for example `+(p * 100).toFixed(1) + '%'` with a trailing ".0" dropped. The first-word and second-word branch chances (50/30/20, 75/25, 40/60, 55/45) are whole numbers and are unaffected.

## Suggested wording (for the human to sort)

- **W1 (M1), reading, after the greedy paragraph, about 2 sentences:** "Real chat assistants usually sample. Always taking the top word tends to make text that is bland and repeats itself, and people's own writing often uses a less likely word."
- **W2 (L8), Going deeper, "How do real text models differ?":** "Here Pick the highest also lands on the likeliest ending, warm glow. That isn't guaranteed: a less likely first word can lead to a likelier sentence, and taking the top word at each step doesn't check for that."
- **W3 (M2), math section or die reading:** "Real assistants do this too. Top-k and top-p sampling cross out all but the likeliest tokens, then share the chance among the tokens left, just as a given event crosses out faces."
- **W4 (M3), math section:** "Counting works here because every face has the same chance. When chances differ, as with the lantern's words, add up the chances that are left instead of counting."
- **W5 (M4), Going deeper:** "A real model computes a score for every token it knows, often tens of thousands of them, and turns the scores into chances that add up to one. Temperature sharpens or flattens those chances before the draw."
- **L5:** "A continuation's probability is the product…" (drop "sampled").
- **L10, lantern step 4 notice (optional, spec text):** "…20 × chance is what the average approaches over many batches: 7.5 for warm glow."
- **D6, faces step 3 notice (optional, spec text):** "0 of 3: given F, E can't happen. Sharing no faces isn't independence: here it makes them dependent."

All of these use "given" and "event", not new terms. "Top-k/top-p" and "temperature" would be new terms, so keep them in Going deeper or the math disclosure, not in a guide step.

## Sources

- [Holtzman] Holtzman, Buys, Du, Forbes, Choi. *The Curious Case of Neural Text Degeneration.* ICLR 2020. https://arxiv.org/abs/1904.09751. Cited: eq. 1 (left-to-right factorisation), §2 (the argmax sequence "is not tractable"), eq. 3 (nucleus re-scaling P(x)/p′), §3.2 (top-k "re-scaled as in equation 3"), eq. 4 (softmax with temperature), §4.3 ("Natural language does not maximize probability"), and the abstract.
- [HF-strat] Hugging Face Transformers, *Generation strategies*. https://huggingface.co/docs/transformers/main/en/generation_strategies. Cited: greedy is the default and "begins to repeat itself"; the description of sampling; beam search "can 'look ahead'".
- [HF-gen] Hugging Face Transformers, *Generation / GenerationConfig*. https://huggingface.co/docs/transformers/main/en/main_classes/text_generation. Cited: `do_sample`; `temperature`, `top_k` and `top_p` "set in a model's `generation_config.json`", with defaults 1.0, 50 and 1.0.
- [Qwen-cfg] Qwen2.5-0.5B-Instruct `generation_config.json`. https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/blob/main/generation_config.json
- [OpenAI] OpenAI API reference, Chat Completions (`temperature` default 1, `top_p` default 1, `top_p` described as nucleus sampling). https://platform.openai.com/docs/api-reference/chat/create (now redirects to https://developers.openai.com/api/reference/resources/chat)
- [Anthropic-ver] Claude API, *Versions*: in `2026-10-21`, "The `temperature`, `top_p`, and `top_k` request parameters are removed." https://platform.claude.com/docs/en/api/versioning
- [Anthropic-mig] Claude API, *Migrating to API version 2026-10-21*: requests "sample with their defaults, including a `temperature` of 1.0". https://platform.claude.com/docs/en/api/migration-2026-10-21
- [Sennrich] Sennrich, Haddow, Birch. *Neural Machine Translation of Rare Words with Subword Units.* ACL 2016. https://arxiv.org/abs/1508.07909
- [G&S] Grinstead & Snell, *Introduction to Probability* (2nd rev. ed., AMS; free PDF). https://math.dartmouth.edu/~prob/prob/prob.pdf. Cited from §4.1 "Discrete Conditional Probability": Example 4.1 (a die, given X > 4), the derivation of P(ω \| E) by keeping relative magnitudes, Definition 4.1 (independence, including the probability-0 case) and Theorem 4.1 (the product form).

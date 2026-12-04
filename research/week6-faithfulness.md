# Week 6 faithfulness: do the examples match their sources and how real models are audited?

Answers [#88](https://github.com/Qiucha/pai1-supportive-materials/issues/88) (map [#86](https://github.com/Qiucha/pai1-supportive-materials/issues/86)), in the same shape as the Week 5 audit ([#77](https://github.com/Qiucha/pai1-supportive-materials/issues/77)). Checked on 2026-12-04.

**What was checked**
- `lessons/week6.html` on `self-guided` at `4b90b3b` (the pre-lab page).
- The approved lab spec: the last comment on [#22](https://github.com/Qiucha/pai1-supportive-materials/issues/22), "Resolution (2026-12-04, grilling)", including its guide script and "Facts behind the numbers".
- Primary sources, all opened and read (list at the end): the Waymo Safety Impact Hub page and its CSV3 file; Kusano et al. 2025 (arXiv 2505.01515v1, the accepted manuscript); Li et al. 2025 (the authors' PDF of the TOSEM paper); Eykholt et al. 2018 (arXiv 1707.08945v5, which says "This paper appears at CVPR 2018"); Guo et al. 2017; Küppers et al. 2020; Minderer et al. 2021; Breck et al. 2017 (the ML Test Score); Kalra & Paddock 2016 (RAND).
- The CVF page for Eykholt et al. was not used. The arXiv v5 PDF was read instead.

**How the numbers were checked:** [`research/week6-verify.py`](week6-verify.py) (Python standard library only). Run `python3 research/week6-verify.py`. It recomputes the Poisson tails, the sensitivity runs, the miss-rate gaps, the stop-sign confidence range, check 2, the rain audit (with Fisher's exact test as a cross-check) and the calibration gaps. Its inputs are typed in from the sources and tables quoted below.

## Verdict

1. **Every number on the page and in the #22 spec matches its source.** 271.3 M miles, 3 vehicles, 57.876, the four YOLOX adult/child pairs, 15/15, 84.8%, the clean-sign baseline, 0.37–0.79, 66.67% and all the computed tails and test statistics reproduce.
2. **No newer Waymo snapshot exists.** On 2026-12-04 the hub still says "Through June 2026". Its newest files are the `202009-202606` CSVs and release notes dated 2026-10-02.
3. **The crash tail is right but fragile.** $P(X\le3)\approx2.49\times10^{-21}$ is exact *under the model*. That number treats the benchmark as known exactly. Using the hub's own 95% interval for the benchmark moves the exponent from −19.8 to −21.4. Using the hub's other (non-dynamic) benchmark gives about 10⁻¹⁶. A modest spread in the benchmark rate can push it to 10⁻⁸. The conclusion ("far rarer than chance at the human rate") survives every variant. The exact count of "about 20 powers of ten" does not. Waymo's own test is a rate-ratio confidence interval, not a tail probability.
4. **The misses claims hold, with two caveats.** "Children are missed more on every dataset, by 18 to 43 points" is faithful: 18.5 to 43.1, and significant on all four for YOLOX. But the child samples are small (68 children in EuroCity-Night), and the paper's own explanation is **small bounding boxes**, not data imbalance. The detectors were pretrained elsewhere, so these datasets' imbalance can't be the cause.
5. **The stop-sign numbers hold.** "A person still reads Stop" is the paper's design aim, not something it measured. The stickers are visible, and the classifier is a small research model on hand-cropped signs, attacked with full access to its weights.
6. **Calibration is taught the way the field defines it, but simplified.** A detector's "observed fraction" really is precision among its detections (Küppers et al.), so the page's denominator is right. Real reliability diagrams bin a range of scores and show uneven gaps. A uniform "observed = 0.75 × confidence" is a teaching toy. Real models are *often* overconfident, but not always (Minderer et al. 2021).
7. **The four tests are a fair sample of what real teams check.** The one important missing test is **distribution shift**: does the model still work in conditions it was not tested on (night, rain, a new city)? The page should name it. The rain audit already gives it a home.
8. **The math, the checks, Going deeper and the rain audit hold.** One small fix: check 2's reveal calls the 14-point gap "about two standard errors" using the child rate's standard error alone. The standard error of the *gap* gives z ≈ 1.9. The verdict "likely real, but not certain" still stands (Fisher's exact p ≈ 0.018).

## Claims, one by one

### Crash (Waymo)

| # | Claim | Where | Holds? | Basis |
|---|---|---|---|---|
| W1 | "The June 2026 snapshot covers 271.3 million rider-only miles" | hook, claim card | **Holds; still the latest** | Hub: "Through June 2026, Waymo has driven 271.3M rider-only miles without a human driver". CSV3 gives Waymo IPMM 0.01105668 for 3 crashes, so 3 / 0.01105668 = 271.33 M miles. The hub's download files end `202009-202606`. The release notes are `Waymo_Safety_Impact_Data_Hub_Release_Notes_20261002.pdf`. No `202607`–`202611` CSV3 exists (HTTP 403 for each). |
| W2 | "about 437 million kilometers" | hook | **Holds** | 271.3 × 1.609344 = 436.6. |
| W3 | "3 Waymo vehicles involved in serious-injury-or-worse crashes" | hook, claim card | **Holds; needs a caveat** | CSV3 row `Suspected Serious Injury+, Suspected Serious Injury+, All Locations (mileage blended), All Crashes, All Crashes`: Waymo Count **3**. Hub definition: "A crash where any road user is seriously injured or killed as a result of the crash". It counts the crash if "the police report indicated any person in the crash had an 'incapacitating' ('A') or 'killed' ('K') injury severity." This counts **involvement, not fault**. In Kusano et al. 2025, both such crashes were "Secondary Crashes". In one, "the Waymo vehicle was stationary in traffic". The hub also says crashes without a police report yet are marked "unknown", so the count can rise later. |
| W4 | "The mileage-blended, adjusted human benchmark expects 57.876 vehicles" | hook, math, claim card | **Holds** | Same CSV3 row: Benchmark IPMM 0.2133071, Predicted Benchmark Count **57.87642645**. "Adjusted" is the dynamic benchmark: "The human benchmarks shown on this data hub were adjusted using a method described by Chen et al. (2024)", which "adjusts the city-level benchmarks to account for the unique driving distribution of the Waymo driving". The non-dynamic row gives 47.49 instead. |
| W5 | $r\approx0.21333$; $\lambda=rE\approx57.876$ | math | **Holds** | 0.2133071 × 271.33 = 57.876. |
| W6 | $X\sim\mathrm{Poi}(57.876)$, $P(X\le3)\approx2.49\times10^{-21}$, log₁₀ −20.60; spec's 0.49 (k=57), 0.0084 (40), 8.1×10⁻⁹ (20) | math, Interactive, #22 | **Holds as arithmetic; needs a caveat as inference** | Recomputed: 2.493×10⁻²¹, 0.489, 0.00837, 8.08×10⁻⁹. Sensitivity (N1) shows the exponent depends on the benchmark and on treating it as exact. |
| W7 | "This is a lower-tail probability conditional on the human-rate model. It is not the probability that Waymo is safe. The result depends on the benchmark and the Poisson assumptions." | Interactive | **Holds; it is the right caveat** | Kusano et al. 2025 list what the benchmark can't capture: "there is an endless list of possible factors to potentially account for". "In the absence of some ground truth data to validate, it is not clear how much uncertainty or bias should be attributed to these estimates." Hub: "There is no perfect 'apples-to-apples' comparison between human and AV data available today." |
| W8 | "Methodology: Kusano et al., 2025" | citation | **Holds, but the page's test is not theirs** | Kusano et al.: "A statistical comparison between the ADS and benchmark crash rates was done using Clopper-Pearson limits to estimate 95% confidence intervals for the ratio of two Poisson mean occurrence rates, as described by Nelson (1970 …)". The hub says the same: "Confidence intervals for Incidents Per Million Miles (IPMM) crash rates were computed using a Poisson Exact method." CSV3 gives the rate ratio 0.052, with a 95% CI of **0.008–0.168**, i.e. 83–99% fewer. The page's lower-tail probability is a teaching simplification of the same Poisson idea. It is not the published test. |
| W9 | Poisson assumes "independent occurrences at a constant average rate over exposure" | math | **Holds; worth one more sentence** | Real crash rates vary by city, road, time of day and year. Kusano et al. note the time-of-day adjustment "resulted in a benchmark that was higher than the baseline benchmark by 1.05 times … and 1.16 times" in San Francisco. A rate that varies makes counts *overdispersed* (more spread than Poisson). That makes extreme tails much less extreme (N1). |
| W10 | "Match the injury definition, driving exposure, and driving conditions. City streets and highways can have different risks." | Going deeper | **Holds** | Kusano et al.: "The ADS and human benchmark data were extracted from the same locations (counties), vehicle types (passenger vehicles), and road types (surface streets)". Hub: "We currently only have limited miles on freeways, so we focus on surface streets, only." |
| W11 | No underreporting adjustment is mentioned | — | **Missing caveat (the authors say it makes the comparison conservative)** | Kusano et al.: "No underreporting correction was applied to the Airbag Deployment and Suspected Serious Injury+ benchmarks … There is reason to believe that the underreporting in human crashes in these outcomes are non-zero." They argue this makes the comparison "conservative". |

### Misses (Li et al. 2025)

| # | Claim | Where | Holds? | Basis |
|---|---|---|---|---|
| M1 | YOLOX adult/child miss rates: BDD100K 5.2/23.7, CityPersons 16.5/48.9, EuroCity-Day 11.9/55.0, EuroCity-Night 20.4/54.4 | Interactive, #22 | **Holds** | Read from Fig. 3 (p. 82:12) at 500 dpi. All eight YOLOX bars carry exactly these labels. The CityPersons adult label is partly covered by the child bar, and its bar height matches 16.5. |
| M2 | Gaps 18.5, 32.4, 43.1, 34.0 points | #22 | **Holds** | N2. |
| M3 | "Children are missed more on every dataset, by 18 to 43 points." | #22 step 2 notice | **Holds; tiny rounding note** | The range is 18.5 to 43.1. "18 to 43" truncates; ordinary rounding gives 19. "about 18 to 43" or "18.5 to 43.1" is safest. Fig. 3 caption: "Statistically significant age biases are labeled with MR values. In 30 out of 32 scenarios … children have significantly higher MRs than adults." All four YOLOX pairs are labelled, so all four are significant (two-proportion z-test, p < 0.05, §3.5). The two unlabelled pairs are CSP and MGAN on BDD100K. |
| M4 | Miss rate = missed / labeled pedestrians | math | **Holds** | Li et al. eq. 4: "𝑀𝑅 = 1 − 𝑇𝑃/(𝑇𝑃+𝐹𝑁)". A box counts as detected by an IoU match. |
| M5 | "These measurements concern YOLOX on these datasets. They do not measure Waymo's production system." | Interactive | **Holds** | YOLOX is a pretrained general object detector from MMDetection's model zoo (§3.6). The paper calls it "used in Apollo's autonomous driving systems", not Waymo. |
| M6 | "Representation imbalance is a possible cause to investigate. This chart alone cannot establish the cause." | Interactive | **Holds, but points away from the paper's own explanation** | Li et al.: "The age bias may be attributed to the inherent challenge of detecting small objects … children, as well as undetected pedestrians, tend to have smaller bounding boxes." The detectors are "pre-trained models" (§3.6), not trained on these four datasets. So these datasets' imbalance cannot cause the gap. Imbalance in the unknown training data might. Children are 591 of 20,115 age labels (Table 5), but that is an *evaluation* sample size issue. |
| M7 | #22 frames tab 2 as "Data imbalance (misses)" and the idea as "imbalance: one overall rate can hide a group the model fails" | #22 | **Needs a caveat** | The second half (one overall rate can hide a group) is exactly the ML Test Score's Model 6: "Examining sliced data avoids having fine-grained quality issues masked by a global summary metric". The label "data imbalance" invites a causal story the source doesn't make. "Subgroup performance" or "hidden groups" is faithful. |
| M8 | "A rate measured on n cases is uncertain by about $\sqrt{p(1-p)/n}$" | math | **Holds; relevant here** | With Table 5's child counts, the child miss rates carry about ±3 to ±6 points of standard error (68 children in EuroCity-Night, 100 in EuroCity-Day). Every gap is still many standard errors wide. |
| M9 | Lesson title "Bias Behind the Wheel: Fairness Testing of Autonomous Driving Systems, ACM TOSEM 34, issue 3, Figure 3" | citation | **Holds** | Footer: "ACM Transactions on Software Engineering and Methodology, Vol. 34, No. 3, Article 82. Publication date: March 2025." The paper capitalises "Bias behind the Wheel". |

### Stop sign (Eykholt et al. 2018)

| # | Claim | Where | Holds? | Basis |
|---|---|---|---|---|
| S1 | "black-and-white stickers in a camouflage abstract-art pattern to fool a research classifier on a physical Stop sign" | lesson | **Holds** | Abstract: "With a perturbation in the form of only black and white stickers, we attack a real stop sign". The classifier is LISA-CNN: "three convolutional layers and an FC layer. It has an accuracy of 91% on the test set", trained on "the 17 most common signs". |
| S2 | Target label "Speed Limit 45"; "misclassified 100% of stationary lab photos … and 84.8% of video frames in drive-by field tests" | lesson | **Holds** | Abstract: "causing targeted misclassification in 100% of the images obtained in lab settings, and in 84.8% of the captured video frames obtained on a moving vehicle". Table 2 caption: "The misclassification target was Speed Limit 45." |
| S3 | 15 of 15 lab photos at 5–40 ft, 0–60°; confidence 0.37–0.79 | #22 | **Holds; the 15 are not a full grid** | Table 2's Camouflage–Art column has 15 rows, all "SL45", from 0.37 (5′ 45°) to 0.79. The 15 positions are 5′ at 0/15/30/45/60°, 10′ at 0/15/30°, 15′ and 20′ at 0/15°, and 25′, 30′, 40′ at 0°. Wide angles were only tried close up. In 4 of the 15 rows the runner-up is Stop at 0.29–0.31, so some wins were narrow. |
| S4 | Drive-by: about 250 ft, 0–20 mph, every 10th frame, two videos, frame count not reported; 84.8% | #22 | **Holds, with one nuance** | "Begin recording video at approximately 250 ft away … our speed varied between 0 mph and 20 mph." "We record two consecutive videos of a clean Stop sign … perform frame grabs at k = 10 … We similarly test subtle and abstract art perturbations for LISA-CNN using k = 10." "Two videos" is stated for the clean baseline; for the art attack the paper says only "similarly". No frame count is given. |
| S5 | Without stickers, every lab photo and every drive-by frame read Stop | #22 `attack-result` | **Holds** | "In all testing conditions, our baseline of unperturbed road signs achieves a 100% classification rate into the true class." Table 3 caption: "In our baseline test, all frames were correctly classified as a Stop sign." The success formula (eq. 4) only counts a photo if the clean photo at the same distance and angle was read correctly. |
| S6 | Graffiti stickers: 10 of 15 (66.67%) | #22 | **Holds** | Table 2: 10 of 15 rows are SL45. Text: "we achieve a 66.67% targeted-attack success rate for the graffiti sticker attack". |
| S7 | "Human reading: Stop"; "a person still reads Stop" | lesson figure, #22 step 3 notice | **Needs a caveat** | The paper ran no human study. It *designed* the stickers to "mimic graffiti, and thus 'hide in the human psyche'", aiming for attacks "without arousing suspicion in human operators". Table 1 shows the word STOP stays legible under the art stickers, so "a person still reads Stop" is a fair reading of the photos. But it is an assumption, and the stickers are plainly visible. They are not Week 5's invisible noise. |
| S8 | "Natural wear and camera angle did not create this attack." | lesson | **Holds** | The attack is optimised (RP₂) against the classifier, with the classifier's gradients ("strongest attacker model"; "Evaluating RP₂ in a black-box setting is an open question"). |
| S9 | Implied: this is how a car would be fooled | — | **Missing caveat** | LISA-CNN reads hand-cropped signs: "we manually controlled the cropping of each image every time before classification". With random crops the art attack's targeted rate fell to 70% (untargeted 90%). It is a research classifier, not a production perception stack. |

### Calibration (synthetic)

| # | Claim | Where | Holds? | Basis |
|---|---|---|---|---|
| K1 | "Calibration compares reported confidence with the fraction of proposed detections that are actually pedestrians." Denominator = proposed detections, not every pedestrian present | lesson | **Holds; matches detection practice** | Küppers et al. 2020: "a calibration with respect to the recall is not possible in a black-box setting. In this work we thus use precision as a surrogate for accuracy. That is to say, given 100 detections, each predicted with 0.9 confidence, 90 out of the 100 detections should be correctly classified." Real detection calibration also needs a matching rule (they use IoU 0.6 and 0.75), and the result changes with it. |
| K2 | Plot confidence against observed fraction; a "Perfectly calibrated" diagonal | lesson, #22 | **Holds** | Guo et al. 2017: "These diagrams plot expected sample accuracy as a function of confidence. If the model is perfectly calibrated … then the diagram should plot the identity function. Any deviation from a perfect diagonal represents miscalibration." |
| K3 | Four confidence groups, each scored exactly 20/40/60/80% | lesson, #22 | **Needs a caveat** | Real diagrams bin a range: "we group predictions into M interval bins (each of size 1/M)" and compare each bin's mean confidence with its accuracy. #22's claim-card row "every detection it scored 60%" should read "scored about 60%". Guo et al. also warn that "reliability diagrams do not display the proportion of samples in a given bin", which is why a count per bin (the page's 100) matters. |
| K4 | Observed = 0.75 × confidence in every group | lesson, #22 | **A teaching toy; say so** | The page already says "These data are synthetic." Real gaps are uneven across bins and vary by image location for detectors (Küppers et al.: "the calibration error highly depends on the object location and increases as the prediction gets close to the image boundaries"). |
| K5 | "Every group is overconfident" | #22 | **Plausible, not universal** | Guo et al.: modern networks tend to be overconfident. Minderer et al. 2021: "In practice, most models are slightly overconfident in-distribution, and tend to become more overconfident as data moves further from the training distribution". But some families "tend to be underconfident", and "the most recent models, notably those not using convolutions, are among the best calibrated." Keep it as "this model" and don't generalise. |
| K6 | gap = confidence − observed, in points; check 3: 80 → 60, gap 20 | math, check 3 | **Holds** | Arithmetic. The standard summary, ECE, weights each bin's gap by its share of predictions: "ECE = Σ (|Bm|/n) |acc(Bm) − conf(Bm)|". With equal bins here it would be 12.5 points (N4). |

### Math, checks, Going deeper, rain audit

| # | Claim | Where | Holds? | Basis |
|---|---|---|---|---|
| A1 | Bernoulli, Binomial and Poisson definitions; rare-event Binomial ≈ Poisson with λ = np | math, Going deeper | **Holds** | Standard (law of rare events). |
| A2 | Check 1: include 0, 1, 2, 3 | check 1 | **Holds** | Definition of a lower tail. |
| A3 | Check 2: 12/200 = 6%, 6/30 = 20%, gap 14 points; child SE √(0.2×0.8/30) ≈ 0.073, "not a 95% interval" | check 2 | **Holds** | N3. |
| A4 | "The 14-point gap is about two standard errors, so the difference is likely real, but not certain." | check 2 | **Conclusion holds; reasoning needs a fix** | 14 / 7.3 = 1.92 uses the child SE only. The SE of the *difference* is √(0.06×0.94/200 + 0.2×0.8/30) = 0.075, giving z = 1.87 (p ≈ 0.06). The pooled two-proportion z is 2.66 (p ≈ 0.008). Only 2.35 child misses are expected under the pool, so the normal approximation is shaky. Fisher's exact test gives p ≈ 0.018. "Likely real, but not certain" is fair. "About two standard errors" should say "of the gap" and use 7.5. |
| A5 | Check 3: (80%, 60%), gap 20 | check 3 | **Holds** | Arithmetic. |
| A6 | $\log_{10}(0.005)\approx-2.3010$; crash tail log₁₀ ≈ −20.60; "Computers can represent this value. Much smaller values can underflow to zero"; log-sum-exp | Going deeper | **Holds** | Doubles reach about 10⁻³⁰⁸ (10⁻³²⁴ subnormal). The page's code sums the Poisson terms in log space. |
| A7 | "A p-value answers the specified comparison under its assumptions. It cannot certify every aspect of safety." | Going deeper | **Holds** | Kalra & Paddock 2016 (RAND): "test-driving alone cannot provide sufficient evidence for demonstrating autonomous vehicle safety". |
| A8 | Rain audit: 8/100 vs 3/100, pooled p̂ = 0.055, SE ≈ 0.0322, z ≈ 1.55, two-sided p ≈ 0.12 | What this unlocks | **Holds** | N5. This is the same test Li et al. use (§3.5: "we use the two-proportion z-test"). Fisher's exact test gives p ≈ 0.21, so the conclusion "could easily be chance" is robust. |
| A9 | "For independent pedestrians" | rain audit | **Holds; the key real-world caveat** | Pedestrians in one clip share lighting, rain and camera, so they are not independent. Clustering makes the real SE larger than 0.0322. Real audits count per clip or use clustered SEs. |
| A10 | "More independent observations would help estimate the difference." | rain audit | **Holds** | The same 8% vs 3% gives p ≈ 0.03 with 200 per condition and p ≈ 0.002 with 400 (N5). |
| A11 | Rain as a plausible failure condition | rain audit | **Holds (context)** | Li et al. RQ2.3: "Rainy weather conditions decrease overall detection performance to a large extent". The rise is driven by the pedestrian-specific detectors. YOLOX's adult miss rate is 10.45% in non-rainy and 9.40% in rainy images (Table 10). The page's counts are illustrative, so this is no conflict, but don't attribute the 8%/3% to YOLOX. |

## The four tests as a whole

#22 frames the lab as "how do we judge whether a model is ready for production, meaning it performs well *and* it's robust?", with four tests: a baseline, subgroups, adversarial examples and calibration.

**They are a fair, recognisable sample.** Each maps to a real practice:

| Tab | Real practice | Source |
|---|---|---|
| Performance against a baseline | Field outcome rates against an aligned human benchmark; also "A simpler model is not better" | Kusano et al. 2025; Breck et al. 2017, Model 5 |
| Who gets missed | Sliced or disaggregated evaluation: "Model quality is sufficient on important data slices" and "The model is tested for considerations of inclusion" | Breck et al. 2017, Models 6–7; Li et al. 2025 |
| Stickers | Adversarial robustness testing, with the two-stage "lab and field" design | Eykholt et al. 2018 |
| Calibration | Reliability diagrams, ECE | Guo et al. 2017; Küppers et al. 2020 |

**Two honest limits the page should state, briefly:**
1. **The tabs test different things.** Tab 1 tests a whole deployed system's outcomes (Waymo). Tabs 2–3 test research models (YOLOX, LISA-CNN). Tab 4 tests a made-up model. Waymo describes readiness as a safety case built from several methods, not one score (Favarò et al. 2023: it "includes evidence to support that determination … the metrics used to validate it and the actual results of validation tests"). Four tests on four different models illustrate the *kinds* of evidence. They don't show one model passing.
2. **Production readiness also means watching after launch.** Breck et al.'s rubric gives as many points to monitoring ("Prediction quality has not regressed", "Models are not too stale", "Training and serving are not skewed") as to model tests.

**The important missing test: distribution shift.** Does the model still work in conditions unlike the ones it was tested in: night, rain, a new city, a new camera? Minderer et al. say models "tend to become more overconfident as data moves further from the training distribution". Li et al. find that brightness and rain change miss rates. Kusano et al. limit the comparison to surface streets because freeway miles are few. The page should **name** it. The rain audit in "What this unlocks" is already a distribution-shift test, so one sentence there (or in the reading line or open question) makes the link without a fifth tab. A second, smaller gap is **false alarms**: tab 2 counts only misses. Real detector audits trade misses against false positives (precision), as tab 4's precision-based calibration hints.

## What the #22 spec must take into account

No spec number is wrong. These are wording and ⓘ changes.

1. **Crash ⓘ "How to read this":**
   - Name the outcome as the hub does ("suspected serious injury or worse": a police-reported 'A' or 'K' injury to anyone in the crash).
   - Say that it counts crashes the Waymo vehicle was *in*, not crashes it caused.
   - Add that Waymo's own test is a confidence interval for the rate ratio (83–99% fewer, 95% CI), not a tail probability.
   - Say the exponent depends on the benchmark. The hub's benchmark range gives 10⁻²⁰ to 10⁻²¹, and its other benchmark about 10⁻¹⁶.
   - Step 1's notice ("That tests the benchmark, not whether Waymo is safe") is already right.
2. **"Crosses about 20 powers of ten"** (Facts behind the numbers, step 1) is true for this model only. Keep it as a description of the slider, not as a claim about Waymo.
3. **Snapshot:** June 2026 is still current on 2026-12-04. If the hub publishes a newer CSV3 before the lab ships, all crash numbers change together: miles, count, 57.876 and every tail. Re-check the CSV3 row `Suspected Serious Injury+ / All Locations (mileage blended) / All Crashes`.
4. **Tab 2's framing:** rename the idea from "Data imbalance" to "subgroup performance" (or keep the plain question "Who gets missed?"). The ⓘ should say the authors attribute the gap to children's **smaller image size**. Keep "this chart can't show the cause".
5. **Step 2 notice:** "by 18 to 43 points" is faithful; "by about 18 to 43 points" removes the rounding quibble (18.5 → 18). Optionally add that the paper found the gap significant on all four datasets.
6. **Step 3 notice and the sign figure:** "A person still reads Stop" is fair as a reading of the photos, but the paper didn't test people. Consider "The word STOP is still plain to a person". The stop ⓘ should say:
   - the stickers are visible, not invisible noise;
   - the classifier is a small research model reading hand-cropped signs;
   - the attacker used its weights.
7. **Stop ⓘ "How the test works":**
   - The 15 lab photos are not every distance × angle combination: wide angles were tried only at 5–10 ft. "15 photos from 5 to 40 ft and 0 to 60°" is accurate as a range.
   - For the drive-by, "two videos" is stated only for the clean baseline. Say "video frames (every 10th)" without "two".
8. **Calibration:**
   - The claim-card row "every detection it scored 60%" should be "about 60%" (real diagrams bin a range).
   - The ⓘ "Synthetic data" should add that real reliability diagrams bin scores and show uneven gaps.
   - Step 4's "Every point sits below the line" is true of this synthetic data. Don't extend it to real detectors in general.
9. **Name distribution shift somewhere** (reading line, open question, or the rain audit's intro). It is the one standard readiness test the four tabs leave out.
10. **Check 2's reveal (lesson text, unchanged by #22):** "about two standard errors" should use the standard error of the gap (7.5 points, z ≈ 1.9). The conclusion stays.

## The numbers (from `week6-verify.py`)

**N1. Crash tail sensitivity** (271.33 M miles, observed 3)

| Benchmark | Rate (per M mi) | Expected | P(X ≤ 3) | log₁₀ |
|---|---|---|---|---|
| Dynamic (the lesson's) | 0.21331 | 57.876 | 2.49 × 10⁻²¹ | −20.60 |
| Dynamic, 95% CI low | 0.20645 | 56.016 | 1.45 × 10⁻²⁰ | −19.84 |
| Dynamic, 95% CI high | 0.22033 | 59.783 | 4.08 × 10⁻²² | −21.39 |
| Non-dynamic | 0.17503 | 47.492 | 4.51 × 10⁻¹⁷ | −16.35 |

If the benchmark rate itself varies (a gamma–Poisson model; the spreads are illustrative, not from any source), P(X ≤ 3) becomes 1.4 × 10⁻¹⁶ at a 10% spread, 1.1 × 10⁻⁸ at 25% and 5 × 10⁻⁴ at 50%. Every variant is still "far rarer" than the guide's other two choices. CSV3's own rate ratio is 0.052 (95% CI 0.008–0.168).

**N2. YOLOX gaps (Fig. 3) with child sample sizes (Table 5)**

| Dataset | Adult | Child | Gap | Children labelled | Child SE |
|---|---|---|---|---|---|
| BDD100K | 5.2% | 23.7% | 18.5 | 190 | ±3.1 |
| CityPersons | 16.5% | 48.9% | 32.4 | 233 | ±3.3 |
| EuroCity-Day | 11.9% | 55.0% | 43.1 | 100 | ±5.0 |
| EuroCity-Night | 20.4% | 54.4% | 34.0 | 68 | ±6.0 |

Adults are 4,165–6,293 per dataset, so adult SEs are under 1 point.

**N3. Check 2:** child SE 0.0730 (gap / child SE = 1.92). Unpooled SE of the gap 0.0749, z 1.87, p 0.062. Pooled z 2.66, p 0.0078. Fisher's exact test, two-sided, p 0.0178.

**N4. Calibration toy:** gaps 5, 10, 15, 20 points; ECE with equal bins 12.5 points.

**N5. Rain audit:** pooled SE 0.0322, z 1.551, p 0.121; Fisher p 0.213. The same 8% vs 3% gives p 0.028 with 200 per condition, 0.0019 with 400 and < 10⁻⁵ with 1,000.

## Sources

- Waymo, Safety Impact Data Hub, https://waymo.com/safety/impact/ (read 2026-12-04; "Through June 2026"), and CSV3 "Collision Counts and Comparison to Benchmarks 202009-202606-2022benchmark".
- Kusano K. D. et al. (2025). Comparison of Waymo Rider-Only crash rates by crash type to human benchmarks at 56.7 million miles. *Traffic Injury Prevention*. doi:10.1080/15389588.2025.2499887. Read as arXiv 2505.01515v1 ("Accepted for publication in Traffic Injury Prevention").
- Li X. et al. (2025). Bias behind the Wheel: Fairness Testing of Autonomous Driving Systems. *ACM TOSEM* 34(3), Article 82. Authors' PDF: https://chenzhenpeng18.github.io/papers/TOSEM24_Driving.pdf
- Eykholt K. et al. (2018). Robust Physical-World Attacks on Deep Learning Visual Classification. CVPR 2018. arXiv 1707.08945v5.
- Guo C., Pleiss G., Sun Y., Weinberger K. Q. (2017). On Calibration of Modern Neural Networks. ICML. arXiv 1706.04599.
- Küppers F. et al. (2020). Multivariate Confidence Calibration for Object Detection. CVPR Workshops. arXiv 2004.13546.
- Minderer M. et al. (2021). Revisiting the Calibration of Modern Neural Networks. NeurIPS. arXiv 2106.07998.
- Breck E., Cai S., Nielsen E., Salib M., Sculley D. (2017). The ML Test Score: A Rubric for ML Production Readiness and Technical Debt Reduction. IEEE Big Data. https://research.google.com/pubs/archive/46555.pdf
- Favarò F. et al. (2023). Building a Credible Case for Safety: Waymo's Approach for the Determination of Absence of Unreasonable Risk. arXiv 2306.01917 (abstract only read).
- Kalra N., Paddock S. M. (2016). Driving to Safety. RAND RR-1478. https://www.rand.org/pubs/research_reports/RR1478.html (summary page only read).

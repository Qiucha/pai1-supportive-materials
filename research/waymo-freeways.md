# Waymo freeway rides and the Safety Impact hub's human baseline

Research for issue https://github.com/Qiucha/pai1-supportive-materials/issues/121. Researched 2026-12-12. All URLs were accessed on 2026-12-12.

## The sentence under review

From `lessons/week6.html` on `self-guided`, the "Designing a fair safety test" disclosure:

> Human drivers on highways and in snow aren't a fair comparison for a car that drives city streets, so the Waymo hub adjusts the human rate to match the roads Waymo drives. Even then, a tiny chance like 2.5 × 10^−21 only says the human rate doesn't fit Waymo's count.

## Short answer

- **Freeway rides are public, but access is gradual.** Waymo opened freeway rides to some public riders in the SF Bay Area, Phoenix and Los Angeles on 2025-11-12. It added Miami on 2026-04-15 and Austin (through Uber) around 2026-09-23. The Austin date comes from news reports only. Dallas is in freeway testing (2026-08-04). I found no freeway-ride announcement for Atlanta.
- **The hub's crash rates do not include freeway crashes.** The hub compares "surface streets" only. In the June 2026 CSVs, the crash counts used in the comparison equal the surface-street-only counts. Waymo's 9 freeway crashes are listed but left out.
- **The human benchmark is adjusted for road type and location, not weather.** Road type is a filter: freeways and non-passenger vehicles are excluded. Location works in two steps: crash data from Waymo's own counties only, then reweighting by where in those counties Waymo drives. There is **no weather adjustment**. Snow is missing from both datasets because Waymo's cities don't get appreciable snow. Time of day is explicitly not adjusted either.
- **Still accurate:** "highways" is excluded from the human rate; the hub does adjust the human rate toward where Waymo drives; the 2.5 × 10^−21 figure still matches the June 2026 data; the "only says the human rate doesn't fit" caveat holds.
- **No longer accurate or imprecise:** "a car that drives city streets" (Waymo now drives riders on freeways in five metros); "in snow" as something the hub adjusts for (it doesn't); "match the roads" understates what the location adjustment actually does.

## 1. Are Waymo freeway rides public, where, and since when?

| Area | Status | Date | Primary source |
|---|---|---|---|
| SF Bay Area, Phoenix, Los Angeles | Public riders, gradual rollout | 2025-11-12 | Waymo blog, "Taking riders further, safely with freeways": https://waymo.com/blog/2025/11/taking-riders-further-safely-with-freeways/ |
| Miami | Highway trips introduced, opt in through the app | 2026-04-15 | Waymo blog, "Florida's New Way to Ride": https://waymo.com/blog/2026/04/floridas-new-way-to-ride/ |
| Austin (via Uber) | Freeways on "select trips", gradual | ~2026-09-23 (news) | No Waymo post found. CBS Austin, 2026-09-23: https://cbsaustin.com/news/local/story/waymo-begins-offering-driverless-freeway-rides-in-austin ; Spectrum News, 2026-09-24: https://spectrumlocalnews.com/tx/south-texas-el-paso/news/2026/09/24/waymo-expands-fully-autonomous-freeways-rides-in-austin |
| Dallas | Fully autonomous freeway **testing**, not rides yet | 2026-08-04 | Waymo short: https://waymo.com/blog/shorts/dallas-open-to-all/ ("we'll soon begin fully autonomous testing on Dallas freeways") |
| Atlanta | Named as a future freeway market in Nov 2025. No launch announcement found as of 2026-12-12 | — | Nov 2025 blog above |

Details:

- **Nov 2025 post:** freeway access goes to "a growing number of public riders", with more added over time and an in-app sign-up for early access. It cites "millions of miles logged on freeways" with employees and guests. It also announced curbside service at San Jose airport (SJC) and said freeways would come to "Austin, Atlanta, and beyond". Corroborated by NBC News (https://www.nbcnews.com/tech/innovation/waymo-says-self-driving-taxis-will-drive-customers-freeways-rcna242426) and TechCrunch (https://techcrunch.com/2025/11/12/waymo-robotaxis-are-now-giving-rides-on-freeways-in-these-3-cities), both 2025-11-12.
- **2026-01-29 SFO post** (https://waymo.com/blog/2026/01/waymo-rides-at-sfo/): airport rides to SFO and SJC benefit from "our recently offered freeway access".
- **2026-04-15 Miami post:** "we're also beginning to introduce highway travel to our Miami service … You'll be joining our riders across Phoenix, San Francisco, and Los Angeles, where the Waymo Driver already provides safe, efficient highway trips every day."
- **Austin, news only:** fully autonomous freeway testing began in February 2026. Riders booking through Uber "may now be routed onto freeways on select trips". CBS Austin also reports Waymo has "more than 1 million fully autonomous freeway miles with riders" across its freeway markets.
- **Waymo FAQ** (https://waymo.com/faq/): "We're gradually rolling out freeway access to riders." Not every ride or rider gets freeways. The Nov 2025 post says freeway routes are used when they are meaningfully faster.

## 2. Do the hub's crash rates include freeway miles?

**Crashes: no (confirmed).** **Miles: almost certainly no, but the hub doesn't say so outright.**

Hub (https://waymo.com/safety/impact/), data through June 2026:

- "This hub compares the Waymo Driver's Rider-Only (RO) crash rates to human crash benchmarks for surface streets."
- "Road type - We break down crash rates by surface streets and freeways. We currently only have limited miles on freeways, so we focus on surface streets, only. But, we plan to differentiate between the two road type groupings in our future publications when the VMT enables a statistical comparison."

**Derived check (my own, from the hub's CSVs).** CSV2 (https://storage.googleapis.com/waymo-uploads/files/documents/safety/safety-impact-data/CSV2%20-%20Crashes%20with%20SGO%20ID%20and%20Group%20Membership%20202009-202606-2022benchmark.csv) has a `Road Type` column (Surface Street / Freeway). The column was added in the 2026-03-19 release, per the release notes: https://storage.googleapis.com/waymo-uploads/files/documents/safety/safety-impact-data/Waymo_Safety_Impact_Data_Hub_Release_Notes_20261002.pdf. Method: keep the 8 benchmarked counties (Maricopa, San Francisco, San Mateo, Santa Clara, Los Angeles, Travis, Fulton, DeKalb), then count the crashes per outcome. The other counties, such as Miami-Dade and Harris, have no benchmark. Compare those counts with the "All Locations (mileage blended)" counts in CSV3 (https://storage.googleapis.com/waymo-uploads/files/documents/safety/safety-impact-data/CSV3%20-%20Collision%20Counts%20and%20Comparison%20to%20Benchmarks%20202009-202606-2022benchmark.csv).

| Outcome | CSV2, all road types | CSV2, surface streets only | CSV3 count |
|---|---|---|---|
| Any airbag deployment | 82 | 80 | 80 |
| Any injury reported | 184 | 183 | 183 |
| Police-reported | 396 | 392 | 392 |
| Ego airbag deployment | 13 | 13 | 13 |
| Suspected serious injury+ | 3 | 3 | 3 |

The CSV3 counts equal the surface-only counts, so freeway crashes are excluded from the hub's rates. CSV2 lists 9 freeway crashes (Oct 2025 to Apr 2026: I-280, I-10, US-101, AZ SR-202/101/51). None was a suspected serious injury. All 3 serious-injury crashes the lesson uses were on surface streets, so the lesson's "3" doesn't depend on this.

**Miles.** The CSV1 data dictionary defines the column only as "Waymo Rider-Only (RO) miles traveled in millions of miles". It doesn't mention road type. The hub says its methods follow Kusano et al. (2025), whose methods section says: "The existing RO operations mostly occurred on surface streets, so this study only examines miles and crashes that occurred on surface streets" (https://www.arxiv.org/pdf/2505.01515). The hub also says it focuses on surface streets "only". So the 271.3M is very probably surface-only, but no hub page says so explicitly for the current release.

Even if it weren't surface-only, the result couldn't change. News reports put Waymo's freeway miles with riders at about 1M across all markets, which is under 0.4% of 271.3M. That would move the expected count of 57.876 by about 0.2 at most, and the 10^−21 order of magnitude would not change.

Check of the lesson's numbers against CSV3 (June 2026): 271.329M miles × 0.21331 per million miles (the "Suspected Serious Injury+" dynamic benchmark) = 57.876 expected crashes. P(X ≤ 3) under Poi(57.876) = 2.49 × 10^−21. This still matches.

## 3. How is the human benchmark adjusted?

All quotes are from the hub's methodology and FAQ (https://waymo.com/safety/impact/) unless another source is named.

**Road type and vehicle type: a filter, not a reweighting.** "The human benchmarks were made in a way that only included the crashes and VMT corresponding to passenger vehicles traveling on the types of roadways Waymo operates on (excluding freeways)." Kusano et al. (2025) defines surface streets as all roads that are not "Interstates" or "Other Arterials - Other Freeways and Expressways" in FHWA's road classification. Benchmark source: Scanlon et al. (2024), https://arxiv.org/abs/2312.13228, built from state police crash records and VMT.

**Location, step 1: local counties.** Benchmarks use "state-maintained crash and vehicle miles traveled (VMT) data sources restricted to the counties where Waymo currently operates." The hub advises against "using a national average benchmark."

**Location, step 2: the dynamic (spatial) adjustment.** "The human benchmarks shown on this data hub were adjusted using a method described by Chen et al. (2024) that models the effect of spatial distribution on crash risk … the dynamic benchmark adjustment … weights the human benchmark proportionally to the miles the Waymo service drives in each area." Chen et al. (2024): https://arxiv.org/abs/2410.08903. The area units are S2 cells (CSV4). This is the "Dynamic" benchmark behind the lesson's 57.876. The non-dynamic benchmark gives 47.49.

**Underreporting.** The any-injury benchmark adds a 32% underreporting correction (Blincoe et al., 2023). The serious-injury+ benchmark does not.

**Weather: not adjusted.** From FAQ 1.1.4, "Does the comparison account for different driving conditions like weather?": "By comparing Waymo driving to benchmark driving from the same locations, many of the driving condition effects are implicitly accounted for … the current cities Waymo operates in do not have appreciable snow fall, and as a result neither the Waymo nor the human benchmark data include this type of inclement weather." So snow drops out because of which cities are in the data. No step removes snow.

**Time of day: not adjusted.** "the VMT data used to do the dynamic benchmark is provided as an annual average, so it can't be used to adjust for time of day."

## 4. Which parts of the sentence are still accurate?

| Phrase | Verdict | Why |
|---|---|---|
| "Human drivers on highways … aren't a fair comparison" | Accurate in spirit | The benchmark excludes freeway crashes and VMT. |
| "… and in snow" | Misleading as written | Nothing adjusts for snow. Snow is absent from both datasets because Waymo's cities lack appreciable snowfall, and the human data come from those same counties. |
| "for a car that drives city streets" | Out of date | Waymo gives public freeway rides in the SF Bay Area, Phoenix and LA (since 2025-11-12), Miami (2026-04-15) and Austin (~2026-09, news). The hub's *comparison* is still surface-streets-only. |
| "the Waymo hub adjusts the human rate to match the roads Waymo drives" | Partly accurate, understated | Road type is a filter (no freeways, passenger vehicles only). The main adjustment is location: Waymo's counties, reweighted by S2 cell to where Waymo drives. "Roads" could suggest road type only. |
| "a tiny chance like 2.5 × 10^−21" | Accurate (June 2026 data) | Reproduced from CSV3: Poi(57.876), P(X ≤ 3) = 2.49 × 10^−21. |
| "only says the human rate doesn't fit Waymo's count" | Accurate | This is a statistical caveat that doesn't depend on any of the facts above. |

## What any rewrite must not claim

Wording is the human's decision. Based on the sources above, a rewrite should not say or imply that:

- the human benchmark is adjusted for weather or snow;
- it is adjusted for time of day;
- Waymo drives only city or surface streets;
- all Waymo riders, or all rides, get freeway trips;
- the hub's crash rates include freeway driving;
- Waymo offers freeway rides in Atlanta or Dallas (testing only in Dallas; no announcement found for Atlanta);
- the hub *states* that its mileage excludes freeway miles. The methodology paper says so, but the hub page and data dictionary don't spell it out for the current release.

## Sources (all accessed 2026-12-12)

- Waymo Safety Impact hub: https://waymo.com/safety/impact/
- Hub release notes (2026-10-02): https://storage.googleapis.com/waymo-uploads/files/documents/safety/safety-impact-data/Waymo_Safety_Impact_Data_Hub_Release_Notes_20261002.pdf
- Hub CSV1, CSV2 and CSV3 (through June 2026), linked above
- Kusano et al. (2025) preprint: https://www.arxiv.org/pdf/2505.01515
- Scanlon et al. (2024): https://arxiv.org/abs/2312.13228
- Chen et al. (2024): https://arxiv.org/abs/2410.08903
- Waymo blog, 2025-11-12: https://waymo.com/blog/2025/11/taking-riders-further-safely-with-freeways/
- Waymo blog, 2026-01-29: https://waymo.com/blog/2026/01/waymo-rides-at-sfo/
- Waymo blog, 2026-04-15: https://waymo.com/blog/2026/04/floridas-new-way-to-ride/
- Waymo short, 2026-08-04: https://waymo.com/blog/shorts/dallas-open-to-all/
- Waymo FAQ: https://waymo.com/faq/
- News corroboration: NBC News and TechCrunch (2025-11-12), CBS Austin (2026-09-23), Spectrum News (2026-09-24), linked above

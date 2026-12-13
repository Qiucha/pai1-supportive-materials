# Waymo freeway rides and the Safety Impact hub's human baseline

Research for issue https://github.com/Qiucha/pai1-supportive-materials/issues/121. First researched 2026-12-12. **Corrected 2026-12-13:** the first version said Waymo currently gives public freeway rides. It doesn't. Freeway rides have been paused in every market since mid-November 2026 (section 1). URLs added in the correction were accessed on 2026-12-13; all others on 2026-12-12.

## The sentence under review

From `lessons/week6.html` on `self-guided`, the "Designing a fair safety test" disclosure:

> Human drivers on highways and in snow aren't a fair comparison for a car that drives city streets, so the Waymo hub adjusts the human rate to match the roads Waymo drives. Even then, a tiny chance like 2.5 × 10^−21 only says the human rate doesn't fit Waymo's count.

## Short answer

- **Freeway rides are paused everywhere as of 2026-12-13.** Waymo's Help Center says: "Freeway routes are currently paused." California's DMV barred Waymo from operating or testing driverless cars on California freeways. The order was issued 2026-11-11 and made public 2026-11-17. Waymo then paused driverless freeway rides in all its markets: the SF Bay Area, Los Angeles, Phoenix, Miami and Austin. Neither Waymo nor the DMV has given a date for resuming. The DMV says the restriction stays "until Waymo demonstrates it has taken effective corrective actions." The DMV order itself is known only through news reports; I found no DMV press release.
- **History of public freeway rides:**
  - 2025-11-12: launched for some public riders in the SF Bay Area, Phoenix and LA (Waymo blog).
  - 2026-04-15: Miami added (Waymo blog).
  - About 2026-05-19 to 2026-07-29: paused in SF, LA, Phoenix and Miami over trouble in construction zones (news). Return began in Phoenix on 2026-07-29, with LA and the Bay Area following.
  - About 2026-09-23: Austin added through Uber (news only).
  - About 2026-11-17: paused again, in every market.
  - Access was always gradual, never open to all riders. Dallas reached freeway testing only (2026-08-04). I found no freeway-ride announcement for Atlanta.
- **The hub's crash rates do not include freeway crashes.** The hub compares "surface streets" only. In the June 2026 CSVs, the crash counts used in the comparison equal the surface-street-only counts. Waymo's 9 freeway crashes are listed but left out.
- **The pauses change nothing in the hub comparison or the lesson's number.** The comparison was already surface-streets-only, with data through June 2026. The November incidents fall after that window, and no hub release covering them was found. The 2.5 × 10^−21 figure is unchanged.
- **The human benchmark is adjusted for road type and location, not weather.** Road type is a filter: freeways and non-passenger vehicles are excluded. Location works in two steps: crash data from Waymo's own counties only, then reweighting by where in those counties Waymo drives. There is **no weather adjustment**. Snow is missing from both datasets because Waymo's cities don't get appreciable snow. Time of day is explicitly not adjusted either.
- **Still accurate:** "highways" is excluded from the human rate; the hub does adjust the human rate toward where Waymo drives; the 2.5 × 10^−21 figure still matches the June 2026 data; the "only says the human rate doesn't fit" caveat holds.
- **Imprecise or unstable:**
  - "In snow" reads as an adjustment the hub doesn't make.
  - "Match the roads" understates what the location adjustment actually does.
  - "A car that drives city streets" happens to describe today's service while freeways are paused. But Waymo has carried riders on freeways in five metros and is trying to resume, so it is a fact that can flip at any time.

## 1. Are Waymo freeway rides public, where, and since when?

### Status as of 2026-12-13: paused in every market

- **Waymo Help Center, "Freeway routes"** (https://support.google.com/waymo/answer/16580405, linked from https://waymo.com/faq/): "Freeway routes are currently paused. While we work to resume these routes, pay attention to your dropoff time before requesting a ride." The page also still says "Freeway access is currently limited, so not all riders can take freeway trips yet." It gives no date and no timeline for resuming.
- **California DMV order (news only).** I found no press release on the DMV newsroom (https://www.dmv.ca.gov/portal/news-and-media/). Its latest AV release found is from 2026-04-28, about new regulations. The details below agree across outlets:
  - The order was issued 2026-11-11 and made public 2026-11-17.
  - It bars Waymo from operating or testing driverless vehicles on California freeways.
  - It calls Waymo's driverless freeway operations an "imminent hazard to public safety".
  - It cites two incidents: three Waymo cars entering an active construction closure on US-101 near Burlingame (2026-11-05), and a Waymo trying to pass a CHP traffic break on I-280 in San Francisco (2026-11-06).
  - It notes similar incidents on 2026-05-18, despite an earlier restriction and corrective actions.
  - It stays in place "until Waymo demonstrates it has taken effective corrective actions."
  - Sources: TechCrunch, 2026-11-17 (https://techcrunch.com/2026/11/17/waymo-suspends-freeway-rides-nationwide-after-california-dmv-order/); SF Standard, 2026-11-17 (https://sfstandard.com/2026/11/17/california-dmv-bans-waymo-from-freeways/); AP via KOMO, 2026-11-18 (https://komonews.com/news/nation-world/waymo-suspends-driverless-freeway-rides-after-california-safety-order).
- **Waymo statement (to TechCrunch):** "we have also temporarily restricted freeway operations across our other operating markets to evaluate our performance."
  - Waymo says it is working with the DMV and other state officials "to resume freeway operations". It gave no timeline.
  - Surface-street service continues.
  - Waymo is still testing on freeways with trained specialists behind the wheel (AP via KOMO).
  - The markets paused were the SF Bay Area, Los Angeles, Phoenix, Miami and Austin (AP via KOMO).
- I found no report of freeway rides resuming between 2026-11-17 and 2026-12-13.

### Earlier history

| Date | Event | Source |
|---|---|---|
| 2025-11-12 | Public freeway rides begin (gradual rollout) in the SF Bay Area, Phoenix and LA | Waymo blog: https://waymo.com/blog/2025/11/taking-riders-further-safely-with-freeways/ |
| 2026-01-29 | SFO and SJC airport rides use "our recently offered freeway access" | Waymo blog: https://waymo.com/blog/2026/01/waymo-rides-at-sfo/ |
| 2026-04-15 | Miami highway trips introduced, opt in through the app | Waymo blog: https://waymo.com/blog/2026/04/floridas-new-way-to-ride/ |
| ~2026-05-19 | Freeway rides paused in SF, LA, Phoenix and Miami over construction-zone handling. Waymo: "expect to resume these routes soon" | News: TechCrunch, 2026-05-21 (https://techcrunch.com/2026/05/21/waymo-halts-freeway-rides-after-robotaxis-struggle-in-construction-zones/); ABC7, 2026-05-22 (https://abc7news.com/post/waymo-pauses-freeway-rides-robotaxis-san-francisco-la-phoenix-miami-improve-response-construction-zones/19150225/). The 05-19 start date comes from later reports. The DMV later referred to a restriction after the 05-18 incidents. |
| 2026-07-29 | Gradual return starts in Phoenix, announced in a Waymo post on X. LA and the Bay Area follow "in the coming days". Waymo cited software updates for freeway construction zones | News: TechCrunch, 2026-07-29 (https://techcrunch.com/2026/07/29/waymo-robotaxis-are-starting-to-return-to-freeways/); KJZZ, 2026-07-30 (https://www.kjzz.org/business/2026-07-30/after-a-2-month-pause-for-updates-waymos-gradually-return-to-phoenix-freeways). I didn't verify the X post itself. |
| 2026-08-04 | Dallas: fully autonomous freeway **testing** to begin soon, not rides | Waymo short: https://waymo.com/blog/shorts/dallas-open-to-all/ |
| ~2026-09-23 | Austin (via Uber): freeways on "select trips", gradual. No Waymo post found | News only: CBS Austin, 2026-09-23 (https://cbsaustin.com/news/local/story/waymo-begins-offering-driverless-freeway-rides-in-austin); Spectrum News, 2026-09-24 (https://spectrumlocalnews.com/tx/south-texas-el-paso/news/2026/09/24/waymo-expands-fully-autonomous-freeways-rides-in-austin) |
| 2026-11-11 / 11-17 | California DMV order; Waymo pauses freeway rides in every market | See above |
| Atlanta | Named as a future freeway market in Nov 2025. No launch announcement found | Nov 2025 blog |

Notes:

- **Nov 2025 post:** freeway access goes to "a growing number of public riders", with more added over time and an in-app sign-up for early access. It cites "millions of miles logged on freeways" with employees and guests, and announced curbside service at SJC. Corroborated by NBC News (https://www.nbcnews.com/tech/innovation/waymo-says-self-driving-taxis-will-drive-customers-freeways-rcna242426), 2025-11-12.
- **Austin, news only:** CBS Austin reports fully autonomous freeway testing in Austin from February 2026, and "more than 1 million fully autonomous freeway miles with riders" across Waymo's freeway markets as of September 2026.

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
| "for a car that drives city streets" | True for now, but unstable | Waymo carried public riders on freeways in five metros between 2025-11-12 and ~2026-11-17. Freeway rides have been paused in every market since then (Help Center: "currently paused"), and Waymo is working to resume them. The hub's *comparison* is surface-streets-only either way. |
| "the Waymo hub adjusts the human rate to match the roads Waymo drives" | Partly accurate, understated | Road type is a filter (no freeways, passenger vehicles only). The main adjustment is location: Waymo's counties, reweighted by S2 cell to where Waymo drives. "Roads" could suggest road type only. |
| "a tiny chance like 2.5 × 10^−21" | Accurate (June 2026 data) | Reproduced from CSV3: Poi(57.876), P(X ≤ 3) = 2.49 × 10^−21. |
| "only says the human rate doesn't fit Waymo's count" | Accurate | This is a statistical caveat that doesn't depend on any of the facts above. |

## What any rewrite must not claim

Wording is the human's decision. Based on the sources above, a rewrite should not say or imply that:

- the human benchmark is adjusted for weather or snow;
- it is adjusted for time of day;
- Waymo has never driven riders on freeways, or that it cannot (it did in five metros until the November 2026 pause);
- Waymo currently gives public freeway rides (paused in every market as of 2026-12-13), or that it will resume on a particular date (neither Waymo nor the DMV has given one);
- all Waymo riders, or all rides, got freeway trips while freeway rides were offered;
- the freeway pause changes the hub's comparison or the 2.5 × 10^−21 figure (it doesn't: the comparison was surface-only and the data end in June 2026);
- the hub's crash rates include freeway driving;
- Waymo offers freeway rides in Atlanta or Dallas (testing only in Dallas; no announcement found for Atlanta);
- the hub *states* that its mileage excludes freeway miles. The methodology paper says so, but the hub page and data dictionary don't spell it out for the current release.

## Sources (accessed 2026-12-12 unless marked)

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
- Added 2026-12-13: Waymo Help Center, "Freeway routes": https://support.google.com/waymo/answer/16580405
- Added 2026-12-13: California DMV newsroom (no release found on the freeway order): https://www.dmv.ca.gov/portal/news-and-media/
- Added 2026-12-13, news: TechCrunch, 2026-05-21, 2026-07-29 and 2026-11-17; ABC7, 2026-05-22; KJZZ, 2026-07-30; SF Standard, 2026-11-17; AP via KOMO, 2026-11-18. All linked in section 1.

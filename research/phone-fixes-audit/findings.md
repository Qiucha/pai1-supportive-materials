# Phone audit: the ▼ here tag at 390px, and sideways scroll under text zoom

Research for [Which guide steps lose their ▼ here tag at 390px, and which formulas overflow under text zoom?](https://github.com/Qiucha/pai1-supportive-materials/issues/116), part of [Wayfinder: fix the phone-only ▼ here tag and formula overflow](https://github.com/Qiucha/pai1-supportive-materials/issues/114).

Measured on `origin/self-guided` at `838190b`, the merge of [Point every guide's ▼ here tag at the exact control](https://github.com/Qiucha/pai1-supportive-materials/pull/111). Headless Chromium (Playwright 1.66, chrome-headless-shell 1255), reduced motion, light theme. Widths and lengths are CSS px.

## Short answer

- **Tag, 390×844:** four action placements in two steps don't start over their control.
  - Week 5 Attack step 3: all three Run buttons, `run-every`, `run-neuron` and `run-grad`. The tag shifts 24px left and covers 70% of that row's Step button.
  - Week 3 Phone step 3: the `step` button. The tag shifts 17px left. It covers no other control, but it starts 6px left of Step.
  - Three more placements are clamped but still start over their control: Week 2 Evens step 4 `reset-die` (−8.5px), Week 4 Boat step 2 `reset` (−6.6px), and Week 6 Audit step 4 `prob-60-label` (−8.6px).
  - No step is moved vertically. Every guide finishes.
- **Tag, 360 and 320 (for information):**
  - Week 5's three Run buttons fail at both widths, shifted 24–25px.
  - Boat `reset` is clamped at 360 (−6.6px) but still starts over it.
  - Phone `step` passes at both widths, because the climb controls wrap differently.
- **Side effect at every width, not new:** the tag sits on the row just above its control, so it often hides part of a neighbouring control's label. At 390px the worst cases are:
  - Phone step 2: the tag covers 60% of Tower A when it points at Tower C.
  - Week 2 Evens step 1: it covers 38% of Roll 100 batches.
  - Week 6 step 2: it covers 38% of EuroCityPersons when it points at EuroCity-Night.
- **Text zoom, 390px wide:**
  - At 200%, Weeks 2, 4, 5 and 6 scroll sideways, by 84, 194, 51 and 129px.
  - At 150%, only Weeks 4 and 6 do, by 49 and 30px.
  - Weeks 1 and 3 never do. The hub moves by 2px at 200%, from its title.
  - This matches the weeks reported in [Build the beginner resources PR](https://github.com/Qiucha/pai1-supportive-materials/issues/104#issuecomment-7454300757).
- **KaTeX is not the main cause.**
  - Only one formula widens the page: Week 6's inline `p=57.876/271{,}300{,}000\approx2.13\times10^{-7}` (`lessons/week6.html:213`, Going deeper), and only at 200%.
  - The rest comes from lab parts: Week 4's boat cards, Week 2's "Your model's treatment mean" box, Week 5's heatmap captions and `p` readout, and Week 6's claim cards and threshold select.
  - Display formulas sit in `.formula { overflow-x: auto }` boxes (`shared/site.css:424`). They never widen the page, but at 150–200% many of them need sideways scrolling inside their own box. That covers Weeks 2–6, Week 3 included.
- **A phone's text-size setting never grows this site's root font today.**
  - `:root { font: 16px/1.58 … }` (`shared/site.css:63`) fixes the root size in px, and the pages have no `<meta name="text-scale">`.
  - Depending on the browser, the setting is either ignored or applied as page zoom, which shrinks the CSS viewport. See the next section.
  - I reproduced "text zoom" by setting the root font size to 150% and 200% (24px and 32px) at 390px wide. That models what happens once the site opts in to text scaling.
- **Page zoom hits the same lab parts.** This is what phones with zoom turned up get today.
  - At 150% (a 260px viewport), Weeks 4, 5 and 6 scroll sideways, by 34, 6 and 20px.
  - At 200% (195px), Weeks 2, 4, 5 and 6 do, and every page gains 5px from the palette select.
  - Fixing the lab parts helps both. The build should check 260px and 195px as well as the 24px and 32px root.

## How #104's text zoom was produced and measured

It isn't recorded.
- [Open each lesson with the foundations it builds on](https://github.com/Qiucha/pai1-supportive-materials/pull/105) has no review comments and no GitHub reviews. The Gemini 4 Neon review ran outside GitHub.
- The PR body and its three commits name no method. Neither do the local session logs that survive.
- The only trace is the commit `7a41b14` message: "Drop white-space: nowrap on the summary. It still fits one line from 300px up at default text size, and now wraps instead of overflowing under text zoom or wider fonts".
- The summary is `font-size: clamp(0.875rem, 4.4vw, 1.3rem)`. It could only overflow if `rem` grew, so the reviewer most likely scaled the root font size, the same way this audit does. That is an inference.

The result agrees with the claim on the weeks: my 200% run lists exactly Weeks 2, 4, 5 and 6. It disagrees on the cause. Only one page-level offender is KaTeX.

## What a phone's text-size setting does, and why root font size is the reproduction

Primary sources:

- **`<meta name="text-scale" content="scale">`**
  - MDN: it opts the page in to having "the `<html>` root element's initial `font-size` scale in proportion to OS and browser-level text scale settings". Without it, on mobile, "OS-level font preferences are ignored". It also says "Don't override the initial `:root` `font-size` with an absolute length value (like `16px`)". ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/text-scale))
  - The CSSWG explainer: with the tag, the initial font size becomes "16px × OS-level scale × UA-level scale", and `rem`/`em` in media queries follow it. ([explainer](https://drafts.csswg.org/css-env-1/explainers/meta-text-scale.html))
  - Chrome's guide: the browser "dynamically scales the root font size (`1rem`)", and `html { font-size: 16px }` can prevent it. ([Chrome guide](https://developer.chrome.com/docs/modern-web-guidance/guides/accessibility/respect-os-text-scale))
- **Chrome on Android without the tag:**
  - The 2023 "Accessibility Page Zoom" PSA says the default *page zoom* accounts for the OS font size. It "will change the overall distribution of window.innerWidth values". At the time it reached 10% of stable users. ([blink-dev PSA](https://groups.google.com/a/chromium.org/g/blink-dev/c/rTNCw0lHmZk))
  - Google's help page describes Settings › Accessibility › Default zoom, which "makes everything on a web page larger". ([Chrome Help](https://support.google.com/chrome/answer/96810?hl=en&co=GENIE.Platform%3DAndroid))
  - A January 2026 post by the tag's proposer reports the OS text setting making no difference in Chrome Android or Safari, and Firefox Android doing "a full page zoom". ([Josh Tumath](https://joshtumath.uk/posts/2026-01-27-try-text-scaling-support-in-chrome-canary))
  - The sources disagree on whether the OS setting reaches Chrome as page zoom or is ignored. In neither case does it grow the root font size.
- **iOS Safari:** it does not scale page text with the OS setting unless the page uses system font keywords such as `-apple-system-body` ([Adrian Roselli, 2026](https://adrianroselli.com/2026/02/honoring-mobile-os-text-size.html); [WebKit](https://webkit.org/blog/3709/using-the-system-font-in-web-content/)). Its aA size control appears to behave like page zoom. I didn't verify that against a source or a device.

What this means for the site:
1. Today, no phone text-size setting enlarges this site's text while keeping a 390px layout. The `:root` 16px blocks the text-scale path, and the remaining paths are page zoom.
2. "Text zoom" as the ticket means it happens if the site adds `<meta name="text-scale" content="scale">` and drops the px root size. It also happens in a browser that scales `rem` text without shrinking the viewport. The root font size becomes 24px or 32px, and the layout stays 390px wide.
   - The reproduction injects `html { font-size: 150% !important }` or `200%` before page scripts run (`addInitScript`), so the labs lay out at the new size.
   - It matches the meta tag at 390px. At this width every `rem` media query in the site (`max-width: 30rem`, `40rem`, `44rem`, `63.99rem`, `min-width: 40rem`, `64rem`) resolves the same way at 16, 24 and 32px. That matters because the override doesn't affect media-query `rem`, while the meta tag does.
   - **Limit:** text set in px doesn't grow, under this method or under the meta tag. That is the SVG labels at 11–30px in `week4.css`, `week5.css` and `week6.css`.
3. For comparison, the script also runs page zoom: 150% and 200% on a 390px phone gives a 260px or 195px CSS viewport at 100% text. That is what Chrome's Default zoom does. See the last table.

## Tag audit

### Method

`research/phone-fixes-audit/tag-audit.cjs` walks every guide in Weeks 1–6 at 390×844, 360×844 and 320×844.
- Each walk uses the same actions as the lab tests in `tests/`, so every setup is met and every action target is shown. Every guide reached its end at every width, with no script errors.
- After each action it waits 150ms and two frames, then records:
  - the step, the phase (setup, predict or action), and the target id (`.act`);
  - where `placeTag()` (`shared/guide.js:104`) wanted the tag's left edge, `A.left − L.left + 10` plus the lab's 1px border, and where it was drawn;
  - whether the tag starts over the target (the lab tests' check: `tag.left ≥ target.left` and `tag.left < target.right`);
  - every other control the tag overlaps. These are buttons, inputs, selects, labels, tabs and radios, counted by overlap area and by the share of that control covered.
- **Why it's clamped:** `placeTag()` keeps the tag's left edge at most `lab width − tag width − 6`. The tag is 72px wide, and the lab is 358px at 390, so the most is 281px. Any target starting more than about 271px into the lab gets shifted left.
- **Coverage:** every `target`/`setupTarget` id in `lessons/*.js` was seen, except `tower-a`. That one is the Phone step 3 setup target, shown only if Tower A is off. It sits at the left edge, like Tower B and C, which pass.
- **Transient:** right after Next, the tag can sit at a stale spot for a frame or two before the layout settles. Phone step 2 at 390 showed it once, settled within 50ms. Not counted.

### Placements that don't start over their control

| Width | Lab, step | Target | Wanted left → drawn | Offset | Covers instead |
|---|---|---|---|---|---|
| 390 | Week 5 Attack, step 3 action | `run-every`, `run-neuron`, `run-grad` | 305 → 281 | −24.2 | that row's Step button, 70% of it (1150 px²) |
| 390 | Week 3 Phone, step 3 action | `step` | 297.5 → 281 | −16.7 | nothing. The tag starts 5.6px left of Step, over the gap after the α box |
| 360 | Week 5 Attack, step 3 action | the same three Run buttons | 275 → 251 | −24.2 | that row's Step button, 70% |
| 320 | Week 5 Attack, step 3 action | the same three Run buttons | 235.6 → 211 | −24.7 | that row's Step button, 70% |

Clamped but still starting over the control:
- 390: Evens step 4 setup `reset-die` (−8.5), Boat step 2 setup `reset` (−6.6, also covers 16% of the w₂ slider), Audit step 4 `prob-60-label` (−8.6).
- 360: Boat `reset` (−6.6).

| Week 5 Run, 390 | Phone Step, 390 | Boat Reset, 390 |
|---|---|---|
| ![](screenshots/tag-390-attack-34-run-every.png) | ![](screenshots/tag-390-phone-34-step.png) | ![](screenshots/tag-390-boat-23-reset.png) |

### Tags that hide part of a neighbouring control

These aren't clamped. The tag sits just above its target, so it lands on whatever is in the row above. The biggest at 390px:

| Phone step 2, Tower C (Tower A 60% hidden) | Evens step 1 (Roll 100 batches 38%) | Week 6 step 2, Night (EuroCityPersons 38%) |
|---|---|---|
| ![](screenshots/tag-390-phone-24-tower-c.png) | ![](screenshots/tag-390-evens-14-show-model.png) | ![](screenshots/tag-390-audit-24-dataset-night-label.png) |

### Every placement at 390×844

"Offset" is drawn minus wanted. "Also covers" lists other controls the tag overlaps by 5% or more of their area.

| Lab | Step | Phase | Target | Tag left: wanted → drawn (px) | Offset | Starts over target | Also covers (overlap, % of that control) |
|---|---|---|---|---|---|---|---|
| 1 Faces | 1/3 | predict | `faces-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 1 Faces | 1/3 | action | `given-select` | 32.2 → 32.2 | 0 | yes | `event-select` (Event E) 1664 px², 20% |
| 1 Faces | 2/3 | setup | `given-select` | 32.2 → 32.2 | 0 | yes | `event-select` (Event E) 1664 px², 20% |
| 1 Faces | 2/3 | predict | `faces-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 1 Faces | 2/3 | action | `event-select` | 32.2 → 32.2 | 0 | yes | none |
| 1 Faces | 3/3 | predict | `faces-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 1 Faces | 3/3 | action | `event-select` | 32.2 → 32.2 | 0 | yes | none |
| 1 Lantern | 1/4 | action | `run-one` | 32.2 → 32.2 | 0 | yes | `chances-toggle` 958 px², 19% |
| 1 Lantern | 2/4 | setup | `rule-select` | 23.4 → 23.4 | 0 | yes | none |
| 1 Lantern | 2/4 | predict | `lantern-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 1 Lantern | 2/4 | action | `run-twenty` | 94.4 → 94.4 | 0 | yes | `chances-toggle` 958 px², 19% |
| 1 Lantern | 3/4 | predict | `lantern-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 1 Lantern | 3/4 | action | `chances-toggle` | 23.4 → 23.4 | 0 | yes | `rule-select` 1549 px², 19% |
| 1 Lantern | 4/4 | setup | `rule-select` | 23.4 → 23.4 | 0 | yes | none |
| 1 Lantern | 4/4 | action | `run-twenty` | 94.4 → 94.4 | 0 | yes | `chances-toggle` 958 px², 19% |
| 2 Evens | 1/4 | predict | `evens-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 2 Evens | 1/4 | action | `show-model` | 167.6 → 167.6 | 0 | yes | `roll-hundred` 1664 px², 38% |
| 2 Evens | 2/4 | predict | `evens-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 2 Evens | 2/4 | action | `roll-one` | 32.2 → 32.2 | 0 | yes | none |
| 2 Evens | 3/4 | predict | `evens-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 2 Evens | 3/4 | action | `roll-hundred` | 149.9 → 149.9 | 0 | yes | none |
| 2 Evens | 4/4 | setup | `reset-die` | 289.3 → 280.9 | -8.5 | yes | none |
| 2 Evens | 4/4 | predict | `evens-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 2 Evens | 4/4 | action | `roll-hundred` | 149.9 → 149.9 | 0 | yes | none |
| 2 Fit | 1/3 | predict | `fit-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 2 Fit | 1/3 | action | `rate-ctl` | 34.6 → 34.6 | 0 | yes | none |
| 2 Fit | 2/3 | predict | `fit-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 2 Fit | 2/3 | action | `rate-ctl` | 34.6 → 34.6 | 0 | yes | none |
| 2 Fit | 3/3 | setup | `rate-ctl` | 34.6 → 34.6 | 0 | yes | none |
| 2 Fit | 3/3 | predict | `fit-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 2 Fit | 3/3 | action | `rate-ctl` | 34.6 → 34.6 | 0 | yes | none |
| 3 Terrain | 1/4 | setup | `start-west` | 32.2 → 32.2 | 0 | yes | none |
| 3 Terrain | 1/4 | action | `terrain-map` | 22.4 → 22.4 | 0 | yes | `3D` 417 px², 34%; `Top` 369 px², 27% |
| 3 Terrain | 2/4 | action | `terrain-map` | 22.4 → 22.4 | 0 | yes | `3D` 417 px², 34%; `Top` 369 px², 27% |
| 3 Terrain | 3/4 | setup | `start-east` | 32.2 → 32.2 | 0 | yes | `start-west` 1707 px², 31% |
| 3 Terrain | 3/4 | predict | `terrain-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 3 Terrain | 3/4 | action | `terrain-map` | 22.4 → 22.4 | 0 | yes | `3D` 417 px², 34%; `Top` 369 px², 27% |
| 3 Terrain | 4/4 | action | `show-whole` | 22.4 → 22.4 | 0 | yes | none |
| 3 Phone | 1/4 | predict | `phone-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 3 Phone | 1/4 | action | `candidate-map` | 22.4 → 22.4 | 0 | yes | `Show path preview` 702 px², 22% |
| 3 Phone | 2/4 | action | `tower-b` | 108.6 → 108.6 | 0 | yes | none |
| 3 Phone | 2/4 | action | `tower-c` | 32.2 → 32.2 | 0 | yes | `tower-a` 1453 px², 60%; `tower-b` 159 px², 7% |
| 3 Phone | 3/4 | setup | `start-form` | 22.4 → 22.4 | 0 | yes | none |
| 3 Phone | 3/4 | setup | `alpha` | 228 → 228 | 0 | yes | none |
| 3 Phone | 3/4 | predict | `phone-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 3 Phone | 3/4 | action | `step` | 297.5 → 280.9 | -16.7 | **no** | none |
| 3 Phone | 4/4 | setup | `alpha` | 228 → 228 | 0 | yes | none |
| 3 Phone | 4/4 | action | `run` | 32.2 → 32.2 | 0 | yes | "Step size α" label with its slider `alpha-range` 1293 px², 32% |
| 4 Boat | 1/3 | setup | `boat-0` | 22.4 → 22.4 | 0 | yes | none |
| 4 Boat | 1/3 | predict | `boat-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 4 Boat | 1/3 | action | `w2-ctl` | 37 → 37 | 0 | yes | `w1` 1154 px², 24% |
| 4 Boat | 2/3 | setup | `reset` | 287.5 → 280.9 | -6.6 | yes | `w2` 742 px², 16% |
| 4 Boat | 2/3 | predict | `boat-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 4 Boat | 2/3 | action | `w1-ctl` | 37 → 37 | 0 | yes | none |
| 4 Boat | 3/3 | predict | `boat-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 4 Boat | 3/3 | action | `bias-ctl` | 37 → 37 | 0 | yes | `w2` 1154 px², 24% |
| 5 Attack | 1/4 | setup ¹ | `tab-1` | 22.4 → 22.4 | 0 | yes | none |
| 5 Attack | 1/4 | predict | `attack-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 5 Attack | 1/4 | action | `edited-digit` | 22.4 → 22.4 | 0 | yes | none |
| 5 Attack | 2/4 | action | `edited-digit` | 22.4 → 22.4 | 0 | yes | none |
| 5 Attack | 3/4 | setup | `tab-2` | 140.6 → 140.6 | 0 | yes | none |
| 5 Attack | 3/4 | predict | `attack-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 5 Attack | 3/4 | action | `run-every` | 305 → 280.9 | -24.2 | **no** | Step (Try every pixel) 1150 px², 70% |
| 5 Attack | 3/4 | action | `run-neuron` | 305 → 280.9 | -24.2 | **no** | Step (Wake a neuron) 1150 px², 70% |
| 5 Attack | 3/4 | action | `run-grad` | 305 → 280.9 | -24.2 | **no** | Step (Gradient) 1150 px², 70% |
| 5 Attack | 4/4 | action | `show-every` | 31.2 → 31.2 | 0 | yes | none |
| 6 Audit | 1/4 | setup | `tab-crash` | 22.4 → 22.4 | 0 | yes | none |
| 6 Audit | 1/4 | predict | `audit-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 6 Audit | 1/4 | action | `cutoff` | 22.4 → 22.4 | 0 | yes | none |
| 6 Audit | 2/4 | setup | `tab-misses` | 192.4 → 192.4 | 0 | yes | none |
| 6 Audit | 2/4 | predict | `audit-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 6 Audit | 2/4 | action | `dataset-city-label` | 190.9 → 190.9 | 0 | yes | none |
| 6 Audit | 2/4 | action | `dataset-day-label` | 27.2 → 27.2 | 0 | yes | `dataset-bdd-label` 290 px², 16% |
| 6 Audit | 2/4 | action | `dataset-night-label` | 145.4 → 145.4 | 0 | yes | `dataset-bdd-label` 503 px², 28%; `dataset-city-label` 809 px², 38% |
| 6 Audit | 3/4 | setup | `tab-stop` | 22.4 → 22.4 | 0 | yes | `tab-crash` 1707 px², 31% |
| 6 Audit | 3/4 | predict | `audit-g-chips` | 33.8 → 33.8 | 0 | yes | ⓘ How the test works 43 px², 7% |
| 6 Audit | 3/4 | action | `stickers-on-label` | 145.8 → 145.8 | 0 | yes | none |
| 6 Audit | 4/4 | setup | `tab-calibration` | 192.4 → 192.4 | 0 | yes | `tab-misses` 1707 px², 31% |
| 6 Audit | 4/4 | predict | `audit-g-chips` | 33.8 → 33.8 | 0 | yes | none |
| 6 Audit | 4/4 | action | `prob-60-label` | 289.5 → 280.9 | -8.6 | yes | none |

¹ Attack step 1's setup (`tab-1`, "First, open Edit by hand.") only shows if stage 2 is open. A second run opened Three ways first to record it.

At 360 and 320, every placement starts over its control except the ones in the table above. The full list for all three widths is in `tag-audit.json`.

## Text zoom audit

### Method

`research/phone-fixes-audit/zoom-audit.cjs` loads the hub and each lesson at 390×844, opens every `<details>`, and waits for fonts. It runs once per setting: text at 100%, 150% and 200% (root font 16, 24 and 32px), plus page zoom at 260px and 195px wide.
- The page scrolls sideways when `documentElement.scrollWidth > clientWidth`. That is the "page scrolls sideways by" number.
- **Page-level offenders:** elements, or text runs, whose right edge is past the screen with no clipping or scrolling ancestor. Only the innermost ones are listed. Text runs are checked as well as boxes, because text can overflow a box that itself fits; that is what happens in Week 6's claim rows.
- **Formula boxes:** a display formula inside `.formula` counts only when its content is wider than the box. KaTeX internals with `overflow: hidden` roll up to their `.katex`.
- **Source lines:** for a formula, the script reads the TeX from KaTeX's MathML annotation and searches the page source for it.

### How far each page scrolls sideways (px past the screen)

| Page | text 100% | text 150% | text 200% | page zoom 150% (260px) | page zoom 200% (195px) |
|---|---|---|---|---|---|
| Hub | 0 | 0 | 2 | 0 | 5 |
| Week 1 | 0 | 0 | 0 | 0 | 5 |
| Week 2 | 0 | 0 | 84 | 0 | 45 |
| Week 3 | 0 | 0 | 0 | 0 | 5 |
| Week 4 | 0 | 49 | 194 | 34 | 99 |
| Week 5 | 0 | 0 | 51 | 6 | 39 |
| Week 6 | 0 | 30 | 129 | 20 | 64 |

### Page-level offenders (what makes the page scroll sideways)

"Width" is the element's box; "past" is how far its right edge, or its text, ends beyond the 390px screen.

| Page | Text zoom | Element | Source | Width | Past the edge |
|---|---|---|---|---|---|
| Week 4 | 150% | right-column boat cards `#boat-1`, `#boat-3` (longest names) | `#boat-options` two `1fr` columns (`week4.css:59`); `.boat-card` (`week4.css:60`, svg `flex: 0 0 3.2rem` at `:63`) | 194 | 49 |
| Week 6 | 150% | claim example rows (rain audit) | `lessons/week6.html:221` `.claim-example` (`week6.css:26–28`); blurred until answered, but laid out | 67 | 30 |
| Hub | 200% | hub title "Probability for AI" | `index.html` `<h1>` (`site.css:182–185`) | 326 | 2 |
| Week 2 | 200% | "Your model's treatment mean" box | `lessons/week2.html:108`; `#rate-means` two `1fr` columns (`week2.css:40`), `.mean` (`week2.css:41–44`) | 202 | 84 |
| Week 4 | 200% | right-column boat cards `#boat-1`, `#boat-3` (longest names) | `#boat-options` two `1fr` columns (`week4.css:59`); `.boat-card` (`week4.css:60`, svg `flex: 0 0 3.2rem` at `:63`) | 258 | 194 |
| Week 5 | 200% | `p` readout `#probability` | `lessons/week5.html:147`; `#score-card .score-row` / `.p-read` (`week5.css:104–107`) | 91 | 6 |
| Week 5 | 200% | heatmap captions ("h4 · against 3 · 0.06") | `#attack .heatmaps` `repeat(2, 132px)` columns, captions 132px wide and `nowrap` (`week5.css:64–67`) | 132 | 51 |
| Week 6 | 200% | inline formula `p=57.876/271{,}300{,}000\approx2.13\times10^{-7}` (Going deeper, closed by default) | `lessons/week6.html:213` | 385 | 28 |
| Week 6 | 200% | threshold select with its label | `lessons/week6.html:217` `<label>` around `<select id="rain-threshold">` | 379 | 21 |
| Week 6 | 200% | claim card rows `#claim-failure`, `#claim-compared` | `#claim-card dl` `auto minmax(0, 1fr)` columns (`week6.css:86–88`); rows at `lessons/week6.html:117–119` | 3 | 47 |
| Week 6 | 200% | claim example rows (rain audit) | `lessons/week6.html:221` `.claim-example` (`week6.css:26–28`); blurred until answered, but laid out | 0 | 129 |

### Formulas that scroll inside their own box

These never widen the page (`.formula { overflow-x: auto }`), but the reader has to swipe the formula sideways. "Box" is the visible width, "content" the formula's width. "Closed" means inside a `<details>` that starts closed.

| Page | Source | Formula | 150%: box → content | 200%: box → content | Starts |
|---|---|---|---|---|---|
| Week 2 | lab, drawn by `lessons/week2-rate.js` | `H \sim \mathrm{Bin}(4,\,0.45),\quad S \sim \mathrm{Ber}(p_s)` | 278 → 339 | 242 → 451 | open |
| Week 2 | lab, drawn by `lessons/week2-rate.js` | `E[A] = 1.80 + p_s = 1.80 + 0.50 = 2.30` | 278 → 400 | 242 → 529 | open |
| Week 2 | `lessons/week2.html:134` | `P(Y=1)=p,\qquad P(Y=0)=1-p.` | fits | 323 → 485 | closed |
| Week 2 | `lessons/week2.html:136` | `P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}` | fits | 323 → 383 | closed |
| Week 2 | `lessons/week2.html:141` | `H\sim\operatorname{Bin}(4,0.45),\quad S\sim\operatorname{…` | fits | 323 → 408 | closed |
| Week 2 | `lessons/week2.html:143` | `\begin{aligned}P(A=k)&=(1-p_s)P(H=k)\\&\quad+p_sP(H=k-1)\…` | fits | 323 → 394 | closed |
| Week 2 | `lessons/week2.html:145` | `E[A]=4(0.45)+p_s=1.80+p_s.` | fits | 323 → 415 | closed |
| Week 2 | `lessons/week2.html:147` | `E[A_{\mathrm{treatment}}]-E[H_{\mathrm{control}}]=p_s.` | fits | 323 → 392 | closed |
| Week 3 | `lessons/week3.html:253` | `d_i=\sqrt{(x-x_i)^2+(y-y_i)^2+8^2}` | fits | 323 → 415 | closed |
| Week 3 | `lessons/week3.html:256` | `\begin{aligned}L_i(x,y)&=P(K_i=k_i\mid x,y)\\&=\binom{50}…` | fits | 323 → 404 | closed |
| Week 3 | `lessons/week3.html:264` | `P(\text{packets}\mid x,y)=\prod_i L_i(x,y)` | fits | 323 → 385 | closed |
| Week 3 | `lessons/week3.html:273` | `(x,y)_{\text{next}}=(x,y)+\alpha\,\nabla\ell(x,y)` | fits | 323 → 378 | closed |
| Week 3 | `lessons/week3.html:301` | `\nabla\ell_i=\frac{50p_i-k_i}{4.5d_i}(x-x_i,y-y_i)` | fits | 323 → 391 | closed |
| Week 4 | `lessons/week4.html:16` | `z=w_1x_1+w_2x_2+b,\qquad p=\sigma(z)` | fits | 326 → 444 | open |
| Week 4 | `lessons/week4.html:60` | `z=3(0.55)-2(0.65)-0.5=-0.15` | fits | 323 → 459 | closed |
| Week 4 | `lessons/week4.html:112` | `L=\frac{1}{n}\sum_i[y_i\log p_i+(1-y_i)\log(1-p_i)]` | 340 → 385 | 323 → 512 | closed |
| Week 4 | `lessons/week4.html:112` | `w_j\leftarrow w_j+\alpha\frac{1}{n}\sum_i(y_i-p_i)x_{ij}` | fits | 323 → 378 | closed |
| Week 5 | `lessons/week5.html:174` | `h_i(x)=\sigma\left(b_i+\sum_{j=1}^{784}w_{ij}x_j\right),\…` | 340 → 402 | 323 → 536 | closed |
| Week 5 | `lessons/week5.html:176` | `z=b_{\text{out}}+\sum_{i=1}^{4}v_i h_i(x),\qquad p=P(\tex…` | 340 → 466 | 323 → 615 | closed |
| Week 5 | `lessons/week5.html:179` | `\begin{aligned}\frac{\partial p}{\partial x_j}&=p(1-p)\su…` | fits | 323 → 435 | closed |
| Week 5 | `lessons/week5.html:180` | `\begin{aligned}\frac{\partial\log p}{\partial x_j}&=\frac…` | fits | 323 → 454 | closed |
| Week 6 | `lessons/week6.html:192` | `\begin{aligned}P(X\le 3)&=\sum_{j=0}^{3}e^{-57.876}\frac{…` | fits | 323 → 408 | closed |
| Week 6 | `lessons/week6.html:193` | `\text{standard error of }\hat p\approx\sqrt{\frac{\hat p(…` | fits | 323 → 413 | closed |
| Week 6 | `lessons/week6.html:193` | `\text{standard error of the gap}\approx\sqrt{\frac{\hat p…` | 340 → 523 | 323 → 687 | closed |
| Week 6 | `lessons/week6.html:194` | `\text{gap}=\text{the model's probability}-\text{how often…` | 340 → 521 | 323 → 680 | closed |
| Week 6 | `lessons/week6.html:206` | `\sqrt{\frac{0.06\times0.94}{200}+\frac{0.2\times0.8}{30}}…` | 275 → 326 | 236 → 441 | closed |

### Page zoom, for comparison

- 150% (260px), Week 4: 34px, from `#boat-1`, `#boat-3`
- 150% (260px), Week 5: 6px, from figcaption "h2 · for 3 · 0.94", figcaption "h4 · against 3 · 0.06"
- 150% (260px), Week 6: 20px, from dd "a labeled pedestrian the detec", dd "100 labeled pedestrians in rai"
- 200% (195px), Hub: 5px, from `#palette-select`, h1 "Probability for AI"
- 200% (195px), Week 1: 5px, from `#palette-select`
- 200% (195px), Week 2: 45px, from `#palette-select`, span "Your model's treatment mean", `#rate-predicted`, span "yeses per person · moves with "
- 200% (195px), Week 3: 5px, from `#palette-select`
- 200% (195px), Week 4: 99px, from `#palette-select`, `#boat-1`, `#boat-3`
- 200% (195px), Week 5: 39px, from `#palette-select`, figcaption "h2 · for 3 · 0.94", figcaption "h4 · against 3 · 0.06", `#probability`
- 200% (195px), Week 6: 64px, from `#palette-select`, formula `p=57.876/271{,}300{,}000\appro…`, `#rain-threshold`, `#claim-failure`, `#claim-compared`, dd "a labeled pedestrian the detec", dd "100 labeled pedestrians in rai", dd "the dry-weather miss rate", dd "rain misses 5 or more points m"

### Screenshots (390px wide, left edge in view, so the cut-off shows on the right)

| Week 4 boat cards, 200% | Week 6 inline formula, 200% | Week 2 means box, 200% |
|---|---|---|
| ![](screenshots/zoom-text200-week4.png) | ![](screenshots/zoom-text200-week6.png) | ![](screenshots/zoom-text200-week2.png) |

| Week 5 heatmap captions, 200% | Week 4 boat cards, 150% | Week 6 formula box at line 193, 200% |
|---|---|---|
| ![](screenshots/zoom-text200-week5.png) | ![](screenshots/zoom-text150-week4.png) | ![](screenshots/zoom-text200-week6-formula-box.png) |

More in `screenshots/`: `zoom-text150-week6.png` (the blurred claim example), `zoom-text200-index.png`, and one `*-formula-box.png` per week at 200%.

### Notes

- **Week 6 claim rows:** the `dt` column is `auto` and the `dd` column `minmax(0, 1fr)`. At 200% the labels ("I'd look closer if", "Compared with") take nearly the whole width, so the `dd`s shrink to 0–3px and their text runs off the right edge.
- **Week 4 boat cards:** `1fr` columns don't shrink below a card's min-content width. That width is the svg's `3.2rem` basis plus the longest word, both of which grow with text zoom. So at 150% the two columns need more room than the lab has, even with the names wrapped to three lines.
- **Week 6 at 150%** scrolls only because of the blurred claim example in the "Think first" block (`lessons/week6.html:221`). The lab's claim card still fits at 150%.
- **Week 1 and Week 3** never scroll the page under text zoom. Week 3's formulas need in-box scrolling at 200% only.

## Reproduce

```sh
export PLAYWRIGHT_MODULE=/path/to/node_modules/playwright
export CHROMIUM_EXECUTABLE=/path/to/chrome-headless-shell   # optional
node research/phone-fixes-audit/tag-audit.cjs 390 360 320   # → tag-audit.json, screenshots/tag-390-*.png
node research/phone-fixes-audit/zoom-audit.cjs              # → zoom-audit.json, screenshots/zoom-*.png
```

`tag-audit.cjs` writes a screenshot for every 390px placement that is clamped or overlaps another control. Only the six referenced above are committed.

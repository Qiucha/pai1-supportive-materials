# Week 1 walkthrough: where it feels rough

Research for [Where does Week 1 feel rough to a learner who knows the basics but isn't confident?][q]. This list is for the human to sort. Nothing here is fixed.

## Method

- **Page:** `lessons/week1.html` on `origin/self-guided` at `652ff87`. Opened over `file://` in headless Chromium 159 (Python Playwright), at 1366×768 and 390×844 (mobile emulation with touch).
- **What I did:** ran both labs (Run 1, Run 20, both rules, the prefix table), tried every Event × Evidence pair, opened every math, check and Going deeper disclosure, and tabbed through the page.
- **Measured:** distances from each control to the output it changes, interaction time, horizontal overflow, select-text fit and console errors.
- **Specs:** I walked the approved prototypes too (`prototype/week1-faces` at `8d2f6de` holds both `week1-lantern.html` and `week1-faces.html`). I stepped through each guide at both sizes, so the "Fixed by spec?" verdicts are based on using the prototypes, not only on reading the spec text.
- **Screenshots:** `research/week1-walkthrough/`. `desktop-*` and `phone-*` show the current page; `proto-*` show the spec prototypes, where the black "PROTOTYPE" panel is the prototype's debug bar and not part of the design.

**Things that are fine:**
- Every interaction responds in under 50ms (Run 20 took 24–38ms).
- There are no console errors, and KaTeX renders offline (22 formulas).
- No page-level horizontal scroll at 390px, and no formula is clipped.
- Tab order follows reading order.

**Not covered here, because other tickets own it:**
- Whether the examples match real models: [Do Week 1's examples match how real models and probability work?][ex].
- Phone layout of the new labs: [How does Week 1 behave below 1000px wide?][phone].
- When the guide auto-opens: [When does a guide open by itself if the lab is almost as tall as the screen?][open].

**Spec links:** lantern spec = [What is the full spec for the Week 1 lantern lab: layout and guide script?][lantern]. Count-faces spec = [What is the full spec for the Week 1 count-faces lab: layout and guide script?][faces]. Rename = [Week 1: say "given event" instead of "evidence" in the lesson text][rename]. Standing decisions = [Wayfinder: one-screen labs with martini-glass guides][map10].

## A. Current page: the labs

1. **Lantern lab: Run 20's result appears off screen.**
   - **What's rough:** at 1366×768, pressing Run 20 visibly changes only the highlighted path. The counts table starts 537px below the Run buttons (548px on phone to the latest card, 699px to the counts).
   - **Why:** a beginner presses Run 20, sees almost nothing happen, and has to scroll to find what changed. That breaks the "act, then look" loop the lab depends on.
   - **Fixed by spec?** Yes. In the lantern spec the counts sit in the side column next to the tree (`proto-desktop-lantern-s3-done.png`).
   - **Suggested fix:** build the spec.
   - **Screenshots:** `desktop-04-lantern-run20-viewport.png`, `desktop-05-lantern-run20-whole-lab.png`.

2. **Lantern lab: the chance of a whole ending is never shown in the lab.**
   - **What's rough:** the lab shows first-word bars, then the latest path's second-word bars, and the full second-word table is hidden in "See every prefix distribution". The product (warm glow 37.5%, faint light 18%) appears nowhere in the lab.
   - **Why:** check 1 ("warm light or faint light?") and the "20 × 0.375 = 7.5" idea depend on that product. The learner has to find two numbers in different places and multiply them in their head.
   - **Fixed by spec?** Yes, through the full branch tree plus **Show continuation chances**.
   - **Suggested fix:** build the spec.
   - **Screenshots:** `desktop-05-lantern-run20-whole-lab.png`, `desktop-07-lantern-prefix-table.png`.

3. **Lantern lab: the first word's chances are shown twice, and the second word's appear only after a run.**
   - **What's rough:** the first-token bars and the "First token" node list show the same 50/30/20. The "Second token" column reads "Run a continuation to expand its branch" until the first run.
   - **Why:** a reader who isn't confident spends effort matching two views of the same numbers, and can't see the whole tree before acting.
   - **Fixed by spec?** Yes, one tree replaces both.
   - **Suggested fix:** build the spec.
   - **Screenshot:** `desktop-02-lantern-start.png`.

4. **Lantern lab: counts silently add up across presses and clear on a rule change.**
   - **What's rough:** Run 1 followed by Run 20 gives "Total runs: 21". That makes "compare with 20 × chance" awkward. Changing the rule wipes the counts with no message.
   - **Why:** the learner can't tell why their 20 runs read /21, or where their counts went.
   - **Fixed by spec?** Partly.
     - The spec keeps the clear-on-change behaviour but adds an ⓘ ("Changing the rule clears the counts").
     - Step 4's setup guarantees a fresh 20.
     - In explore freely the counts still add up (Run 1 + Run 20 = 21), and the ⓘ is the only notice that a rule change clears them.
   - **Suggested fix:** consider a one-line flash in `status` / `count-note` ("Counts cleared") on a rule change.
   - **Screenshot:** `desktop-05-lantern-run20-whole-lab.png`.

5. **Count-faces lab: the result line is far from both selects.**
   - **What's rough:** at 1366×768 the conditional-probability card is 862px below the Evidence select, and the independence line is 925px below Event E.
   - **Why:** changing a select visibly changes only the diagram. The number the lesson is about is off screen.
   - **Fixed by spec?** Yes. `compare` and `relation` sit beside the diagram (`proto-desktop-faces-s3-free.png`).
   - **Suggested fix:** build the spec.
   - **Screenshots:** `desktop-08-die-start-viewport.png`, `desktop-10-die-six-even-whole-lab.png`.

6. **Count-faces lab: the start state already gives away check 2.**
   - **What's rough:** with Evidence = **All faces**, the card already reads "They are dependent. Conditioning on even or odd changes the probability of E." The learner has chosen no evidence, and the sentence talks about evidence they never picked.
   - **Why:**
     - It answers the six-versus-multiple-of-three question before the learner tries anything.
     - It describes a comparison the screen doesn't show.
   - **Fixed by spec?** Yes. `relation` reads "Choose a given event to compare E with it." while Given is Nothing.
   - **Suggested fix:** build the spec.
   - **Screenshot:** `desktop-08-die-start-viewport.png` (run log in Method).

7. **Count-faces lab: fractions use different forms.**
   - **What's rough:** results read "Conditional probability: 0/3" and "3/6" (not reduced), next to "1/3" elsewhere and "E: 3/6" in the list.
   - **Why:** a learner comparing "1/6 → 1/3" with "3/6" or "0/3" has to reduce them in their head to see whether anything changed. That comparison is the whole point of the lab.
   - **Fixed by spec?** Yes. Every line uses "n of d = fraction" (prototype: "Given F (even): 0 of 3 = 0").
   - **Suggested fix:** build the spec.
   - **Screenshot:** `desktop-11-die-odd-even-whole-lab.png`.

8. **Count-faces lab: jargon inside the panel.**
   - **What's rough:** the panel says "sample space S", "subset", "Conditioning", "E ∩ F", "E ∪ F", "complement", "inclusive union", "mutually exclusive" and "Evidence". It does this before the learner has touched anything, in three muted paragraphs plus a result card.
   - **Why:** each is a new term for something the diagram already shows. This is the kind of wording the standing preference "no new terms for beginners" rules out.
   - **Fixed by spec?** Yes inside the lab: Given, Not E, E and F (both), E or F, "share no faces", with hints moved into ⓘ tips. But see item 12 for the math section.
   - **Suggested fix:** build the spec.
   - **Screenshot:** `desktop-11-die-odd-even-whole-lab.png`.

9. **Count-faces lab: the "Odd only" option doesn't say how it relates to F.**
   - **What's rough:** F is fixed as "even", yet the Evidence menu offers All faces / Even only / Odd only.
   - **Why:** a beginner can't tell whether "Odd only" changes F or is something else.
   - **Fixed by spec?** Yes: "Not F: odd", with the side line "Given not F (odd)".
   - **Suggested fix:** build the spec.

10. **The die lab has no reading of its own.**
    - **What's rough:** the only reading section ("A rule for the next token") is about the lantern. The die lab starts cold, with its definitions inside the panel.
    - **Why:** it is a jump from tokens to dice, with no sentence saying why conditioning comes next.
    - **Fixed by spec?** Partly. The count-faces spec adds a one-line reading above the lab, and guide step 1 bridges from the lantern ("a word's chance hung on the word before"). Nothing in the lesson prose itself makes that link.
    - **Suggested fix:** add one sentence to the reading that names the link: "the second word's chance depended on the first; now we ask the same of a die".

## B. Current page: reading, math, checks

11. **Lesson prose: too much token jargon for this audience.**
    - **What's rough:**
      - The hook uses "token" before it is defined.
      - The reading uses "next-token probabilities", "updated prefix", "distribution" and "greedy decoding" (a second name for Pick the highest).
      - The "Where we are" box opens with "Use a probability distribution to choose an outcome".
    - **Why:** for a learner who knows "the next word gets picked by probability" but isn't confident, this is four new terms in three short paragraphs. The lab then calls the same thing "Selection rule".
    - **Fixed by spec?** Partly.
      - The lantern spec's reading line ("The assistant adds two words… a rule decides how it uses them") is plainer. The spec doesn't say whether it replaces the whole "A rule for the next token" section or only the lab intro.
      - The rename covers only "evidence".
    - **Suggested fix:**
      - Keep "token" (it is the faithful term) but define it in the hook.
      - Mention "greedy decoding" once, as "(often called greedy decoding)".
      - Drop "updated prefix" and "distribution" from the first screen.
      - Check with [Do Week 1's examples match how real models and probability work?][ex] before cutting terms that models really use.
    - **Screenshot:** `desktop-01-top.png`.

12. **Math section: symbols and terms the lab no longer uses.**
    - **What's rough:** after the spec, the lab says Not E / E and F (both) / E or F / "share no faces". The math section still says E^c, ∪, ∩, "complement", "mutually exclusive", "Separate exclusivity from independence" and "sample space", with no line linking the words to the symbols.
    - **Why:** the learner meets the symbols cold, one scroll below the friendlier words.
    - **Fixed by spec?** No. The rename covers only "evidence".
    - **Suggested fix:** in each math disclosure, add the plain name next to the first use of each symbol, for example "Not E, written $E^c$". Retitle "Separate exclusivity from independence" as something like "Sharing no faces is not independence".
    - **Screenshot:** `desktop-12-math-open.png`.

13. **Math section: check 2's answer appears before check 2.**
    - **What's rough:** "Count complements, unions, and evidence" says "A six… changes from 1/6 to 1/3. A multiple of three… stays at 1/3". That is check 2's answer word for word, and the math section comes before the checks. At desktop width the math sits in the left column right beside the die lab.
    - **Why:** check 2 can't work as a prediction for anyone who opened the math.
    - **Fixed by spec?** Partly. Under [Wayfinder: one-screen labs with martini-glass guides][map10] the checks become a recap and the prediction moves into guide steps 1–2. But check 2 still says "Make a prediction first" under the heading "Predict, then reveal".
    - **Suggested fix:** pick one of these:
      - move the worked example below the checks;
      - give check 2 a case the lab and math don't spell out, for example "Given even, does Roll a 1 or 2 change?" (1/3 → 1/3, independent);
      - or retitle the section to match its recap role.
    - **Screenshots:** `desktop-12-math-open.png`, `desktop-14-checks-revealed.png`.

14. **Check 3 (coin) gives its answer away in the question.**
    - **What's rough:** "Two fresh flips of a fair coin are independent. The first was heads. Predict the chance of heads on the second." The answer is "independence makes the first flip irrelevant".
    - **Why:** the premise already says the answer. There is nothing to predict, only a definition to repeat.
    - **Fixed by spec?** No.
    - **Suggested fix:** drop "are independent" from the question and ask whether the first flip matters. The reveal then names independence (and can link to the gambler's fallacy).
    - **Screenshot:** `desktop-13-checks-closed.png`.

15. **Math section: independence is defined two ways with no bridge.**
    - **What's rough:** the lab (and the spec's `relation` line) teaches "independent = the given event leaves E's chance unchanged". The math disclosure defines it only as $P(E\cap F)=P(E)P(F)$. The equivalence $P(E\mid F)=P(E)$ appears only in Going deeper.
    - **Why:** a learner who just understood "unchanged" now sees a product rule and can't connect the two.
    - **Fixed by spec?** No.
    - **Suggested fix:** in "Separate exclusivity from independence", show $P(E\mid F)=P(E)$ first, with the die numbers (1/3 = 1/3), then the product form as "the same thing, multiplied out".
    - **Screenshot:** `desktop-12-math-open.png`.

16. **Math section: over-detailed for this audience.**
    - **What's rough:**
      - "The reverse conditional $P(F\mid E)=0$ requires $P(E)>0$."
      - "$F\cup F^c=S,\ P(E\mid S)=P(E)$" ("Evidence that allows every face changes nothing").
      - The conditional formula is given without the die numbers plugged in.
    - **Why:** these are rigour notes, not things a not-yet-confident learner needs on first contact. Meanwhile the one worked number (1/6 → 1/3) isn't run through the formula.
    - **Fixed by spec?** No (the rename only rewords "evidence" here).
    - **Suggested fix:**
      - Move the $P(F\mid E)$ and $F\cup F^c$ remarks to Going deeper.
      - Add one worked line: $P(\text{six}\mid\text{even})=\frac{1/6}{1/2}=\frac13$.
    - **Screenshot:** `desktop-12-math-open.png`.

17. **"Evidence" in headings and the Going deeper title.**
    - **What's rough:** "Count complements, unions, and evidence", "What changes with even evidence?", "What if the evidence has probability zero?".
    - **Why:** "evidence" is a new term for what the lab will call a given event.
    - **Fixed by spec?** Yes, by the rename (scheduled with the count-faces build).
    - **Suggested fix:** none beyond the rename.

18. **The "If you took the course" disclosure has nothing in it.**
    - **What's rough:** it opens to one line: "The course covers this with a different example."
    - **Why:** a disclosure that hides almost nothing costs a click and teaches nothing.
    - **Fixed by spec?** No.
    - **Suggested fix:** remove it, or say which idea maps to which course topic. Minor.
    - **Screenshot:** `desktop-00-full-page.png`.

## C. Phone width (current page)

19. **"Roll a multiple of three" doesn't fit its select at 390px.**
    - **What's rough:** the Event E select is 154px wide, and its longest option needs about 164px of text before padding and the arrow.
    - **Why:** the option the guide's step 2 uses is the one that gets cut off.
    - **Fixed by spec?** No. The spec's top-docked toolbar is specified only at 1366×650, and phone layout is open in [How does Week 1 behave below 1000px wide?][phone].
    - **Suggested fix:** pass this to that ticket. Stack the two selects, or shorten the label to "Multiple of 3".
    - **Screenshot:** `phone-09-die-six-even-viewport.png`.

20. **The diagram's labels are about 11px on phone.**
    - **What's rough:** the SVG scales to 324px wide, so "E only", "E ∩ F both", "F only" and "Outside both" render at about 11px.
    - **Why:** labels that small are hard to read and hard to match to the dice.
    - **Fixed by spec?** No (phone not specified).
    - **Suggested fix:** pass this to [How does Week 1 behave below 1000px wide?][phone].
    - **Screenshot:** `phone-09-die-six-even-viewport.png`.

21. **Labs are long on phone.**
    - **What's rough:** the lantern lab is 1355px tall and the die lab 1519px, so controls and results are 550–990px apart.
    - **Why:** on phone the learner scrolls between every action and its result.
    - **Fixed by spec?** No. The standing decisions allow labs below about 1000px to stack and scroll, but in the prototypes as they stand, layout C doesn't stack at 390px:
      - the tree shrinks to 210px wide;
      - the side column's text wraps one word per line and clips;
      - the faces toolbar overflows;
      - the strip's text is cut off.
    - **Suggested fix:** this is already the question in [How does Week 1 behave below 1000px wide?][phone]. These screenshots are evidence for it.
    - **Screenshots:** `phone-00-full-page.png`, `proto-phone-lantern-s2-done.png`, `proto-phone-faces-s1.png`.

## D. Approved specs: possible problems (decide whether to reopen)

The map says a finding that an approved script misleads should reopen that spec. I am flagging these, not deciding.

22. **[Spec misleads? Consider reopening the lantern spec] Step 3 asks "Under Sample…" while the rule still says Pick the highest.**
    - **What's rough:** step 2 leaves the rule on Pick the highest. Step 3 asks "Under Sample, which is likelier?" and has no setup, so the Selection rule control still reads "Pick the highest". The counts also still show 20/20 warm glow (`proto-desktop-lantern-s3-done.png`). Step 4 only then switches back to Sample.
    - **Why:** a beginner may think they must switch to Sample first, or may read the 20/20 warm glow beside the tree as an answer to "which is likelier". Under Pick the highest, faint light's real chance of coming out is 0. So the tree showing "faint light 18%" next to a 20/20 warm-glow table, with the rule still on Pick the highest, mixes up the model's probability with the chance this rule produces that ending. That cuts against the map's "faithful examples" preference.
    - **Fixed by spec?** No, this is in the spec.
    - **Suggested fix:** either give step 3 the setup `rule = sample` (which clears the counts, so step 4's setup becomes a no-op), or reword the question to be rule-free: "Which ending has the larger chance: warm light or faint light?"

23. **[Spec wording, low risk] The count-faces notice "Sharing no faces makes them dependent" reads as a general rule.**
    - **What's rough:** step 3's notice says "Sharing no faces makes them dependent, not independent." That is true only when both events have a positive chance. An impossible event shares no faces with F and is independent of it. The page's own Going deeper says the product definition still applies at probability zero.
    - **Why:** no option in the lab has probability zero, so it can't happen in the lab. A learner who reads Going deeper could still meet the contradiction.
    - **Fixed by spec?** No.
    - **Suggested fix:** narrow the wording to this case, for example "Here, sharing no faces makes them dependent: knowing F rules E out." It stays within the 20-word limit. Low priority.

24. **[Spec, moderate] Lantern step 4 asks for six multiplications in the learner's head.**
    - **What's rough:** "Compare each count with 20 times its chance on the tree." The tree shows six percentages, the learner has to multiply each by 20, and the notice gives only warm glow's 7.5.
    - **Why:** it is heavy mental arithmetic in the last step, for an audience that isn't confident. Nothing on screen shows 20 × chance.
    - **Fixed by spec?** No.
    - **Suggested fix:** narrow it to one row ("Compare warm glow's count with 20 × 37.5% = 7.5"), or show the expected count next to each count once the chances are on.

25. **[Spec, cosmetic] Labels overlap in the prototype.**
    - **What's rough:** in the lantern tree, the "50%" label sits under the highlighted warm branch. In the faces diagram (current page and prototype), the dashed F circle cuts through "F · even".
    - **Why:** these are small visual snags, but they make the numbers harder to read.
    - **Fixed by spec?** No (layout detail).
    - **Suggested fix:** nudge the label positions in the build.
    - **Screenshots:** `proto-desktop-lantern-s3-done.png`, `desktop-08-die-start-viewport.png`.

## Summary for sorting

- **Fixed by building the specs (no extra decision needed):** 1, 2, 3, 5, 6, 7, 8, 9, 17.
- **Partly fixed, small add-on to consider:** 4, 10, 11, 13.
- **Not covered by any spec (polish candidates):** 12, 14, 15, 16, 18.
- **Belongs to [How does Week 1 behave below 1000px wide?][phone]:** 19, 20, 21.
- **Spec questions, decide whether to reopen:** 22 (most likely to confuse), 23, 24, 25.

[q]: https://github.com/Qiucha/pai1-supportive-materials/issues/28
[lantern]: https://github.com/Qiucha/pai1-supportive-materials/issues/16
[faces]: https://github.com/Qiucha/pai1-supportive-materials/issues/17
[rename]: https://github.com/Qiucha/pai1-supportive-materials/issues/26
[map10]: https://github.com/Qiucha/pai1-supportive-materials/issues/10
[open]: https://github.com/Qiucha/pai1-supportive-materials/issues/23
[ex]: https://github.com/Qiucha/pai1-supportive-materials/issues/29
[phone]: https://github.com/Qiucha/pai1-supportive-materials/issues/31

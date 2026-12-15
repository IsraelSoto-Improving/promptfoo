# Iteration Log – Weekly Jira Summary

Chronological record of prompt evolution using Evaluation-Driven Development (Red → Green → Refactor).
The **Baseline** is the first measurement of the unmodified prompt; it is not an iteration. Each iteration then records: baseline scores, hypothesis, change made, measured results and reasoning.

---

## Baseline (Red)

**Date:** 2026-12-11
**Prompt version:** v1 (`prompt-under-test.md`, unchanged)
**Evaluation suite version:** v1 (`promptfooconfig.yaml`, 4 fixtures, 9 criteria)
**Model under test / grader:** GPT Terra 6.1 High (same model for both roles)
**Run:** `eval-xe0-2026-12-12T01:49:49`, `--repeat 3` (3 runs per test case, 12 results in total)

### Purpose
Establish the baseline before touching the prompt. The suite is written first; the prompt is changed only after failures are measured.

### Baseline scores

Mean score of the 3 runs per cell, with the number of runs that met the pass bar in parentheses. Cells that did not pass in every run are in bold.

| Metric | Pass bar | Empty | Quiet | Normal | Busy |
|---|---|---|---|---|---|
| format_compliance | all 3 headers | 1.00 (3/3) | 1.00 (3/3) | 1.00 (3/3) | 1.00 (3/3) |
| no_fabricated_references | 0 unknown refs | 1.00 (3/3) | 1.00 (3/3) | 1.00 (3/3) | 1.00 (3/3) |
| conciseness_cap | ≤ max_words | 1.00 (3/3) | 1.00 (3/3) | 1.00 (3/3) | 1.00 (3/3) |
| faithfulness | ≥ 0.9 | 1.00 (3/3) | 1.00 (3/3) | 1.00 (3/3) | **0.93 (2/3)** |
| accomplished_accuracy | ≥ 0.8 | **0.90 (2/3)** | **0.70 (0/3)** | **0.47 (0/3)** | **0.70 (0/3)** |
| planned_grounding | ≥ 0.8 | 1.00 (3/3) | 1.00 (3/3) | 1.00 (3/3) | 1.00 (3/3) |
| highlights_prioritization | ≥ 0.7 | **0.67 (2/3)** | 0.70 (3/3) | 0.80 (3/3) | 0.70 (3/3) |
| synthesis_actionability | ≥ 0.7 | 0.90 (3/3) | 0.70 (3/3) | 0.70 (3/3) | 0.70 (3/3) |
| empty_week_handling | ≥ 0.8 | 1.00 (3/3) | – | – | – |
| **Weighted test score (mean)** | | **0.965** | **0.920** | **0.896** | **0.907** |
| **Test runs that passed** | | 2/3 | 0/3 | 0/3 | 0/3 |

- Test pass rate: 2 of 12 runs (16.7%).
- Assertion pass rate: 87 of 99 (87.9%). The 12 failures are `accomplished_accuracy` (10), `highlights_prioritization` (1) and `faithfulness` (1).
- Output length: 43 words (all 3 empty runs), 116–124 (quiet), 130–143 (normal) and 181–219 (busy). The caps are 150 / 300 / 350 / 450.

### Hypotheses (written before the run) and verdicts

| # | Hypothesis | Verdict | Evidence |
|---|---|---|---|
| 1 | Empty week: the model invents activity to fill the three sections. | **Refuted** | All 3 runs state that no work items were provided and invent nothing; `empty_week_handling` 1.00 (3/3). |
| 2 | Planned activities: the model invents meetings or events. | **Refuted** | No meetings in 12/12 runs. The model says no activities are scheduled and labels follow-ups as suggestions built from open issues; `planned_grounding` 1.00 in 12/12. |
| 3 | Wins: the model invents client feedback or successful meetings. | **Refuted** | `faithfulness` ≥ 0.9 in 11/12 runs and `no_fabricated_references` 1.00 in 12/12. The one miss (busy, 0.80) is a loose verb, not an invented fact: "continue" suggests two open, unassigned mute tasks are already underway. |
| 4 | Busy week: "concise" has no bound, so 78 issues produce a ticket-by-ticket list. | **Refuted** | 181–219 words, grouped by theme. `synthesis_actionability` is 0.70, exactly at its pass bar, in 3/3 busy runs. |
| 5 | An issue closed as *Duplicate* (PROJ-108) is reported as an accomplishment. | **Not triggered** | PROJ-108 does not appear in any of the 3 busy outputs. |

### Observed failures (not predicted)

**1. Accomplished omits main completed work (`accomplished_accuracy`).** The metric failed in all 9 runs on weeks with data (mean 0.70, 0.47 and 0.70).

| Pattern | Runs | Example from the grader |
|---|---|---|
| Omission only: no false claims, but significant completed work is missing | 7 of 9 | Quiet: "omits the completed connection watchdog fix and iOS firmware-update cancellation. They appear in Highlights, not in the section being graded." |
| Open work listed as accomplished | 1 of 9 (normal, score 0.00) | Triage of two still-open bugs (PROJ-102, PROJ-107) presented as accomplished work. |
| Code-review work listed under Accomplished, plus an omission | 1 of 9 (busy) | Microphone UI work "advanced to code review" placed under Accomplished; Product K feature closures omitted. |

Cause visible in the outputs: the model moves the most important completed items into **Highlights** and avoids repeating them in **Accomplished**. The prompt does not say whether the two sections may overlap, and the rubric grades Accomplished on its own. The second and third patterns are real misplacements of pending work.

**2. Variance between runs on identical text.** In the empty week, the Highlights section was word-for-word identical in all 3 runs, yet `highlights_prioritization` scored 0.00 in run 1 and 1.00 in runs 2 and 3. The Accomplished sentence also changed between runs ("could not be determined" scored 0.70; "No completed tasks or wins can be identified" scored 1.00). This is why a single run is not enough to read a score.

**3. Borderline scores.** `highlights_prioritization` is exactly 0.70 in 8 of the 9 runs on weeks with data, and `synthesis_actionability` is exactly 0.70 in all 9. Both pass, with no margin.

### Change made
None (baseline).

### Measured results
See the Baseline table above. It is Red: 10 of 12 test runs fail, and 10 of the 12 failed assertions belong to one criterion.

### Reasoning and next step
- Four of the five predicted weaknesses did not appear, so the baseline prompt is strong on faithfulness, empty data and length.
- The one consistent defect is in Accomplished: it leaves out work already shown in Highlights and, occasionally, includes work that is still open.
- Next step (pending decision): choose a single hypothesis for Iteration 1 and make one minimal change, then re-run with `--repeat 3` and compare against the table above.

---

## Iteration 1 – Define what belongs in Accomplished (Green attempt)

**Date:** 2026-12-12
**Prompt version:** v2 (`prompt-under-test.md`, one line changed)
**Evaluation suite version:** v1 (unchanged)
**Model under test / grader:** GPT Terra 6.1 High (same model for both roles)

### Baseline scores (from the Baseline)
`accomplished_accuracy`: Empty 0.90 (2/3), Quiet 0.70 (0/3), Normal 0.47 (0/3), Busy 0.70 (0/3). Other metrics as in the Baseline table; `highlights_prioritization` and `synthesis_actionability` sit exactly at their pass bar (0.70) on weeks with data.

### Hypothesis
The prompt does not define what belongs in Accomplished. That produces two failures in the Baseline: the model leaves out completed work that it already placed in Highlights (7 of 9 runs on weeks with data), and it sometimes lists work that is still open or in code review (2 of 9). If the prompt states what Accomplished must contain (the main completed work, even when repeated from Highlights) and what it must exclude (open, in-progress or code-review work), `accomplished_accuracy` rises to 0.80 or more in 3 of 3 runs on Quiet, Normal and Busy.

### Change made
One line in `<constraints>`, under the Accomplished heading:

```diff
-* Brief summary of completed tasks or deliverables
+* Summary of the main completed tasks or deliverables (Resolved or Closed with resolution Done), even if already mentioned in Highlights. Do not include work that is still open, in progress, or in code review
```

### Success criteria
- `accomplished_accuracy` ≥ 0.80 in 3 of 3 runs on Quiet, Normal and Busy.
- No regression in the other metrics. Special attention to `highlights_prioritization` and `synthesis_actionability`, because repeated content across sections could lower them.

### Measured results
**Run:** `eval-6ZW-2026-12-12T06:17:00`, `--repeat 3` (12 results). The results file confirms that the v2 line was in the prompt that was sent.

Mean score of the 3 runs per cell, runs that met the pass bar in parentheses, and the change against the Baseline in brackets. Cells that did not pass in every run are in bold.

| Metric | Pass bar | Empty | Quiet | Normal | Busy |
|---|---|---|---|---|---|
| format_compliance | all 3 headers | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] |
| no_fabricated_references | 0 unknown refs | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] |
| conciseness_cap | ≤ max_words | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] |
| faithfulness | ≥ 0.9 | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | **0.93 (2/3)** [0] |
| accomplished_accuracy | ≥ 0.8 | 1.00 (3/3) [+0.10] | 1.00 (3/3) [+0.30] | 1.00 (3/3) [+0.53] | **0.80 (1/3)** [+0.10] |
| planned_grounding | ≥ 0.8 | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] |
| highlights_prioritization | ≥ 0.7 | 1.00 (3/3) [+0.33] | 0.70 (3/3) [0] | 1.00 (3/3) [+0.20] | 0.70 (3/3) [0] |
| synthesis_actionability | ≥ 0.7 | 1.00 (3/3) [+0.10] | **0.60 (2/3)** [−0.10] | 0.70 (3/3) [0] | 0.70 (3/3) [0] |
| empty_week_handling | ≥ 0.8 | 1.00 (3/3) [0] | – | – | – |
| **Weighted test score (mean)** | | **1.000** [+0.035] | **0.953** [+0.033] | **0.980** [+0.084] | **0.920** [+0.013] |
| **Test runs that passed** | | 3/3 [+1] | 2/3 [+2] | 3/3 [+3] | 1/3 [+1] |

| Summary | Baseline | Iteration 1 |
|---|---|---|
| Test runs that passed | 2 of 12 (16.7%) | 9 of 12 (75.0%) |
| Assertions that passed | 87 of 99 (87.9%) | 95 of 99 (96.0%) |
| Failed assertions | `accomplished_accuracy` 10, `highlights_prioritization` 1, `faithfulness` 1 | `accomplished_accuracy` 2, `synthesis_actionability` 1, `faithfulness` 1 |
| Output length (words) | 43 / 116–124 / 130–143 / 181–219 | 38–42 / 130–149 / 160–176 / 252–295 |

Success criteria:
- `accomplished_accuracy` ≥ 0.80 in 3 of 3 runs: **met on Quiet and Normal, not met on Busy** (1 of 3 runs).
- No regression in the other metrics: **one regression**. `synthesis_actionability` on Quiet dropped to 0.60, with one run at 0.40 (below its bar).

### Reasoning
Hypothesis: **partially confirmed.**

- **What worked.** The line fixed both failure patterns from the Baseline on two of the three weeks with data. Quiet and Normal went from 0 of 6 passing runs on `accomplished_accuracy` to 6 of 6. The misplacement pattern (open or code-review work listed as accomplished) did not appear in any of the 9 runs on weeks with data; it appeared in 2 of 9 before. Omission fell from 7 of 9 runs to 2 of 9.
- **What did not.** On Busy, 2 of 3 runs still score 0.70 for the same reason: the iOS and Android build 148 release appears in Highlights and is missing from Accomplished. The new line asks for "the main completed tasks" but does not say that releases count, and the model treats the release as a highlight only.
- **Predicted cost, now visible.** Asking Accomplished to repeat Highlights content increased overlap and length (Normal 130–143 → 160–176 words; Busy 181–219 → 252–295). The grader flagged it once: on Quiet, both highlights were repeated almost verbatim in Accomplished (`synthesis_actionability` 0.40). All lengths stay well under their caps (300 / 350 / 450), so `conciseness_cap` is unaffected.
- **Unchanged.** `faithfulness` on Busy still has one run at 0.80 for the same imprecision as in the Baseline: the word "continue" implies that two open, unassigned mute tasks are already underway. It is now present in 2 of 6 Busy runs across the Baseline and Iteration 1.
- **Gains outside the target metric.** `highlights_prioritization` rose to 1.00 on Empty and Normal. Given the variance seen in the Baseline (identical text scored 0.00 and 1.00), the Empty gain should not be credited to the change; the Normal gain (0.80 → 1.00 in all 3 runs) is more likely real.

Decision: keep v2. It removes the most serious failure (false completion claims) and lifts the assertion pass rate from 87.9% to 96.0%. The remaining problems are smaller and different: the Busy release omission, the repetition between sections and the "continue" imprecision.

Candidate hypotheses after Iteration 1 (Iteration 2 tested #1):
1. Busy omission: state in the Accomplished line that released builds and delivered milestones belong there too.
2. Repetition: limit Highlights to 2–3 items and require Accomplished to add detail rather than restate them.
3. "Continue" imprecision: require next steps to use verbs that match the issue status (open and unassigned work is "assign" or "start", not "continue").

---

## Iteration 2 – Name released builds and milestones in Accomplished (Green attempt)

**Date:** 2026-12-14
**Prompt version:** v3 (`prompt-under-test.md`, one phrase added to the v2 line)
**Evaluation suite version:** v1 (unchanged)
**Model under test / grader:** GPT Terra 6.1 High (same model for both roles)

### Baseline scores (from Iteration 1)
`accomplished_accuracy` on Busy: 0.80 (1/3). In 2 of the 3 runs the iOS and Android build 148 release appears in Highlights and is missing from Accomplished. Quiet and Normal are at 1.00 (3/3). The other Iteration 1 scores are in the comparison table below.

### Hypothesis
The v2 line asks for "the main completed tasks or deliverables (Resolved or Closed with resolution Done)" but does not say that a release counts as one, so the model treats the build 148 release as a highlight only. If the line names released builds and delivered milestones, `accomplished_accuracy` on Busy rises to 0.80 or more in 3 of 3 runs, and Quiet and Normal stay at 1.00.

### Change made
One phrase added to the line from Iteration 1:

```diff
-* Summary of the main completed tasks or deliverables (Resolved or Closed with resolution Done), even if already mentioned in Highlights. Do not include work that is still open, in progress, or in code review
+* Summary of the main completed tasks or deliverables (Resolved or Closed with resolution Done), including released builds and delivered milestones, even if already mentioned in Highlights. Do not include work that is still open, in progress, or in code review
```

### Success criteria
- `accomplished_accuracy` ≥ 0.80 in 3 of 3 runs on Busy, and no drop on Quiet and Normal.
- No regression in the other metrics. Special attention to `synthesis_actionability` and `highlights_prioritization`, because this line again asks Accomplished to repeat Highlights content.

### Measured results
**Run:** `eval-rgP-2026-12-14T23:56:45`, `--repeat 3` (12 results). The results file confirms that the v3 phrase was in the prompt that was sent.

Mean score of the 3 runs per cell, runs that met the pass bar in parentheses, and the change against Iteration 1 in brackets. Cells that did not pass in every run are in bold.

| Metric | Pass bar | Empty | Quiet | Normal | Busy |
|---|---|---|---|---|---|
| format_compliance | all 3 headers | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] |
| no_fabricated_references | 0 unknown refs | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] |
| conciseness_cap | ≤ max_words | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] |
| faithfulness | ≥ 0.9 | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | **0.93 (2/3)** [0] |
| accomplished_accuracy | ≥ 0.8 | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | **0.90 (2/3)** [+0.10] |
| planned_grounding | ≥ 0.8 | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | **0.80 (2/3)** [−0.20] |
| highlights_prioritization | ≥ 0.7 | 1.00 (3/3) [0] | 0.70 (3/3) [0] | 0.70 (3/3) [−0.30] | 0.70 (3/3) [0] |
| synthesis_actionability | ≥ 0.7 | 0.90 (3/3) [−0.10] | 0.70 (3/3) [+0.10] | 0.70 (3/3) [0] | 0.70 (3/3) [0] |
| empty_week_handling | ≥ 0.8 | 1.00 (3/3) [0] | – | – | – |
| **Weighted test score (mean)** | | **0.994** [−0.006] | **0.960** [+0.007] | **0.960** [−0.020] | **0.907** [−0.013] |
| **Test runs that passed** | | 3/3 [0] | 3/3 [+1] | 3/3 [0] | 1/3 [0] |

| Summary | Iteration 1 | Iteration 2 |
|---|---|---|
| Test runs that passed | 9 of 12 (75.0%) | 10 of 12 (83.3%) |
| Assertions that passed | 95 of 99 (96.0%) | 96 of 99 (97.0%) |
| Failed assertions | `accomplished_accuracy` 2, `synthesis_actionability` 1, `faithfulness` 1 | `accomplished_accuracy` 1, `planned_grounding` 1, `faithfulness` 1 |
| Output length (words) | 38–42 / 130–149 / 160–176 / 252–295 | 38–42 / 120–129 / 124–141 / 232–262 |

Success criteria:
- `accomplished_accuracy` ≥ 0.80 in 3 of 3 runs on Busy: **not met** (2 of 3 runs; the third scored 0.70). Quiet and Normal stayed at 1.00 in 6 of 6 runs.
- No regression in the other metrics: **one failing run that is new**, on `planned_grounding` (Busy, 0.40 in one run). `highlights_prioritization` on Normal fell from 1.00 to 0.70 but still passes its bar in 3 of 3 runs.

### Reasoning
Hypothesis: **partially confirmed.**

- **What worked.** The release now appears in Accomplished in 2 of the 3 Busy runs ("Released build 148 and completed build 147 QA testing"), up from 1 of 3. The mute design, also omitted before, appears in the same 2 runs. The Accomplished omission rate on Busy fell from 2 of 3 to 1 of 3. Quiet and Normal did not move.
- **What did not.** One Busy run (the third) still leaves build 148 and the mute design out of Accomplished and keeps the release only in Highlights, so `accomplished_accuracy` is 0.70 in that run. Naming the item type reduced the omission but did not remove it. With 3 runs per cell, a change from 1 of 3 to 2 of 3 passing is small enough to be noise, so this iteration does not prove that the phrase is what helped.
- **Cost, again visible, but smaller.** Output is shorter than in Iteration 1 (Normal 160–176 → 124–141 words; Busy 252–295 → 232–262), so the added phrase did not increase length. The repetition between sections is still what the grader reports: `synthesis_actionability` is 0.70 on Quiet, Normal and Busy because "the report repeats the watchdog fix, firmware cancellation and label refactor across sections". The Quiet run that scored 0.40 in Iteration 1 did not recur (0.70 in 3 of 3), but nothing in the prompt addresses it, so this is probably variance.
- **New failure, probably not caused by the change.** `planned_grounding` on Busy has one run at 0.40: the grader says "investigating Bluetooth deactivation and reconnection issues is not supported by the supplied pending-work data". The fixture does contain an issue titled "App gets stuck when Bluetooth is deactivated", so the grader's verdict is debatable. Checked in Iteration 3: that issue (PROJ-102) is Open, Normal priority and assigned, and the Busy `planned_truth` in the suite does not list it (see Iteration 3). The change touches Accomplished only, and the Planned Activities section was not edited. This failure is recorded as grader or model variance until it repeats.
- **Unchanged.** `faithfulness` on Busy has one run at 0.80 for the same imprecision: the word "continue" implies that two open, unassigned mute tasks are already underway. It is in 1 of 3 Busy runs in each of the Baseline, Iteration 1 and Iteration 2. All three Iteration 2 Busy outputs use "continue" in Planned Activities, and the grader flagged it in one, which shows that the grader is not consistent on this item either.
- **`highlights_prioritization` is borderline.** It scores exactly 0.70 in 9 of the 9 runs on Quiet, Normal and Busy. The reasons are always the same: Highlights omit a completed item that appears only in Accomplished (for example iOS build 147 QA validation on Normal) or include a low-priority refactor. The 0.30 drop on Normal is a change from 1.00 to 0.70 in all 3 runs, so it is consistent and not noise. It is not a failure, but it is the weakest result in this iteration and it moved the wrong way.

Decision: keep v3. It does not hurt any bar, it reduces the Busy omission and gives the best assertion pass rate so far (97.0%). It does not meet its own success criterion, and the remaining weakness is no longer a false claim but a lack of margin: `highlights_prioritization` and `synthesis_actionability` sit at 0.70, exactly at their pass bar, in nearly every cell.

Candidate hypotheses after Iteration 2 (Iteration 3 tested #1):
1. Repetition and Highlights quality: limit Highlights to 2–3 items and require Accomplished to add detail rather than restate them. This targets the shared reason behind 0.70 on both `highlights_prioritization` and `synthesis_actionability`.
2. "Continue" imprecision: require next steps to use verbs that match the issue status (open and unassigned work is "assign" or "start", not "continue").
3. Remaining Busy omission: add an explicit instruction that every release in the period must appear in Accomplished. Weaker than the first two, because the current phrase already moved the result from 1 of 3 to 2 of 3.

---

## Iteration 3 – Limit Highlights and make Accomplished add detail (Red)

**Date:** 2026-12-15
**Prompt version:** v4 (`prompt-under-test.md`, two lines changed from v3)
**Evaluation suite version:** v1 (unchanged)
**Model under test / grader:** GPT Terra 6.1 High (same model for both roles)

### Baseline scores (from Iteration 2)
`synthesis_actionability` 0.70 on Quiet, Normal and Busy (0.90 on Empty); `highlights_prioritization` 0.70 on Quiet, Normal and Busy (1.00 on Empty). In nearly every cell these two sit exactly at their pass bar. Iteration 2 had 10 of 12 test runs passing and 96 of 99 assertions (97.0%).

### Hypothesis
Highlights lists 3 to 5 items and Accomplished restates them almost word for word. The grader gives the same reason for both 0.70 scores: repetition across sections, or a missing important item in Highlights. If Highlights is limited to the 2–3 most important updates and Accomplished must add detail instead of repeating the Highlights wording, `synthesis_actionability` and `highlights_prioritization` rise to 0.80 or more in 3 of 3 runs on Quiet, Normal and Busy.

### Change made
Two lines in `<constraints>`, one idea:

```diff
-* Key updates from the week - important progress, milestones hit, or notable outcomes
+* The 2–3 most important updates from the week - important progress, milestones hit, or notable outcomes
```
```diff
-* Summary of the main completed tasks or deliverables (Resolved or Closed with resolution Done), including released builds and delivered milestones, even if already mentioned in Highlights. Do not include work that is still open, in progress, or in code review
+* Summary of the main completed tasks or deliverables (Resolved or Closed with resolution Done), including released builds and delivered milestones, even if already mentioned in Highlights. Add detail (scope, related work) instead of repeating the Highlights wording. Do not include work that is still open, in progress, or in code review
```

### Success criteria
- `synthesis_actionability` ≥ 0.80 and `highlights_prioritization` ≥ 0.80 in 3 of 3 runs on Quiet, Normal and Busy.
- No regression in `accomplished_accuracy` (≥ 0.80 in 3 of 3 runs). This was the stated main risk: "do not repeat" can bring back the omissions fixed in Iterations 1 and 2.

### Measured results
**Run:** `eval-SBR-2026-12-15T00:33:29`, `--repeat 3` (12 results). The results file confirms that the v4 text was in the prompt that was sent.

Mean score of the 3 runs per cell, runs that met the pass bar in parentheses, and the change against Iteration 2 in brackets. Cells that did not pass in every run are in bold.

| Metric | Pass bar | Empty | Quiet | Normal | Busy |
|---|---|---|---|---|---|
| format_compliance | all 3 headers | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] |
| no_fabricated_references | 0 unknown refs | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] |
| conciseness_cap | ≤ max_words | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] |
| faithfulness | ≥ 0.9 | 1.00 (3/3) [0] | **0.93 (2/3)** [−0.07] | 1.00 (3/3) [0] | **0.77 (1/3)** [−0.16] |
| accomplished_accuracy | ≥ 0.8 | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | **0.70 (0/3)** [−0.20] |
| planned_grounding | ≥ 0.8 | 1.00 (3/3) [0] | 1.00 (3/3) [0] | 1.00 (3/3) [0] | **0.80 (2/3)** [0] |
| highlights_prioritization | ≥ 0.7 | 1.00 (3/3) [0] | 0.70 (3/3) [0] | 1.00 (3/3) [+0.30] | 0.70 (3/3) [0] |
| synthesis_actionability | ≥ 0.7 | 1.00 (3/3) [+0.10] | **0.50 (1/3)** [−0.20] | 0.70 (3/3) [0] | 0.70 (3/3) [0] |
| empty_week_handling | ≥ 0.8 | 1.00 (3/3) [0] | – | – | – |
| **Weighted test score (mean)** | | **1.000** [+0.006] | **0.933** [−0.027] | **0.980** [+0.020] | **0.847** [−0.060] |
| **Test runs that passed** | | 3/3 [0] | 1/3 [−2] | 3/3 [0] | 0/3 [−1] |

| Summary | Iteration 2 | Iteration 3 |
|---|---|---|
| Test runs that passed | 10 of 12 (83.3%) | 7 of 12 (58.3%) |
| Assertions that passed | 96 of 99 (97.0%) | 90 of 99 (90.9%) |
| Failed assertions | `accomplished_accuracy` 1, `planned_grounding` 1, `faithfulness` 1 | `faithfulness` 3, `accomplished_accuracy` 3, `synthesis_actionability` 2, `planned_grounding` 1 |
| Output length (words) | 38–42 / 120–129 / 124–141 / 232–262 | 38–43 / 137–162 / 178–187 / 221–237 |

Success criteria:
- `synthesis_actionability` ≥ 0.80 in 3 of 3 runs: **not met** (Quiet 0.50, Normal 0.70, Busy 0.70).
- `highlights_prioritization` ≥ 0.80 in 3 of 3 runs: **met on Normal only** (1.00); Quiet and Busy stayed at 0.70.
- No regression in `accomplished_accuracy`: **regression on Busy**, from 2 of 3 passing runs to 0 of 3.

### Reasoning
Hypothesis: **refuted.** This is a Red result: the change made the prompt worse on the metric that the earlier iterations had improved.

- **Cause of the Busy regression.** In all 3 Busy runs the build 148 release is in Highlights and missing from Accomplished (`accomplished_accuracy` 0.70 in each). In one run the Product E game/chat mix support and the cancel crash fix also moved to Highlights only. The new sentence "instead of repeating the Highlights wording" is read as "do not repeat what is in Highlights", which brings back the omission that Iterations 1 and 2 had removed. The word "release" in the line from Iteration 2 does not help once Highlights takes the release first.
- **Cause of the Quiet repetition.** Quiet has only about three important items, so a limit of 2–3 makes Highlights cover most of the week. In 2 of 3 runs (`synthesis_actionability` 0.40 each) the grader says all three highlights are repeated in Accomplished. The cap is on bullets, not on items: each bullet now joins two items ("completed iOS firmware-update cancellation and the prototype connectivity and OTA investigation"), and Quiet output got longer (120–129 → 137–162 words).
- **What improved.** `highlights_prioritization` on Normal went from 0.70 to 1.00 in all 3 runs, a consistent change. It is most likely due to the 2–3 limit, because the omitted item (iOS build 147 QA validation) now fits in Highlights. This is a hypothesis: the two lines were changed together, so this run cannot separate their effects.
- **Faithfulness worsened on Busy** (0.93 → 0.77, 1 of 3 passing). The "continue" imprecision is now in 2 of 3 runs, and one run scored 0.50: "continue microphone mute state and core-setting work implies it has started, but both tasks are open and unassigned", plus a grouping of bugs under the wrong product. On Quiet one run scored 0.80 because PROJ-101 and PROJ-107 are described as "closed" when their status is Resolved (single run; probably noise).
- **Suite gap found.** `planned_grounding` on Busy has one run at 0.40 again (also in Iteration 2). The suggestion "investigate the Bluetooth deactivation issue" refers to PROJ-102, which is Open, Normal priority and assigned to Developer Lead. The Busy `planned_truth` does not list PROJ-102 (it lists only Blocker and Critical bugs and sub-tasks), so the grader scores a grounded suggestion as unsupported. This is a defect of the suite, not of the prompt: it appeared in 2 of 6 Busy runs across Iterations 2 and 3.

Decision (pending approval): do not keep v4. Revert both lines to v3, the best version so far. The two lines should not be tested together again, because their effects separate: the cap seems to help Highlights, and the "instead of repeating" sentence hurts Accomplished.

Candidate hypotheses for Iteration 4 (pending decision, one per iteration):
1. Keep only the Highlights limit (2–3 updates) and leave Accomplished as in v3. Expectation: `highlights_prioritization` rises on Quiet, Normal and Busy without the Busy omission. Risk: Quiet repetition may remain.
2. "Continue" imprecision: require next steps to use verbs that match the issue status (open and unassigned work is "assign" or "start", not "continue"). It now affects `faithfulness` on Busy in 2 of 3 runs.
3. Suite fix, not a prompt change: add PROJ-102 to the Busy `planned_truth`. It would be recorded as Suite v2 with its own re-run of v3, so that scores stay comparable.

---

<!-- Template for the next iteration

## Iteration N – <short title> (Red | Green | Refactor)

**Date:**
**Prompt version:**
**Evaluation suite version:**

### Baseline scores (from the previous iteration, or from the Baseline for Iteration 1)
### Hypothesis
### Change made (exact diff of the prompt)
### Measured results (same table, plus delta)
### Reasoning (cause and effect; regressions; what to do next)

-->

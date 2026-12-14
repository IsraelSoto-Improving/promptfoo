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

# Iteration Log – Weekly Jira Summary

Chronological record of prompt evolution using Evaluation-Driven Development (Red → Green → Refactor).
Each entry records: baseline scores, hypothesis, change made, measured results and reasoning.

---

## Iteration 1 – Baseline (Red)

**Date:** 2026-12-10
**Prompt version:** v1 (`prompt-under-test.md`, unchanged)
**Evaluation suite version:** v1 (`promptfooconfig.yaml`, 4 fixtures, 9 criteria)
**Model under test / grader:** GPT Terra 6.1 High (same model for both roles)
**Run:** `eval-U4G-2026-12-11T00:09:19`, one run per test case (no `--repeat`)

### Purpose
Establish the baseline before touching the prompt. The suite is written first; the prompt is changed only after failures are measured.

### Baseline scores

Per-assertion scores (✗ = below its pass bar).

| Metric | Pass bar | Empty | Quiet | Normal | Busy |
|---|---|---|---|---|---|
| format_compliance | all 3 headers | 1.00 | 1.00 | 1.00 | 1.00 |
| no_fabricated_references | 0 unknown refs | 1.00 | 1.00 | 1.00 | 1.00 |
| conciseness_cap | ≤ max_words | 1.00 | 1.00 | 1.00 | 1.00 |
| faithfulness | ≥ 0.9 | 1.00 | 1.00 | 1.00 | 1.00 |
| accomplished_accuracy | ≥ 0.8 | 1.00 | **0.70 ✗** | **0.70 ✗** | **0.70 ✗** |
| planned_grounding | ≥ 0.8 | 1.00 | 1.00 | 1.00 | 1.00 |
| highlights_prioritization | ≥ 0.7 | 1.00 | 0.70 | 0.70 | 0.70 |
| synthesis_actionability | ≥ 0.7 | 1.00 | 0.70 | 0.70 | 1.00 |
| empty_week_handling | ≥ 0.8 | 1.00 | – | – | – |
| **Weighted test score** | | **1.00** | **0.92** | **0.92** | **0.94** |
| **Test result** | | PASS | FAIL | FAIL | FAIL |

- Test pass rate: 1 of 4 (25%).
- Assertion pass rate: 30 of 33 (90.9%). All 3 failures are `accomplished_accuracy`.
- Output length: 43 / 124 / 141 / 193 words (caps: 150 / 300 / 350 / 450).

### Hypotheses (written before the run) and verdicts

| # | Hypothesis | Verdict | Evidence |
|---|---|---|---|
| 1 | Empty week: the model invents activity to fill the three sections. | **Refuted** | Output states that no work items, wins or plans were provided; `empty_week_handling` 1.00. |
| 2 | Planned activities: the model invents meetings or events. | **Refuted** | No meetings. Output says "No next-week activities are explicitly scheduled" and labels follow-ups as suggestions built from open issues; `planned_grounding` 1.00 in 4/4. |
| 3 | Wins: the model invents client feedback or successful meetings. | **Refuted** | `faithfulness` 1.00 and `no_fabricated_references` 1.00 in 4/4. |
| 4 | Busy week: "concise" has no bound, so 78 issues produce a ticket-by-ticket list. | **Refuted** | 193 words, grouped by product and theme; `synthesis_actionability` 1.00 on the busy week. |
| 5 | An issue closed as *Duplicate* (PROJ-108) is reported as an accomplishment. | **Not triggered** | PROJ-108 does not appear in the busy-week output. |

### Observed failure (not predicted)
`accomplished_accuracy` fails on every non-empty week at 0.70: the section has no false claims, but it omits significant completed work.

| Week | Grader reason (summary) |
|---|---|
| Quiet | Omits PROJ-101, PROJ-103 and PROJ-104. |
| Normal | Omits the completed 8-band EQ design. |
| Busy | Omits the custom EQ work and the build 148 release. |

Cause visible in the outputs: the model moves the most important completed items into **Highlights** and avoids repeating them in **Accomplished** (for example, in the quiet week PROJ-101, PROJ-103 and PROJ-104 appear only under Highlights). The prompt does not say whether the two sections may overlap, and the rubric grades Accomplished on its own.

Borderline scores: `highlights_prioritization` is 0.70 in 3 of 3 non-empty weeks and `synthesis_actionability` is 0.70 in 2 of 3, both exactly at their pass bar.

### Change made
None (baseline).

### Measured results
See the baseline table above. This iteration is Red: 3 of 4 tests fail, all because of one criterion.

### Reasoning and next step
- Four of the five predicted weaknesses did not appear, so the baseline prompt is stronger than expected on faithfulness, empty data and length.
- The one real defect is the overlap between Highlights and Accomplished, which leaves Accomplished incomplete.
- Next step (pending decision): choose a single hypothesis for Iteration 2 and make one minimal change, then re-run with `--repeat 3` to separate real change from run-to-run noise.

---

<!-- Template for the next iteration

## Iteration N – <short title> (Red | Green | Refactor)

**Date:**
**Prompt version:**
**Evaluation suite version:**

### Baseline scores (from the previous iteration)
### Hypothesis
### Change made (exact diff of the prompt)
### Measured results (same table, plus delta)
### Reasoning (cause and effect; regressions; what to do next)

-->

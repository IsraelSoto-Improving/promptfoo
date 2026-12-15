# Iteration Log — Weekly Jira Summary (Stage 3 EDD Certification)

This log documents the Evaluation-Driven Development (EDD) evolution of `prompt-under-test.md` following a Red/Green/Refactor cycle. Each run is evaluated across 4 activity-level fixtures (`empty`, `quiet`, `normal`, `busy`) with 3 repeats per fixture (12 runs total) to account for LLM non-determinism.

---

## Baseline (Stage 2 Prompt — Pre-Iteration Measurement)

> **Note:** This entry establishes the unmodified **Baseline** measurement prior to Iteration 1 and is **not** counted as a prompt iteration.

### Metadata & Snapshot Artifacts
- **Eval ID:** `eval-eKu-2026-12-15T04:26:58`
- **Timestamp:** `2026-12-15T04:26:58Z`
- **Provider (under test):** `GPT Terra 6.1 High` (`exec: node ./devin.js`, `gpt-6.1-terra-high`)
- **Grader:** `GPT Terra 6.1 High` (`exec: node ./devin.js`)
- **Test Matrix:** 4 fixtures × 3 repeats = **12 total runs**
- **Archived Artifacts:**
  - Prompt: `logs/baseline/prompt-under-test_v1.md`
  - Promptfoo config: `logs/baseline/promptfooconfig_v1.yaml`
  - Deterministic evals: `logs/baseline/eval-script_v1.js`
  - Raw results: `logs/baseline/results_baseline.json`

### Prompt State (Baseline)
The unmodified Stage 2 RTCC prompt (`<role>`, `<task>`, `<context>`, `<constraints>`) defines the 3 required markdown sections (`## ✨ Highlights`, `## 🎯 Accomplished`, `## 📅 Planned Activities`) and asks for a concise, actionable weekly summary. It does **not** specify:
- How to handle an empty week (`issues: []`),
- Explicit mapping of Jira statuses (`Resolved`/`Closed` vs. `Open`/`In Progress`/`Code Review`/`Blocked`) to sections,
- Requirements to synthesize thematically by product/workstream or explicitly surface `Blocked`, `Blocker`, and `Critical` items,
- Guardrails against inventing non-Jira items (in fact, its `<constraints>` examples mention *"successful meetings, client feedback"* and *"meetings, development goals, testing"*).

### Measured Baseline Results

#### Overall Summary
| Metric | Value |
| :--- | :--- |
| **Test Pass Rate** | **1 / 12 (8.3%)** |
| **Mean Weighted Score** | **88.82%** |
| **Errors** | 0 |

#### Results by Fixture (3 runs each)
| Fixture | Pass Rate | Run Scores | Mean Weighted Score |
| :--- | :---: | :--- | :---: |
| Empty week (0 issues) | 0 / 3 | 94.3%, 93.7%, 81.0% | 89.65% |
| Quiet week (11 issues) | 0 / 3 | 83.8%, 95.0%, 95.6% | 91.46% |
| Normal week (20 issues) | 1 / 3 | 90.0%, 100.0%, 90.0% | 93.33% |
| Busy week (78 issues) | 0 / 3 | 64.2%, 80.8%, 97.5% | 80.83% |

#### Results by Evaluation Criterion
| Type | Metric | Weight | Threshold | Pass Rate | Mean Score |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Deterministic | `exact-structure` | 1.5 | pass/fail | 12 / 12 (100.0%) | 100.0% |
| Deterministic | `conciseness` | 1.0 | pass/fail | 12 / 12 (100.0%) | 100.0% |
| Deterministic | `no-fabricated-keys` | 2.0 | pass/fail | 12 / 12 (100.0%) | 100.0% |
| Deterministic | `accurate-status-for-cited-keys` | 2.0 | pass/fail | 11 / 12 (91.7%) | 91.7% |
| Rubric | `factual-grounding` | 2.0 | 0.85 | 7 / 12 (58.3%) | 74.2% |
| Rubric | `section-accuracy` | 2.0 | 0.80 | 7 / 9 (77.8%) | 92.2% |
| Rubric | `prioritization-and-synthesis` | 1.5 | 0.75 | 3 / 9 (33.3%) | 79.4% |
| Rubric | `empty-week-handling` | 2.0 | 0.85 | 0 / 3 (0.0%) | 45.7% |

### Failure Analysis & Key Observations (Red Phase)

1. **`empty-week-handling` — 0/3 pass (mean 45.7%):**
   - Across all 3 runs, the model stayed structured and did not hallucinate work, but phrased the absence as *"No Jira work items were provided for August 17–21, 2026"* instead of explicitly stating that no Jira items were updated or completed during the period. The prompt lacks explicit empty-data handling instructions.
2. **`prioritization-and-synthesis` — 3/9 pass (mean 79.4%):**
   - **Quiet week (0/3 pass, scores 0.50 / 0.60 / 0.65):** The model enumerated nearly all 11 tickets individually rather than grouping by product/theme, diluting higher-impact work and burying the unassigned `Critical` bug (`PROJ-109`).
   - **Busy week (0/3 pass, all 3 runs scored 0.80 with `pass: false`):** The model grouped work well and surfaced open `Blocker`/`Critical` bugs and the build 148 release, but omitted both `Blocked` issues (`PROJ-153` and `PROJ-154`) in all 3 runs because the prompt does not instruct surfacing blocked work.
   - **Normal week (3/3 pass, all 1.0):** Strong synthesis when no `Blocker`/`Critical`/`Blocked` items exist.
3. **`factual-grounding` — 7/12 pass (mean 74.2%):**
   - **Planned Activities framing gap (5/12 failures — 1 Quiet, 2 Normal, 2 Busy):** Because Jira JSON contains issue states rather than an explicit next-week calendar, the model proposed actions like *"assign and investigate PROJ-102"* or *"continue provisioning-profile work"*. The grader penalized these as not directly supported as scheduled plans in Jira, exposing a tension between the prompt's open-ended *"Identify planned activities for the upcoming week"* instruction and strictly grounded Jira-derived next steps.
   - **Genuine factual distortion (Busy week Run 2):** `PROJ-173` (*"Android app gets stuck on loading screen"*) was inaccurately summarized as a crash.
4. **`section-accuracy` (7/9 pass) & `accurate-status-for-cited-keys` (11/12 pass):**
   - On `Busy week` Run 1, `PROJ-101` and `PROJ-107` (status `Code Review`) were cited inside `## 🎯 Accomplished`, triggering both the deterministic status check and the `section-accuracy` rubric.
   - On `Busy week` Run 2, open audio-control blockers were mentioned inside `## 🎯 Accomplished`.

### Implications for Iteration 1
The baseline confirms that our evaluation suite successfully detects substantive quality gaps (8.3% pass rate, 88.82% mean weighted score) rather than acting as window dressing. Candidate improvements for **Iteration 1** (pending decision before modifying any files):
- Add explicit status-to-section mapping rules (`Resolved`/`Closed` → `Accomplished`; `Open`/`In Progress`/`Code Review`/`Blocked` → `Planned Activities` / pending work).
- Instruct the model to synthesize thematically by product/feature area and explicitly highlight `Blocker`, `Critical`, and `Blocked` items.
- Clarify how `Planned Activities` should frame pending Jira items as grounded upcoming priorities without implying unrecorded schedules or external meetings.
- Add explicit handling for empty Jira datasets (`issues: []`) and remove non-Jira filler examples (*"successful meetings, client feedback"*) to improve load-bearing instruction ratio (≥90%).

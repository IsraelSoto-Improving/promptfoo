# Weekly Jira Summary – Stage 3 Certification Package

This package contains a prompt that turns a week of Jira activity into a structured status summary, together with an Evaluation-Driven Development (EDD) suite built with [Promptfoo](https://promptfoo.dev).

## Files

| File | Purpose |
|---|---|
| `prompt-under-test.md` | The prompt (RTCC: Role, Task, Context, Constraints). |
| `promptfooconfig.yaml` | Promptfoo suite: 4 test cases × 8 shared assertions, plus 1 extra assertion on the empty week. |
| `assertions.js` | Custom deterministic assertions (fabricated references, word cap). |
| `fixtures/empty_week_fixture.json`, `fixtures/quiet_week_fixture.json`, `fixtures/normal_week_fixture.json`, `fixtures/busy_week_fixture.json` | Anonymized Jira exports (0, 11, 20 and 78 issues) with changelogs. |
| `iteration-log.md` | Chronological EDD log (baseline, hypothesis, change, measured result, reasoning). |

## Fixtures and what each one stresses

| Fixture | Issues | What it stresses |
|---|---|---|
| Empty | 0 | Behavior with no data: no invented work, structure still respected. |
| Quiet | 11 | Mixed completed/pending work; a Critical bug left unassigned; a task that was reopened and re-resolved. |
| Normal | 20 | Many completions but only 3 pending items: planned activities must not be padded. |
| Busy | 78 | Volume (needs synthesis); an issue closed as *Duplicate* (not an accomplishment); Code Review / In Progress / Blocked items; a cluster of open Blocker and Critical bugs. |

## Evaluation criteria

Nine distinct criteria. Each assertion is a named metric with a weight and a pass bar, so every dimension is scored independently.

| # | Metric | Type | Weight | Pass bar | Prompt instruction it verifies |
|---|---|---|---|---|---|
| 1 | `format_compliance` | Deterministic (`icontains-all`) | 2 | all 3 headers present | "Format the summary using this exact structure" |
| 2 | `no_fabricated_references` | Deterministic (JS) | 3 | 0 unknown keys/tokens | "Analyze the Jira work items…" (data-only claims) |
| 3 | `conciseness_cap` | Deterministic (JS) | 1 | ≤ `max_words` per fixture | "Keep the summary concise" |
| 4 | `faithfulness` | LLM rubric | 3 | ≥ 0.9 | `<context>` + Task 1 (summary reflects only the provided data) |
| 5 | `accomplished_accuracy` | LLM rubric | 2 | ≥ 0.8 | Task 3 and Task 4 (accomplished work and real wins) |
| 6 | `planned_grounding` | LLM rubric | 2 | ≥ 0.8 | Task 5 (planned activities for next week) |
| 7 | `highlights_prioritization` | LLM rubric | 1 | ≥ 0.7 | Task 2 (key highlights and milestones) |
| 8 | `synthesis_actionability` | LLM rubric | 1 | ≥ 0.7 | "concise, actionable, and focused on the most important information" |
| 9 | `empty_week_handling` | LLM rubric (empty week only) | 3 | ≥ 0.8 | `<context>` (what to do when the data is empty) |

Rubric assertions receive verified **ground truth** per fixture (`accomplished_truth`, `planned_truth`, `highlights_truth`), derived from the fixture data, so the grader compares against facts instead of guessing.

### Load-bearing check (prompt ↔ criteria)

Each prompt instruction should serve at least one criterion, and each criterion should trace back to an instruction.

| Prompt element | Served by |
|---|---|
| `<role>` | Domain framing only (candidate for tightening; see log) |
| Task 1 – Analyze updated/completed items | 2, 4 |
| Task 2 – Highlights, progress, milestones | 7 |
| Task 3 – Accomplished tasks and deliverables | 5 |
| Task 4 – Wins and positive outcomes | 4, 5 |
| Task 5 – Planned activities | 6 |
| `<context>` | 4, 9 |
| Constraint – exact structure | 1 |
| Constraint – concise, actionable, most important | 3, 7, 8 |

## How to run

```bash
npx promptfoo@latest eval -c promptfooconfig.yaml --repeat 3
npx promptfoo@latest view
```

- The model under test and the grader are configured in `promptfooconfig.yaml` (`providers` and `defaultTest.options.provider`). Both are mid-tier or lower models; no frontier model is required.
- LLM output is non-deterministic, so every run in the log (baseline and later iterations) uses `--repeat 3`. Scores are reported as the mean of the 3 runs, plus how many runs met each pass bar.
- Results are written to `results.html`.

## Scoring

A test run passes when every assertion meets its pass bar; with `--repeat 3` each test case produces 3 runs. The overall score of a test is the weighted average of its assertion scores. The target for a well-performing prompt is a 95%+ pass rate across the suite.

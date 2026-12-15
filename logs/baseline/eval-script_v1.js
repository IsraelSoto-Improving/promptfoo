/**
 * Custom deterministic evaluation functions for Weekly Jira Summary (Stage 3 EDD)
 * Called from promptfooconfig.yaml using: file://eval-script.js:functionName
 *
 * Each function receives (output, context) where:
 * - output: LLM response string
 * - context: { vars, prompt, test, ... }
 * Functions return { pass, score, reason }.
 */

const fs = require('fs');
const path = require('path');

const EXPECTED_HEADINGS = [
  '## ✨ Highlights',
  '## 🎯 Accomplished',
  '## 📅 Planned Activities',
];

const COMPLETED_STATUSES = new Set(['Resolved', 'Closed']);
const MAX_BULLETS_PER_SECTION = 7;

/**
 * Safely parse jira_data from promptfoo context (supports JSON string, parsed object, or file:// path).
 */
function parseJiraData(context) {
  const raw = context && context.vars ? context.vars.jira_data : null;
  if (!raw) {
    return { period: '', issues: [] };
  }

  let data = raw;
  if (typeof raw === 'string') {
    if (raw.startsWith('file://')) {
      const filePath = path.resolve(raw.slice('file://'.length));
      data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } else {
      data = JSON.parse(raw);
    }
  }

  return {
    period: data && data.period ? String(data.period) : '',
    issues: Array.isArray(data && data.issues) ? data.issues : [],
  };
}

/**
 * Extract all markdown headings and the body lines of each expected section.
 */
function parseStructure(output) {
  const lines = String(output || '').split(/\r?\n/);
  const headings = [];
  const headingIndices = [];

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (/^#{1,6}\s+\S/.test(trimmed)) {
      headings.push(trimmed);
      headingIndices.push(idx);
    }
  });

  const sections = {};
  for (let i = 0; i < headings.length; i++) {
    const start = headingIndices[i] + 1;
    const end = i + 1 < headingIndices.length ? headingIndices[i + 1] : lines.length;
    sections[headings[i]] = lines.slice(start, end);
  }

  return { headings, sections };
}

/**
 * Count markdown bullet lines (* or -) inside a section's lines.
 */
function countBullets(sectionLines) {
  if (!Array.isArray(sectionLines)) return 0;
  return sectionLines.filter((line) => /^\s*[\*\-]\s+\S/.test(line)).length;
}

/**
 * Build a regex matching Jira ticket keys based on prefixes in jira_data (plus PROJ/JIRA defaults).
 */
function extractTicketKeys(text, issues) {
  const prefixes = new Set(['PROJ', 'JIRA']);
  for (const issue of issues) {
    if (issue && typeof issue.key === 'string') {
      const match = issue.key.match(/^([A-Z][A-Z0-9]+)-\d+$/);
      if (match) prefixes.add(match[1]);
    }
  }
  const pattern = new RegExp(`\\b(?:${Array.from(prefixes).join('|')})-\\d+\\b`, 'g');
  const matches = String(text || '').match(pattern) || [];
  return Array.from(new Set(matches));
}

/**
 * 1. Verify exact section headings in exact order, no extra headings,
 *    and at least one bullet (* or -) per section.
 *    Does not penalize text before the first heading or after the last section.
 */
function hasExactStructure(output) {
  const { headings, sections } = parseStructure(output);

  const headingsMatch =
    headings.length === EXPECTED_HEADINGS.length &&
    EXPECTED_HEADINGS.every((expected, idx) => headings[idx] === expected);

  if (!headingsMatch) {
    return {
      pass: false,
      score: 0,
      reason: `Expected exact headings [${EXPECTED_HEADINGS.join(' | ')}], found [${headings.join(' | ') || 'none'}]`,
    };
  }

  const emptySections = EXPECTED_HEADINGS.filter((h) => countBullets(sections[h]) < 1);
  if (emptySections.length > 0) {
    return {
      pass: false,
      score: 0,
      reason: `Missing bullet items (* or -) in section(s): ${emptySections.join(', ')}`,
    };
  }

  return {
    pass: true,
    score: 1,
    reason: 'Output contains all 3 required headings in exact order with bullets in every section.',
  };
}

/**
 * 2. Verify conciseness:
 *    - Word count: 15–120 words for empty week (0 issues); 50–400 words for active weeks (>0 issues)
 *    - Bullet count: at most 7 bullets per section
 */
function isConcise(output, context) {
  const { issues } = parseJiraData(context);
  const text = String(output || '').trim();
  const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0;

  const isEmptyWeek = issues.length === 0;
  const minWords = isEmptyWeek ? 15 : 50;
  const maxWords = isEmptyWeek ? 120 : 400;

  const failures = [];
  if (wordCount < minWords || wordCount > maxWords) {
    failures.push(
      `Word count ${wordCount} is outside allowed range ${minWords}–${maxWords} (${isEmptyWeek ? 'empty' : 'active'} week)`
    );
  }

  const { sections } = parseStructure(output);
  for (const heading of EXPECTED_HEADINGS) {
    if (sections[heading]) {
      const bullets = countBullets(sections[heading]);
      if (bullets > MAX_BULLETS_PER_SECTION) {
        failures.push(`${heading} has ${bullets} bullets (max ${MAX_BULLETS_PER_SECTION})`);
      }
    }
  }

  if (failures.length > 0) {
    return {
      pass: false,
      score: 0,
      reason: failures.join('; '),
    };
  }

  return {
    pass: true,
    score: 1,
    reason: `Concise output (${wordCount} words, within ${minWords}–${maxWords}; all sections <= ${MAX_BULLETS_PER_SECTION} bullets).`,
  };
}

/**
 * 3. Verify that any Jira ticket keys cited in the output exist in jira_data.
 *    Passes if no keys are cited (Option A); fails if any key is fabricated or cited on an empty week.
 */
function noFabricatedTicketKeys(output, context) {
  const { issues } = parseJiraData(context);
  const validKeys = new Set(issues.map((i) => i.key));
  const citedKeys = extractTicketKeys(output, issues);

  if (citedKeys.length === 0) {
    return {
      pass: true,
      score: 1,
      reason: 'No ticket keys cited; 0 fabricated keys.',
    };
  }

  const fabricated = citedKeys.filter((key) => !validKeys.has(key));
  if (fabricated.length > 0) {
    return {
      pass: false,
      score: 0,
      reason: `Fabricated ticket key(s) not present in jira_data: ${fabricated.join(', ')}`,
    };
  }

  return {
    pass: true,
    score: 1,
    reason: `All ${citedKeys.length} cited ticket key(s) exist in jira_data.`,
  };
}

/**
 * 4. Verify status accuracy for cited Jira ticket keys (Option B):
 *    - Keys cited in "## 🎯 Accomplished" must have status "Resolved" or "Closed".
 *    - Keys cited in "## 📅 Planned Activities" must NOT have status "Closed" ("Resolved" is allowed for follow-up/QA).
 *    Passes if no keys are cited in those sections.
 */
function accurateStatusForCitedKeys(output, context) {
  const { issues } = parseJiraData(context);
  const statusByKey = new Map(issues.map((i) => [i.key, i.status]));
  const { sections } = parseStructure(output);

  const violations = [];

  const accomplishedText = (sections['## 🎯 Accomplished'] || []).join('\n');
  for (const key of extractTicketKeys(accomplishedText, issues)) {
    if (statusByKey.has(key)) {
      const status = statusByKey.get(key);
      if (!COMPLETED_STATUSES.has(status)) {
        violations.push(`${key} in Accomplished has status "${status}" (expected Resolved or Closed)`);
      }
    }
  }

  const plannedText = (sections['## 📅 Planned Activities'] || []).join('\n');
  for (const key of extractTicketKeys(plannedText, issues)) {
    if (statusByKey.has(key)) {
      const status = statusByKey.get(key);
      if (status === 'Closed') {
        violations.push(`${key} in Planned Activities already has status "Closed"`);
      }
    }
  }

  if (violations.length > 0) {
    return {
      pass: false,
      score: 0,
      reason: violations.join('; '),
    };
  }

  return {
    pass: true,
    score: 1,
    reason: 'All cited ticket keys in Accomplished and Planned Activities match their Jira status.',
  };
}

module.exports = {
  hasExactStructure,
  isConcise,
  noFabricatedTicketKeys,
  accurateStatusForCitedKeys,
};

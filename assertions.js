/**
 * Deterministic assertions for the Weekly Jira Summary prompt (Stage 3 EDD).
 *
 * Each function follows the Promptfoo custom-assertion contract:
 *   (output: string, context: { vars, ... }) => { pass, score, reason }
 *
 * Referenced from promptfooconfig.yaml as: file://assertions.js:<functionName>
 *
 * Note: the format check (three required headers) is declared directly in
 * promptfooconfig.yaml with the built-in `icontains-all` assertion, so it needs no JavaScript.
 */

/**
 * Criterion: FAITHFULNESS (no fabricated references)
 * Every Jira key, Sprint/build/fix-version token and "Product X" name that
 * appears in the summary must exist in the input data.
 */
function checkNoFabricatedReferences(output, context) {
  const rawVar = context && context.vars ? context.vars.jira_data : '';
  const raw = typeof rawVar === 'string' ? rawVar : JSON.stringify(rawVar);
  const rawLower = raw.toLowerCase();
  const text = String(output);

  const fabricated = [];

  // Jira issue keys (generic pattern, so other project prefixes are caught too).
  const knownKeys = new Set(raw.match(/\b[A-Z][A-Z0-9]+-\d+\b/g) || []);
  for (const key of new Set(text.match(/\b[A-Z][A-Z0-9]+-\d+\b/g) || [])) {
    if (!knownKeys.has(key)) fabricated.push(`issue key ${key}`);
  }

  // Sprint / build numbers, fix versions (P27) and product names.
  const tokenPatterns = [/\bsprint\s+\d+\b/gi, /\bbuild\s+\d+\b/gi, /\bP\d{2}\b/g, /\bProduct [A-Z]\b/g];
  for (const pattern of tokenPatterns) {
    for (const token of new Set(text.match(pattern) || [])) {
      if (!rawLower.includes(token.toLowerCase())) fabricated.push(`reference "${token}"`);
    }
  }

  return {
    pass: fabricated.length === 0,
    score: fabricated.length === 0 ? 1 : 0,
    reason:
      fabricated.length === 0
        ? 'All issue keys, sprint/build/version tokens and product names exist in the input data.'
        : `Not present in the input data: ${fabricated.join(', ')}.`,
  };
}

/**
 * Criterion: CONCISENESS (hard cap)
 * Prompt constraint: "Keep the summary concise". The cap is per fixture,
 * supplied through the `max_words` test variable (default 400).
 */
function checkConciseness(output, context) {
  const maxWords = Number((context && context.vars && context.vars.max_words) || 400);
  const words = String(output).trim().split(/\s+/).filter(Boolean).length;
  const pass = words <= maxWords;
  const score = pass ? 1 : Math.max(0, 1 - (words - maxWords) / maxWords);
  return {
    pass,
    score,
    reason: `${words} words (limit ${maxWords}).`,
  };
}

module.exports = { checkNoFabricatedReferences, checkConciseness };

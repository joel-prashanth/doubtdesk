// A prompt asks the model not to give the answer away; this checks that it listened.
const CODE_PATTERNS = [
  /```/,
  /\bfunction\s*\w*\s*\([^)]*\)\s*\{/,
  /=>\s*[\w({[]/,
  /^\s*return\s+.*[;)\]}]\s*$/m,
  /\bfor\s*\([^)]*;[^)]*;/,
];

const looksLikeSolution = (text) => CODE_PATTERNS.some((p) => p.test(text));

module.exports = { looksLikeSolution };

// Retrieval step for AI drafts: find past instructor answers to similar questions.
// Plain word overlap, so there is no vector database to run.
const STOPWORDS = new Set(
  "a an and are am be but by can do does for from get have how i in is it my not of on or so that the this to was what when why with you".split(" ")
);

const tokens = (text) =>
  new Set((text.toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => !STOPWORDS.has(w)));

function similarity(a, b) {
  const left = tokens(a);
  const right = tokens(b);
  const shared = [...left].filter((w) => right.has(w)).length;
  return shared ? shared / (left.size + right.size - shared) : 0;
}

function findSimilar(doubt, answered, limit = 3) {
  return answered
    .map((past) => ({
      past,
      // an answer on the same problem is worth more than a similarly worded one elsewhere
      score: similarity(doubt.message, past.message) + (String(past.problem) === String(doubt.problem._id) ? 0.25 : 0),
    }))
    .filter((c) => c.score > 0.1)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((c) => c.past);
}

module.exports = { findSimilar, similarity };

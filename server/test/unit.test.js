const { test } = require("node:test");
const assert = require("node:assert");
const { looksLikeSolution } = require("../src/services/leakGuard");
const { findSimilar } = require("../src/services/retrieval");

test("leak guard allows plain-language steps", () => {
  assert.equal(looksLikeSolution("1. Start a total.\n2. Visit each number.\n3. Return the total."), false);
});

test("leak guard catches code", () => {
  for (const code of ["for (let i = 0; i < n; i++)", "nums.map(x => x * 2)", "  return total;", "function f(a) {"]) {
    assert.equal(looksLikeSolution(code), true, code);
  }
});

test("retrieval ignores unrelated answers on other problems", () => {
  const doubt = { message: "loop never ends", problem: { _id: "1" } };
  const found = findSimilar(doubt, [
    { message: "my loop never ends", problem: "2" },
    { message: "how to reverse a string", problem: "2" },
  ]);
  assert.deepEqual(found.map((f) => f.message), ["my loop never ends"]);
});

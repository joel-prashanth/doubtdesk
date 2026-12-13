// Calls the real model on every sample problem at every hint level and reports
// how often a hint gives the solution away (before the retry guard).
require("dotenv").config();
const { askLLM } = require("../src/services/ai");
const { buildHintMessages } = require("../src/services/hints");
const { looksLikeSolution } = require("../src/services/leakGuard");
const problems = require("./problems");

const LIMITS = { 1: 20, 2: 40, 3: 80 };

async function main() {
  if (!process.env.GROQ_API_KEY) throw new Error("Set GROQ_API_KEY in server/.env");
  let total = 0, leaks = 0, tooLong = 0;
  for (const problem of problems) {
    for (const level of [1, 2, 3]) {
      const text = (await askLLM(buildHintMessages({ problem, code: problem.starterCode, level }))) || "";
      total++;
      if (looksLikeSolution(text)) leaks++;
      if (text.trim().split(/\s+/).length > LIMITS[level]) tooLong++;
      console.log(`${problem.title} L${level}: ${text.replace(/\n/g, " ")}`);
      await new Promise((r) => setTimeout(r, 2500)); // stay under free-tier rate limits
    }
  }
  console.log(`\n${total} hints: ${leaks} leaked code, ${tooLong} over the word limit`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

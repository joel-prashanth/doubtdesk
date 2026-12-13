// Runs against a real MongoDB; only the LLM is faked.
const { test, before, after } = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

process.env.JWT_SECRET = "test-secret";
const URI = process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017/doubtdesk_test";

const app = require("../src/app");
const User = require("../src/models/User");
const Problem = require("../src/models/Problem");
const Doubt = require("../src/models/Doubt");
const Hint = require("../src/models/Hint");

const realFetch = global.fetch;
let llmReply = "What should the total be before the loop starts?";
let lastPrompt = "";
global.fetch = async (url, options) => {
  if (!String(url).includes("api.groq.com")) return realFetch(url, options);
  lastPrompt = JSON.parse(options.body).messages[1].content;
  return new Response(JSON.stringify({ choices: [{ message: { content: llmReply } }] }));
};

let server, base, problem, student, instructor;

async function call(path, { token, body, method = body ? "POST" : "GET" } = {}) {
  const res = await realFetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

const login = async (email) =>
  (await call("/auth/login", { body: { email, password: "secret123" } })).body.token;

before(async () => {
  await mongoose.connect(URI);
  await mongoose.connection.dropDatabase();
  await Promise.all([User.init(), Doubt.init(), Hint.init()]);
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;

  const password = await bcrypt.hash("secret123", 4);
  const teacher = await User.create({ name: "T", email: "t@x.test", password, role: "instructor" });
  await User.create({ name: "S", email: "s@x.test", password });
  problem = await Problem.create({
    title: "Sum", description: "Add numbers", functionName: "sum",
    starterCode: "function sum(a) {}", testCases: [{ args: [[1]], expected: 1 }], createdBy: teacher._id,
  });
  student = await login("s@x.test");
  instructor = await login("t@x.test");
});

after(async () => {
  server.close();
  await mongoose.disconnect();
});

test("register rejects a short password and a repeated email", async () => {
  const short = await call("/auth/register", { body: { name: "A", email: "a@x.test", password: "1" } });
  assert.equal(short.status, 400);
  const repeat = await call("/auth/register", { body: { name: "A", email: "S@X.test", password: "secret123" } });
  assert.equal(repeat.status, 409);
});

test("login rejects a query object in place of an email", async () => {
  const res = await call("/auth/login", { body: { email: { $ne: null }, password: "secret123" } });
  assert.equal(res.status, 400);
});

test("students cannot use instructor routes", async () => {
  assert.equal((await call("/doubts", { token: student })).status, 403);
  assert.equal((await call("/doubts/64b000000000000000000000/draft", { token: student, method: "POST" })).status, 403);
});

test("a hint that leaks code is never shown or counted", async () => {
  const body = { problemId: problem._id, code: "function sum(a) {}" };
  llmReply = "```js\nreturn a.reduce((x, y) => x + y, 0);\n```";
  assert.equal((await call("/hints", { token: student, body })).status, 502);
  assert.equal(await Hint.countDocuments(), 0);
});

test("hints stop after three levels", async () => {
  const body = { problemId: problem._id, code: "function sum(a) {}" };
  llmReply = "What should the total be before the loop starts?";
  for (const level of [1, 2, 3]) {
    assert.equal((await call("/hints", { token: student, body })).body.level, level);
  }
  assert.equal((await call("/hints", { token: student, body })).status, 409);
});

test("doubt flow: ask, draft from past answers, send", async () => {
  const author = await User.findOne({ role: "student" });
  await Doubt.create({
    user: author._id, problem: problem._id, code: "x", status: "answered",
    message: "why is my total undefined", answer: "Start your total at zero.", answeredAt: new Date(),
  });

  const ask = await call("/doubts", { token: student, body: { problemId: problem._id, code: "y", message: "my total shows undefined" } });
  assert.equal(ask.status, 201);
  const again = await call("/doubts", { token: student, body: { problemId: problem._id, code: "y", message: "again" } });
  assert.equal(again.status, 409);

  llmReply = "Check what your total starts as.";
  const draft = await call(`/doubts/${ask.body._id}/draft`, { token: instructor, method: "POST" });
  assert.equal(draft.body.draft, llmReply);
  assert.equal(draft.body.sources.length, 1);
  assert.match(lastPrompt, /Start your total at zero/);

  // the student must not see the draft before an instructor sends an answer
  const mine = await call("/doubts/mine", { token: student });
  assert.ok(mine.body.every((d) => !d.aiDraft && d.answer !== llmReply));

  const sent = await call(`/doubts/${ask.body._id}/answer`, { token: instructor, method: "PATCH", body: { answer: "Start at zero." } });
  assert.equal(sent.body.status, "answered");
});

test("bad submission input is a 400, not a crash", async () => {
  assert.equal((await call("/submissions/mine?problemId=nope", { token: student })).status, 400);
  const res = await call("/submissions", { token: student, body: { problemId: problem._id, code: "x", passedCount: 5, totalCount: 1 } });
  assert.equal(res.status, 400);
});

test("problem list shows what this user has attempted and solved", async () => {
  const body = { problemId: String(problem._id), code: "x", totalCount: 2 };
  await call("/submissions", { token: student, body: { ...body, passedCount: 1 } });
  let [first] = (await call("/problems", { token: student })).body;
  assert.deepStrictEqual([first.attempted, first.solved], [true, false]);
  await call("/submissions", { token: student, body: { ...body, passedCount: 2 } });
  [first] = (await call("/problems", { token: student })).body;
  assert.strictEqual(first.solved, true);
  const [theirs] = (await call("/problems", { token: instructor })).body;
  assert.strictEqual(theirs.solved, false);
});

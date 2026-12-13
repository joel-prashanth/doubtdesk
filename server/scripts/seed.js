// Creates a demo instructor, a demo student and sample problems. Safe to run twice.
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");
const Problem = require("../src/models/Problem");
const problems = require("./problems");

async function seed() {
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 6) {
    throw new Error("Set SEED_PASSWORD (6+ characters) in server/.env");
  }
  await mongoose.connect(process.env.MONGO_URI);
  const hash = await bcrypt.hash(password, 10);

  const upsertUser = (name, email, role) =>
    User.findOneAndUpdate({ email }, { name, email, role, password: hash }, { upsert: true, returnDocument: "after" });

  const instructor = await upsertUser("Demo Instructor", "instructor@doubtdesk.test", "instructor");
  await upsertUser("Demo Student", "student@doubtdesk.test", "student");

  for (const problem of problems) {
    await Problem.updateOne({ title: problem.title }, { ...problem, createdBy: instructor._id }, { upsert: true });
  }
  console.log(`Seeded ${problems.length} problems and 2 demo users`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

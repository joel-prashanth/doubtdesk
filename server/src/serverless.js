// Entry for serverless hosts: one database connection, reused between requests.
const mongoose = require("mongoose");
const app = require("./app");

let connection;

module.exports = async (req, res) => {
  try {
    if (!process.env.JWT_SECRET) throw new Error("Missing JWT_SECRET");
    connection ??= mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    await connection;
  } catch (err) {
    connection = undefined; // let the next request try again
    console.error("Startup failed:", err.message);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ message: "Database not available" }));
  }
  return app(req, res);
};

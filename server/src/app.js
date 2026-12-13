const path = require("path");
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json({ limit: "50kb" }));
app.use((req, res, next) => {
  req.body ??= {};
  next();
});

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/problems", require("./routes/problems"));
app.use("/api/submissions", require("./routes/submissions"));
app.use("/api/hints", require("./routes/hints"));
app.use("/api/doubts", require("./routes/doubts"));

app.use("/api", (req, res) => res.status(404).json({ message: "Not found" }));

// In production one service serves both the API and the built React app.
const clientDist = path.join(__dirname, "../../client/dist");
app.use(express.static(clientDist));
app.get("/{*splat}", (req, res, next) => res.sendFile(path.join(clientDist, "index.html"), (err) => err && next()));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : "Server error" });
});

module.exports = app;
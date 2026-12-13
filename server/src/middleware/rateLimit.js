// Small in-memory limiter for the routes that cost LLM tokens.
// Enough for a single server instance; use a shared store if you ever run several.
module.exports = function rateLimit({ max, windowMs }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const recent = (hits.get(req.user.id) || []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      return res.status(429).json({ message: "Too many AI requests. Try again in a minute." });
    }
    hits.set(req.user.id, [...recent, now]);
    next();
  };
};

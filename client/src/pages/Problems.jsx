import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import TopBar from "../components/TopBar";
import { levelChip } from "../levels";

export default function Problems() {
  const [problems, setProblems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    api("/problems")
      .then(setProblems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const solved = problems.filter((p) => p.solved).length;
  const next = problems.find((p) => !p.solved);
  const wanted = query.trim().toLowerCase();
  const shown = problems
    .map((p, i) => ({ ...p, number: i + 1 }))
    .filter((p) => (level === "all" || p.difficulty === level) && `${p.title} ${p.topic}`.toLowerCase().includes(wanted));

  return (
    <div className="min-h-screen">
      <TopBar />

      {!loading && !error && problems.length > 0 && (
        <section className="bg-ink px-4 pt-8 pb-10 text-white">
          <div className="mx-auto max-w-3xl">
            <h1 className="text-4xl font-bold tracking-tight">
              {solved} of {problems.length} solved
            </h1>
            <ol className="mt-5 flex flex-wrap gap-1.5">
              {problems.map((p, i) => (
                <li key={p._id}>
                  <Link
                    to={`/problems/${p._id}`}
                    title={`${i + 1}. ${p.title}`}
                    aria-label={`${p.title}, ${p.solved ? "solved" : "not solved"}`}
                    className={`block h-7 w-7 rounded-[3px] ${
                      p.solved ? "bg-highlighter" : p.attempted ? "border-2 border-highlighter" : "border border-white/30"
                    }`}
                  />
                </li>
              ))}
            </ol>
            {next && (
              <Link to={`/problems/${next._id}`} className="mt-6 inline-block rounded-[4px] bg-highlighter px-5 py-2.5 font-bold text-ink">
                {next.attempted ? "Continue" : "Start"}: {next.title}
              </Link>
            )}
          </div>
        </section>
      )}

      <main className="mx-auto max-w-3xl px-4 pt-8 pb-24">
        {loading && <p className="text-ink/70">Loading problems…</p>}
        {error && <p role="alert" className="font-medium text-fail">{error}</p>}
        {!loading && !error && problems.length === 0 && <p className="text-ink/70">No problems yet. Check back soon.</p>}

        {problems.length > 0 && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-1">
                {["all", "easy", "medium", "hard"].map((value) => (
                  <button
                    key={value}
                    onClick={() => setLevel(value)}
                    aria-pressed={level === value}
                    className={`rounded-[3px] px-3 py-1.5 text-sm font-semibold capitalize ${level === value ? "bg-ink text-white" : "bg-ink/8"}`}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title or topic"
                aria-label="Search problems"
                className="rounded-[3px] border-2 border-ink/20 bg-white px-3 py-1.5 text-sm outline-none focus:border-cobalt"
              />
            </div>

            <ul className="mt-4 divide-y divide-ink/10 rounded-[6px] border border-ink/15 bg-white">
              {shown.map((p) => (
                <li key={p._id}>
                  <Link to={`/problems/${p._id}`} className="flex items-center gap-4 px-4 py-3.5 hover:bg-highlighter/15">
                    <span className={`w-5 text-center font-bold ${p.solved ? "text-pass" : "text-ink/30"}`} aria-label={p.solved ? "Solved" : "Not solved"}>
                      {p.solved ? "✓" : "○"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">
                        {p.number}. {p.title}
                      </span>
                      <span className="block text-sm text-ink/60">{p.topic}</span>
                    </span>
                    <span className={levelChip[p.difficulty]}>{p.difficulty}</span>
                  </Link>
                </li>
              ))}
              {shown.length === 0 && <li className="px-4 py-6 text-ink/70">No problems match. Clear the search or pick another level.</li>}
            </ul>
          </>
        )}
      </main>
    </div>
  );
}

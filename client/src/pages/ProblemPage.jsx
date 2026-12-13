import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { runInWorker } from "../runInWorker";
import CodeEditor from "../components/CodeEditor";
import Console from "../components/Console";
import TopBar from "../components/TopBar";
import HintLadder from "../components/HintLadder";
import { levelChip } from "../levels";

// Saved code survives moving between problems and closing the tab.
const readDraft = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const writeDraft = (key, value) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // storage is a convenience only
  }
};

const parseArgs = (input) => new Function(`return [${input}];`)();

function Workspace({ id }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const draftKey = `draft:${user.id}:${id}`;

  const [problems, setProblems] = useState([]);
  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [panel, setPanel] = useState("problem");
  const [report, setReport] = useState(null);
  const [logs, setLogs] = useState([]);
  const [consoleTab, setConsoleTab] = useState("tests");
  const [running, setRunning] = useState(false);
  const [input, setInput] = useState("");
  const [customResult, setCustomResult] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  const loadSubmissions = useCallback(() => {
    api(`/submissions/mine?problemId=${id}`)
      .then(setSubmissions)
      .catch(() => {});
    api("/problems")
      .then(setProblems)
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    api(`/problems/${id}`)
      .then((p) => {
        setProblem(p);
        setCode(readDraft(draftKey) ?? p.starterCode);
        setInput((p.testCases[0]?.args ?? []).map((a) => JSON.stringify(a)).join(", "));
      })
      .catch((err) => setError(err.message));
    loadSubmissions();
  }, [id, draftKey, loadSubmissions]);

  const index = problems.findIndex((p) => p._id === id);
  const previous = index > 0 ? problems[index - 1] : null;
  const next = index >= 0 ? problems[index + 1] : null;
  const solved = problems[index]?.solved;

  function edit(value) {
    setCode(value);
    writeDraft(draftKey, value === problem.starterCode ? null : value);
  }

  async function handleRun() {
    if (running || !problem) return;
    setRunning(true);
    const result = await runInWorker(code, problem.functionName, problem.testCases);
    setRunning(false);
    setReport(result);
    setLogs(result.logs);
    setConsoleTab("tests");
    if (result.error) return;

    try {
      await api("/submissions", {
        method: "POST",
        body: {
          problemId: problem._id,
          code,
          passedCount: result.results.filter((r) => r.passed).length,
          totalCount: result.results.length,
        },
      });
      loadSubmissions();
    } catch {
      // saving failed; the results on screen are still valid
    }
  }

  async function handleCustomRun() {
    let args;
    try {
      args = parseArgs(input);
    } catch {
      setCustomResult({ error: 'Could not read those arguments. Example: [1, 2, 3] or "hello", 2' });
      return;
    }
    const result = await runInWorker(code, problem.functionName, [{ args }]);
    setLogs(result.logs);
    const first = result.results[0];
    const failure = result.error ?? first?.error;
    setCustomResult(failure ? { error: failure } : { value: first.actual === undefined ? "undefined" : JSON.stringify(first.actual) });
  }

  const params = problem?.starterCode.match(/\(([^)]*)\)/)?.[1] ?? "";
  const allPassed = report && !report.error && report.results.every((r) => r.passed);
  const panelTab = (key, label) => (
    <button
      onClick={() => setPanel(key)}
      aria-pressed={panel === key}
      className={`border-b-[3px] px-3 py-2.5 text-sm font-semibold ${panel === key ? "border-ink" : "border-transparent text-ink/55"}`}
    >
      {label}
    </button>
  );
  const step = (target, label) =>
    target ? (
      <Link to={`/problems/${target._id}`} title={target.title} className="rounded-[3px] border border-white/30 px-3 py-1">
        {label}
      </Link>
    ) : (
      <span className="rounded-[3px] border border-white/10 px-3 py-1 text-white/30">{label}</span>
    );

  return (
    <div className="flex min-h-screen flex-col lg:h-screen">
      <TopBar>
        <div className="flex items-center gap-2 text-sm font-medium max-md:order-last max-md:w-full">
          {step(previous, "‹ Previous")}
          <select
            aria-label="Jump to a problem"
            value={index >= 0 ? id : ""}
            onChange={(e) => navigate(`/problems/${e.target.value}`)}
            className="min-w-0 flex-1 rounded-[3px] border border-white/30 bg-ink px-2 py-1 md:max-w-64"
          >
            {problems.map((p, i) => (
              <option key={p._id} value={p._id}>
                {i + 1}. {p.title} {p.solved ? "✓" : ""}
              </option>
            ))}
          </select>
          {step(next, "Next ›")}
        </div>
      </TopBar>

      {error && <p role="alert" className="p-8 font-medium text-fail">{error}</p>}
      {!error && !problem && <p className="p-8 text-ink/70">Loading problem…</p>}

      {problem && (
        <main className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <section className="flex min-h-0 flex-col border-ink/15 lg:border-r">
            <div className="flex gap-1 border-b border-ink/15 bg-white px-3">
              {panelTab("problem", "Problem")}
              {panelTab("help", "Hints and help")}
              {panelTab("attempts", `Attempts${submissions.length ? ` (${submissions.length})` : ""}`)}
            </div>

            <div className="min-h-0 flex-1 overflow-auto p-6">
              <div hidden={panel !== "problem"}>
                <h1 className="text-3xl font-bold tracking-tight">{problem.title}</h1>
                <p className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold">
                  <span className={levelChip[problem.difficulty]}>{problem.difficulty}</span>
                  {problem.topic && <span className="rounded-[3px] bg-ink/8 px-2 py-0.5">{problem.topic}</span>}
                  {solved && <span className="text-pass">✓ Solved</span>}
                </p>
                <p className="mt-6 max-w-prose whitespace-pre-wrap text-[17px] leading-relaxed">{problem.description}</p>
                <h2 className="mt-8 font-semibold">Examples</h2>
                <ul className="mt-2 space-y-2">
                  {problem.testCases.slice(0, 2).map((t, i) => (
                    <li key={i} className="overflow-x-auto rounded-[4px] border-l-4 border-highlighter bg-white px-4 py-3 font-mono text-sm">
                      {problem.functionName}({t.args.map((a) => JSON.stringify(a)).join(", ")})
                      <span className="block text-ink/60">returns {JSON.stringify(t.expected)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div hidden={panel !== "help"}>
                <HintLadder problemId={problem._id} code={code} />
              </div>

              {panel === "attempts" &&
                (submissions.length ? (
                  <ul className="divide-y divide-ink/15">
                    {submissions.map((s) => (
                      <li key={s._id} className="flex items-center justify-between gap-4 py-3">
                        <span>
                          <span className={`font-semibold ${s.passedCount === s.totalCount ? "text-pass" : ""}`}>
                            {s.passedCount} of {s.totalCount} passed
                          </span>
                          <span className="block text-sm text-ink/60">{new Date(s.createdAt).toLocaleString()}</span>
                        </span>
                        <button onClick={() => edit(s.code)} className="text-sm font-semibold text-cobalt underline underline-offset-4">
                          Load code
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-ink/70">No attempts yet. Run your code and it is saved here.</p>
                ))}
            </div>
          </section>

          <section className="grid min-h-0 grid-rows-[auto_420px_280px] bg-[#101A33] lg:grid-rows-[auto_minmax(0,3fr)_minmax(0,2fr)]">
            <div className="flex items-center justify-between gap-3 border-b border-white/15 px-4 py-2 text-white">
              <span className="font-mono text-sm text-white/60">solution.js</span>
              <span className="flex items-center gap-3">
                <button
                  onClick={() => window.confirm("Replace your code with the starter code?") && edit(problem.starterCode)}
                  className="text-sm font-medium text-white/70"
                >
                  Reset
                </button>
                <button
                  onClick={handleRun}
                  disabled={running}
                  className="rounded-[4px] bg-highlighter px-4 py-1.5 font-bold text-ink active:translate-y-px disabled:opacity-60"
                >
                  {running ? "Running…" : "Run tests"}
                </button>
                {allPassed && next && (
                  <Link to={`/problems/${next._id}`} className="rounded-[4px] bg-pass px-4 py-1.5 font-bold text-white">
                    Next problem ›
                  </Link>
                )}
              </span>
            </div>
            <CodeEditor value={code} onChange={edit} onRun={handleRun} />
            <div className="min-h-0 border-t-4 border-ink">
              <Console
                tab={consoleTab}
                setTab={setConsoleTab}
                report={report}
                logs={logs}
                functionName={problem.functionName}
                custom={{ params, input, setInput, onRun: handleCustomRun, result: customResult }}
              />
            </div>
          </section>
        </main>
      )}
    </div>
  );
}

// The key gives every problem a fresh workspace, so nothing carries over between them.
export default function ProblemPage() {
  const { id } = useParams();
  return <Workspace key={id} id={id} />;
}

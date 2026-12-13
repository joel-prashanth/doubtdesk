const show = (v) => (v === undefined ? "undefined" : JSON.stringify(v));

function Tests({ report, functionName }) {
  if (!report) return <p className="text-white/60">Run your code to see test results. Shortcut: Ctrl or ⌘ + Enter.</p>;
  if (report.error) return <p className="text-[#ff8a7a]">{report.error}</p>;
  const passed = report.results.filter((r) => r.passed).length;
  return (
    <>
      <p className={`font-semibold ${passed === report.results.length ? "text-[#63d3a0]" : "text-white"}`}>
        {passed} of {report.results.length} tests passed
      </p>
      <ul className="mt-2 space-y-2">
        {report.results.map((r, i) => (
          <li key={i} className="flex gap-3">
            <span className={`w-10 shrink-0 font-semibold ${r.passed ? "text-[#63d3a0]" : "text-[#ff8a7a]"}`}>
              {r.passed ? "Pass" : "Fail"}
            </span>
            <span className="min-w-0 break-words">
              {functionName}({r.args.map(show).join(", ")})
              {!r.passed && (
                <span className="block text-white/70">
                  expected {show(r.expected)}, got {r.error ?? show(r.actual)}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Output({ logs }) {
  if (!logs.length) return <p className="text-white/60">Nothing printed. Add console.log() to your code and run it.</p>;
  const colour = { log: "text-white", warn: "text-highlighter", error: "text-[#ff8a7a]" };
  return (
    <ul>
      {logs.map((l, i) => (
        <li key={i} className="flex gap-3">
          <span className="w-14 shrink-0 text-white/40">{l.test ? `test ${l.test}` : ""}</span>
          <span className={`min-w-0 whitespace-pre-wrap break-words ${colour[l.level]}`}>{l.text}</span>
        </li>
      ))}
    </ul>
  );
}

function Custom({ params, input, setInput, onRun, result }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onRun();
      }}
    >
      <label htmlFor="custom" className="text-white/70">
        Arguments for ({params}), written as JavaScript values
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="custom"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          className="min-w-0 flex-1 rounded-[3px] border border-white/25 bg-ink px-3 py-1.5 outline-none focus:border-highlighter"
        />
        <button className="rounded-[3px] border border-white/40 px-3 font-sans font-semibold">Run input</button>
      </div>
      {result?.error && <p className="mt-3 text-[#ff8a7a]">{result.error}</p>}
      {result && !result.error && (
        <p className="mt-3 break-words">
          <span className="text-white/60">returned </span>
          {result.value}
        </p>
      )}
    </form>
  );
}

export default function Console({ tab, setTab, report, logs, functionName, custom }) {
  const tabs = [
    ["tests", "Tests"],
    ["output", `Console${logs.length ? ` (${logs.length})` : ""}`],
    ["custom", "Custom input"],
  ];
  return (
    <section aria-label="Results" className="flex h-full min-h-0 flex-col bg-[#0a1124] text-white">
      <div className="flex gap-1 border-b border-white/15 px-3">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            aria-pressed={tab === id}
            className={`border-b-2 px-3 py-2 text-sm font-semibold ${tab === id ? "border-highlighter" : "border-transparent text-white/60"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="min-h-0 flex-1 overflow-auto p-4 font-mono text-[13px] leading-relaxed">
        {tab === "tests" && <Tests report={report} functionName={functionName} />}
        {tab === "output" && <Output logs={logs} />}
        {tab === "custom" && <Custom {...custom} />}
      </div>
    </section>
  );
}

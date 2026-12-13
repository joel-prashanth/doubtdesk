const MAX_LINES = 200;

function format(value) {
  if (typeof value === "string") return value;
  if (value === undefined) return "undefined";
  if (value instanceof Error) return value.message;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

// Runs the student's code once per case. console.* calls go to onLog instead of the browser.
export function runTests(code, functionName, testCases, onLog = () => {}) {
  let count = 0;
  let current = 0;
  const write = (level) => (...args) => {
    if (count > MAX_LINES) return;
    count += 1;
    const text = count > MAX_LINES ? "Output cut off after 200 lines." : args.map(format).join(" ").slice(0, 1000);
    onLog({ level, text, test: current });
  };
  const fakeConsole = { log: write("log"), info: write("log"), debug: write("log"), warn: write("warn"), error: write("error") };

  let fn;
  try {
    fn = new Function("console", `${code}\nreturn ${functionName};`)(fakeConsole);
  } catch (err) {
    return { error: `${err.name}: ${err.message}`, results: [] };
  }

  if (typeof fn !== "function") {
    return { error: `Define a function named ${functionName}.`, results: [] };
  }

  const results = testCases.map(({ args, expected }, index) => {
    current = index + 1;
    try {
      const actual = fn(...structuredClone(args));
      const passed = JSON.stringify(actual) === JSON.stringify(expected);
      return { args, expected, actual, passed };
    } catch (err) {
      return { args, expected, error: `${err.name}: ${err.message}`, passed: false };
    }
  });

  return { error: null, results };
}

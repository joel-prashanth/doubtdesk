// Student code runs off the main thread, so an infinite loop cannot freeze the page.
// Log lines arrive as they happen, so output before a timeout is kept.
export function runInWorker(code, functionName, testCases, timeoutMs = 3000) {
  return new Promise((resolve) => {
    const worker = new Worker(new URL("./runner.worker.js", import.meta.url), { type: "module" });
    const logs = [];
    const finish = (result) => {
      clearTimeout(timer);
      worker.terminate();
      resolve({ ...result, logs });
    };
    const timer = setTimeout(
      () => finish({ error: "Your code took too long. Check for an infinite loop.", results: [] }),
      timeoutMs
    );
    worker.onmessage = ({ data }) => (data.log ? logs.push(data.log) : finish(data.result));
    worker.onerror = () => finish({ error: "Could not run your code.", results: [] });
    worker.postMessage({ code, functionName, testCases });
  });
}

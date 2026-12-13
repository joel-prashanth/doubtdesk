// Student code runs off the main thread, so an infinite loop cannot freeze the page.
export function runInWorker(code, functionName, testCases, timeoutMs = 3000) {
  return new Promise((resolve) => {
    const worker = new Worker(new URL("./runner.worker.js", import.meta.url), { type: "module" });
    const finish = (result) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    const timer = setTimeout(
      () => finish({ error: "Your code took too long. Check for an infinite loop.", results: [] }),
      timeoutMs
    );
    worker.onmessage = ({ data }) => finish(data);
    worker.onerror = () => finish({ error: "Could not run your code.", results: [] });
    worker.postMessage({ code, functionName, testCases });
  });
}

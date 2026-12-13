import { runTests } from "./runTests";

self.onmessage = ({ data }) => {
  const result = runTests(data.code, data.functionName, data.testCases, (log) => self.postMessage({ log }));
  try {
    self.postMessage({ result });
  } catch {
    self.postMessage({ result: { error: "Your function returned something that cannot be shown.", results: [] } });
  }
};

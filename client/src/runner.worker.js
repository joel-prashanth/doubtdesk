import { runTests } from "./runTests";

self.onmessage = ({ data }) => {
  self.postMessage(runTests(data.code, data.functionName, data.testCases));
};

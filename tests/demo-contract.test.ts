import { describe, expect, test } from "bun:test";
import { checkDemoContract } from "../tools/demo-contract";

describe("demo contract", () => {
  test("rejects demos that only mention Before/After in comments", () => {
    const issues = checkDemoContract(
      "StubDemo.tsx",
      `export default function StubDemo() {
        // Before and After are only comments
        return <div data-demo-id="stub" data-demo-state="idle"><button type="button">Go</button></div>;
      }`,
    );
    expect(issues.some((issue) => issue.code === "demo.contract")).toBe(true);
  });

  test("accepts interactive Before/After state", () => {
    const issues = checkDemoContract(
      "LiveDemo.tsx",
      `import { useState } from "react";
      export default function LiveDemo() {
        const [mode, setMode] = useState("before");
        return (
          <div data-demo-id="live" data-demo-state={mode}>
            <button type="button" onClick={() => setMode("before")}>Before</button>
            <button type="button" onClick={() => setMode("after")}>After</button>
          </div>
        );
      }`,
    );
    expect(issues).toEqual([]);
  });

  test("requires Escape dismissal when a demo renders role=dialog", () => {
    const issues = checkDemoContract(
      "DialogDemo.tsx",
      `import { useState } from "react";
      export default function DialogDemo() {
        const [mode, setMode] = useState("after");
        return (
          <div data-demo-id="dialog" data-demo-state={mode}>
            <button type="button" onClick={() => setMode("before")}>Before</button>
            <button type="button" onClick={() => setMode("after")}>After</button>
            <div role="dialog"><button type="button">Close</button></div>
          </div>
        );
      }`,
    );
    expect(issues.some((issue) => issue.code === "demo.dialog")).toBe(true);
  });

  test("does not treat Escape or focus comments as dialog dismissal", () => {
    const issues = checkDemoContract(
      "CommentDialog.tsx",
      `import { useState } from "react";
      export default function CommentDialog() {
        const [mode, setMode] = useState("after");
        return (
          <div data-demo-id="dialog" data-demo-state={mode}>
            <button type="button" onClick={() => setMode("before")}>Before</button>
            <button type="button" onClick={() => setMode("after")}>After</button>
            {/* Escape focus() */}
            <div role="dialog"><button type="button">Close</button></div>
          </div>
        );
      }`,
    );
    expect(issues.some((issue) => issue.code === "demo.dialog")).toBe(true);
  });

  test("does not treat data-demo-state alone as a Before/After toggle", () => {
    const issues = checkDemoContract(
      "StateOnly.tsx",
      `export default function StateOnly() {
        return (
          <div data-demo-id="state-only" data-demo-state="before">
            <button type="button">Go</button>
          </div>
        );
      }`,
    );
    expect(issues.some((issue) => issue.code === "demo.contract")).toBe(true);
  });
});

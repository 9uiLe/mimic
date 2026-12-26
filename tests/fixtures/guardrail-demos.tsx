import { useEffect, useRef, useState } from "react";

export function AutoFocusOnMountDemo() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    buttonRef.current?.focus();
  }, []);
  return (
    <div data-demo-id="autofocus-mount" data-demo-state="idle">
      <button ref={buttonRef} type="button">
        Focused
      </button>
    </div>
  );
}

export function DeadBeforeButtonDemo() {
  const [mode, setMode] = useState<"before" | "after">("before");
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="dead-before" data-demo-state={mode}>
      <div role="tablist" aria-label="mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After
        </button>
      </div>
      {mode === "before" ? (
        <div data-demo-panel="before">
          <button type="button" onClick={() => setCount((value) => value + 1)}>
            Increment
          </button>
          <p>Count {count}</p>
        </div>
      ) : (
        <div data-demo-panel="after">
          <button type="button">Save</button>
        </div>
      )}
    </div>
  );
}

export function UnnamedDialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div data-demo-id="unnamed-dialog" data-demo-state={open ? "open" : "idle"}>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      {open ? (
        <div role="dialog">
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function UnnamedNativeDialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div data-demo-id="unnamed-native-dialog" data-demo-state={open ? "open" : "idle"}>
      <button type="button" onClick={() => setOpen(true)}>
        Open native
      </button>
      {open ? (
        <dialog open>
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        </dialog>
      ) : null}
    </div>
  );
}

export function NestedDemoPanelDemo() {
  const [mode, setMode] = useState<"before" | "after">("after");
  return (
    <div data-demo-id="nested-panel" data-demo-state={mode}>
      <div role="tablist" aria-label="mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After
        </button>
      </div>
      <div data-demo-panel={mode}>
        {mode === "before" ? <div data-demo-panel="before">Nested before copy</div> : <p>After</p>}
      </div>
    </div>
  );
}

export function IndexShiftLiveButtonDemo() {
  const [mode, setMode] = useState<"before" | "after">("after");
  const [ready, setReady] = useState(true);
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="index-shift-live" data-demo-state={mode}>
      <div role="tablist" aria-label="mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After
        </button>
      </div>
      {ready ? (
        <button type="button" onClick={() => setReady(false)}>
          Prepare
        </button>
      ) : null}
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        Reveal
      </button>
      <p>Count {count}</p>
    </div>
  );
}

export function SwitchedPanelDeadButtonDemo() {
  const [surface, setSurface] = useState<"live" | "dead">("live");
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="switched-dead" data-demo-state={surface}>
      <div role="tablist" aria-label="surface">
        <button
          type="button"
          role="tab"
          aria-selected={surface === "live"}
          onClick={() => setSurface("live")}
        >
          Live
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={surface === "dead"}
          onClick={() => setSurface("dead")}
        >
          Dead
        </button>
      </div>
      {surface === "live" ? (
        <button type="button" onClick={() => setCount((value) => value + 1)}>
          Apply
        </button>
      ) : (
        <button type="button">Apply</button>
      )}
      <p>Count {count}</p>
    </div>
  );
}

export function NamedDialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div data-demo-id="named-dialog" data-demo-state={open ? "open" : "idle"}>
      <button type="button" onClick={() => setOpen(true)}>
        Open named
      </button>
      {open ? (
        <div role="dialog" aria-label="Named sheet">
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
      ) : null}
    </div>
  );
}

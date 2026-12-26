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
export function DelayedTimeoutFocusDemo() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      buttonRef.current?.focus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div data-demo-id="delayed-timeout-focus" data-demo-state="idle">
      <button ref={buttonRef} type="button">
        Delayed
      </button>
    </div>
  );
}

export function RafFocusDemo() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      buttonRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);
  return (
    <div data-demo-id="raf-focus" data-demo-state="idle">
      <button ref={buttonRef} type="button">
        Raf
      </button>
    </div>
  );
}

export function MountScrollIntoViewDemo() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    buttonRef.current?.scrollIntoView();
  }, []);
  return (
    <div data-demo-id="mount-scroll" data-demo-state="idle">
      <button ref={buttonRef} type="button">
        Scroll
      </button>
    </div>
  );
}
export function UnnamedAlertDialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div data-demo-id="unnamed-alertdialog" data-demo-state={open ? "open" : "idle"}>
      <button type="button" onClick={() => setOpen(true)}>
        Open alert
      </button>
      {open ? (
        <div role="alertdialog">
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function NamedAlertDialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div data-demo-id="named-alertdialog" data-demo-state={open ? "open" : "idle"}>
      <button type="button" onClick={() => setOpen(true)}>
        Open named alert
      </button>
      {open ? (
        <div role="alertdialog" aria-label="Delete item">
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function NamedNativeDialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div data-demo-id="named-native-dialog" data-demo-state={open ? "open" : "idle"}>
      <button type="button" onClick={() => setOpen(true)}>
        Open named native
      </button>
      {open ? (
        <dialog open aria-labelledby="native-title">
          <strong id="native-title">Native title</strong>
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        </dialog>
      ) : null}
    </div>
  );
}
export function DelayedTimeoutFocus20Demo() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      buttonRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div data-demo-id="delayed-timeout-focus-20" data-demo-state="idle">
      <button ref={buttonRef} type="button">
        Delayed 20
      </button>
    </div>
  );
}

export function DelayedTimeoutFocus300Demo() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      buttonRef.current?.focus();
    }, 300);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div data-demo-id="delayed-timeout-focus-300" data-demo-state="idle">
      <button ref={buttonRef} type="button">
        Delayed 300
      </button>
    </div>
  );
}

export function DelayedTimeoutScroll20Demo() {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.scrollTo(0, 200);
    }, 20);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div data-demo-id="delayed-timeout-scroll-20" data-demo-state="idle">
      <p>Scroll later</p>
    </div>
  );
}
export function DelayedTimeoutFocus1200Demo() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      buttonRef.current?.focus();
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div data-demo-id="delayed-timeout-focus-1200" data-demo-state="idle">
      <button ref={buttonRef} type="button">
        Delayed 1200
      </button>
    </div>
  );
}

export function IntervalFocus700Demo() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const timer = window.setInterval(() => {
      buttonRef.current?.focus();
    }, 700);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div data-demo-id="interval-focus-700" data-demo-state="idle">
      <button ref={buttonRef} type="button">
        Interval 700
      </button>
    </div>
  );
}

export function MountElementScrollToDemo() {
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panelRef.current?.scrollTo(0, 100);
  }, []);
  return (
    <div data-demo-id="mount-element-scroll-to" data-demo-state="idle">
      <div ref={panelRef}>Scroll panel</div>
    </div>
  );
}

export function MountElementScrollTopDemo() {
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (panelRef.current) panelRef.current.scrollTop = 100;
  }, []);
  return (
    <div data-demo-id="mount-element-scroll-top" data-demo-state="idle">
      <div ref={panelRef}>Scroll top panel</div>
    </div>
  );
}

export function MountElementScrollByDemo() {
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panelRef.current?.scrollBy(0, 100);
  }, []);
  return (
    <div data-demo-id="mount-element-scroll-by" data-demo-state="idle">
      <div ref={panelRef}>Scroll by panel</div>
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

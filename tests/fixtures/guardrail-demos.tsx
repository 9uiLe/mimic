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
        <div>
          <button type="button">Apply</button>
        </div>
      )}
      <p>Count {count}</p>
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

export function ModeNoopThenLiveDemo() {
  const [mode, setMode] = useState<"a" | "b">("a");
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="mode-noop-then-live" data-demo-state={mode}>
      <div role="tablist" aria-label="mode">
        <button type="button" role="tab" aria-selected={mode === "a"} onClick={() => setMode("a")}>
          Mode A
        </button>
        <button type="button" role="tab" aria-selected={mode === "b"} onClick={() => setMode("b")}>
          Mode B
        </button>
      </div>
      <button
        type="button"
        aria-label="Shared action"
        onClick={() => {
          if (mode === "b") setCount((value) => value + 1);
        }}
      >
        Shared
      </button>
      <p>Count {count}</p>
    </div>
  );
}

export function AlwaysDeadAllModesDemo() {
  const [mode, setMode] = useState<"a" | "b">("a");
  return (
    <div data-demo-id="always-dead" data-demo-state={mode}>
      <div role="tablist" aria-label="mode">
        <button type="button" role="tab" aria-selected={mode === "a"} onClick={() => setMode("a")}>
          Mode A
        </button>
        <button type="button" role="tab" aria-selected={mode === "b"} onClick={() => setMode("b")}>
          Mode B
        </button>
      </div>
      <button type="button" aria-label="Stuck action">
        Stuck
      </button>
    </div>
  );
}

export function BeforeResetActionDemo() {
  const [mode, setMode] = useState<"before" | "after">("after");
  const [count, setCount] = useState(1);
  const [note, setNote] = useState("ready");
  return (
    <div data-demo-id="before-reset" data-demo-state={mode}>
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
      <button
        type="button"
        onClick={() => {
          setCount(0);
          setNote(`reset-${mode}`);
        }}
      >
        Before をリセット
      </button>
      <p>Count {count}</p>
      <p>{note}</p>
    </div>
  );
}

export function DeadBeforeResetActionDemo() {
  const [mode, setMode] = useState<"before" | "after">("after");
  return (
    <div data-demo-id="dead-before-reset" data-demo-state={mode}>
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
      <button type="button">Before をリセット</button>
    </div>
  );
}

export function LabelChangingButtonDemo() {
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="label-changing" data-demo-state="idle">
      <button
        type="button"
        className="label-changing"
        onClick={() => setCount((value) => value + 1)}
      >
        Clicked {count}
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

export function DeadPressedButtonDemo() {
  return (
    <div data-demo-id="dead-pressed" data-demo-state="idle">
      <button type="button" aria-pressed="true">
        Pressed
      </button>
    </div>
  );
}

export function DeadSelectedButtonDemo() {
  return (
    <div data-demo-id="dead-selected" data-demo-state="idle">
      <button type="button" role="option" aria-selected="true">
        Selected
      </button>
    </div>
  );
}

export function LivePressedToggleDemo() {
  const [pressed, setPressed] = useState(true);
  return (
    <div data-demo-id="live-pressed" data-demo-state={pressed ? "on" : "off"}>
      <button type="button" aria-pressed={pressed} onClick={() => setPressed((value) => !value)}>
        Toggle
      </button>
    </div>
  );
}

export function NonTabModeDeadButtonDemo() {
  const [mode, setMode] = useState<"before" | "after">("before");
  return (
    <div data-demo-id="non-tab-mode-dead" data-demo-state={mode}>
      <button type="button" data-demo-mode="before" onClick={() => setMode("before")}>
        Show Before
      </button>
      <button type="button" data-demo-mode="after" onClick={() => setMode("after")}>
        Show After
      </button>
      {mode === "after" ? (
        <div data-demo-panel="after">
          <button type="button">Save</button>
        </div>
      ) : (
        <div data-demo-panel="before">
          <p>Before copy</p>
        </div>
      )}
    </div>
  );
}

export function StateToggleDeadButtonDemo() {
  const [mode, setMode] = useState<"before" | "after">("before");
  return (
    <div data-demo-id="state-toggle-dead" data-demo-state={mode}>
      <button type="button" onClick={() => setMode(mode === "before" ? "after" : "before")}>
        Switch mode
      </button>
      {mode === "after" ? (
        <div data-demo-panel="after">
          <button type="button">Apply</button>
        </div>
      ) : (
        <div data-demo-panel="before">
          <p>Before copy</p>
        </div>
      )}
    </div>
  );
}

export function SelfRemovingThenDeadButtonDemo() {
  const [gone, setGone] = useState(false);
  return (
    <div data-demo-id="self-removing-dead" data-demo-state="idle">
      {gone ? null : (
        <button type="button" onClick={() => setGone(true)}>
          Remove
        </button>
      )}
      <button type="button">Dead after shift</button>
    </div>
  );
}

export function SelfRemovingThenDeadButtonWithDataDemo() {
  const [gone, setGone] = useState(false);
  return (
    <div data-demo-id="self-removing-dead-data" data-demo-state="idle">
      {gone ? null : (
        <button type="button" data-action="remove" onClick={() => setGone(true)}>
          Remove
        </button>
      )}
      <button type="button" data-action="dead">
        Dead after shift
      </button>
    </div>
  );
}

export function DeadSwitchCheckedDemo() {
  return (
    <div data-demo-id="dead-switch" data-demo-state="idle">
      <button type="button" role="switch" aria-checked="true">
        Dead switch
      </button>
    </div>
  );
}

export function LiveSwitchCheckedDemo() {
  const [on, setOn] = useState(true);
  return (
    <div data-demo-id="live-switch" data-demo-state={on ? "on" : "off"}>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={() => setOn((value) => !value)}
      >
        Live switch
      </button>
    </div>
  );
}

export function SelectedRadioDemo() {
  return (
    <div data-demo-id="selected-radio" data-demo-state="idle">
      {/* biome-ignore lint/a11y/useSemanticElements: fixture covers role=radio buttons */}
      <button type="button" role="radio" aria-checked="true">
        Selected radio
      </button>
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

export function SameDataChipDeadSiblingDemo() {
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="same-data-chip" data-demo-state="idle">
      <button type="button" data-kind="chip" onClick={() => setCount((value) => value + 1)}>
        Live chip {count}
      </button>
      <button type="button" data-kind="chip">
        Dead chip
      </button>
    </div>
  );
}

export function JpToggleDeadAfterDemo() {
  const [after, setAfter] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="jp-toggle-dead-after">
      <button type="button" onClick={() => setAfter(false)}>
        改善前
      </button>
      <button type="button" onClick={() => setAfter(true)}>
        改善後
      </button>
      {after ? (
        <button type="button">保存</button>
      ) : (
        <button type="button" onClick={() => setCount((value) => value + 1)}>
          次へ {count}
        </button>
      )}
    </div>
  );
}

export function PressedSwitcherDeadAfterDemo() {
  const [after, setAfter] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="pressed-switcher-dead-after">
      <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>
        改善前
      </button>
      <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>
        改善後
      </button>
      {after ? (
        <button type="button">Save</button>
      ) : (
        <button type="button" onClick={() => setCount((value) => value + 1)}>
          Increment {count}
        </button>
      )}
    </div>
  );
}

export function SwitcherNoPanelAttrDeadAfterDemo() {
  const [after, setAfter] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="switcher-no-panel-dead-after">
      <button type="button" onClick={() => setAfter(false)}>
        改善前
      </button>
      <button type="button" onClick={() => setAfter(true)}>
        改善後
      </button>
      {after ? (
        <button type="button">Save</button>
      ) : (
        <button type="button" onClick={() => setCount((value) => value + 1)}>
          Increment {count}
        </button>
      )}
    </div>
  );
}

export function SameLabelChipsDemo() {
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="same-label-chips" data-demo-state="idle">
      <button type="button" data-kind="chip" onClick={() => setCount((value) => value + 1)}>
        チップ
      </button>
      <button type="button" data-kind="chip">
        チップ
      </button>
      <p>Count {count}</p>
    </div>
  );
}

export function SameLabelNoDataDemo() {
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="same-label-no-data" data-demo-state="idle">
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        削除
      </button>
      <button type="button">削除</button>
      <p>Count {count}</p>
    </div>
  );
}

export function SameAriaLabelDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div data-demo-id="same-aria-label" data-demo-state={open ? "open" : "closed"}>
      <button type="button" aria-label="閉じる" onClick={() => setOpen(false)}>
        Live close
      </button>
      <button type="button" aria-label="閉じる">
        Dead close
      </button>
    </div>
  );
}

export function SameLabelOtherModeDeadDemo() {
  const [mode, setMode] = useState<"a" | "b">("a");
  const [saved, setSaved] = useState(false);
  return (
    <div data-demo-id="same-label-other-mode-dead" data-demo-state={mode}>
      <button type="button" onClick={() => setMode("a")}>
        改善前
      </button>
      <button type="button" onClick={() => setMode("b")}>
        改善後
      </button>
      {mode === "a" ? (
        <button type="button" onClick={() => setSaved(true)}>
          保存
        </button>
      ) : (
        <button type="button">保存</button>
      )}
      <p>{saved ? "saved" : "idle"}</p>
    </div>
  );
}

export function ThreeModesDeadThirdDemo() {
  const [mode, setMode] = useState<"a" | "b" | "c">("a");
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="three-modes-dead-third" data-demo-state={mode}>
      <div role="tablist" aria-label="modes">
        <button type="button" role="tab" aria-selected={mode === "a"} onClick={() => setMode("a")}>
          Mode A
        </button>
        <button type="button" role="tab" aria-selected={mode === "b"} onClick={() => setMode("b")}>
          Mode B
        </button>
        <button type="button" role="tab" aria-selected={mode === "c"} onClick={() => setMode("c")}>
          Mode C
        </button>
      </div>
      {mode === "c" ? (
        <button type="button">Dead C</button>
      ) : (
        <button type="button" onClick={() => setCount((value) => value + 1)}>
          Live {mode} {count}
        </button>
      )}
    </div>
  );
}

export function NestedModeDeadDemo() {
  const [outer, setOuter] = useState<"before" | "after">("before");
  const [inner, setInner] = useState<"one" | "two">("one");
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="nested-mode-dead" data-demo-state={outer}>
      <button type="button" onClick={() => setOuter("before")}>
        改善前
      </button>
      <button type="button" onClick={() => setOuter("after")}>
        改善後
      </button>
      {outer === "after" ? (
        <>
          <div role="tablist" aria-label="inner">
            <button
              type="button"
              role="tab"
              aria-selected={inner === "one"}
              onClick={() => setInner("one")}
            >
              Inner A
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={inner === "two"}
              onClick={() => setInner("two")}
            >
              Inner B
            </button>
          </div>
          {inner === "two" ? (
            <button type="button">Nested dead</button>
          ) : (
            <button type="button" onClick={() => setCount((value) => value + 1)}>
              Nested live {count}
            </button>
          )}
        </>
      ) : (
        <button type="button" onClick={() => setCount((value) => value + 1)}>
          Outer live {count}
        </button>
      )}
    </div>
  );
}

export function ConstStateOtherModeDeadDemo() {
  const [mode, setMode] = useState<"a" | "b">("a");
  const [saved, setSaved] = useState(false);
  return (
    <div data-demo-id="const-state-other-mode-dead" data-demo-state="idle">
      <div role="tablist" aria-label="modes">
        <button type="button" role="tab" aria-selected={mode === "a"} onClick={() => setMode("a")}>
          Tab A
        </button>
        <button type="button" role="tab" aria-selected={mode === "b"} onClick={() => setMode("b")}>
          Tab B
        </button>
      </div>
      {mode === "a" ? (
        <button type="button" onClick={() => setSaved(true)}>
          保存
        </button>
      ) : (
        <button type="button">保存</button>
      )}
      <p>{saved ? "saved" : "idle"}</p>
    </div>
  );
}

export function ConstStatePressedOtherModeDeadDemo() {
  const [after, setAfter] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <div data-demo-id="const-state-pressed-other-mode-dead" data-demo-state="idle">
      <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>
        改善前
      </button>
      <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>
        改善後
      </button>
      {after ? (
        <button type="button">保存</button>
      ) : (
        <button type="button" onClick={() => setSaved(true)}>
          保存
        </button>
      )}
      <p>{saved ? "saved" : "idle"}</p>
    </div>
  );
}

export function SamePanelOtherModeDeadDemo() {
  const [mode, setMode] = useState<"a" | "b">("a");
  const [saved, setSaved] = useState(false);
  return (
    <div data-demo-id="same-panel-other-mode-dead" data-demo-state="idle">
      <div role="tablist" aria-label="modes">
        <button type="button" role="tab" aria-selected={mode === "a"} onClick={() => setMode("a")}>
          Tab A
        </button>
        <button type="button" role="tab" aria-selected={mode === "b"} onClick={() => setMode("b")}>
          Tab B
        </button>
      </div>
      <div data-demo-panel="content">
        {mode === "a" ? (
          <button type="button" onClick={() => setSaved(true)}>
            保存
          </button>
        ) : (
          <button type="button">保存</button>
        )}
        <p>{saved ? "saved" : "idle"}</p>
      </div>
    </div>
  );
}

export function SamePanelPressedOtherModeDeadDemo() {
  const [after, setAfter] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <div data-demo-id="same-panel-pressed-other-mode-dead" data-demo-state="idle">
      <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>
        改善前
      </button>
      <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>
        改善後
      </button>
      <div data-demo-panel="content">
        {after ? (
          <button type="button">保存</button>
        ) : (
          <button type="button" onClick={() => setSaved(true)}>
            保存
          </button>
        )}
        <p>{saved ? "saved" : "idle"}</p>
      </div>
    </div>
  );
}

export function ReplaceSamePathDeadConstantStateDemo() {
  const [done, setDone] = useState(false);
  return (
    <div data-demo-id="replace-same-path-dead-constant" data-demo-state="idle">
      <button type="button" onClick={done ? undefined : () => setDone(true)}>
        {done ? "完了" : "次へ"}
      </button>
    </div>
  );
}

export function ReplaceSamePathDeadWithSiblingConstantStateDemo() {
  const [done, setDone] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="replace-same-path-dead-sibling-constant" data-demo-state="idle">
      <button type="button" onClick={done ? undefined : () => setDone(true)}>
        {done ? "完了" : "次へ"}
      </button>
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        増やす {count}
      </button>
    </div>
  );
}

export function ReplaceSamePathDeadDemo() {
  const [done, setDone] = useState(false);
  return (
    <div data-demo-id="replace-same-path-dead" data-demo-state={done ? "done" : "idle"}>
      {done ? (
        <button type="button">完了</button>
      ) : (
        <button type="button" onClick={() => setDone(true)}>
          次へ
        </button>
      )}
    </div>
  );
}

export function ReplaceSamePathDeadWithSiblingDemo() {
  const [done, setDone] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <div data-demo-id="replace-same-path-dead-sibling" data-demo-state={done ? "done" : "idle"}>
      {done ? (
        <button type="button">完了</button>
      ) : (
        <button type="button" onClick={() => setDone(true)}>
          次へ
        </button>
      )}
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        増やす {count}
      </button>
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

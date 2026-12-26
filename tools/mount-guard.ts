export const MOUNT_GUARD_MAX_DELAY_MS = 5000;
export const MOUNT_GUARD_DRAIN_LIMIT = 50;

export const MOUNT_GUARD_CONFIG = {
  maxDelayMs: MOUNT_GUARD_MAX_DELAY_MS,
  drainLimit: MOUNT_GUARD_DRAIN_LIMIT,
  captureTimers: false,
} as const;

export const BUN_MOUNT_GUARD_CONFIG = {
  maxDelayMs: MOUNT_GUARD_MAX_DELAY_MS,
  drainLimit: MOUNT_GUARD_DRAIN_LIMIT,
  captureTimers: true,
} as const;

export type MountGuardConfig = {
  maxDelayMs: number;
  drainLimit: number;
  captureTimers: boolean;
};

export type MountGuardState = {
  user: boolean;
  focus: number;
  scroll: number;
  pending: number;
  sawTimer: boolean;
};

export type MountProbeState = {
  focusWithoutPreventScroll: number;
  scrollCalls: number;
};

type CapturedTask = {
  id: number;
  delay: number;
  seq: number;
  run: () => void;
};

type MountGuardWindow = Window &
  typeof globalThis & {
    __mimicGr008?: MountGuardState;
    __mimicMountCaptures?: CapturedTask[];
    __mimicMountRestore?: () => void;
    __mimicMountSeq?: number;
  };

export function mountProbeStateFromGuard(state: MountGuardState): MountProbeState {
  return {
    get focusWithoutPreventScroll() {
      return state.focus;
    },
    get scrollCalls() {
      return state.scroll;
    },
  };
}

export function installMountGuard(
  config: MountGuardConfig,
  win: MountGuardWindow = globalThis as unknown as MountGuardWindow,
): { state: MountGuardState; probe: MountProbeState; restore: () => void } {
  const maxDelayMs = Number(config.maxDelayMs);
  const captureTimers = config.captureTimers === true;
  const state: MountGuardState = {
    user: false,
    focus: 0,
    scroll: 0,
    pending: 0,
    sawTimer: false,
  };
  const captures: CapturedTask[] = [];
  win.__mimicGr008 = state;
  win.__mimicMountCaptures = captures;
  win.__mimicMountSeq = win.__mimicMountSeq ?? 0;

  const markUser = () => {
    state.user = true;
  };
  win.addEventListener("pointerdown", markUser, true);
  win.addEventListener("keydown", markUser, true);

  const scrollArgsAreNonZero = (args: ArrayLike<unknown>): boolean => {
    if (args.length === 0) return false;
    const first = args[0];
    if (typeof first === "object" && first !== null) {
      const options = first as { top?: number; left?: number };
      return (options.top ?? 0) !== 0 || (options.left ?? 0) !== 0;
    }
    return Number(first ?? 0) !== 0 || Number(args[1] ?? 0) !== 0;
  };

  const recordFocus = (options?: { preventScroll?: boolean }) => {
    if (!state.user && options?.preventScroll !== true) state.focus += 1;
  };
  const recordScroll = (nonzero: boolean) => {
    if (!state.user && nonzero) state.scroll += 1;
  };

  const htmlFocus = win.HTMLElement.prototype.focus;
  const svgFocus = win.SVGElement?.prototype.focus;
  win.HTMLElement.prototype.focus = function focus(options?: FocusOptions) {
    recordFocus(options);
    return htmlFocus.call(this, options);
  };
  if (win.SVGElement && typeof svgFocus === "function") {
    win.SVGElement.prototype.focus = function focus(options?: FocusOptions) {
      recordFocus(options);
      return svgFocus.call(this, options);
    };
  }

  const elementProto = win.Element.prototype;
  const originalScrollIntoView = elementProto.scrollIntoView;
  const originalElementScrollTo = elementProto.scrollTo;
  const originalElementScroll = elementProto.scroll;
  const originalElementScrollBy = elementProto.scrollBy;
  elementProto.scrollIntoView = function scrollIntoView(arg?: boolean | ScrollIntoViewOptions) {
    recordScroll(true);
    return originalScrollIntoView.call(this, arg as never);
  };
  elementProto.scrollTo = function scrollTo(this: Element, ...args: unknown[]) {
    recordScroll(scrollArgsAreNonZero(args));
    return (originalElementScrollTo as (...inner: unknown[]) => void).apply(this, args);
  } as typeof elementProto.scrollTo;
  elementProto.scroll = function scroll(this: Element, ...args: unknown[]) {
    recordScroll(scrollArgsAreNonZero(args));
    return (originalElementScroll as (...inner: unknown[]) => void).apply(this, args);
  } as typeof elementProto.scroll;
  elementProto.scrollBy = function scrollBy(this: Element, ...args: unknown[]) {
    recordScroll(scrollArgsAreNonZero(args));
    return (originalElementScrollBy as (...inner: unknown[]) => void).apply(this, args);
  } as typeof elementProto.scrollBy;

  const hookScrollProperty = (name: "scrollTop" | "scrollLeft") => {
    const descriptor = Object.getOwnPropertyDescriptor(elementProto, name);
    if (!descriptor?.set || !descriptor.get) return () => {};
    Object.defineProperty(elementProto, name, {
      configurable: true,
      enumerable: descriptor.enumerable ?? false,
      get() {
        return descriptor.get?.call(this);
      },
      set(value: number) {
        recordScroll(Number(value) !== 0);
        descriptor.set?.call(this, value);
      },
    });
    return () => {
      Object.defineProperty(elementProto, name, descriptor);
    };
  };
  const restoreScrollTop = hookScrollProperty("scrollTop");
  const restoreScrollLeft = hookScrollProperty("scrollLeft");

  const originalWindowScrollTo = win.scrollTo.bind(win);
  const originalWindowScrollBy = win.scrollBy.bind(win);
  const originalWindowScroll = typeof win.scroll === "function" ? win.scroll.bind(win) : undefined;
  win.scrollTo = ((...args: unknown[]) => {
    recordScroll(scrollArgsAreNonZero(args));
    return (originalWindowScrollTo as (...inner: unknown[]) => void)(...args);
  }) as typeof win.scrollTo;
  win.scrollBy = ((...args: unknown[]) => {
    recordScroll(scrollArgsAreNonZero(args));
    return (originalWindowScrollBy as (...inner: unknown[]) => void)(...args);
  }) as typeof win.scrollBy;
  if (originalWindowScroll) {
    win.scroll = ((...args: unknown[]) => {
      recordScroll(scrollArgsAreNonZero(args));
      return (originalWindowScroll as (...inner: unknown[]) => void)(...args);
    }) as typeof win.scroll;
  }

  const originalTimeout = win.setTimeout.bind(win);
  const originalClearTimeout = win.clearTimeout.bind(win);
  const originalInterval = win.setInterval.bind(win);
  const originalClearInterval = win.clearInterval.bind(win);
  const originalRaf = win.requestAnimationFrame.bind(win);
  const originalCancelRaf = win.cancelAnimationFrame.bind(win);
  const pendingTimeouts = new Set<unknown>();
  const pendingIntervals = new Map<unknown, boolean>();

  const nextId = () => {
    win.__mimicMountSeq = (win.__mimicMountSeq ?? 0) + 1;
    return win.__mimicMountSeq;
  };

  win.setTimeout = ((handler: TimerHandler, delay?: number, ...args: unknown[]) => {
    const ms = Number(delay ?? 0);
    if (typeof handler !== "function") {
      return originalTimeout(handler, delay, ...args);
    }
    const run = () => handler(...args);
    if (captureTimers && ms <= maxDelayMs) {
      const id = nextId();
      captures.push({ id, delay: ms, seq: id, run });
      state.sawTimer = true;
      return id;
    }
    if (!state.user && ms <= maxDelayMs) {
      state.pending += 1;
      state.sawTimer = true;
      const id = originalTimeout(() => {
        pendingTimeouts.delete(id);
        try {
          run();
        } finally {
          state.pending -= 1;
        }
      }, ms);
      pendingTimeouts.add(id);
      return id;
    }
    return originalTimeout(run, ms);
  }) as typeof win.setTimeout;

  const forgetCaptured = (id: unknown) => {
    if (typeof id !== "number") return;
    const index = captures.findIndex((task) => task.id === id);
    if (index >= 0) captures.splice(index, 1);
  };

  const forgetPending = (id: unknown) => {
    if (id === undefined) return;
    if (pendingTimeouts.delete(id)) {
      state.pending = Math.max(0, state.pending - 1);
    }
    if (pendingIntervals.get(id) === true) {
      pendingIntervals.set(id, false);
      state.pending = Math.max(0, state.pending - 1);
    }
    pendingIntervals.delete(id);
  };

  win.clearTimeout = ((id?: number) => {
    forgetCaptured(id);
    forgetPending(id);
    originalClearTimeout(id);
    originalClearInterval(id);
  }) as typeof win.clearTimeout;

  win.setInterval = ((handler: TimerHandler, delay?: number, ...args: unknown[]) => {
    const ms = Number(delay ?? 0);
    if (typeof handler !== "function") {
      return originalInterval(handler, delay, ...args);
    }
    const run = () => handler(...args);
    if (captureTimers && ms <= maxDelayMs) {
      const id = nextId();
      captures.push({ id, delay: ms, seq: id, run });
      state.sawTimer = true;
      return id;
    }
    if (!state.user && ms <= maxDelayMs) {
      state.pending += 1;
      state.sawTimer = true;
      const id = originalInterval(() => {
        try {
          run();
        } finally {
          if (pendingIntervals.get(id) === true) {
            pendingIntervals.set(id, false);
            state.pending = Math.max(0, state.pending - 1);
          }
        }
      }, delay);
      pendingIntervals.set(id, true);
      return id;
    }
    return originalInterval(handler, delay, ...args);
  }) as typeof win.setInterval;

  win.clearInterval = ((id?: number) => {
    forgetCaptured(id);
    forgetPending(id);
    originalClearInterval(id);
    originalClearTimeout(id);
  }) as typeof win.clearInterval;

  win.requestAnimationFrame = ((callback: FrameRequestCallback) => {
    const run = () => callback(0);
    if (captureTimers) {
      const id = nextId();
      captures.push({ id, delay: 0, seq: id, run });
      state.sawTimer = true;
      return id;
    }
    if (!state.user) {
      state.pending += 1;
      state.sawTimer = true;
      return originalRaf((time) => {
        try {
          callback(time);
        } finally {
          state.pending -= 1;
        }
      });
    }
    return originalRaf(callback);
  }) as typeof win.requestAnimationFrame;

  win.cancelAnimationFrame = ((id: number) => {
    const index = captures.findIndex((task) => task.id === id);
    if (index >= 0) captures.splice(index, 1);
    originalCancelRaf(id);
  }) as typeof win.cancelAnimationFrame;

  const restore = () => {
    win.HTMLElement.prototype.focus = htmlFocus;
    if (win.SVGElement && typeof svgFocus === "function") {
      win.SVGElement.prototype.focus = svgFocus;
    }
    elementProto.scrollIntoView = originalScrollIntoView;
    elementProto.scrollTo = originalElementScrollTo;
    elementProto.scroll = originalElementScroll;
    elementProto.scrollBy = originalElementScrollBy;
    restoreScrollTop();
    restoreScrollLeft();
    win.scrollTo = originalWindowScrollTo as typeof win.scrollTo;
    win.scrollBy = originalWindowScrollBy as typeof win.scrollBy;
    if (originalWindowScroll) win.scroll = originalWindowScroll as typeof win.scroll;
    win.setTimeout = originalTimeout as typeof win.setTimeout;
    win.clearTimeout = originalClearTimeout as typeof win.clearTimeout;
    win.setInterval = originalInterval as typeof win.setInterval;
    win.clearInterval = originalClearInterval as typeof win.clearInterval;
    win.requestAnimationFrame = originalRaf as typeof win.requestAnimationFrame;
    win.cancelAnimationFrame = originalCancelRaf as typeof win.cancelAnimationFrame;
    win.removeEventListener("pointerdown", markUser, true);
    win.removeEventListener("keydown", markUser, true);
    delete win.__mimicMountCaptures;
    delete win.__mimicMountRestore;
  };
  win.__mimicMountRestore = restore;

  return {
    state,
    probe: mountProbeStateFromGuard(state),
    restore,
  };
}

export function drainCapturedMountWork(
  win: MountGuardWindow = globalThis as unknown as MountGuardWindow,
  limit = MOUNT_GUARD_DRAIN_LIMIT,
): number {
  const captured = win.__mimicMountCaptures;
  if (!captured) return 0;
  let ran = 0;
  for (let step = 0; step < limit; step += 1) {
    if (captured.length === 0) break;
    captured.sort((left, right) => left.delay - right.delay || left.seq - right.seq);
    const batch = captured.splice(0, captured.length);
    for (const task of batch) {
      task.run();
      ran += 1;
    }
  }
  return ran;
}

export function releaseMountTimerCapture(
  win: MountGuardWindow = globalThis as unknown as MountGuardWindow,
): void {
  win.__mimicMountRestore?.();
}

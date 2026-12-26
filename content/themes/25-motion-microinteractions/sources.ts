import type { Source } from "../../../schema/source";

export const sources = [
  {
    id: "mdn-prefers-reduced-motion",
    title: "prefers-reduced-motion",
    publisher: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion",
    accessed: "2026-12-26",
  },
  {
    id: "apple-hig-motion",
    title: "Human Interface Guidelines — Motion",
    publisher: "Apple",
    url: "https://developer.apple.com/design/human-interface-guidelines/motion",
    accessed: "2026-12-26",
  },
  {
    id: "material-motion",
    title: "Material Design 3 — Motion",
    publisher: "Google",
    url: "https://m3.material.io/styles/motion/overview",
    accessed: "2026-12-26",
  },
] satisfies Source[];

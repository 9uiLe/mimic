import type { Citation } from "../../schema/theme.ts";

export const citations = [
  {
    id: "wcag-22",
    title: "Web Content Accessibility Guidelines (WCAG) 2.2",
    url: "https://www.w3.org/TR/WCAG22/",
    publisher: "W3C",
  },
  {
    id: "wcag-contrast",
    title: "Understanding Success Criterion 1.4.3: Contrast (Minimum)",
    url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html",
    publisher: "W3C WAI",
  },
  {
    id: "wcag-target-size",
    title: "Understanding Success Criterion 2.5.8: Target Size (Minimum)",
    url: "https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html",
    publisher: "W3C WAI",
  },
  {
    id: "wcag-reflow",
    title: "Understanding Success Criterion 1.4.10: Reflow",
    url: "https://www.w3.org/WAI/WCAG22/Understanding/reflow.html",
    publisher: "W3C WAI",
  },
  {
    id: "wcag-resize-text",
    title: "Understanding Success Criterion 1.4.4: Resize Text",
    url: "https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html",
    publisher: "W3C WAI",
  },
  {
    id: "wcag-use-of-color",
    title: "Understanding Success Criterion 1.4.1: Use of Color",
    url: "https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html",
    publisher: "W3C WAI",
  },
  {
    id: "wcag-name-role-value",
    title: "Understanding Success Criterion 4.1.2: Name, Role, Value",
    url: "https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html",
    publisher: "W3C WAI",
  },
  {
    id: "apple-hig",
    title: "Human Interface Guidelines",
    url: "https://developer.apple.com/design/human-interface-guidelines",
    publisher: "Apple",
  },
  {
    id: "apple-hig-a11y",
    title: "Human Interface Guidelines: Accessibility",
    url: "https://developer.apple.com/design/human-interface-guidelines/accessibility",
    publisher: "Apple",
  },
  {
    id: "apple-hig-layout",
    title: "Human Interface Guidelines: Layout",
    url: "https://developer.apple.com/design/human-interface-guidelines/layout",
    publisher: "Apple",
  },
  {
    id: "apple-hig-type",
    title: "Human Interface Guidelines: Typography",
    url: "https://developer.apple.com/design/human-interface-guidelines/typography",
    publisher: "Apple",
  },
  {
    id: "apple-hig-buttons",
    title: "Human Interface Guidelines: Buttons",
    url: "https://developer.apple.com/design/human-interface-guidelines/buttons",
    publisher: "Apple",
  },
  {
    id: "apple-hig-alerts",
    title: "Human Interface Guidelines: Alerts",
    url: "https://developer.apple.com/design/human-interface-guidelines/alerts",
    publisher: "Apple",
  },
  {
    id: "apple-hig-ios",
    title: "Human Interface Guidelines: Designing for iOS",
    url: "https://developer.apple.com/design/human-interface-guidelines/designing-for-ios",
    publisher: "Apple",
  },
  {
    id: "material-3",
    title: "Material Design 3",
    url: "https://m3.material.io/",
    publisher: "Google",
  },
  {
    id: "material-structure",
    title: "Material Design 3: Designing — structure and hierarchy",
    url: "https://m3.material.io/foundations/designing/structure",
    publisher: "Google",
  },
  {
    id: "material-breakpoints",
    title: "Material Design 3: Breakpoints",
    url: "https://m3.material.io/foundations/layout/breakpoints/overview",
    publisher: "Google",
  },
  {
    id: "material-fab",
    title: "Material Design 3: Floating action button",
    url: "https://m3.material.io/components/floating-action-button/overview",
    publisher: "Google",
  },
  {
    id: "material-dialogs",
    title: "Material Design 3: Dialogs",
    url: "https://m3.material.io/components/dialogs/overview",
    publisher: "Google",
  },
  {
    id: "android-a11y",
    title: "Make apps more accessible",
    url: "https://developer.android.com/guide/topics/ui/accessibility/apps",
    publisher: "Android Developers",
  },
  {
    id: "android-compose-a11y",
    title: "Accessibility in Jetpack Compose",
    url: "https://developer.android.com/develop/ui/compose/accessibility",
    publisher: "Android Developers",
  },
  {
    id: "android-window-size",
    title: "Use window size classes",
    url: "https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes",
    publisher: "Android Developers",
  },
  {
    id: "nng-hierarchy",
    title: "Visual Hierarchy in UX: Definition",
    url: "https://www.nngroup.com/articles/visual-hierarchy-ux-definition/",
    publisher: "Nielsen Norman Group",
  },
  {
    id: "nng-jakob",
    title: "The Need for Web Design Standards (Jakob's Law)",
    url: "https://www.nngroup.com/articles/the-need-for-web-design-standards/",
    publisher: "Nielsen Norman Group",
  },
  {
    id: "hoober-hold",
    title: "How Do Users Really Hold Mobile Devices?",
    url: "https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php/",
    publisher: "UXmatters",
  },
  {
    id: "mdn-container",
    title: "CSS container queries",
    url: "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries",
    publisher: "MDN",
  },
] as const satisfies readonly Citation[];

export type CitationId = (typeof citations)[number]["id"];

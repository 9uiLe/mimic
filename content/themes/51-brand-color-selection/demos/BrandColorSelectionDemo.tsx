import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Version = "before" | "after";
type Taste = "yellow" | "red";
type BrandPalette = "yellow-taste" | "red-taste" | "calibrated";
type StatusBadgeId = "error" | "warning" | "success";
function linearize(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}
function oklchToSrgb(
  L: number,
  C: number,
  H: number,
): {
  r: number;
  g: number;
  b: number;
} {
  const hr = (H * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return {
    r: Math.min(1, Math.max(0, 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)),
    g: Math.min(1, Math.max(0, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)),
    b: Math.min(1, Math.max(0, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)),
  };
}
function luminanceFromOklch(L: number, C: number, H: number): number {
  const { r, g, b } = oklchToSrgb(L, C, H);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}
function contrastRatio(y1: number, y2: number): number {
  const hi = Math.max(y1, y2);
  const lo = Math.min(y1, y2);
  return (hi + 0.05) / (lo + 0.05);
}
function fmt(n: number): string {
  return `${n.toFixed(1)}:1`;
}
type BrandCandidate = {
  name: string;
  L: number;
  C: number;
  H: number;
  palette: BrandPalette;
};
const WHITE_Y = 1;
const LIGHT_SURFACE_Y = luminanceFromOklch(0.985, 0, 0);
const DARK_SURFACE_Y = luminanceFromOklch(0.2, 0, 0);
const YELLOW_TASTE: BrandCandidate = {
  name: "好みの純黄",
  L: 0.93,
  C: 0.19,
  H: 102,
  palette: "yellow-taste",
};
const RED_TASTE: BrandCandidate = {
  name: "好みの純赤",
  L: 0.63,
  C: 0.23,
  H: 27,
  palette: "red-taste",
};
const CALIBRATED: BrandCandidate = {
  name: "調整したブランド色",
  L: 0.52,
  C: 0.15,
  H: 258,
  palette: "calibrated",
};
const STATUS_BADGES: {
  label: string;
  status: StatusBadgeId;
}[] = [
  { label: "エラー", status: "error" },
  { label: "警告", status: "warning" },
  { label: "成功", status: "success" },
];
export default function BrandColorSelectionDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [taste, setTaste] = useState<Taste>("yellow");
  const before = version === "before";
  return (
    <Layout.DemoRoot demoId="brand-color-selection" demoState={version}>
      <Content.Segmented label="ブランド候補の比較">
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => setVersion("before")}
        >
          Before（好みの純色）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After（手順で調整）
        </button>
      </Content.Segmented>
      {before ? (
        <Content.Segmented label="好みの色相">
          <button
            type="button"
            role="tab"
            aria-selected={taste === "yellow"}
            onClick={() => setTaste("yellow")}
          >
            好みの純黄
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={taste === "red"}
            onClick={() => setTaste("red")}
          >
            好みの純赤
          </button>
        </Content.Segmented>
      ) : null}
      <BrandSimulator before={before} taste={taste} />
    </Layout.DemoRoot>
  );
}
function BrandSimulator({ before, taste }: { before: boolean; taste: Taste }) {
  const candidate = before ? (taste === "yellow" ? YELLOW_TASTE : RED_TASTE) : CALIBRATED;
  const brandY = luminanceFromOklch(candidate.L, candidate.C, candidate.H);
  const whiteOn = contrastRatio(WHITE_Y, brandY);
  const onLight = contrastRatio(LIGHT_SURFACE_Y, brandY);
  const onDark = contrastRatio(DARK_SURFACE_Y, brandY);
  const labelOk = whiteOn >= 4.5;
  const note = before
    ? taste === "yellow"
      ? `Before：好みの純黄です。白いラベルとのコントラストは約 ${fmt(whiteOn)} で、ボタンの文字が読めません。明るいホーム画面ではアイコン自体も背景に溶けます。警告の黄とも色相が重なります。`
      : labelOk
        ? `Before：好みの純赤です。白いラベルとのコントラストは約 ${fmt(whiteOn)} です。主要ボタンがエラー表示と同じ赤なので、失敗の知らせと押してほしい操作が区別できません。`
        : `Before：好みの純赤です。白いラベルとのコントラストは約 ${fmt(whiteOn)} で 4.5:1 を下回ります。主要ボタンがエラー表示と同じ赤なので、失敗の知らせと押してほしい操作が区別できません。`
    : `After：色相を状態色から離し、L 0.52・C 0.15 に落ち着かせています。白いラベルとのコントラストは約 ${fmt(whiteOn)}。明るい面でも暗い面でもボタンが読め、エラー・警告・成功のバッジとも分かれます。`;
  const badges = [...STATUS_BADGES, { label: "ブランド", status: "brand" as const }];
  const body = (
    <>
      <Layout.Row className="brand-candidate" gap={"atom"}>
        <span aria-hidden="true" className="brand-swatch" data-brand-palette={candidate.palette} />
        <span data-salience="secondary">{candidate.name}</span>
        <span className="muted brand-oklch" data-salience="metadata">
          L {candidate.L.toFixed(2)} · C {candidate.C.toFixed(2)} · H {candidate.H}°
        </span>
      </Layout.Row>

      <Surface.Preview gap={"pair"} className="preview-card brand-light-panel">
        <p className="muted" data-salience="metadata">
          明るい面の CTA
        </p>
        <span className="cta-primary brand-cta" data-brand-palette={candidate.palette}>
          はじめる
        </span>
        <Layout.Row className="brand-badge-row" gap={"atom"}>
          {badges.map((badge) => (
            <Surface.Badge
              key={badge.label}
              data-salience="metadata"
              data-status={badge.status}
              data-brand-palette={badge.status === "brand" ? candidate.palette : undefined}
              className="brand-status-badge"
            >
              {badge.label}
            </Surface.Badge>
          ))}
        </Layout.Row>
      </Surface.Preview>

      <Surface.Preview gap={"pair"} className="preview-card brand-dark-panel">
        <p data-salience="metadata">暗い面の CTA</p>
        <span className="cta-primary brand-cta" data-brand-palette={candidate.palette}>
          はじめる
        </span>
      </Surface.Preview>

      <Surface.Preview gap={"pair"} className="preview-card">
        <p className="muted" data-salience="metadata">
          ホーム画面の 60×60 アイコン
        </p>
        <Layout.Row className="brand-icon-row" gap={"atom"}>
          <span className="brand-home-icon neighbor-a" aria-hidden="true" />
          <span className="brand-home-icon neighbor-b" aria-hidden="true" />
          <span
            className="brand-home-icon brand-app-icon"
            data-brand-palette={candidate.palette}
            data-label-ok={labelOk ? "true" : "false"}
          >
            <span className="brand-app-glyph" aria-hidden="true" />
          </span>
          <span className="brand-home-icon neighbor-c" aria-hidden="true" />
          <span className="brand-home-icon neighbor-d" aria-hidden="true" />
        </Layout.Row>
      </Surface.Preview>

      <Content.Caption salience="supporting">
        白いラベルとのコントラスト {fmt(whiteOn)} ／ 明るい面との差 {fmt(onLight)} ／ 暗い面との差{" "}
        {fmt(onDark)}
        {labelOk ? "　ラベルは 4.5:1 以上" : "　ラベルは 4.5:1 未満"}
      </Content.Caption>
      <Content.Caption salience="supporting">{note}</Content.Caption>
    </>
  );
  if (before) {
    return (
      <Surface.Preview
        data-spacing-exempt="before-demo"
        data-typography-exempt="before-demo"
        data-crap-exempt="before-demo"
        gap={"group"}
        data-demo-panel="before"
      >
        {body}
      </Surface.Preview>
    );
  }
  return (
    <Surface.Preview gap={"group"} data-demo-panel="after">
      {body}
    </Surface.Preview>
  );
}

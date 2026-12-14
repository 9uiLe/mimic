#!/usr/bin/env python3
"""Outline specimen SVG from a variable definition and pinned Noto CJK fonts.

The viewer does not need the fonts. Glyphs are filled paths from:

- Noto Sans JP variable, Sans 2.004 subset
  Variable/OTF/Subset/NotoSansJP-VF.otf
- Noto Serif JP variable, Serif 2.003 subset
  Variable/OTF/Subset/NotoSerifJP-VF.otf

Both are SIL Open Font License. This script does not copy the font files.
Set NOTO_SANS_JP and NOTO_SERIF_JP to the OTF paths. The default locations
are the extracted subset files under /tmp/noto-cjk/fonts/.

Usage:
  python3 scripts/outline-specimens.py path/to/variables.json
"""

from __future__ import annotations

import json
import os
from pathlib import Path
import sys

from fontTools.pens.recordingPen import RecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


SANS_PATH = Path(os.environ.get("NOTO_SANS_JP", "/tmp/noto-cjk/fonts/NotoSansJP-VF.otf"))
SERIF_PATH = Path(os.environ.get("NOTO_SERIF_JP", "/tmp/noto-cjk/fonts/NotoSerifJP-VF.otf"))
FLAT_PX = 0.45
LINE_BUDGET = 190


def require_font(path: Path) -> None:
    if not path.is_file():
        raise SystemExit(f"missing font: {path}")


def collect_text(definition: dict) -> str:
    chunks = ["".join(definition.get("before", [])), "".join(definition.get("after", []))]
    for block in definition.get("blocks", []):
        chunks.append(block.get("text", ""))
        chunks.append("".join(block.get("lines", [])))
        chunks.append(block.get("label", ""))
        chunks.append(block.get("value", ""))
        chunks.append(block.get("unit", ""))
        for row in block.get("rows", []):
            chunks.append("".join(row))
    for spec in definition["variables"]:
        chunks.append("".join(spec.get("subjectLines", [])))
        for step in spec["steps"]:
            chunks.append(str(step["caption"]))
            chunks.append("".join(step.get("subjectLines", [])))
    return "".join(chunks)


def subset_text(path: Path, text: str) -> TTFont:
    from fontTools.subset import Options, Subsetter

    font = TTFont(path)
    options = Options()
    options.hinting = False
    options.desubroutinize = True
    options.layout_features = []
    options.name_IDs = ["*"]
    options.notdef_outline = True
    tool = Subsetter(options)
    tool.populate(text=text)
    tool.subset(font)
    return font


class FaceSet:
    def __init__(self, definition: dict) -> None:
        text = collect_text(definition) + "0123456789px-. #"
        require_font(SANS_PATH)
        require_font(SERIF_PATH)
        self.masters = {
            "gothic": subset_text(SANS_PATH, text),
            "mincho": subset_text(SERIF_PATH, text),
        }
        self.cache: dict[tuple[str, int], tuple[object, dict[int, str]]] = {}

    def face(self, family: str, weight: int):
        key = (family, int(weight))
        cached = self.cache.get(key)
        if cached is not None:
            return cached
        source = self.masters[family]
        # instantiateVariableFont closes over the source tables, so copy first.
        master = TTFont(source.reader.file.name) if False else _clone(source)
        instance = instantiateVariableFont(master, {"wght": int(weight)}, inplace=False)
        glyph_set = instance.getGlyphSet()
        mapping = instance.getBestCmap() or {}
        self.cache[key] = (glyph_set, mapping)
        return self.cache[key]


def _clone(font: TTFont) -> TTFont:
    buffer = __import__("io").BytesIO()
    font.save(buffer)
    buffer.seek(0)
    return TTFont(buffer)


def distance_to_chord(point, start, end) -> float:
    px, py = point
    ax, ay = start
    bx, by = end
    dx, dy = bx - ax, by - ay
    length = dx * dx + dy * dy
    if length == 0:
        return ((px - ax) ** 2 + (py - ay) ** 2) ** 0.5
    ratio = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / length))
    qx, qy = ax + ratio * dx, ay + ratio * dy
    return ((px - qx) ** 2 + (py - qy) ** 2) ** 0.5


def flatten_cubic(start, controls, end, tolerance, sink) -> None:
    c1, c2 = controls

    def walk(p0, p1, p2, p3, depth: int) -> None:
        if depth > 10 or max(distance_to_chord(p1, p0, p3), distance_to_chord(p2, p0, p3)) <= tolerance:
            sink.append(p3)
            return
        left, right = split_cubic(p0, p1, p2, p3)
        walk(*left, depth + 1)
        walk(*right, depth + 1)

    walk(start, c1, c2, end, 0)


def split_cubic(p0, p1, p2, p3):
    def mid(a, b):
        return ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    ab, bc, cd = mid(p0, p1), mid(p1, p2), mid(p2, p3)
    abc, bcd = mid(ab, bc), mid(bc, cd)
    center = mid(abc, bcd)
    return (p0, ab, abc, center), (center, bcd, cd, p3)


def flatten_quads(start, points, tolerance, sink):
    offs = list(points)
    implied = offs[-1] is None
    if implied:
        offs = offs[:-1]
    if not offs:
        return
    on = offs[-1] if not implied else None
    controls = offs if implied else offs[:-1]
    end = on
    current = start
    if implied:
        controls = offs
        end = None
    if not implied:
        sequence = controls
        final = end
        for index, ctrl in enumerate(sequence):
            nxt = final if index == len(sequence) - 1 else mid_point(ctrl, sequence[index + 1])
            cubic_from_quad(current, ctrl, nxt, tolerance, sink)
            current = nxt
        return
    # Implied on-curve between consecutive off-curves, closing to the start.
    ring = controls + [controls[0]]
    for index in range(len(controls)):
        ctrl = controls[index]
        nxt = mid_point(ctrl, ring[index + 1]) if index < len(controls) - 1 else start
        # The last segment returns to the contour start when the on-curve is implied.
        if index == len(controls) - 1:
            nxt = start
        cubic_from_quad(current, ctrl, nxt, tolerance, sink)
        current = nxt


def mid_point(a, b):
    return ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)


def cubic_from_quad(start, ctrl, end, tolerance, sink) -> None:
    c1 = (start[0] + 2 / 3 * (ctrl[0] - start[0]), start[1] + 2 / 3 * (ctrl[1] - start[1]))
    c2 = (end[0] + 2 / 3 * (ctrl[0] - end[0]), end[1] + 2 / 3 * (ctrl[1] - end[1]))
    flatten_cubic(start, (c1, c2), end, tolerance, sink)


def outline_glyph(glyph_set, mapping, char: str, tolerance: float):
    name = mapping.get(ord(char))
    if name is None:
        raise SystemExit(f"font is missing U+{ord(char):04X} {char}")
    glyph = glyph_set[name]
    pen = RecordingPen()
    glyph.draw(pen)
    contours: list[list[tuple[float, float]]] = []
    current: list[tuple[float, float]] = []
    cursor = (0.0, 0.0)
    for op, pts in pen.value:
        if op == "moveTo":
            if current:
                contours.append(current)
            cursor = pts[0]
            current = [cursor]
        elif op == "lineTo":
            cursor = pts[0]
            current.append(cursor)
        elif op == "curveTo":
            sink: list[tuple[float, float]] = []
            flatten_cubic(cursor, pts[:2], pts[2], tolerance, sink)
            current.extend(sink)
            cursor = pts[2]
        elif op == "qCurveTo":
            sink = []
            flatten_quads(cursor, pts, tolerance, sink)
            current.extend(sink)
            cursor = current[-1] if current else cursor
        elif op == "closePath":
            if current:
                contours.append(current)
            current = []
        else:
            raise SystemExit(f"unsupported glyph op {op}")
    if current:
        contours.append(current)
    return contours, glyph.width


def path_attribute(contours, scale: float, origin_x: float, baseline: float) -> str:
    parts: list[str] = []
    for contour in contours:
        if len(contour) < 2:
            continue
        moved = False
        for x_unit, y_unit in contour:
            x_px = origin_x + x_unit * scale
            y_px = baseline - y_unit * scale
            command = "M" if not moved else "L"
            parts.append(f"{command}{x_px:.1f},{y_px:.1f}")
            moved = True
        parts.append("Z")
    return " ".join(parts)


def measure_line(glyph_set, mapping, text: str, size: float, tracking: float) -> float:
    if not text:
        return 0.0
    scale = size / glyph_set[mapping[ord(text[0])]].glyphSet.font["head"].unitsPerEm if False else size / 1000
    width = 0.0
    for index, char in enumerate(text):
        name = mapping[ord(char)]
        width += glyph_set[name].width * scale
        if index != len(text) - 1:
            width += tracking
    return width


class Painter:
    def __init__(self, faces: FaceSet) -> None:
        self.faces = faces

    def line_width(self, text: str, style: dict) -> float:
        glyph_set, mapping = self.faces.face(style["font"], style["fontWeight"])
        scale = style["fontSize"] / 1000
        width = 0.0
        tracking = style["letterSpacing"]
        for index, char in enumerate(text):
            width += glyph_set[mapping[ord(char)]].width * scale
            if index != len(text) - 1:
                width += tracking
        return width

    def draw_line(self, text: str, style: dict, left: float, baseline: float, anchor: str, inner_width: float):
        glyph_set, mapping = self.faces.face(style["font"], style["fontWeight"])
        scale = style["fontSize"] / 1000
        tolerance = FLAT_PX / scale
        width = self.line_width(text, style)
        if anchor == "middle":
            cursor = left + (inner_width - width) / 2
        elif anchor == "end":
            cursor = left + inner_width - width
        else:
            cursor = left
        paths = []
        tracking = style["letterSpacing"]
        for index, char in enumerate(text):
            contours, advance = outline_glyph(glyph_set, mapping, char, tolerance)
            drawn = path_attribute(contours, scale, cursor, baseline)
            if drawn:
                paths.append(drawn)
            cursor += advance * scale
            if index != len(text) - 1:
                cursor += tracking
        return paths


def escape_text(value: str) -> str:
    return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def pack_path(tag_bits: list[str], drawn: str, fill: str) -> None:
    # Keep each source line under the repository limit.
    prefix = f'<path fill="{fill}" d="'
    suffix = '"/>'
    room = LINE_BUDGET - len(prefix)
    tokens = drawn.split(" ")
    chunk: list[str] = []
    length = 0
    lines: list[str] = []
    for token in tokens:
        extra = len(token) + (1 if chunk else 0)
        if chunk and length + extra > room:
            lines.append(" ".join(chunk))
            chunk = [token]
            length = len(token)
        else:
            chunk.append(token)
            length += extra
    if chunk:
        lines.append(" ".join(chunk))
    if not lines:
        return
    tag_bits.append(prefix + lines[0])
    for line in lines[1:]:
        tag_bits.append(line)
    tag_bits[-1] = tag_bits[-1] + suffix


def style_for(base: dict, spec: dict, value) -> dict:
    merged = dict(base)
    vary = spec["vary"]
    if vary == "fontSize":
        merged["fontSize"] = float(value)
    elif vary == "fontWeight":
        merged["fontWeight"] = int(value)
    elif vary == "letterSpacing":
        merged["letterSpacing"] = float(value)
    elif vary == "lineHeight":
        merged["lineHeight"] = float(value)
    elif vary == "font":
        merged["font"] = str(value)
    elif vary == "fill":
        merged["fill"] = str(value)
    elif vary == "anchor":
        merged["anchor"] = str(value)
    elif vary == "measure":
        merged["measure"] = int(value)
    elif vary == "radius":
        merged["radius"] = float(value)
    elif vary == "padX":
        merged["padX"] = float(value)
    elif vary == "strokeWidth":
        merged["strokeWidth"] = float(value)
    elif vary == "gapBefore":
        merged["gapBefore"] = float(value)
    elif vary == "padY":
        merged["padY"] = float(value)
    return merged


def compose(definition: dict, spec: dict, step: dict, painter: Painter):
    body = definition["bodyStyle"]
    subject = style_for(definition["subjectStyle"], spec, step["value"])
    lines = step.get("subjectLines") or spec.get("subjectLines") or definition["subjectStyle"]["lines"]
    gap_after = float(step["value"]) if spec["vary"] == "gapAfter" else float(definition["gapAfter"])
    gap_before = float(definition["gapBefore"])
    pad = float(definition["pad"])
    column_x = pad
    column_w = float(definition["columnWidth"])
    inner_left = column_x + 16
    inner_w = column_w - 32
    bits: list[str] = []
    caption_style = {
        "font": "gothic", "fontSize": 13, "fontWeight": 400,
        "letterSpacing": 0, "fill": "#555555", "lineHeight": 1.2, "anchor": "start",
    }
    y = pad + 13
    for drawn in painter.draw_line(str(step["caption"]), caption_style, inner_left, y, "start", inner_w):
        pack_path(bits, drawn, caption_style["fill"])
    top = y + 18
    cursor = top + body["fontSize"] * 0.82

    def emit_block(rows: list[str], block_style: dict, anchor: str) -> None:
        nonlocal cursor
        ratio = float(block_style["lineHeight"])
        size = float(block_style["fontSize"])
        for index, row in enumerate(rows):
            if index:
                cursor += size * ratio
            for drawn in painter.draw_line(row, block_style, inner_left, cursor, anchor, inner_w):
                pack_path(bits, drawn, block_style["fill"])
        cursor += size * 0.2

    emit_block(definition["before"], body, "start")
    cursor += gap_before + subject["fontSize"] * 0.82
    guide_top = top
    emit_block(lines, subject, subject.get("anchor", "start"))
    cursor += gap_after + body["fontSize"] * 0.82
    emit_block(definition["after"], body, "start")
    guide_bottom = cursor + 8
    height = guide_bottom + pad
    width = column_x + column_w + pad
    guides = [
        f'<line x1="{column_x:.1f}" y1="{guide_top:.1f}" x2="{column_x:.1f}" y2="{guide_bottom:.1f}" '
        f'stroke="#C8C8C8" stroke-width="1"/>',
        f'<line x1="{column_x + column_w:.1f}" y1="{guide_top:.1f}" x2="{column_x + column_w:.1f}" '
        f'y2="{guide_bottom:.1f}" stroke="#C8C8C8" stroke-width="1"/>',
    ]
    return width, height, guides, bits


def wrap_text(text: str, measure: int) -> list[str]:
    if measure <= 0 or len(text) <= measure:
        return [text] if text else []
    lines: list[str] = []
    rest = text
    while rest:
        if len(rest) <= measure:
            lines.append(rest)
            break
        cut = measure
        while cut < len(rest) and rest[cut] in "。、":
            cut += 1
        lines.append(rest[:cut])
        rest = rest[cut:]
    return lines


def compose_blocks(definition: dict, spec: dict, step: dict, painter: Painter):
    styles = definition["styles"]
    subject_id = spec.get("subject", "subject")
    pad = float(definition["pad"])
    column_x = pad
    column_w = float(definition["columnWidth"])
    inner_left = column_x + 16
    inner_w = column_w - 32
    bits: list[str] = []
    caption_style = {
        "font": "gothic", "fontSize": 13, "fontWeight": 400,
        "letterSpacing": 0, "fill": "#555555", "anchor": "start",
    }
    y = pad + 13
    for drawn in painter.draw_line(str(step["caption"]), caption_style, inner_left, y, "start", inner_w):
        pack_path(bits, drawn, caption_style["fill"])
    top = y + 18
    cursor = top
    for block in definition["blocks"]:
        kind = block.get("kind", "text")
        style_name = block.get("style")
        base = dict(styles[style_name]) if style_name else {}
        active = style_for(base, spec, step["value"]) if block.get("id") == subject_id and base else base
        gap = float(block.get("gapBefore", definition.get("gap", 14)))
        if block.get("id") == subject_id and spec["vary"] == "gapBefore":
            gap = float(step["value"])
        cursor += gap
        if kind == "rule":
            width = float(active.get("strokeWidth", 1))
            y_line = cursor + width
            bits.append(
                f'<line x1="{inner_left:.1f}" y1="{y_line:.1f}" x2="{inner_left + inner_w:.1f}" '
                f'y2="{y_line:.1f}" stroke="{active.get("fill", "#1A1A1A")}" stroke-width="{width}"/>'
            )
            cursor = y_line + width + 4
            continue
        if kind == "button":
            label = block["label"]
            size = float(active["fontSize"])
            pad_x = float(active.get("padX", 16))
            pad_y = float(active.get("padY", 10))
            label_w = painter.line_width(label, active)
            box_w = label_w + pad_x * 2
            box_h = size + pad_y * 2
            radius = float(active.get("radius", 6))
            bits.append(
                f'<rect x="{inner_left:.1f}" y="{cursor:.1f}" width="{box_w:.1f}" height="{box_h:.1f}" '
                f'rx="{radius}" fill="{active.get("fill", "#1A1A1A")}"/>'
            )
            baseline = cursor + pad_y + size * 0.82
            ink = dict(active)
            ink["fill"] = active.get("ink", "#FFFFFF")
            for drawn in painter.draw_line(label, ink, inner_left + pad_x, baseline, "start", box_w):
                pack_path(bits, drawn, ink["fill"])
            cursor += box_h
            continue
        if kind == "figure":
            label_style = dict(styles[block["labelStyle"]])
            value_style = dict(styles[block["valueStyle"]])
            if block.get("id") == subject_id:
                value_style = style_for(value_style, spec, step["value"])
            label = block["label"]
            value = block["value"]
            unit = block.get("unit", "")
            size = max(float(label_style["fontSize"]), float(value_style["fontSize"]))
            cursor += size * 0.82
            for drawn in painter.draw_line(label, label_style, inner_left, cursor, "start", inner_w):
                pack_path(bits, drawn, label_style["fill"])
            x = inner_left + painter.line_width(label, label_style) + 14
            if block.get("chip"):
                chip_w = painter.line_width(value, value_style) + 16
                chip_h = float(value_style["fontSize"]) + 10
                chip_y = cursor - float(value_style["fontSize"]) * 0.82 - 5
                bits.append(
                    f'<rect x="{x - 8:.1f}" y="{chip_y:.1f}" width="{chip_w:.1f}" '
                    f'height="{chip_h:.1f}" rx="4" fill="{value_style.get("chip", "#E8E8E8")}"/>'
                )
            for drawn in painter.draw_line(value, value_style, x, cursor, "start", inner_w):
                pack_path(bits, drawn, value_style["fill"])
            if unit:
                unit_x = x + painter.line_width(value, value_style) + 4
                for drawn in painter.draw_line(unit, label_style, unit_x, cursor, "start", inner_w):
                    pack_path(bits, drawn, label_style["fill"])
            cursor += size * 0.25
            continue
        rows = block.get("rows")
        if rows is not None:
            size = float(active["fontSize"])
            ratio = float(active.get("lineHeight", 1.6))
            cursor += size * 0.82
            for index, row in enumerate(rows):
                if index:
                    cursor += size * ratio
                painter_row = row
                for column, cell in enumerate(painter_row):
                    x = inner_left if column == 0 else inner_left + inner_w * 0.58
                    for drawn in painter.draw_line(cell, active, x, cursor, "start", inner_w * 0.4):
                        pack_path(bits, drawn, active["fill"])
            cursor += size * 0.2
            continue
        if kind == "card":
            card_lines = list(block.get("lines", []))
            size = float(active["fontSize"])
            ratio = float(active.get("lineHeight", 1.5))
            pad_y = float(active.get("padY", 12))
            if block.get("id") == subject_id and spec["vary"] == "padY":
                pad_y = float(step["value"])
            text_h = size + max(0, len(card_lines) - 1) * size * ratio
            box_h = text_h + pad_y * 2
            bits.append(
                f'<rect x="{inner_left:.1f}" y="{cursor:.1f}" width="{inner_w:.1f}" '
                f'height="{box_h:.1f}" rx="8" fill="#F7F7F7" stroke="#D0D0D0" stroke-width="1"/>'
            )
            cursor += pad_y + size * 0.82
            for index, row in enumerate(card_lines):
                if index:
                    cursor += size * ratio
                for drawn in painter.draw_line(row, active, inner_left + 12, cursor, "start", inner_w - 24):
                    pack_path(bits, drawn, active["fill"])
            cursor += size * 0.2 + pad_y
            continue
        text = block.get("text", "")
        measure = int(active.get("measure", block.get("measure", 0)))
        reflow = bool(text) and block.get("id") == subject_id and spec["vary"] == "measure"
        if reflow:
            rows = wrap_text(text, measure)
        elif block.get("lines"):
            rows = list(block["lines"])
        else:
            rows = wrap_text(text, measure) if text else []
        size = float(active["fontSize"])
        ratio = float(active.get("lineHeight", 1.6))
        anchor = active.get("anchor", "start")
        cursor += size * 0.82
        for index, row in enumerate(rows):
            if index:
                cursor += size * ratio
            for drawn in painter.draw_line(row, active, inner_left, cursor, anchor, inner_w):
                pack_path(bits, drawn, active["fill"])
        cursor += size * 0.2
    guide_bottom = cursor + 8
    height = guide_bottom + pad
    width = column_x + column_w + pad
    guides = [
        f'<line x1="{column_x:.1f}" y1="{top:.1f}" x2="{column_x:.1f}" y2="{guide_bottom:.1f}" '
        f'stroke="#C8C8C8" stroke-width="1"/>',
        f'<line x1="{column_x + column_w:.1f}" y1="{top:.1f}" x2="{column_x + column_w:.1f}" '
        f'y2="{guide_bottom:.1f}" stroke="#C8C8C8" stroke-width="1"/>',
    ]
    return width, height, guides, bits


def slug(value) -> str:
    text = str(value).lower().replace(".", "").replace("#", "").replace(" ", "")
    if text.startswith("-"):
        text = "m" + text[1:]
    return text


def render_step(definition: dict, spec: dict, step: dict, painter: Painter) -> str:
    if "blocks" in definition:
        step_w, step_h, guides, bits = compose_blocks(definition, spec, step, painter)
    else:
        step_w, step_h, guides, bits = compose(definition, spec, step, painter)
    width, height = step_w, step_h
    chunks = [*guides, *bits]
    title = escape_text(f"{spec['title']} {step['caption']}")
    desc = escape_text(spec["description"] + " 本文は全段階で同じ。字形は Noto の輪郭。")
    body = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width:.0f}" height="{height:.0f}"',
        f'  viewBox="0 0 {width:.0f} {height:.0f}" role="img" aria-labelledby="figure-title figure-desc">',
        f'  <title id="figure-title">{title}</title>',
        "  <desc id=\"figure-desc\">",
        f"    {desc}",
        "  </desc>",
        f'  <rect width="{width:.0f}" height="{height:.0f}" fill="{definition["background"]}"/>',
        *["  " + line for line in chunks],
        "</svg>",
        "",
    ]
    return "\n".join(body)


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("usage: outline-specimens.py variables.json")
    source = Path(sys.argv[1])
    definition = json.loads(source.read_text(encoding="utf-8"))
    painter = Painter(FaceSet(definition))
    out_dir = source.parent
    failures: list[str] = []
    for spec in definition["variables"]:
        for step in spec["steps"]:
            markup = render_step(definition, spec, step, painter)
            target = out_dir / f"{spec['id']}-{slug(step['value'])}.svg"
            target.write_text(markup, encoding="utf-8")
            lines = markup.splitlines()
            longest = max(len(line) for line in lines)
            print(f"{target.name}: lines={len(lines)} longest={longest}")
            if len(lines) > 800 or longest > 200:
                failures.append(f"{target.name}: lines={len(lines)} longest={longest}")
    if failures:
        raise SystemExit("line limit\n" + "\n".join(failures))


if __name__ == "__main__":
    main()

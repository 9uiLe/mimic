import { basename } from 'node:path';
import { parseStaticSvg } from './knowledge-images.ts';

const MARGIN = 8;
const NODE_GAP = 12;
const FINAL_RUN = 24;
const HEAD_CLEARANCE = 8;
const NUMBER = /[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/g;
const TRANSLATION = new RegExp(String.raw`^translate\(\s*(${NUMBER.source})(?:[\s,]+(${NUMBER.source}))?\s*\)$`);
const GEOMETRY = new Set(['rect', 'circle', 'ellipse', 'line', 'path', 'polyline', 'polygon', 'text']);
const STYLE = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray',
  'font-size', 'font-weight', 'text-anchor', 'dominant-baseline', 'letter-spacing'];
const STRUCTURAL = new Set(['uml-use-case', 'uml-class', 'uml-component', 'uml-deployment', 'c4-code', 'gantt']);

type Point = readonly [x: number, y: number];
type Run = readonly [Point, ...Point[]];
type SvgElement = ReturnType<typeof parseStaticSvg>;
type Style = ReadonlyMap<string, string>;

class Bounds {
  constructor(readonly left: number, readonly top: number, readonly right: number, readonly bottom: number) {}

  static around(points: Iterable<Point>) {
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    for (const [x, y] of points) {
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
    if (!Number.isFinite(left + top + right + bottom)) throw new Error('no finite geometry');
    return new Bounds(left, top, right, bottom);
  }

  contains([x, y]: Point) {
    return this.left <= x && x <= this.right && this.top <= y && y <= this.bottom;
  }

  containsBounds(other: Bounds) {
    return other.corners().every(point => this.contains(point));
  }

  distance([x, y]: Point) {
    return Math.hypot(Math.max(this.left - x, x - this.right, 0), Math.max(this.top - y, y - this.bottom, 0));
  }

  corners(): Run {
    return [[this.left, this.top], [this.right, this.top], [this.right, this.bottom], [this.left, this.bottom]];
  }
}

interface Shape {
  tag: string;
  paths: readonly [Run, ...Run[]];
  bounds: Bounds;
  stroke: number;
  dashed: boolean;
  group: string;
  label: string;
}

interface Arrow {
  head: Shape;
  shaft: Shape;
  route: Run;
  headLength: number;
}

function numericList(value: string) {
  return (value.match(NUMBER) ?? []).map(Number);
}

function coordinate(value: string | undefined, fallback = 0) {
  if (value === undefined) return fallback;
  const result = value.trim() ? Number(value) : NaN;
  if (!Number.isFinite(result)) throw new Error(`unsupported SVG coordinate: ${value}`);
  return result;
}

function pointsFromList(values: number[]): Run {
  const [x, y, ...rest] = values;
  if (x === undefined || y === undefined || rest.length % 2) throw new Error('SVG points need coordinate pairs');
  const result: [Point, ...Point[]] = [[x, y]];
  for (let i = 0; i < rest.length; i += 2) result.push([rest[i]!, rest[i + 1]!]);
  return result;
}

function pathRuns(value: string): [Run, ...Run[]] {
  if (value.replace(NUMBER, '').replace(/[MLHVmlhvZz\s,]/g, '')) {
    throw new Error('layout check supports straight SVG path commands M, L, H, V and Z');
  }
  const tokens = value.match(new RegExp(`${NUMBER.source}|[A-Za-z]`, 'g')) ?? [];
  const runs: Run[] = [];
  let points: [Point, ...Point[]] | undefined;
  let position: Point = [0, 0];
  let command = '';
  for (let i = 0; i < tokens.length; i += 1) {
    let token = tokens[i]!;
    if (/^[A-Za-z]$/.test(token)) {
      command = token;
      if (command.toUpperCase() === 'Z') {
        if (!points) throw new Error('closing path without a starting point');
        points.push(points[0]);
        position = points[0];
        continue;
      }
      token = tokens[++i] ?? '';
    }
    const kind = command.toUpperCase();
    const relative = kind !== command;
    const [x, y] = position;
    const number = coordinate(token);
    switch (kind) {
      case 'M':
      case 'L': {
        const vertical = coordinate(tokens[++i] ?? '');
        position = relative ? [x + number, y + vertical] : [number, vertical];
        break;
      }
      case 'H':
        position = [relative ? x + number : number, y];
        break;
      case 'V':
        position = [x, relative ? y + number : number];
        break;
      default:
        throw new Error('SVG path needs a drawing command');
    }
    if (kind === 'M') {
      if (points) runs.push(points);
      points = [position];
      command = relative ? 'l' : 'L';
    } else if (points) {
      points.push(position);
    } else {
      throw new Error('SVG path needs a starting point');
    }
  }
  if (points) runs.push(points);
  const [first, ...other] = runs;
  if (!first) throw new Error('empty SVG path');
  return [first, ...other];
}

const NARROW_GLYPHS = new Map(Object.entries({
  i: .25, l: .25, I: .31, m: .88, w: .75, M: .85, W: .97, f: .35, r: .36, t: .36, j: .27,
  ' ': .32, '.': .29, ',': .29, ':': .31, '/': .4, '-': .39, '·': .34, '–': .76, '−': .76,
}));
const WIDE_GLYPH = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\u3000-\u303f\uff01-\uff60\uffe0-\uffe6→←↑↓×÷○①②③・]/u;

function glyphWidth(character: string) {
  const narrowWidth = NARROW_GLYPHS.get(character);
  if (narrowWidth !== undefined) return narrowWidth;
  if (WIDE_GLYPH.test(character)) return 1;
  if (/^[0-9]$/.test(character)) return .65;
  if (/^\p{Uppercase}$/u.test(character)) return .7;
  return /^[\p{Letter}\p{Number}]$/u.test(character) ? .58 : .5;
}

function textBounds(element: SvgElement, style: Style, x: number, y: number, label: string) {
  if (element.children.length) throw new Error('positioned text spans need a layout measurement');
  const size = coordinate(style.get('font-size'), 16);
  const letterSpacing = coordinate(style.get('letter-spacing'));
  const advances = [...label].filter(character => !/\p{Mark}/u.test(character)).map(glyphWidth);
  const weight = style.get('font-weight') ?? '400';
  const boldAdjustment = ['bold', '600', '700', '800', '900'].includes(weight) ? .055 : 0;
  let width = size * (advances.reduce((sum, advance) => sum + advance, 0)
    + advances.filter(advance => advance < 1).length * boldAdjustment) + advances.length * letterSpacing;
  const anchor = style.get('text-anchor') ?? 'start';
  if (anchor !== 'start' && anchor !== 'middle' && anchor !== 'end') throw new Error(`unsupported SVG text anchor: ${anchor}`);
  const central = style.get('dominant-baseline') === 'central';
  // Reserve room for fallback glyph advances and overhangs observed in Chrome.
  if ((label.match(/[a-z]/gi)?.length ?? 0) >= 10) width += size * .65;
  const left = x - width * (anchor === 'middle' ? .5 : anchor === 'end' ? 1 : 0);
  return new Bounds(left - size * .05, y - size * (central ? .58 : .98),
    left + width + size * .05, y + size * (central ? .58 : .24));
}

function localPaths(element: SvgElement, style: Style, label: string): [Run, ...Run[]] {
  const coord = (name: string, fallback = 0) => coordinate(element.attributes.get(name), fallback);
  const x = coord('x');
  const y = coord('y');
  switch (element.name) {
    case 'rect':
      return [new Bounds(x, y, x + coord('width'), y + coord('height')).corners()];
    case 'circle':
    case 'ellipse': {
      const radiusX = coord('rx', coord('r'));
      const radiusY = coord('ry', coord('r'));
      const cx = coord('cx');
      const cy = coord('cy');
      return [new Bounds(cx - radiusX, cy - radiusY, cx + radiusX, cy + radiusY).corners()];
    }
    case 'line':
      return [[[coord('x1'), coord('y1')], [coord('x2'), coord('y2')]]];
    case 'path':
      return pathRuns(element.attributes.get('d') ?? '');
    case 'polygon':
    case 'polyline':
      return [pointsFromList(numericList(element.attributes.get('points') ?? ''))];
    default:
      return [textBounds(element, style, x, y, label).corners()];
  }
}

function translate(element: SvgElement, [x, y]: Point): Point {
  const value = element.attributes.get('transform');
  if (!value) return [x, y];
  const match = TRANSLATION.exec(value);
  if (!match) throw new Error(`unsupported layout transform: ${value}`);
  return [x + coordinate(match[1]), y + coordinate(match[2])];
}

function segments(run: readonly Point[]) {
  return run.slice(1).map((end, index): readonly [Point, Point] => [run[index]!, end]);
}

function offsetRun([first, ...rest]: Run, [dx, dy]: Point): Run {
  const offset = ([x, y]: Point): Point => [x + dx, y + dy];
  return [offset(first), ...rest.map(offset)];
}

function spreadStroke(points: Point[], [x, y]: Point, [dx, dy]: Point) {
  points.push([x + dx, y + dy], [x - dx, y - dy]);
}

function roundStroke(points: Point[], [x, y]: Point, stroke: number) {
  points.push([x - stroke, y - stroke], [x + stroke, y + stroke]);
}

function decoratedBounds(paths: readonly Run[], stroke: number, tag: string, style: Style) {
  const points = paths.flat();
  const box = Bounds.around(points);
  if (!stroke) return box;
  if (!['line', 'path', 'polygon', 'polyline'].includes(tag)) {
    return new Bounds(box.left - stroke, box.top - stroke, box.right + stroke, box.bottom + stroke);
  }
  const closed = tag === 'polygon';
  for (const path of paths) {
    const run = closed ? [...path, path[0]] : path;
    const normals = segments(run).map(([start, end]): Point => {
      const [dx, dy] = difference(end, start);
      const length = Math.hypot(dx, dy);
      if (!length) return [0, 0];
      const normal: Point = [-dy * stroke / length, dx * stroke / length];
      spreadStroke(points, start, normal);
      spreadStroke(points, end, normal);
      return normal;
    });
    if ((style.get('stroke-linejoin') ?? 'miter') === 'miter') {
      for (let i = closed ? 0 : 1; i < run.length - 1; i += 1) {
        const first = normals.at(i - 1)!;
        const second = normals[i]!;
        const scale = 1 + (first[0] * second[0] + first[1] * second[1]) / (stroke * stroke);
        // SVG's default miter limit is four stroke radii.
        if (scale >= .125) spreadStroke(points, run[i]!, [(first[0] + second[0]) / scale, (first[1] + second[1]) / scale]);
      }
    } else {
      for (const point of run.slice(1, -1)) roundStroke(points, point, stroke);
    }
    if (style.get('stroke-linecap') === 'round') {
      roundStroke(points, run[0]!, stroke);
      roundStroke(points, run.at(-1)!, stroke);
    }
  }
  return Bounds.around(points);
}

function* flatten(element: SvgElement, inherited: Style = new Map(), offset: Point = [0, 0], group = ''): Generator<Shape> {
  const { name: tag, attributes } = element;
  if (attributes.get('opacity') === '0') return;
  const container = tag === 'svg' || tag === 'g';
  if (!container && !GEOMETRY.has(tag)) return;
  const style = new Map(inherited);
  for (const name of STYLE) {
    const value = attributes.get(name);
    if (value !== undefined) style.set(name, value);
  }
  const shift = translate(element, offset);
  if (container) {
    const id = attributes.get('id') ?? '';
    const role = /^(response|return|legend)-/.test(id) ? id : group;
    for (const child of element.children) yield* flatten(child, style, shift, role);
    return;
  }
  const fill = attributes.get('fill-opacity') === '0' ? 'none' : style.get('fill') ?? 'black';
  const stroke = (style.get('stroke') ?? 'none') === 'none' || attributes.get('stroke-opacity') === '0'
    ? 0 : coordinate(style.get('stroke-width'), 1) / 2;
  if (!stroke && (fill === 'none' || tag === 'line')) return;
  const label = tag === 'text' ? element.text.replace(/[ \t\r\n]+/g, ' ').replace(/^ | $/g, '') : '';
  const [first, ...other] = localPaths(element, style, label);
  const paths: [Run, ...Run[]] = [offsetRun(first, shift), ...other.map(run => offsetRun(run, shift))];
  const bounds = decoratedBounds(paths, stroke, tag, style);
  yield { tag, paths, bounds, stroke, dashed: (style.get('stroke-dasharray') ?? 'none') !== 'none', group, label };
}

function difference([x, y]: Point, [originX, originY]: Point): Point {
  return [x - originX, y - originY];
}

function distance(first: Point, second: Point) {
  return Math.hypot(...difference(first, second));
}

function* recognizeArrows(shapes: readonly Shape[]): Generator<Arrow> {
  const shafts = shapes.filter(shape => ['line', 'path', 'polyline'].includes(shape.tag) && shape.stroke);
  for (const head of shapes) {
    const [first, second, third, ...rest] = head.paths[0];
    if (!second || !third || rest.length || (head.tag !== 'polygon' && head.tag !== 'polyline')) continue;
    const tips = head.tag === 'polygon' ? [[first, second, third], [second, first, third], [third, first, second]]
      : [[second, first, third]];
    for (const [tip, left, right] of tips) {
      const base: Point = [(left![0] + right![0]) / 2, (left![1] + right![1]) / 2];
      const headLength = distance(tip!, base);
      if (headLength < 1 || Math.abs(distance(tip!, left!) - distance(tip!, right!)) > .1) continue;
      const joint = head.tag === 'polygon' ? base : tip!;
      const shaft = matchShaft(shafts, head, joint, tip!, base);
      if (shaft) {
        yield { head, ...shaft, headLength };
        break;
      }
    }
  }
}

function matchShaft(shafts: readonly Shape[], head: Shape, joint: Point, tip: Point, base: Point) {
  const [headX, headY] = difference(tip, base);
  for (const shaft of shafts) {
    if (shaft === head) continue;
    for (const run of shaft.paths) {
      if (run.length < 2) continue;
      for (const route of [run, run.toReversed()]) {
        const end = route.at(-1)!;
        if (distance(end, joint) > .15) continue;
        const [dx, dy] = difference(end, route.at(-2)!);
        const length = Math.hypot(dx, dy);
        if (length && Math.abs(dx * headY - dy * headX) <= .15 * length) {
          const path: Run = [route[0]!, ...route.slice(1, -1), tip];
          return { shaft, route: path };
        }
      }
    }
  }
}

function isReverse([x, y]: Point) {
  return Math.abs(y) > 1 ? y < -1 : x < 0;
}

function lastStraightRun(route: Run) {
  const tip = route.at(-1)!;
  let previous = route.at(-2)!;
  const [dx, dy] = difference(tip, previous);
  for (const point of route.slice(0, -2).reverse()) {
    const [sx, sy] = difference(previous, point);
    if (Math.abs(dx * sy - dy * sx) > .01 || sx * dx + sy * dy <= 0) break;
    previous = point;
  }
  return distance(tip, previous);
}

function pointToSegment(point: Point, start: Point, end: Point) {
  const [dx, dy] = difference(end, start);
  const [px, py] = difference(point, start);
  if (dx === 0 && dy === 0) return Math.hypot(px, py);
  const ratio = Math.min(1, Math.max(0, (px * dx + py * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - dx * ratio, py - dy * ratio);
}

function intersectsBox(start: Point, end: Point, box: Bounds) {
  let enter = 0;
  let leave = 1;
  const axes = [[start[0], end[0], box.left, box.right], [start[1], end[1], box.top, box.bottom]] as const;
  for (const [origin, target, lower, upper] of axes) {
    const delta = target - origin;
    if (!delta) {
      if (origin < lower || origin > upper) return false;
      continue;
    }
    const first = (lower - origin) / delta;
    const second = (upper - origin) / delta;
    enter = Math.max(enter, Math.min(first, second));
    leave = Math.min(leave, Math.max(first, second));
  }
  return enter <= leave;
}

function segmentGap(start: Point, end: Point, box: Bounds) {
  if (intersectsBox(start, end, box)) return 0;
  return Math.min(box.distance(start), box.distance(end), ...box.corners().map(point => pointToSegment(point, start, end)));
}

function boundaryGap([x, y]: Point, [u, v]: Point, box: Bounds) {
  if (x === u && Math.max(Math.min(y, v), box.top) < Math.min(Math.max(y, v), box.bottom)) {
    return Math.min(Math.abs(x - box.left), Math.abs(x - box.right));
  }
  if (y === v && Math.max(Math.min(x, u), box.left) < Math.min(Math.max(x, u), box.right)) {
    return Math.min(Math.abs(y - box.top), Math.abs(y - box.bottom));
  }
  return Infinity;
}

function endpointNode(point: Point, nodes: readonly Shape[]) {
  const [x, y] = point;
  let closest: Shape | undefined;
  let closestGap = Infinity;
  let tallest = 0;
  for (const node of nodes) {
    const box = node.bounds;
    const gap = box.contains(point) ? Math.min(x - box.left, box.right - x, y - box.top, box.bottom - y) : box.distance(point);
    const height = box.bottom - box.top;
    if (gap <= NODE_GAP + 2 && (gap < closestGap || (gap === closestGap && height > tallest))) {
      closest = node;
      closestGap = gap;
      tallest = height;
    }
  }
  return closest;
}

function clearance(arrow: Arrow, nodes: readonly Shape[]) {
  const start = arrow.route[0];
  const tip = arrow.route.at(-1)!;
  const source = endpointNode(start, nodes);
  const target = endpointNode(tip, nodes);
  const routeSegments = segments(arrow.route);
  let minimum = Infinity;
  for (const node of nodes) {
    const box = node.bounds;
    const encloses = box.contains(start) && box.contains(tip);
    // The arrow may cross a boundary around its endpoint node.
    if (box.contains(start) !== box.contains(tip) && nodes.some(other => other !== node && box.containsBounds(other.bounds))) continue;
    const sharesSource = source?.bounds.containsBounds(box);
    const sharesTarget = target?.bounds.containsBounds(box);
    for (const [index, [first, second]] of routeSegments.entries()) {
      if ((sharesSource && index === 0) || (sharesTarget && index === routeSegments.length - 1)) continue;
      const measured = encloses ? boundaryGap(first, second, box) : segmentGap(first, second, box);
      minimum = Math.min(minimum, measured - arrow.shaft.stroke);
    }
    if (!sharesTarget && !encloses) {
      const head = arrow.head.bounds;
      minimum = Math.min(minimum, Math.hypot(Math.max(box.left - head.right, head.left - box.right, 0),
        Math.max(box.top - head.bottom, head.top - box.bottom, 0)));
    }
  }
  return minimum;
}

function outsideReturn(arrow: Arrow, nodes: readonly Shape[]) {
  const endpoints = [arrow.route[0], arrow.route.at(-1)!];
  const extent = Bounds.around(endpoints.flatMap(point => endpointNode(point, nodes)?.bounds.corners() ?? [point]));
  return segments(arrow.route.slice(1, -1)).some(([[x, y], [u, v]]) =>
    (x === u && (x <= extent.left - NODE_GAP || x >= extent.right + NODE_GAP))
    || (y === v && (y <= extent.top - NODE_GAP || y >= extent.bottom + NODE_GAP)));
}

function pairedResponse(arrow: Arrow, requests: readonly Arrow[], nodes: readonly Shape[], sequence: boolean) {
  const start = arrow.route[0];
  const end = arrow.route.at(-1)!;
  if (sequence) {
    return requests.some(request => {
      const tip = request.route.at(-1)!;
      return request.route[0][0] === end[0] && tip[0] === start[0] && tip[1] < start[1];
    });
  }
  const source = endpointNode(start, nodes);
  const target = endpointNode(end, nodes);
  return source !== undefined && target !== undefined && requests.some(request =>
    endpointNode(request.route[0], nodes) === target && endpointNode(request.route.at(-1)!, nodes) === source);
}

function isNode(shape: Shape) {
  if (!shape.stroke) return false;
  if (['rect', 'circle', 'ellipse'].includes(shape.tag)) return true;
  const points = shape.paths[0];
  if (shape.tag === 'polygon') return points.length >= 4;
  const [first, second, third, fourth, ...rest] = points;
  // DFD data stores can use a three-sided path.
  return shape.tag === 'path' && shape.paths.length === 1 && second !== undefined && third !== undefined && fourth !== undefined
    && !rest.length && first[0] === fourth[0] && second[0] === third[0] && first[1] === second[1] && third[1] === fourth[1];
}

function* measure(document: SvgElement, stem: string): Generator<string> {
  const dimensions = numericList(document.attributes.get('viewBox') ?? '');
  const [x, y, width, height, ...extra] = dimensions;
  if (x === undefined || y === undefined || width === undefined || height === undefined || extra.length) {
    throw new Error('layout measurement requires a viewBox');
  }
  const viewport = new Bounds(x, y, x + width, y + height);
  let shapes = [...flatten(document)];
  const first = shapes[0];
  // The canvas fill sits behind the diagram.
  if (first?.tag === 'rect' && !first.stroke && first.bounds.containsBounds(viewport)) shapes = shapes.slice(1);
  if (!shapes.length) throw new Error('no painted diagram content');
  const box = Bounds.around(shapes.flatMap(shape => shape.bounds.corners()));
  const margins = { left: box.left - x, top: box.top - y, right: x + width - box.right, bottom: y + height - box.bottom };
  for (const [side, margin] of Object.entries(margins)) {
    if (margin < MARGIN) yield `outer margin ${side}: ${margin.toFixed(2)} < ${MARGIN}`;
  }

  const nodes = shapes.filter(isNode);
  const arrows = [...recognizeArrows(shapes)];
  const requests = arrows.filter(arrow => !arrow.head.group && !arrow.shaft.dashed);
  const labeledGroups = new Set(shapes.filter(shape => shape.label).map(shape => shape.group));
  const isFlow = !STRUCTURAL.has(stem) && !stem.startsWith('chart-') && !stem.startsWith('er-');
  for (const arrow of arrows) {
    const group = arrow.head.group;
    const labeled = labeledGroups.has(group);
    if (group.startsWith('legend-') && arrow.shaft.group === group && labeled) continue;
    const tip = arrow.route.at(-1)!;
    const at = `at (${tip[0]}, ${tip[1]})`;
    const displacement = difference(tip, arrow.route[0]);
    const final = difference(tip, arrow.route.at(-2)!);
    const response = group.startsWith('response-');
    const returning = group.startsWith('return-');
    if (response || returning) {
      if (!labeled) yield `unlabelled ${group} ${at}`;
      if (arrow.shaft.group !== group) yield `arrow shaft is outside ${group} ${at}`;
    }
    if (response) {
      if (!arrow.shaft.dashed) yield `response must use a distinct dashed shaft ${at}`;
      if (!pairedResponse(arrow, requests, nodes, stem === 'uml-sequence')) yield `response needs a paired request ${at}`;
    }
    if (returning && !outsideReturn(arrow, nodes)) yield `return route must pass outside its nodes ${at}`;
    if (isFlow && !response && !returning && (isReverse(displacement) || isReverse(final))) yield `unmarked reverse arrow ${at}`;
    if (arrow.route.length > 2) {
      const run = lastStraightRun(arrow.route);
      const required = Math.max(FINAL_RUN, arrow.headLength + HEAD_CLEARANCE);
      if (run < required) yield `final straight run ${at}: ${run.toFixed(2)} < ${required}`;
    }
    const gap = clearance(arrow, nodes);
    if (gap < NODE_GAP) yield `edge–node gap ${at}: ${gap.toFixed(2)} < ${NODE_GAP}`;
  }
}

export function svgLayoutViolations(file: string, bytes: Buffer) {
  try {
    return [...measure(parseStaticSvg(file, bytes), basename(file, '.svg'))];
  } catch (error) {
    return [`layout measurement failed: ${error instanceof Error ? error.message : String(error)}`];
  }
}

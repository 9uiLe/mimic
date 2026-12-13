// Experiment: 4px spacing scale. Not one of the six merge checks.

const step = 4;
const ceiling = 64;

export function onSpacingScale(px: number): boolean {
  return Number.isInteger(px) && px >= 0 && px <= ceiling && px % step === 0;
}

const declarationPattern = /(?:padding|margin|gap)\s*:\s*([^;]+);/g;
const pixelPattern = /-?\d+(?:\.\d+)?px/g;

export function offScaleLengths(css: string): number[] {
  const found = new Set<number>();
  for (const match of css.matchAll(declarationPattern)) {
    const declaration = match[1] ?? '';
    for (const pixel of declaration.matchAll(pixelPattern)) {
      const value = Number(pixel[0].slice(0, -2));
      if (!onSpacingScale(value)) found.add(value);
    }
  }
  return [...found].sort((left, right) => left - right);
}

let canvas: HTMLCanvasElement | null = null;

function getCanvas(): HTMLCanvasElement {
  if (typeof document === 'undefined') {
    throw new Error('text-measure requires a browser environment');
  }
  if (!canvas) {
    canvas = document.createElement('canvas');
  }
  return canvas;
}

function getContext(): CanvasRenderingContext2D {
  const ctx = getCanvas().getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get 2d context');
  }
  return ctx;
}

const cache = new Map<string, number>();

export function clearTextCache(): void {
  cache.clear();
}

export function measureTextWidth(
  text: string,
  fontSize: number,
  fontFamily: string = 'Helvetica',
): number {
  const key = `${fontSize}|${fontFamily}|${text}`;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  const ctx = getContext();
  ctx.font = `${fontSize}px ${fontFamily}`;
  const width = ctx.measureText(text).width;
  cache.set(key, width);
  return width;
}

export function measureTextWidths(
  texts: string[],
  fontSize: number,
  fontFamily: string = 'Helvetica',
): number[] {
  return texts.map((t) => measureTextWidth(t, fontSize, fontFamily));
}

export function measureTextWidthsShared(
  texts: string[],
  fontSize: number,
  fontFamily: string = 'Helvetica',
): number[] {
  const ctx = getContext();
  ctx.font = `${fontSize}px ${fontFamily}`;
  return texts.map((t) => {
    const key = `${fontSize}|${fontFamily}|${t}`;
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    const w = ctx.measureText(t).width;
    cache.set(key, w);
    return w;
  });
}

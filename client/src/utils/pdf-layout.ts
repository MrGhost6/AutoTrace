import { PDF_SCALE } from '../pdf/styles';
import type { PdfCatalogData, PdfModelBlock } from './pdf-data';

export interface PdfColumnDef {
  key: string;
  label: string;
  width: number;
}

export interface PdfPageOrientation {
  width: number;
  height: number;
  orientation: 'portrait' | 'landscape';
}

export interface PdfModelTableLayout {
  modelKey: string;
  fontSize: number;
  columns: PdfColumnDef[];
  totalWidth: number;
  page: PdfPageOrientation;
}

export interface PdfCatalogLayout {
  modelLayouts: Map<string, PdfModelTableLayout>;
}

const A4 = { width: 595.28, height: 841.89 };
export const PAGE_MARGIN = Math.round(45 * PDF_SCALE);
export const PRINTABLE_WIDTH = A4.width - PAGE_MARGIN * 2;
const FONT_SIZE = Math.round(8 * PDF_SCALE);

function getKey(model: PdfModelBlock): string {
  return `${model.brand}|${model.model}`;
}

function getUniqueColors(model: PdfModelBlock): string[] {
  const colorQty = new Map<string, number>();
  for (const cc of model.colorCounts) {
    colorQty.set(cc.color, (colorQty.get(cc.color) || 0) + cc.quantity);
  }
  return [...colorQty.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([color]) => color);
}

export function clearLayoutCache(): void {
}

export function calculateModelLayout(model: PdfModelBlock): PdfModelTableLayout {
  const modelKey = getKey(model);
  const uniqueColors = getUniqueColors(model);
  const numColors = uniqueColors.length;

  const WEIGHT_VERSION = 2;
  const WEIGHT_COLOR = 1;

  const totalWeight = WEIGHT_VERSION + numColors * WEIGHT_COLOR;

  const versionWidth = PRINTABLE_WIDTH * WEIGHT_VERSION / totalWeight;
  const colorWidth = numColors > 0
    ? PRINTABLE_WIDTH * WEIGHT_COLOR / totalWeight
    : 0;

  const columns: PdfColumnDef[] = [
    { key: 'version', label: 'Version', width: versionWidth },
    ...uniqueColors.map((color) => ({
      key: `color_${color}`,
      label: color,
      width: colorWidth,
    })),
  ];

  return {
    modelKey,
    fontSize: FONT_SIZE,
    columns,
    totalWidth: columns.reduce((s, c) => s + c.width, 0),
    page: { ...A4, orientation: 'portrait' },
  };
}

export function calculateCatalogLayout(data: PdfCatalogData): PdfCatalogLayout {
  const modelLayouts = new Map<string, PdfModelTableLayout>();

  for (const brand of data.brands) {
    for (const model of brand.models) {
      const layout = calculateModelLayout(model);
      modelLayouts.set(getKey(model), layout);
    }
  }

  return { modelLayouts };
}
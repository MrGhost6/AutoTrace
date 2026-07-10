import type { CatalogItem } from '../types/catalog';
import { getVehicleImageUrl } from './getVehicleImage';
import { getColorHex } from './getColorHex';

export interface PdfColorCount {
  color: string;
  quantity: number;
}

export interface PdfVersionRow {
  version: string;
  quantity: number;
  colorCounts: PdfColorCount[];
}

export interface PdfOptions {
  showImages: boolean;
  showColors: boolean;
  showLogo: boolean;
  selectedBrands: string[];
}

export interface PdfModelBlock {
  brand: string;
  model: string;
  colorCounts: PdfColorCount[];
  imageUrl: string;
  versions: PdfVersionRow[];
  versionCount: number;
  totalQuantity: number;
}

export interface PdfBrandSection {
  name: string;
  models: PdfModelBlock[];
  totalModels: number;
  totalVersions: number;
  totalQuantity: number;
}

export interface PdfBrandSummary {
  brand: string;
  modelCount: number;
  versionCount: number;
  totalQuantity: number;
}

export interface PdfCoverStats {
  totalBrands: number;
  totalModels: number;
  totalVersions: number;
  totalQuantity: number;
}

export interface PdfCatalogData {
  generatedAt: string;
  cover: PdfCoverStats;
  summary: PdfBrandSummary[];
  brands: PdfBrandSection[];
}

export function preparePdfData(items: CatalogItem[], options: PdfOptions): PdfCatalogData {
  const filtered = options.selectedBrands.length > 0
    ? items.filter((item) => options.selectedBrands.includes(item.brand))
    : items;

  const brandMap = new Map<string, CatalogItem[]>();
  for (const item of filtered) {
    const list = brandMap.get(item.brand);
    if (list) list.push(item);
    else brandMap.set(item.brand, [item]);
  }

  const sortedBrandNames = [...brandMap.keys()].sort((a, b) => a.localeCompare(b));

  const brands: PdfBrandSection[] = sortedBrandNames.map((name) => {
    const brandItems = brandMap.get(name)!;

    const modelMap = new Map<string, CatalogItem[]>();
    for (const item of brandItems) {
      const list = modelMap.get(item.model);
      if (list) list.push(item);
      else modelMap.set(item.model, [item]);
    }

    const sortedModels = [...modelMap.keys()].sort((a, b) => a.localeCompare(b));

    let brandVersions = 0;
    let brandQuantity = 0;

    const models: PdfModelBlock[] = sortedModels.map((model) => {
      const modelItems = modelMap.get(model)!;
      const sortedVersions = [...modelItems].sort((a, b) => a.version.localeCompare(b.version));

      const colorGroupMap = new Map<string, { displayName: string; quantity: number }>();
      for (const item of modelItems) {
        if (item.colors) {
          for (const c of item.colors) {
            const trimmed = c.trim();
            const hex = getColorHex(trimmed);
            const groupKey = hex !== '#CBD5E1'
              ? hex
              : trimmed.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            const existing = colorGroupMap.get(groupKey);
            if (existing) {
              existing.quantity += 1;
            } else {
              colorGroupMap.set(groupKey, { displayName: trimmed, quantity: 1 });
            }
          }
        }
      }

      const vc = sortedVersions.length;
      const tq = sortedVersions.reduce((s, v) => s + v.quantity, 0);
      brandVersions += vc;
      brandQuantity += tq;

      return {
        brand: name,
        model,
        colorCounts: [...colorGroupMap.entries()].map(([_, { displayName, quantity }]) => ({ color: displayName, quantity })),
        imageUrl: getVehicleImageUrl(name, model),
        versions: sortedVersions.map((v) => ({ version: v.version, quantity: v.quantity, colorCounts: [] })),
        versionCount: vc,
        totalQuantity: tq,
      };
    });

    return {
      name,
      models,
      totalModels: models.length,
      totalVersions: brandVersions,
      totalQuantity: brandQuantity,
    };
  });

  let totalModels = 0;
  let totalVersions = 0;
  let totalQuantity = 0;
  const summaries: PdfBrandSummary[] = [];

  for (const brand of brands) {
    totalModels += brand.totalModels;
    totalVersions += brand.totalVersions;
    totalQuantity += brand.totalQuantity;
    summaries.push({
      brand: brand.name,
      modelCount: brand.totalModels,
      versionCount: brand.totalVersions,
      totalQuantity: brand.totalQuantity,
    });
  }

  return {
    generatedAt: new Date().toISOString(),
    cover: { totalBrands: brands.length, totalModels, totalVersions, totalQuantity },
    summary: summaries,
    brands,
  };
}

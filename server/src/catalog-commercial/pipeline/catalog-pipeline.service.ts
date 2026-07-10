import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehicleCatalog } from '../../catalog/entities/catalog.entity';
import { CatalogService } from '../../catalog/catalog.service';
import { getVehicleImageUrl } from '../utils/getVehicleImageUrl';

// ---- Internal pipeline types ----

class VersionData {
  readonly colorCounts: { color: string; quantity: number }[] = [];

  constructor(
    readonly name: string,
    readonly dynQuantity: number,
    readonly catalogId: number,
  ) {}
}

class ModelData {
  readonly versions: VersionData[] = [];

  constructor(
    readonly name: string,
    readonly imageUrl: string,
  ) {}
}

class BrandData {
  readonly models: ModelData[] = [];

  constructor(readonly name: string) {}
}

// ---- Output types (mirrors client PdfCatalogData) ----

export interface PdfColorCount {
  color: string;
  quantity: number;
}

export interface PdfVersionRow {
  version: string;
  quantity: number;
  colorCounts: PdfColorCount[];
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

// ---- Helpers ----

function normalizeText(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019\u201A\u201B\u2032\u2039]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u2033\u203A]/g, '"')
    .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
    .replace(/[\u2012\u2013\u2014\u2015\u2212\uFF0D]/g, ' ')
    .replace(/[-]+/g, ' ')
    .replace(/\s+/g, ' ');
}

// ---- Pipeline ----

@Injectable()
export class CatalogPipelineService {
  private readonly logger = new Logger(CatalogPipelineService.name);

  constructor(
    @InjectRepository(VehicleCatalog)
    private readonly catalogRepo: Repository<VehicleCatalog>,
    private readonly catalogService: CatalogService,
  ) {}

  async execute(): Promise<PdfCatalogData> {
    const brands = this.buildHierarchy(await this.readDyn());
    await this.attachColors(brands);
    return this.producePdfData(brands);
  }

  // Step 1: Read DYN
  private async readDyn(): Promise<VehicleCatalog[]> {
    return this.catalogRepo.find();
  }

  // Step 2: Build DYN hierarchy — brand → model → version
  private buildHierarchy(dynRows: VehicleCatalog[]): BrandData[] {
    const brandMap = new Map<string, BrandData>();

    for (const row of dynRows) {
      const normBrand = normalizeText(row.brand);
      const normModel = normalizeText(row.model);

      let brand = brandMap.get(normBrand);
      if (!brand) {
        brand = new BrandData(row.brand);
        brandMap.set(normBrand, brand);
      }

      let model = brand.models.find((m) => normalizeText(m.name) === normModel);
      if (!model) {
        model = new ModelData(row.model, getVehicleImageUrl(row.brand, row.model));
        brand.models.push(model);
      }

      model.versions.push(new VersionData(row.version, row.quantity, row.id));
    }

    return [...brandMap.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([, brand]) => brand);
  }

  // Step 3: Attach colors from vehicle_catalog_colors
  private async attachColors(brands: BrandData[]): Promise<void> {
    const colorMap = await this.catalogService.getAllColorsGrouped();

    for (const brand of brands) {
      for (const model of brand.models) {
        for (const version of model.versions) {
          const colors = colorMap.get(version.catalogId);
          if (colors && colors.length > 0) {
            version.colorCounts.push(
              ...colors.map((c) => ({
                color: c.color_name,
                quantity: c.quantity,
              })),
            );
          } else if (version.dynQuantity > 0) {
            this.logger.warn(
              `attachColors: DYN version "${version.name}" (catalogId=${version.catalogId}) has ${version.dynQuantity} vehicles but no STOCK colors — will show "–" in PDF`,
            );
          }
        }
      }
    }
  }

  // Step 4: Produce PdfCatalogData
  private producePdfData(brands: BrandData[]): PdfCatalogData {
    const sortedBrands = brands;

    const pdfBrands: PdfBrandSection[] = sortedBrands.map((brand) => {
      const pdfModels: PdfModelBlock[] = brand.models.map((model) => {
        const modelColorMap = new Map<string, number>();
        for (const version of model.versions) {
          for (const { color, quantity } of version.colorCounts) {
            if (quantity > 0) modelColorMap.set(color, (modelColorMap.get(color) ?? 0) + quantity);
          }
        }

        const pdfVersions: PdfVersionRow[] = model.versions
          .map((v) => {
            const filteredCounts = v.colorCounts.filter((c) => c.quantity > 0);
            return {
              version: v.name,
              quantity: filteredCounts.reduce((s, c) => s + c.quantity, 0),
              colorCounts: filteredCounts,
            };
          })
          .filter((v) => v.colorCounts.length > 0);

        const totalQuantity = pdfVersions.reduce((s, v) => s + v.quantity, 0);

        return {
          brand: brand.name,
          model: model.name,
          colorCounts: [...modelColorMap.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([color, quantity]) => ({ color, quantity })),
          imageUrl: model.imageUrl,
          versions: pdfVersions,
          versionCount: pdfVersions.length,
          totalQuantity,
        };
      });

      const totalQuantity = pdfModels.reduce((s, m) => s + m.totalQuantity, 0);
      const totalVersions = pdfModels.reduce((s, m) => s + m.versionCount, 0);

      return {
        name: brand.name,
        models: pdfModels,
        totalModels: pdfModels.length,
        totalVersions,
        totalQuantity,
      };
    });

    let totalModels = 0;
    let totalVersions = 0;
    let totalVehicles = 0;
    const summary: PdfBrandSummary[] = [];

    for (const brand of pdfBrands) {
      totalModels += brand.totalModels;
      totalVersions += brand.totalVersions;
      totalVehicles += brand.totalQuantity;
      summary.push({
        brand: brand.name,
        modelCount: brand.totalModels,
        versionCount: brand.totalVersions,
        totalQuantity: brand.totalQuantity,
      });
    }

    return {
      generatedAt: new Date().toISOString(),
      cover: {
        totalBrands: pdfBrands.length,
        totalModels,
        totalVersions,
        totalQuantity: totalVehicles,
      },
      summary,
      brands: pdfBrands,
    };
  }
}

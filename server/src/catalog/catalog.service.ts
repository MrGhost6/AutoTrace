import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehicleCatalog } from './entities/catalog.entity';
import { CatalogColor } from './entities/catalog-color.entity';

export interface CatalogFilter {
  page: number;
  limit: number;
  search?: string;
  brand?: string;
  model?: string;
  version?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

const SORTABLE_COLUMNS: Record<string, string> = {
  brand: 'c.brand',
  model: 'c.model',
  version: 'c.version',
  quantity: 'c.quantity',
};

export interface ColorEntry {
  color_name: string;
  quantity: number;
}

export interface ValidationResult {
  catalogId: number;
  brand: string;
  model: string;
  version: string;
  dynQuantity: number;
  colorSum: number;
  ok: boolean;
}

@Injectable()
export class CatalogService {
  private readonly logger = new Logger(CatalogService.name);

  constructor(
    @InjectRepository(VehicleCatalog)
    private readonly catalogRepo: Repository<VehicleCatalog>,
    @InjectRepository(CatalogColor)
    private readonly colorRepo: Repository<CatalogColor>,
  ) {}

  async upsert(brand: string, model: string, version: string, quantity: number): Promise<VehicleCatalog> {
    const existing = await this.catalogRepo.findOneBy({ brand, model, version });

    if (existing) {
      existing.quantity = quantity;
      return this.catalogRepo.save(existing);
    }

    return this.catalogRepo.save({ brand, model, version, quantity });
  }

  async batchUpsert(entries: { brand: string; model: string; version: string; quantity: number }[]): Promise<void> {
    const dedupMap = new Map<string, { brand: string; model: string; version: string; quantity: number }>();
    for (const e of entries) {
      const key = `${e.brand}|${e.model}|${e.version}`;
      const existing = dedupMap.get(key);
      if (existing) {
        existing.quantity = e.quantity;
      } else {
        dedupMap.set(key, { ...e });
      }
    }

    const uniqueEntries = [...dedupMap.values()];
    for (let i = 0; i < uniqueEntries.length; i += 100) {
      const batch = uniqueEntries.slice(i, i + 100);
      await this.catalogRepo.upsert(batch, ['brand', 'model', 'version']);
    }
  }

  async findAll(filters: CatalogFilter) {
    const { page, limit, search, brand, model, version, sortBy, sortOrder } = filters;

    const qb = this.catalogRepo.createQueryBuilder('c');

    if (search) {
      qb.andWhere(
        '(c.brand LIKE :search OR c.model LIKE :search OR c.version LIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (brand) qb.andWhere('c.brand = :brand', { brand });
    if (model) qb.andWhere('c.model = :model', { model });
    if (version) qb.andWhere('c.version = :version', { version });

    if (sortBy && SORTABLE_COLUMNS[sortBy]) {
      qb.orderBy(SORTABLE_COLUMNS[sortBy], sortOrder === 'ASC' ? 'ASC' : 'DESC');
    } else {
      qb.orderBy('c.brand', 'ASC').addOrderBy('c.model', 'ASC').addOrderBy('c.version', 'ASC');
    }

    const total = await qb.getCount();

    qb.skip((page - 1) * limit).take(limit);

    const items = await qb.getMany();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number) {
    const entry = await this.catalogRepo.findOneBy({ id });
    if (!entry) {
      throw new NotFoundException('Entrée catalogue introuvable');
    }
    return entry;
  }

  async getFilterValues() {
    const getDistinct = (column: string) =>
      this.catalogRepo
        .createQueryBuilder('c')
        .select(`DISTINCT c.${column}`, 'value')
        .orderBy(`c.${column}`, 'ASC')
        .getRawMany<{ value: string }>();

    const [brands, models, versions] = await Promise.all([
      getDistinct('brand'),
      getDistinct('model'),
      getDistinct('version'),
    ]);

    return {
      brands: brands.map((r) => r.value),
      models: models.map((r) => r.value),
      versions: versions.map((r) => r.value),
    };
  }

  async getAllCatalogs(): Promise<VehicleCatalog[]> {
    return this.catalogRepo.find();
  }

  // ---- Color methods ----

  async replaceColors(catalogId: number, entries: ColorEntry[]): Promise<void> {
    const catalog = await this.catalogRepo.findOneBy({ id: catalogId });
    if (!catalog) {
      this.logger.warn(`replaceColors: catalogue #${catalogId} introuvable, ignore`);
      return;
    }
    await this.colorRepo
      .createQueryBuilder()
      .delete()
      .where('catalog_id = :id', { id: catalogId })
      .execute();
    if (entries.length === 0) return;
    const deduped = new Map<string, { color_name: string; quantity: number }>();
    for (const e of entries) {
      const name = e.color_name.trim().toUpperCase();
      const existing = deduped.get(name);
      if (existing) {
        existing.quantity += e.quantity;
      } else {
        deduped.set(name, { color_name: name, quantity: e.quantity });
      }
    }
    await this.colorRepo.save(
      [...deduped.values()].map((e) => ({
        catalog,
        color_name: e.color_name,
        quantity: e.quantity,
      })),
    );
  }

  async getAllColorsGrouped(): Promise<Map<number, CatalogColor[]>> {
    const all = await this.colorRepo.find();
    const grouped = new Map<number, CatalogColor[]>();
    for (const c of all) {
      const list = grouped.get(c.catalog_id);
      if (list) list.push(c);
      else grouped.set(c.catalog_id, [c]);
    }
    return grouped;
  }

  async validateAllColors(): Promise<ValidationResult[]> {
    const catalogs = await this.catalogRepo.find();
    const colorMap = await this.getAllColorsGrouped();
    const results: ValidationResult[] = [];

    for (const c of catalogs) {
      const colors = colorMap.get(c.id) ?? [];
      const colorSum = colors.reduce((s, col) => s + col.quantity, 0);
      const ok = colorSum === c.quantity;
      results.push({
        catalogId: c.id,
        brand: c.brand,
        model: c.model,
        version: c.version,
        dynQuantity: c.quantity,
        colorSum,
        ok,
      });
      if (!ok) {
        this.logger.warn(
          `[Validation] INCONSISTANT — ${c.brand} ${c.model} ${c.version}: ` +
          `couleurs=${colorSum}, DYN=${c.quantity}`,
        );
      }
    }

    return results;
  }
}

import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { join } from 'path';
import { existsSync, unlinkSync, readFileSync, createReadStream } from 'fs';
import { CatalogImage } from './entities/catalog-image.entity';
import { MegaStorageService } from '../storage/mega-storage.service';

@Injectable()
export class CatalogImagesService {
  constructor(
    @InjectRepository(CatalogImage)
    private readonly repo: Repository<CatalogImage>,
    private readonly mega: MegaStorageService,
  ) {}

  private readonly uploadsDir = join(process.cwd(), 'uploads', 'catalog-images');

  findAll(brand?: string, model?: string, version?: string): Promise<CatalogImage[]> {
    const where: Record<string, unknown> = {};
    if (brand) where.brand = brand;
    if (model) where.model = model;
    if (version !== undefined && version !== '') where.version = version;
    return this.repo.find({ where, order: { brand: 'ASC', model: 'ASC' } });
  }

  async findOne(id: number): Promise<CatalogImage> {
    const entry = await this.repo.findOneBy({ id });
    if (!entry) throw new NotFoundException('Image catalogue introuvable');
    return entry;
  }

  async findByBrandModel(
    brand: string,
    model: string,
    version?: string,
  ): Promise<CatalogImage | null> {
    if (version) {
      return this.repo.findOneBy({ brand, model, version });
    }
    return this.repo.findOneBy({ brand, model, version: IsNull() });
  }

  async create(
    brand: string,
    model: string,
    version: string | undefined,
    filename: string,
  ): Promise<CatalogImage> {
    const existing = await this.repo.findOne({
      where: {
        brand,
        model,
        version: version && version !== '' ? version : IsNull(),
      },
    });

    if (existing) {
      const oldPath = join(this.uploadsDir, existing.image_path);
      if (existsSync(oldPath)) unlinkSync(oldPath);
      if (existing.mega_node_hash) {
        try { await this.mega.delete(existing.mega_node_hash); } catch {}
      }
      await this.repo.delete(existing.id);
    }

    let megaHash: string | null = null;
    try {
      const filePath = join(this.uploadsDir, filename);
      const buffer = readFileSync(filePath);
      megaHash = await this.mega.uploadCatalogImage(filename, buffer);
    } catch {}

    const entry = this.repo.create({
      brand,
      model,
      version: version ?? null,
      image_path: filename,
      mega_node_hash: megaHash,
    });
    return this.repo.save(entry);
  }

  async update(
    id: number,
    brand: string,
    model: string,
    version: string | undefined,
    filename?: string,
  ): Promise<CatalogImage> {
    const entry = await this.findOne(id);

    const duplicate = await this.repo.findOne({
      where: {
        brand,
        model,
        version: version && version !== '' ? version : IsNull(),
      },
    });
    if (duplicate && duplicate.id !== id) {
      throw new ConflictException("Une image existe déjà pour cette combinaison marque/modèle/version");
    }

    entry.brand = brand;
    entry.model = model;
    entry.version = version ?? null;

    if (filename) {
      const oldPath = join(this.uploadsDir, entry.image_path);
      if (existsSync(oldPath)) unlinkSync(oldPath);
      if (entry.mega_node_hash) {
        try { await this.mega.delete(entry.mega_node_hash); } catch {}
      }
      entry.image_path = filename;
      try {
        const filePath = join(this.uploadsDir, filename);
        const buffer = readFileSync(filePath);
        entry.mega_node_hash = await this.mega.uploadCatalogImage(filename, buffer);
      } catch {
        entry.mega_node_hash = null;
      }
    }

    return this.repo.save(entry);
  }

  async remove(id: number): Promise<void> {
    const entry = await this.findOne(id);
    const filePath = join(this.uploadsDir, entry.image_path);
    if (existsSync(filePath)) unlinkSync(filePath);
    if (entry.mega_node_hash) {
      try { await this.mega.delete(entry.mega_node_hash); } catch {}
    }
    await this.repo.delete(id);
  }

  async getImageStream(brand: string, model: string, version?: string): Promise<{ stream: NodeJS.ReadableStream; mime: string } | null> {
    const entry = await this.findByBrandModel(brand, model, version);
    if (!entry) return null;

    if (entry.mega_node_hash) {
      const stream = await this.mega.getStream(entry.mega_node_hash);
      const ext = entry.image_path.split('.').pop()?.toLowerCase() || 'jpg';
      const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
      return { stream, mime };
    }

    const filePath = join(this.uploadsDir, entry.image_path);
    if (!existsSync(filePath)) return null;
    const ext = entry.image_path.split('.').pop()?.toLowerCase() || 'jpg';
    const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    return { stream: createReadStream(filePath), mime };
  }
}

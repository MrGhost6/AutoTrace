import { Injectable } from '@nestjs/common';
import { CatalogPipelineService } from './pipeline/catalog-pipeline.service';
import type { PdfCatalogData } from './pipeline/catalog-pipeline.service';

@Injectable()
export class CatalogCommercialService {
  constructor(private readonly pipeline: CatalogPipelineService) {}

  async getCatalogue(): Promise<PdfCatalogData> {
    return this.pipeline.execute();
  }
}

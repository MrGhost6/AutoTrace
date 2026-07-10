import { Injectable } from '@nestjs/common';
import { CommercialCatalogDto } from './dto/commercial-catalog.dto';

@Injectable()
export class CommercialCatalogService {
  generateCatalog(): CommercialCatalogDto {
    return {
      generatedAt: new Date(),
      statistics: {
        brands: 0,
        models: 0,
        versions: 0,
        vehicles: 0,
      },
      brands: [],
    };
  }

  healthCheck(): { status: string } {
    return { status: 'ok' };
  }
}
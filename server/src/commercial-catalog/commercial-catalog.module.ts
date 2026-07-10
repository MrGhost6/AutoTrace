import { Module } from '@nestjs/common';
import { CommercialCatalogController } from './commercial-catalog.controller';
import { CommercialCatalogService } from './commercial-catalog.service';

@Module({
  controllers: [CommercialCatalogController],
  providers: [CommercialCatalogService],
})
export class CommercialCatalogModule {}

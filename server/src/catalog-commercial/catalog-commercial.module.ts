import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehicleCatalog } from '../catalog/entities/catalog.entity';
import { CatalogModule } from '../catalog/catalog.module';
import { CatalogCommercialController } from './catalog-commercial.controller';
import { CatalogCommercialService } from './catalog-commercial.service';
import { CatalogPipelineService } from './pipeline/catalog-pipeline.service';

@Module({
  imports: [TypeOrmModule.forFeature([VehicleCatalog]), CatalogModule],
  controllers: [CatalogCommercialController],
  providers: [CatalogCommercialService, CatalogPipelineService],
})
export class CatalogCommercialModule {}

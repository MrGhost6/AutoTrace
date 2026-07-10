import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogImage } from './entities/catalog-image.entity';
import { CatalogImagesController } from './catalog-images.controller';
import { CatalogImagesService } from './catalog-images.service';
import { MegaStorageService } from '../storage/mega-storage.service';

@Module({
  imports: [TypeOrmModule.forFeature([CatalogImage])],
  controllers: [CatalogImagesController],
  providers: [CatalogImagesService, MegaStorageService],
})
export class CatalogImagesModule {}

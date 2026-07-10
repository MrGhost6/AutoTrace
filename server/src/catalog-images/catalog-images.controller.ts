import {
  Controller, Get, Post, Put, Delete, Param, Body, UploadedFile, Query, Res,
  UseGuards, ParseIntPipe, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { v4 as uuid } from 'uuid';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { CatalogImagesService } from './catalog-images.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Public } from '../auth/public.decorator';
import { Role } from '../departments/department.entity';

const imageStorage = diskStorage({
  destination: join(process.cwd(), 'uploads', 'catalog-images'),
  filename: (_req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase();
    cb(null, `${uuid()}${ext}`);
  },
});

const imageFileFilter = (_req: any, file: Express.Multer.File, cb: (error: Error | null, accept: boolean) => void) => {
  const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
  const ext = extname(file.originalname).toLowerCase();
  if (!allowed.includes(ext)) {
    cb(new Error('Seuls les formats JPG, JPEG, PNG et WEBP sont acceptés.'), false);
  } else if (file.size > 5 * 1024 * 1024) {
    cb(new Error('La taille maximale est de 5 Mo.'), false);
  } else {
    cb(null, true);
  }
};

@ApiTags('Images catalogue')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/catalog-images')
export class CatalogImagesController {
  constructor(private readonly service: CatalogImagesService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  @ApiOperation({ summary: 'Liste des images catalogue (filtrable par marque/modèle/version)' })
  async findAll(
    @Query('brand') brand?: string,
    @Query('model') model?: string,
    @Query('version') version?: string,
  ) {
    return this.service.findAll(brand, model, version);
  }

  @Get('by-model')
  @Public()
  @ApiOperation({ summary: 'Servir une image catalogue par marque/modèle' })
  async serveByModel(
    @Query('brand') brand: string,
    @Query('model') model: string,
    @Res() res: any,
  ) {
    const result = await this.service.getImageStream(brand, model);
    if (!result) {
      return res.redirect(`/modele/${encodeURIComponent(model)}.jpg`);
    }
    res.set({ 'Content-Type': result.mime, 'Cache-Control': 'public, max-age=86400' });
    result.stream.pipe(res);
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  @ApiOperation({ summary: 'Détail d\'une image catalogue' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Ajouter / remplacer une image catalogue' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: imageStorage,
      fileFilter: imageFileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async create(
    @Body('brand') brand: string,
    @Body('model') model: string,
    @Body('version') version: string | undefined,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.service.create(brand, model, version, file.filename);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Modifier une image catalogue' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: imageStorage,
      fileFilter: imageFileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body('brand') brand: string,
    @Body('model') model: string,
    @Body('version') version: string | undefined,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.update(id, brand, model, version, file?.filename);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Supprimer une image catalogue' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.service.remove(id);
    return { message: 'Image supprimée' };
  }
}

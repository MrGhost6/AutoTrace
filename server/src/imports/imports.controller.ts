import {
  Controller,
  Post,
  Get,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
  DefaultValuePipe,
  BadRequestException,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../departments/department.entity';
import type { JwtPayload } from '../auth/jwt.strategy';
import { ImportsService } from './imports.service';

@ApiTags('Importations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api/v1/imports')
export class ImportsController {
  constructor(private readonly importsService: ImportsService) {}

  @Post('upload')
  @Roles(Role.ADMIN, Role.LOGISTIQUE)
  @ApiOperation({ summary: 'Importer un fichier Excel (détection automatique du type)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 100 * 1024 * 1024 } }))
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: { user: JwtPayload },
  ) {
    if (!file) {
      throw new BadRequestException('Aucun fichier fourni.');
    }
    const ext = file.originalname.toLowerCase().split('.').pop();
    if (ext !== 'xlsx' && ext !== 'xls') {
      throw new BadRequestException(
        'Format de fichier invalide. Seuls les fichiers .xlsx et .xls sont acceptés.',
      );
    }
    const result = await this.importsService.uploadWorkbook(file.path, file.originalname, req.user.employeeId, req.user.departmentId);
    return result;
  }

  @Post('achat')
  @Roles(Role.ADMIN, Role.LOGISTIQUE)
  @ApiOperation({ summary: 'Importer le fichier Achat Excel' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 100 * 1024 * 1024 } }))
  async uploadAchat(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: { user: JwtPayload },
  ) {
    if (!file) {
      throw new BadRequestException('Aucun fichier fourni.');
    }
    const ext = file.originalname.toLowerCase().split('.').pop();
    if (ext !== 'xlsx' && ext !== 'xls') {
      throw new BadRequestException(
        'Format de fichier invalide. Seuls les fichiers .xlsx et .xls sont acceptés.',
      );
    }
    const result = await this.importsService.importAchat(file.path, file.originalname, req.user.employeeId, req.user.departmentId);
    return result;
  }

  @Post('mvt-fiat')
  @Roles(Role.ADMIN, Role.LOGISTIQUE)
  @ApiOperation({ summary: 'Importer le fichier MVT FIAT Excel' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 100 * 1024 * 1024 } }))
  async uploadMvtFiat(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: { user: JwtPayload },
  ) {
    if (!file) {
      throw new BadRequestException('Aucun fichier fourni.');
    }
    const ext = file.originalname.toLowerCase().split('.').pop();
    if (ext !== 'xlsx' && ext !== 'xls') {
      throw new BadRequestException(
        'Format de fichier invalide. Seuls les fichiers .xlsx et .xls sont acceptés.',
      );
    }
    const result = await this.importsService.importMvtFiat(file.path, file.originalname, req.user.employeeId, req.user.departmentId);
    return result;
  }

  @Get('history')
  @Roles(Role.ADMIN, Role.LOGISTIQUE)
  @ApiOperation({ summary: 'Historique des importations' })
  async getHistory(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.importsService.getHistory(page, limit);
  }

  @Get(':id/data')
  @Roles(Role.ADMIN, Role.LOGISTIQUE)
  @ApiOperation({ summary: 'Lignes brutes importées pour un import' })
  async getImportData(
    @Param('id', ParseIntPipe) id: number,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(100), ParseIntPipe) limit: number,
    @Query('sheet') sheet?: string,
  ) {
    return this.importsService.getImportData(id, page, limit, sheet);
  }
}

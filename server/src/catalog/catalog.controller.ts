import { Controller, Get, Param, Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { CatalogService } from './catalog.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../departments/department.entity';

@ApiTags('Catalogue inventaire')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/catalog')
export class CatalogController {
  constructor(private readonly service: CatalogService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  @ApiOperation({ summary: 'Liste paginée du catalogue inventaire' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'brand', required: false, type: String })
  @ApiQuery({ name: 'model', required: false, type: String })
  @ApiQuery({ name: 'version', required: false, type: String })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('search') search?: string,
    @Query('brand') brand?: string,
    @Query('model') model?: string,
    @Query('version') version?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
  ) {
    return this.service.findAll({
      page: +page, limit: +limit, search, brand, model, version, sortBy, sortOrder,
    });
  }

  @Get('filters')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  @ApiOperation({ summary: 'Valeurs distinctes pour les filtres' })
  async getFilters() {
    return this.service.getFilterValues();
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  @ApiOperation({ summary: 'Détail d\'une entrée catalogue' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.findOne(id);
  }
}

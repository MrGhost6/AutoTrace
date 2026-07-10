import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { CatalogueService } from './catalogue.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../departments/department.entity';

@ApiTags('Catalogue')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/catalogue')
export class CatalogueController {
  constructor(private readonly service: CatalogueService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.CHEF_COMMERCIAL, Role.ADMIN)
  @ApiOperation({ summary: 'Liste paginée des véhicules disponibles' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'marque', required: false, type: String })
  @ApiQuery({ name: 'modele', required: false, type: String })
  @ApiQuery({ name: 'version', required: false, type: String })
  @ApiQuery({ name: 'couleur', required: false, type: String })
  @ApiQuery({ name: 'emplacement', required: false, type: String })
  @ApiQuery({ name: 'sort_by', required: false, type: String })
  @ApiQuery({ name: 'sort_order', required: false, type: String })
  async getCatalogue(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('search') search?: string,
    @Query('marque') marque?: string,
    @Query('modele') modele?: string,
    @Query('version') version?: string,
    @Query('couleur') couleur?: string,
    @Query('emplacement') emplacement?: string,
    @Query('sort_by') sort_by?: string,
    @Query('sort_order') sort_order?: 'ASC' | 'DESC',
  ) {
    return this.service.getCatalogue({
      page: +page, limit: +limit, search, marque, modele, version,
      couleur, emplacement, sort_by, sort_order,
    });
  }

  @Get('filters')
  @UseGuards(RolesGuard)
  @Roles(Role.CHEF_COMMERCIAL, Role.ADMIN)
  @ApiOperation({ summary: 'Valeurs des filtres dynamiques' })
  async getFilters() {
    return this.service.getFilterValues();
  }
}

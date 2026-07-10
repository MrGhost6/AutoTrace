import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../departments/department.entity';
import { CatalogCommercialService } from './catalog-commercial.service';

@ApiTags('Catalogue commercial')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api/v1/catalog-commercial')
export class CatalogCommercialController {
  constructor(private readonly service: CatalogCommercialService) {}

  @Get()
  @Roles(Role.ADMIN, Role.LOGISTIQUE, Role.CHEF_COMMERCIAL)
  @ApiOperation({ summary: 'Obtenir le catalogue commercial complet (fusion DYN + STOCK)' })
  async getCatalogue() {
    return this.service.getCatalogue();
  }
}

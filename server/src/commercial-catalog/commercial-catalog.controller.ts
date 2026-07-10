import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../departments/department.entity';
import { CommercialCatalogService } from './commercial-catalog.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api/v1/commercial-catalog')
export class CommercialCatalogController {
  constructor(private readonly service: CommercialCatalogService) {}

  @Get()
  @Roles(Role.ADMIN, Role.LOGISTIQUE)
  async getCatalog() {
    return this.service.generateCatalog();
  }

  @Get('health')
  @Roles(Role.ADMIN, Role.LOGISTIQUE)
  async health() {
    return this.service.healthCheck();
  }
}

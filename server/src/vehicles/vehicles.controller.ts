import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../departments/department.entity';
import { VehiclesService } from './vehicles.service';

@ApiTags('Véhicules')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api/v1/vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get(':id')
  @Roles(Role.ADMIN, Role.LOGISTIQUE, Role.CHEF_COMMERCIAL, Role.COMMERCIAL)
  @ApiOperation({ summary: 'Obtenir les détails complets d\'un véhicule' })
  async getVehicle(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.getFullVehicleDetails(id);
  }

  @Get('brand/:brand/model/:model')
  @Roles(Role.ADMIN, Role.LOGISTIQUE)
  @ApiOperation({ summary: 'Obtenir les véhicules par marque et modèle' })
  async getVehiclesByBrandAndModel(
    @Param('brand') brand: string,
    @Param('model') model: string,
  ) {
    return this.vehiclesService.findByBrandAndModel(brand, model);
  }
}

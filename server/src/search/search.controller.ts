import {
  Controller,
  Get,
  Query,
  UseGuards,
  ValidationPipe,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../departments/department.entity';
import { SearchService } from './search.service';

@ApiTags('Recherche')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @ApiOperation({ summary: 'Rechercher un véhicule par VIN ou Châssis' })
  @ApiQuery({ name: 'q', required: true, description: 'VIN (17 car.) ou Châssis (8 chiffres)' })
  @ApiQuery({ name: 'type', required: true, enum: ['vin', 'chassis'] })
  async search(
    @Query('q') q: string,
    @Query('type') type: 'vin' | 'chassis',
  ) {
    return this.searchService.search(q, type);
  }

  @Get('history')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  @ApiOperation({ summary: 'Historique des recherches' })
  async getHistory(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.searchService.getHistory(page, limit);
  }
}

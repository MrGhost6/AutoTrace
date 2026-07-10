import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DashboardService } from './dashboard.service';

@ApiTags('Tableau de bord')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Statistiques du tableau de bord' })
  async getStats() {
    return this.dashboardService.getStats();
  }

  @Get('latest-imports')
  @ApiOperation({ summary: 'Dernières importations' })
  async getLatestImports() {
    return this.dashboardService.getLatestImports();
  }

  @Get('charts')
  @ApiOperation({ summary: 'Données pour les graphiques' })
  async getChartData() {
    return this.dashboardService.getChartData();
  }

  @Get()
  @ApiOperation({ summary: 'Données du tableau de bord par rôle' })
  async getDashboard(@Req() req: { user: { role: string } }) {
    return this.dashboardService.getDashboard(req.user.role as any);
  }
}

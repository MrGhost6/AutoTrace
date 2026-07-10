import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { ImportLog } from '../imports/entities/import-log.entity';
import { SearchHistory } from '../search/entities/search-history.entity';
import { Employee } from '../employees/employee.entity';
import { Department } from '../departments/department.entity';
import { LoginSession } from '../login-sessions/login-session.entity';
import { ActivityLog } from '../activity-logs/activity-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Vehicle, ImportLog, SearchHistory, Employee, Department, LoginSession, ActivityLog]),
  ],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}

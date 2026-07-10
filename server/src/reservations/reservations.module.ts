import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reservation } from './reservation.entity';
import { ReservationDocument } from './reservation-document.entity';
import { ReservationsService } from './reservations.service';
import { ReservationsController } from './reservations.controller';
import { ReservationsCronService } from './reservations-cron.service';
import { ReservationsTimelineService } from './reservations-timeline.service';
import { ActivityLogsModule } from '../activity-logs/activity-logs.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { Employee } from '../employees/employee.entity';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { Department } from '../departments/department.entity';
import { MegaStorageService } from '../storage/mega-storage.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Reservation, ReservationDocument, Employee, Vehicle, Department]),
    ActivityLogsModule,
    NotificationsModule,
  ],
  providers: [ReservationsService, ReservationsCronService, ReservationsTimelineService, MegaStorageService],
  controllers: [ReservationsController],
  exports: [ReservationsService, TypeOrmModule],
})
export class ReservationsModule {}


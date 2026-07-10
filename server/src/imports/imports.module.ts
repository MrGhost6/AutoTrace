import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { v4 as uuid } from 'uuid';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ImportsService } from './imports.service';
import { ImportsController } from './imports.controller';
import { VehiclesModule } from '../vehicles/vehicles.module';
import { ImportLog } from './entities/import-log.entity';
import { ImportData } from './entities/import-data.entity';
import { Employee } from '../employees/employee.entity';
import { Department } from '../departments/department.entity';
import { NotificationsModule } from '../notifications/notifications.module';
import { ActivityLogsModule } from '../activity-logs/activity-logs.module';
import { CatalogModule } from '../catalog/catalog.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ImportLog, ImportData, Employee, Department]),
    VehiclesModule,
    NotificationsModule,
    ActivityLogsModule,
    CatalogModule,
    MulterModule.register({
      storage: diskStorage({
        destination: join(process.cwd(), 'uploads'),
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname);
          cb(null, `${uuid()}${ext}`);
        },
      }),
      limits: { fileSize: 100 * 1024 * 1024 },
    }),
  ],
  providers: [ImportsService],
  controllers: [ImportsController],
})
export class ImportsModule {}

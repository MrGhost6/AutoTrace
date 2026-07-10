import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { VehicleMovement } from '../vehicles/entities/vehicle-movement.entity';
import { ImportLog } from '../imports/entities/import-log.entity';
import { SearchHistory } from '../search/entities/search-history.entity';
import { ImportData } from '../imports/entities/import-data.entity';
import { Department } from '../departments/department.entity';
import { Employee } from '../employees/employee.entity';
import { LoginSession } from '../login-sessions/login-session.entity';
import { ActivityLog } from '../activity-logs/activity-log.entity';
import { Reservation } from '../reservations/reservation.entity';
import { ReservationDocument } from '../reservations/reservation-document.entity';
import { Notification } from '../notifications/notification.entity';
import { VehicleCatalog } from '../catalog/entities/catalog.entity';
import { CatalogColor } from '../catalog/entities/catalog-color.entity';
import { CatalogImage } from '../catalog-images/entities/catalog-image.entity';

export const databaseConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'postgres',
  entities: [
    Vehicle,
    VehicleMovement,
    ImportLog,
    ImportData,
    SearchHistory,
    Department,
    Employee,
    LoginSession,
    ActivityLog,
    Reservation,
    ReservationDocument,
    Notification,
    VehicleCatalog,
    CatalogColor,
    CatalogImage,
  ],
  synchronize: process.env.DB_SYNCHRONIZE === 'true',
  logging: false,
});

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { databaseConfig } from './config/database.config';
import { VehiclesModule } from './vehicles/vehicles.module';
import { ImportsModule } from './imports/imports.module';
import { SearchModule } from './search/search.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ActivityLogsModule } from './activity-logs/activity-logs.module';
import { ReservationsModule } from './reservations/reservations.module';
import { AuthModule } from './auth/auth.module';
import { NotificationsModule } from './notifications/notifications.module';
import { CatalogueModule } from './catalogue/catalogue.module';
import { CatalogModule } from './catalog/catalog.module';
import { CatalogImagesModule } from './catalog-images/catalog-images.module';
import { CatalogCommercialModule } from './catalog-commercial/catalog-commercial.module';
import { CommercialCatalogModule } from './commercial-catalog/commercial-catalog.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(databaseConfig()),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot({
      throttlers: [{ limit: 100, ttl: 60000 }],
    }),
    VehiclesModule,
    ImportsModule,
    SearchModule,
    DashboardModule,
    ActivityLogsModule,
    ReservationsModule,
    AuthModule,
    NotificationsModule,
    CatalogueModule,
    CatalogModule,
    CatalogImagesModule,
    CatalogCommercialModule,
    CommercialCatalogModule,
  ],
})
export class AppModule {}

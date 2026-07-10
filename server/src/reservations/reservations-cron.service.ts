import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, LessThan } from 'typeorm';
import { Reservation, ReservationStatus, PdfValidationStatus } from './reservation.entity';
import { Employee } from '../employees/employee.entity';
import { Department, Role } from '../departments/department.entity';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ReservationsCronService {
  private readonly logger = new Logger(ReservationsCronService.name);

  constructor(
    @InjectRepository(Reservation)
    private readonly reservationRepo: Repository<Reservation>,
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
    @InjectRepository(Department)
    private readonly departmentRepo: Repository<Department>,
    private readonly activityLog: ActivityLogsService,
    private readonly notifications: NotificationsService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async expireOverdueReservations() {
    this.logger.log('Scanning for overdue reservations...');

    const overdue = await this.reservationRepo.find({
      where: {
        status: ReservationStatus.APPROVED,
        pdf_validation_status: In([PdfValidationStatus.NONE, PdfValidationStatus.REJECTED]),
        expires_at: LessThan(new Date()),
      },
      relations: { vehicle: true, employee: { department: true } },
    });

    if (overdue.length === 0) {
      this.logger.log('No overdue reservations found');
      return;
    }

    this.logger.log(`Found ${overdue.length} overdue reservation(s)`);

    const logistiqueDept = await this.departmentRepo.findOne({ where: { role: Role.LOGISTIQUE } });
    const adminDept = await this.departmentRepo.findOne({ where: { role: Role.ADMIN } });
    const logistiqueEmployees = logistiqueDept
      ? await this.employeeRepo.find({ where: { department_id: logistiqueDept.id, is_active: true } })
      : [];
    const adminEmployees = adminDept
      ? await this.employeeRepo.find({ where: { department_id: adminDept.id, is_active: true } })
      : [];

    const activityLogs: {
      employee_id: number;
      department_id: number;
      action: string;
      details?: Record<string, unknown>;
    }[] = [];

    const notificationBatch: {
      reservation_id?: number;
      employee_id: number;
      department_id: number;
      type: string;
      category: string;
      priority: string;
      title: string;
      message: string;
      action_url?: string;
    }[] = [];

    for (const reservation of overdue) {
      reservation.status = ReservationStatus.EXPIRED;
      reservation.expired_at = new Date();
      await this.reservationRepo.save(reservation);

      this.logger.log(`Expired reservation #${reservation.id} (VIN: ${reservation.vehicle?.vin})`);

      if (!reservation.employee) {
        this.logger.warn(`Skipping notifications for reservation #${reservation.id}: employee not found`);
        continue;
      }

      activityLogs.push({
        employee_id: reservation.employee_id,
        department_id: reservation.employee.department_id,
        action: 'RESERVATION_EXPIREE',
        details: {
          reservation_id: reservation.id,
          vehicle_vin: reservation.vehicle?.vin || null,
          expiration_date: reservation.expires_at?.toISOString() || null,
          employee_code: reservation.employee.code,
          timestamp: new Date().toISOString(),
        },
      });

      const vin = reservation.vehicle?.vin || '—';

      notificationBatch.push({
        reservation_id: reservation.id,
        employee_id: reservation.employee_id,
        department_id: reservation.employee.department_id,
        type: 'RESERVATION_EXPIRED',
        category: 'reservation',
        priority: 'high',
        title: 'Réservation expirée',
        message: `Votre réservation #${reservation.id} pour le véhicule ${vin} a expiré.`,
        action_url: '/chef-commercial',
      });

      for (const emp of logistiqueEmployees) {
        notificationBatch.push({
          reservation_id: reservation.id,
          employee_id: emp.id,
          department_id: logistiqueDept!.id,
          type: 'RESERVATION_EXPIRED',
          category: 'reservation',
          priority: 'high',
          title: 'Réservation expirée',
          message: `La réservation #${reservation.id} (${vin}) est arrivée à expiration.`,
          action_url: '/reservations',
        });
      }

      for (const emp of adminEmployees) {
        notificationBatch.push({
          reservation_id: reservation.id,
          employee_id: emp.id,
          department_id: adminDept!.id,
          type: 'RESERVATION_EXPIRED',
          category: 'reservation',
          priority: 'high',
          title: 'Réservation expirée',
          message: `La réservation #${reservation.id} (${vin}) a expiré automatiquement.`,
          action_url: '/reservations',
        });
      }
    }

    for (const log of activityLogs) {
      await this.activityLog.log(log);
    }

    if (notificationBatch.length > 0) {
      await this.notifications.createMany(notificationBatch);
    }

    this.logger.log(`Expired ${overdue.length} reservation(s)`);
  }
}
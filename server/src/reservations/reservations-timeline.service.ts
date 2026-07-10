import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ActivityLog } from '../activity-logs/activity-log.entity';
import { Reservation } from './reservation.entity';

export interface TimelineEventDto {
  id: number;
  action: string;
  employee_name: string;
  department_name: string;
  details: Record<string, unknown> | null;
  created_at: Date;
}

@Injectable()
export class ReservationsTimelineService {
  private readonly RESERVATION_ACTIONS = [
    'RESERVATION_CREATED',
    'RESERVATION_APPROUVEE',
    'RESERVATION_REFUSEE',
    'RESERVATION_PROLONGEE',
    'RESERVATION_EXPIREE',
    'RESERVATION_UPDATED',
    'RESERVATION_DELETED',
    'PDF_AFFECTATION_UPLOADED',
    'PDF_AFFECTATION_VALIDE',
    'PDF_AFFECTATION_REFUSE',
    'DOCUMENT_UPLOADED',
    'DOCUMENT_DELETED',
  ];

  constructor(
    @InjectRepository(ActivityLog)
    private readonly activityLogRepo: Repository<ActivityLog>,
    @InjectRepository(Reservation)
    private readonly reservationRepo: Repository<Reservation>,
  ) {}

  async getTimeline(
    reservationId: number,
    user?: { employeeId: number; role: string },
  ): Promise<TimelineEventDto[]> {
    if (user && user.role === 'CHEF_COMMERCIAL') {
      const reservation = await this.reservationRepo.findOne({ where: { id: reservationId } });
      if (!reservation) {
        throw new NotFoundException('Réservation non trouvée');
      }
      if (reservation.employee_id !== user.employeeId) {
        throw new ForbiddenException('Vous n\'êtes pas autorisé à voir cette timeline');
      }
    }

    const logs = await this.activityLogRepo.find({
      where: { action: In(this.RESERVATION_ACTIONS) },
      relations: { employee: true, department: true },
      order: { created_at: 'ASC' },
    });

    const filtered = logs.filter((log) => {
      const details = log.details as Record<string, unknown> | null;
      return details?.reservation_id === reservationId;
    });

    return filtered.map((log) => ({
      id: log.id,
      action: log.action,
      employee_name: log.employee?.full_name || '—',
      department_name: log.department?.display_name || log.department?.name || '—',
      details: log.details,
      created_at: log.created_at,
    }));
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { ActivityLog } from './activity-log.entity';

export interface ActivityLogFilter {
  page: number;
  limit: number;
  search?: string;
  action?: string;
  employee_id?: number;
  department_id?: number;
  date_from?: string;
  date_to?: string;
}

@Injectable()
export class ActivityLogsService {
  constructor(
    @InjectRepository(ActivityLog)
    private readonly repo: Repository<ActivityLog>,
  ) {}

  async log(data: {
    employee_id: number;
    department_id: number;
    action: string;
    details?: Record<string, unknown>;
    ip_address?: string;
  }): Promise<ActivityLog> {
    const entry = this.repo.create(data);
    return this.repo.save(entry);
  }

  async findAll(filters: ActivityLogFilter) {
    const { page, limit, search, action, employee_id, department_id, date_from, date_to } = filters;

    const qb = this.repo.createQueryBuilder('log')
      .leftJoinAndSelect('log.employee', 'employee')
      .leftJoinAndSelect('log.department', 'department');

    if (action) {
      qb.andWhere('log.action = :action', { action });
    }

    if (employee_id) {
      qb.andWhere('log.employee_id = :employee_id', { employee_id });
    }

    if (department_id) {
      qb.andWhere('log.department_id = :department_id', { department_id });
    }

    if (search) {
      qb.andWhere('log.action LIKE :search', { search: `%${search}%` });
    }

    if (date_from) {
      qb.andWhere('log.created_at >= :date_from', { date_from: new Date(date_from) });
    }

    if (date_to) {
      qb.andWhere('log.created_at <= :date_to', { date_to: new Date(date_to) });
    }

    const [items, total] = await qb
      .orderBy('log.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      items: items.map((log) => ({
        id: log.id,
        action: log.action,
        details: log.details,
        employee_name: log.employee?.full_name || '—',
        department_name: log.department?.display_name || log.department?.name || '—',
        created_at: log.created_at,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
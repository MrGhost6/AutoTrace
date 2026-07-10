import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, ILike, LessThanOrEqual, MoreThanOrEqual, IsNull, Not, Brackets, And } from 'typeorm';
import { Notification } from './notification.entity';

export interface NotificationFilter {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  type?: string;
  is_read?: boolean;
  date_from?: string;
  date_to?: string;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface CreateNotificationData {
  reservation_id?: number;
  employee_id: number;
  department_id: number;
  type: string;
  category?: string;
  priority?: string;
  title: string;
  message: string;
  sender?: Record<string, any>;
  receiver?: Record<string, any>;
  action_url?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly repo: Repository<Notification>,
  ) {}

  async create(data: CreateNotificationData): Promise<Notification> {
    const entry = this.repo.create({
      reservation_id: data.reservation_id ?? null,
      employee_id: data.employee_id,
      department_id: data.department_id,
      type: data.type,
      category: data.category || 'general',
      priority: data.priority || 'medium',
      title: data.title,
      message: data.message,
      sender: data.sender || null,
      receiver: data.receiver || null,
      action_url: data.action_url || null,
    });
    return this.repo.save(entry);
  }

  async createMany(data: CreateNotificationData[]): Promise<Notification[]> {
    const entries = data.map((d) => this.repo.create({
      reservation_id: d.reservation_id ?? null,
      employee_id: d.employee_id,
      department_id: d.department_id,
      type: d.type,
      category: d.category || 'general',
      priority: d.priority || 'medium',
      title: d.title,
      message: d.message,
      sender: d.sender || null,
      receiver: d.receiver || null,
      action_url: d.action_url || null,
    }));
    return this.repo.save(entries);
  }

  async findAll(employeeId: number, filters: NotificationFilter) {
    const { page, limit, search, category, type, is_read, date_from, date_to, sort_by, sort_order } = filters;

    const where: FindOptionsWhere<Notification> & { employee_id: number } = { employee_id: employeeId };

    if (category) where.category = category;
    if (type) where.type = type;
    if (is_read !== undefined) where.is_read = is_read;
    if (date_from) where.created_at = MoreThanOrEqual(new Date(date_from)) as any;
    if (date_to) where.created_at = And(where.created_at as any, LessThanOrEqual(new Date(date_to))) as any;

    const order: any = {};
    if (sort_by) {
      order[sort_by] = sort_order === 'ASC' ? 'ASC' : 'DESC';
    } else {
      order.created_at = 'DESC';
    }

    let queryBuilder = this.repo.createQueryBuilder('n')
      .where('n.employee_id = :employeeId', { employeeId });

    if (category) queryBuilder.andWhere('n.category = :category', { category });
    if (type) queryBuilder.andWhere('n.type = :type', { type });
    if (is_read !== undefined) queryBuilder.andWhere('n.is_read = :is_read', { is_read });
    if (date_from) queryBuilder.andWhere('n.created_at >= :date_from', { date_from: new Date(date_from) });
    if (date_to) queryBuilder.andWhere('n.created_at <= :date_to', { date_to: new Date(date_to) });
    if (search) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('n.title LIKE :search', { search: `%${search}%` })
            .orWhere('n.message LIKE :search', { search: `%${search}%` });
        }),
      );
    }

    queryBuilder
      .orderBy(sort_by ? `n.${sort_by}` : 'n.created_at', sort_order === 'ASC' ? 'ASC' : 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await queryBuilder.getManyAndCount();

    return {
      items: items.map((n) => this.mapResponse(n)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findUnread(employeeId: number) {
    const items = await this.repo.find({
      where: { employee_id: employeeId, is_read: false },
      order: { created_at: 'DESC' },
    });
    return items.map((n) => this.mapResponse(n));
  }

  async countUnread(employeeId: number): Promise<number> {
    return this.repo.count({ where: { employee_id: employeeId, is_read: false } });
  }

  async getUnreadStats(employeeId: number) {
    const total = await this.countUnread(employeeId);
    const byCategory = await this.repo
      .createQueryBuilder('n')
      .select('n.category, COUNT(*) as count')
      .where('n.employee_id = :employeeId AND n.is_read = false', { employeeId })
      .groupBy('n.category')
      .getRawMany();
    return { total, byCategory: byCategory.reduce((acc, r) => ({ ...acc, [r.category]: Number(r.count) }), {}) };
  }

  async markAsRead(id: number, employeeId: number): Promise<void> {
    await this.repo.update({ id, employee_id: employeeId }, { is_read: true, read_at: new Date() });
  }

  async markAllAsRead(employeeId: number): Promise<number> {
    const result = await this.repo.update(
      { employee_id: employeeId, is_read: false },
      { is_read: true, read_at: new Date() },
    );
    return result.affected || 0;
  }

  async remove(id: number, employeeId: number): Promise<void> {
    await this.repo.delete({ id, employee_id: employeeId });
  }

  private mapResponse(n: Notification) {
    return {
      id: n.id,
      reservationId: n.reservation_id,
      employeeId: n.employee_id,
      departmentId: n.department_id,
      type: n.type,
      category: n.category,
      priority: n.priority,
      title: n.title,
      message: n.message,
      sender: n.sender,
      receiver: n.receiver,
      is_read: n.is_read,
      readAt: n.read_at,
      actionUrl: n.action_url,
      createdAt: n.created_at,
    };
  }
}

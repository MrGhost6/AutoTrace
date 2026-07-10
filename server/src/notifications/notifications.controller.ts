import { Controller, Get, Patch, Delete, Param, Query, Body, UseGuards, Req, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { NotificationsService, NotificationFilter } from './notifications.service';

@Controller('api/v1/notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  findAll(@Req() req: Request, @Query() query: Record<string, any>) {
    const user = (req as any).user;
    const filters: NotificationFilter = {
      page: parseInt(query.page) || 1,
      limit: parseInt(query.limit) || 20,
      search: query.search,
      category: query.category,
      type: query.type,
      is_read: query.is_read === 'true' ? true : query.is_read === 'false' ? false : undefined,
      date_from: query.date_from,
      date_to: query.date_to,
      sort_by: query.sort_by,
      sort_order: query.sort_order as 'ASC' | 'DESC' | undefined,
    };
    return this.service.findAll(user.employeeId, filters);
  }

  @Get('unread')
  findUnread(@Req() req: Request) {
    const user = (req as any).user;
    return this.service.findUnread(user.employeeId);
  }

  @Get('unread-count')
  countUnread(@Req() req: Request) {
    const user = (req as any).user;
    return this.service.countUnread(user.employeeId).then((count) => ({ count }));
  }

  @Get('unread-stats')
  getUnreadStats(@Req() req: Request) {
    const user = (req as any).user;
    return this.service.getUnreadStats(user.employeeId);
  }

  @Patch(':id/read')
  markAsRead(@Req() req: Request, @Param('id') id: number) {
    const user = (req as any).user;
    return this.service.markAsRead(id, user.employeeId);
  }

  @Patch('read-all')
  markAllAsRead(@Req() req: Request) {
    const user = (req as any).user;
    return this.service.markAllAsRead(user.employeeId).then((count) => ({ count }));
  }

  @Delete(':id')
  remove(@Req() req: Request, @Param('id') id: number) {
    const user = (req as any).user;
    return this.service.remove(id, user.employeeId);
  }
}

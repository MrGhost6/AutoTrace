import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, Not, Between } from 'typeorm';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { ImportLog } from '../imports/entities/import-log.entity';
import { SearchHistory } from '../search/entities/search-history.entity';
import { Employee } from '../employees/employee.entity';
import { Department } from '../departments/department.entity';
import { LoginSession } from '../login-sessions/login-session.entity';
import { ActivityLog } from '../activity-logs/activity-log.entity';
import { Role } from '../departments/department.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepo: Repository<Vehicle>,
    @InjectRepository(ImportLog)
    private readonly importLogRepo: Repository<ImportLog>,
    @InjectRepository(SearchHistory)
    private readonly searchHistoryRepo: Repository<SearchHistory>,
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
    @InjectRepository(Department)
    private readonly departmentRepo: Repository<Department>,
    @InjectRepository(LoginSession)
    private readonly loginSessionRepo: Repository<LoginSession>,
    @InjectRepository(ActivityLog)
    private readonly activityLogRepo: Repository<ActivityLog>,
  ) {}

  async getStats() {
    const totalVehicles = await this.vehicleRepo.count();
    const totalImports = await this.importLogRepo.count();
    const totalSearches = await this.searchHistoryRepo.count();
    const successfulSearches = await this.searchHistoryRepo.count({
      where: { result: Not(IsNull()) },
    });
    const failedSearches = totalSearches - successfulSearches;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);
    const todaySearches = await this.searchHistoryRepo.count({
      where: { searched_at: Between(todayStart, tomorrowStart) },
    });

    const lastAchatImport = await this.importLogRepo.findOne({
      where: { file_type: 'ACHAT', status: 'SUCCESS' },
      order: { uploaded_at: 'DESC' },
    });

    const lastMvtImport = await this.importLogRepo.findOne({
      where: { file_type: 'MVT_FIAT', status: 'SUCCESS' },
      order: { uploaded_at: 'DESC' },
    });

    return {
      totalVehicles,
      totalImports,
      totalSearches,
      successfulSearches,
      failedSearches,
      todaySearches,
      achatImport: lastAchatImport
        ? {
            status: 'Disponible',
            date: lastAchatImport.uploaded_at,
            rows: lastAchatImport.rows_imported,
          }
        : { status: 'Non reçu', date: null, rows: 0 },
      mvtImport: lastMvtImport
        ? {
            status: 'Disponible',
            date: lastMvtImport.uploaded_at,
            rows: lastMvtImport.rows_imported,
          }
        : { status: 'Non reçu', date: null, rows: 0 },
    };
  }

  async getLatestImports() {
    return this.importLogRepo.find({
      order: { uploaded_at: 'DESC' },
      take: 5,
    });
  }

  async getChartData() {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const searchesByDay = await this.searchHistoryRepo
      .createQueryBuilder('s')
      .select("s.searched_at::date as date, COUNT(*) as count")
      .where('s.searched_at >= :date', { date: sevenDaysAgo })
      .groupBy('s.searched_at::date')
      .orderBy('date', 'ASC')
      .getRawMany();

    return {
      searchesByDay,
    };
  }

  async getDashboard(role: Role) {
    const totalVehicles = await this.vehicleRepo.count();

    const lastImport = await this.importLogRepo.findOne({
      where: {},
      order: { uploaded_at: 'DESC' },
    });

    const base = {
      totalVehicles,
      lastImport: lastImport
        ? {
            file_name: lastImport.file_name,
            uploaded_at: lastImport.uploaded_at,
            rows_imported: lastImport.rows_imported,
          }
        : null,
    };

    if (role === Role.LOGISTIQUE) {
      const locatedVehicles = await this.vehicleRepo.count({
        where: { current_emplacement: Not(IsNull()) },
      });
      const vehiclesWithoutLocation = await this.vehicleRepo.count({
        where: { current_emplacement: IsNull() },
      });
      return { ...base, locatedVehicles, vehiclesWithoutLocation };
    }

    const employees = await this.employeeRepo.count({ where: { is_active: true } });
    const departments = await this.departmentRepo.count({ where: { is_active: true } });
    const activeSessions = await this.loginSessionRepo.count({ where: { is_active: true } });
    const recentActivities = await this.getRecentActivities();

    return { ...base, employees, departments, activeSessions, recentActivities };
  }

  private async getRecentActivities() {
    const logs = await this.activityLogRepo.find({
      relations: { employee: true, department: true },
      order: { created_at: 'DESC' },
      take: 10,
    });

    return logs.map((log) => ({
      id: log.id,
      action: log.action,
      details: log.details,
      employee_name: log.employee?.full_name || '—',
      department_name: log.department?.display_name || log.department?.name || '—',
      created_at: log.created_at,
    }));
  }
}

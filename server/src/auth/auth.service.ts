import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DepartmentsService } from '../departments/departments.service';
import { EmployeesService } from '../employees/employees.service';
import { LoginSessionsService } from '../login-sessions/login-sessions.service';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { jwtConstants } from './jwt.constants';
import type { JwtPayload } from './jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private readonly departmentsService: DepartmentsService,
    private readonly employeesService: EmployeesService,
    private readonly loginSessionsService: LoginSessionsService,
    private readonly activityLogsService: ActivityLogsService,
    private readonly jwtService: JwtService,
  ) {}

  async login(
    name: string,
    password: string,
    ip_address?: string,
    device_info?: string,
  ) {
    const department = await this.departmentsService.findActiveByName(name);

    const valid = await this.departmentsService.validatePassword(
      department,
      password,
    );
    if (!valid) {
      throw new UnauthorizedException('Département ou mot de passe incorrect');
    }

    const sessionToken = this.jwtService.sign(
      {
        departmentId: department.id,
        departmentName: department.name,
        role: department.role,
        type: 'session',
      } as object,
      { expiresIn: '5m' as const },
    );

    return {
      sessionToken,
      department: {
        id: department.id,
        name: department.name,
        displayName: department.display_name || department.name,
        role: department.role,
      },
    };
  }

  async verifyEmployeeByCode(
    code: string,
    sessionToken: string,
    ip_address?: string,
    device_info?: string,
  ) {
    let sessionPayload: Record<string, unknown>;
    try {
      sessionPayload = this.jwtService.verify(sessionToken);
    } catch {
      throw new UnauthorizedException('Session expirée. Veuillez vous reconnecter.');
    }

    if (sessionPayload.type !== 'session') {
      throw new UnauthorizedException('Session invalide');
    }

    const employee = await this.employeesService.findByCodeOnly(code);
    if (!employee) {
      throw new UnauthorizedException("Code employé invalide. Ce code n'existe pas.");
    }

    if (employee.department_id !== sessionPayload.departmentId) {
      throw new UnauthorizedException(
        "Ce code n'appartient pas au département connecté.",
      );
    }

    if (!employee.is_active) {
      throw new UnauthorizedException('Votre compte est désactivé.');
    }

    const department = await this.departmentsService.findById(
      sessionPayload.departmentId,
    );
    if (!department || !department.is_active) {
      throw new UnauthorizedException('Département inactif');
    }

    const payload: JwtPayload = {
      employeeId: employee.id,
      departmentId: department.id,
      role: department.role,
      employeeCode: employee.code,
      fullName: employee.full_name,
    };

    const token = this.jwtService.sign(payload);

    await this.loginSessionsService.create({
      employee_id: employee.id,
      department_id: department.id,
      token,
      ip_address,
      device_info,
    });

    await this.activityLogsService.log({
      employee_id: employee.id,
      department_id: department.id,
      action: 'LOGIN',
      details: { method: 'employee_code' },
      ip_address,
    });

    return {
      token,
      employee: {
        id: employee.id,
        code: employee.code,
        full_name: employee.full_name,
        department: department.name,
        role: department.role,
      },
    };
  }

  async logout(token: string, ip_address?: string) {
    const session = await this.loginSessionsService.findActiveByToken(token);

    await this.loginSessionsService.logout(token);

    if (session) {
      await this.activityLogsService.log({
        employee_id: session.employee_id,
        department_id: session.department_id,
        action: 'LOGOUT',
        ip_address,
      });
    }

    return { message: 'Déconnexion réussie' };
  }

  async me(token: string) {
    const session = await this.loginSessionsService.findActiveByToken(token);
    if (!session) {
      throw new UnauthorizedException('Session invalide');
    }
    return {
      employee: {
        id: session.employee.id,
        code: session.employee.code,
        full_name: session.employee.full_name,
        department: session.department.name,
        role: session.department.role,
      },
    };
  }
}
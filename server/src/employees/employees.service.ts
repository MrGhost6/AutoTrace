import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Employee } from './employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { Department } from '../departments/department.entity';

const PREFIX_MAP: Record<string, string> = {
  COMMERCIAL: 'C',
  CHEF_COMMERCIAL: 'CC',
  LOGISTIQUE: 'L',
  ADMIN: 'D',
};

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly repo: Repository<Employee>,
  ) {}

  async findAll(filters?: {
    department_id?: number;
    is_active?: boolean;
    search?: string;
  }): Promise<Employee[]> {
    const where: Record<string, unknown> = {};

    if (filters?.department_id !== undefined) {
      where.department_id = filters.department_id;
    }
    if (filters?.is_active !== undefined) {
      where.is_active = filters.is_active;
    }

    if (filters?.search) {
      const q = filters.search;
      return this.repo.find({
        where: [
          { ...where, code: Like(`%${q}%`) },
          { ...where, full_name: Like(`%${q}%`) },
        ],
        relations: { department: true },
        order: { code: 'ASC' },
      });
    }

    return this.repo.find({
      where,
      relations: { department: true },
      order: { code: 'ASC' },
    });
  }

  async findById(id: number): Promise<Employee> {
    const employee = await this.repo.findOne({
      where: { id },
      relations: { department: true },
    });
    if (!employee) {
      throw new NotFoundException('Employé non trouvé');
    }
    return employee;
  }

  async findByDepartment(departmentId: number): Promise<Employee[]> {
    return this.repo.find({
      where: { department_id: departmentId, is_active: true },
      order: { code: 'ASC' },
    });
  }

  async findAllWithLastLogin(filters?: {
    department_id?: number;
    is_active?: boolean;
    search?: string;
  }) {
    const qb = this.repo.createQueryBuilder('e')
      .leftJoinAndSelect('e.department', 'department')
      .leftJoin(
        (sq) => sq
          .select('ls.employee_id', 'ls_employee_id')
          .addSelect('MAX(ls.logged_in_at)', 'ls_last_login')
          .from('login_sessions', 'ls')
          .groupBy('ls.employee_id'),
        'last_login',
        'last_login.ls_employee_id = e.id',
      )
      .addSelect('last_login.ls_last_login', 'e_last_login')
      .orderBy('e.code', 'ASC');

    if (filters?.department_id !== undefined) {
      qb.andWhere('e.department_id = :department_id', { department_id: filters.department_id });
    }
    if (filters?.is_active !== undefined) {
      qb.andWhere('e.is_active = :is_active', { is_active: filters.is_active });
    }
    if (filters?.search) {
      const q = filters.search;
      qb.andWhere('(e.code LIKE :search OR e.full_name LIKE :search)', { search: `%${q}%` });
    }

    const employees = await qb.getRawMany();
    return employees.map((r) => ({
      id: r.e_id,
      code: r.e_code,
      full_name: r.e_full_name,
      department_id: r.e_department_id,
      department: r.department_display_name || r.department_name,
      role: r.department_role,
      is_active: !!r.e_is_active,
      created_at: r.e_created_at,
      last_login: r.e_last_login || null,
    }));
  }

  async findByCodeOnly(code: string): Promise<Employee | null> {
    return this.repo.findOne({
      where: { code },
      relations: { department: true },
    });
  }

  async findByCodeInDepartment(
    code: string,
    departmentId: number,
  ): Promise<Employee> {
    const employee = await this.repo.findOne({
      where: { code, department_id: departmentId, is_active: true },
    });
    if (!employee) {
      throw new NotFoundException('Code employé invalide');
    }
    return employee;
  }

  async create(dto: CreateEmployeeDto): Promise<Employee> {
    const deptRepo = this.repo.manager.getRepository(Department);
    const department = await deptRepo.findOne({ where: { id: dto.department_id } });
    const role = department?.role || 'ADMIN';

    const code = await this.generateCode(dto.department_id, role);

    const existing = await this.repo.findOne({
      where: { code, department_id: dto.department_id },
    });
    if (existing) {
      throw new ConflictException('Code employé déjà existant');
    }

    const employee = this.repo.create({
      department_id: dto.department_id,
      code,
      full_name: dto.full_name,
    });

    return this.repo.save(employee);
  }

  async update(id: number, dto: UpdateEmployeeDto): Promise<Employee> {
    const employee = await this.findById(id);
    Object.assign(employee, dto);
    return this.repo.save(employee);
  }

  async activate(id: number): Promise<Employee> {
    const employee = await this.findById(id);
    employee.is_active = true;
    return this.repo.save(employee);
  }

  async deactivate(id: number): Promise<Employee> {
    const employee = await this.findById(id);
    employee.is_active = false;
    return this.repo.save(employee);
  }

  async getLastLogin(employeeId: number): Promise<Date | null> {
    const result = await this.repo.manager.query(
      `SELECT logged_in_at FROM login_sessions
       WHERE employee_id = $1
       ORDER BY logged_in_at DESC LIMIT 1`,
      [employeeId],
    );
    return result.length > 0 ? result[0].logged_in_at : null;
  }

  private async generateCode(
    departmentId: number,
    role: string,
  ): Promise<string> {
    const prefix = PREFIX_MAP[role] || 'X';

    const result = await this.repo.manager.query(
      `SELECT code FROM employees
       WHERE department_id = $1
       ORDER BY CAST(SUBSTRING(code, $2) AS INTEGER) DESC
       LIMIT 1`,
      [departmentId, prefix.length + 1],
    );

    let nextNum = 1;
    if (result.length > 0) {
      const lastCode = result[0].code;
      const numPart = parseInt(lastCode.substring(prefix.length), 10);
      if (!isNaN(numPart)) {
        nextNum = numPart + 1;
      }
    }

    return `${prefix}${nextNum.toString().padStart(3, '0')}`;
  }
}

import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../departments/department.entity';

@ApiTags('Employés')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api/v1/employees')
export class EmployeesController {
  constructor(private readonly service: EmployeesService) {}

  @Roles(Role.ADMIN)
  @Get()
  async findAll(
    @Query('department_id') department_id?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    const filters: {
      department_id?: number;
      is_active?: boolean;
      search?: string;
    } = {};

    if (department_id) filters.department_id = +department_id;
    if (status === 'active') filters.is_active = true;
    if (status === 'inactive') filters.is_active = false;
    if (search) filters.search = search;

    return this.service.findAllWithLastLogin(filters);
  }

  @Roles(Role.ADMIN)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const e = await this.service.findById(+id);
    const lastLogin = await this.service.getLastLogin(e.id);
    return {
      id: e.id,
      code: e.code,
      full_name: e.full_name,
      department_id: e.department_id,
      department: e.department?.display_name || e.department?.name,
      role: e.department?.role,
      is_active: e.is_active,
      created_at: e.created_at,
      last_login: lastLogin,
    };
  }

  @Roles(Role.ADMIN)
  @Post()
  async create(@Body() dto: CreateEmployeeDto) {
    const employee = await this.service.create(dto);
    return { id: employee.id, code: employee.code, full_name: employee.full_name };
  }

  @Roles(Role.ADMIN)
  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateEmployeeDto) {
    return this.service.update(+id, dto);
  }

  @Roles(Role.ADMIN)
  @Patch(':id/activate')
  async activate(@Param('id') id: string) {
    return this.service.activate(+id);
  }

  @Roles(Role.ADMIN)
  @Patch(':id/deactivate')
  async deactivate(@Param('id') id: string) {
    return this.service.deactivate(+id);
  }

  @Roles(Role.ADMIN)
  @Get('department/:departmentId')
  async findByDepartment(@Param('departmentId') departmentId: string) {
    return this.service.findByDepartment(+departmentId);
  }
}

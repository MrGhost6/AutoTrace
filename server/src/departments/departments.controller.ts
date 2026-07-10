import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DepartmentsService } from './departments.service';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from './department.entity';

@ApiTags('Départements')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api/v1/departments')
export class DepartmentsController {
  constructor(private readonly service: DepartmentsService) {}

  @Roles(Role.ADMIN)
  @Get()
  async findAll() {
    const depts = await this.service.findAll();
    return depts.map((d) => ({
      id: d.id,
      name: d.name,
      display_name: d.display_name,
      role: d.role,
      is_active: d.is_active,
      employee_count: d.employees?.length ?? 0,
    }));
  }

  @Roles(Role.ADMIN)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.service.findById(+id);
  }

  @Roles(Role.ADMIN)
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateDepartmentDto,
  ) {
    return this.service.update(+id, dto);
  }

  @Roles(Role.ADMIN)
  @Patch(':id/change-password')
  async changePassword(
    @Param('id') id: string,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.service.changePassword(+id, dto.password);
  }
}

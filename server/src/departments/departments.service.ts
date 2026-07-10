import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Department } from './department.entity';
import { UpdateDepartmentDto } from './dto/update-department.dto';

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectRepository(Department)
    private readonly repo: Repository<Department>,
  ) {}

  async findAll(): Promise<Department[]> {
    return this.repo.find({
      relations: { employees: true },
      order: { id: 'ASC' },
    });
  }

  async findById(id: number): Promise<Department | null> {
    return this.repo.findOne({
      where: { id },
      relations: { employees: true },
    });
  }

  async findByName(name: string): Promise<Department | null> {
    return this.repo.findOne({ where: { name } });
  }

  async findActiveByName(name: string): Promise<Department> {
    const dept = await this.repo.findOne({
      where: { name, is_active: true },
    });
    if (!dept) {
      throw new UnauthorizedException('Département ou mot de passe incorrect');
    }
    return dept;
  }

  async validatePassword(
    department: Department,
    password: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, department.password_hash);
  }

  async update(id: number, dto: UpdateDepartmentDto): Promise<Department> {
    const dept = await this.repo.findOne({ where: { id } });
    if (!dept) {
      throw new NotFoundException('Département non trouvé');
    }
    Object.assign(dept, dto);
    return this.repo.save(dept);
  }

  async changePassword(id: number, newPassword: string): Promise<void> {
    const dept = await this.repo.findOne({ where: { id } });
    if (!dept) {
      throw new NotFoundException('Département non trouvé');
    }
    const hash = await bcrypt.hash(newPassword, 10);
    dept.password_hash = hash;
    await this.repo.save(dept);
  }
}

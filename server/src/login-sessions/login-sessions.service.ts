import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LoginSession } from './login-session.entity';

@Injectable()
export class LoginSessionsService {
  constructor(
    @InjectRepository(LoginSession)
    private readonly repo: Repository<LoginSession>,
  ) {}

  async create(data: {
    employee_id: number;
    department_id: number;
    token: string;
    ip_address?: string;
    device_info?: string;
  }): Promise<LoginSession> {
    const session = this.repo.create(data);
    return this.repo.save(session);
  }

  async logout(token: string): Promise<void> {
    await this.repo.update(
      { token, is_active: true },
      { is_active: false, logged_out_at: new Date() },
    );
  }

  async findActiveByToken(token: string): Promise<LoginSession | null> {
    return this.repo.findOne({
      where: { token, is_active: true },
      relations: { employee: true, department: true },
    });
  }
}

import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, OneToMany,
} from 'typeorm';
import { Employee } from '../employees/employee.entity';
import { LoginSession } from '../login-sessions/login-session.entity';
import { ActivityLog } from '../activity-logs/activity-log.entity';

export enum Role {
  COMMERCIAL = 'COMMERCIAL',
  CHEF_COMMERCIAL = 'CHEF_COMMERCIAL',
  LOGISTIQUE = 'LOGISTIQUE',
  ADMIN = 'ADMIN',
}

@Entity('departments')
export class Department {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  display_name: string | null;

  @Column({ type: 'varchar', length: 255 })
  password_hash: string;

  @Column({ type: 'enum', enum: Role })
  role: Role;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => Employee, (e) => e.department)
  employees: Employee[];

  @OneToMany(() => LoginSession, (s) => s.department)
  loginSessions: LoginSession[];

  @OneToMany(() => ActivityLog, (a) => a.department)
  activityLogs: ActivityLog[];
}

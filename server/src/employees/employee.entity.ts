import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, ManyToOne, JoinColumn, OneToMany,
} from 'typeorm';
import { Department } from '../departments/department.entity';
import { LoginSession } from '../login-sessions/login-session.entity';
import { ActivityLog } from '../activity-logs/activity-log.entity';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  department_id: number;

  @Column({ type: 'varchar', length: 10 })
  code: string;

  @Column({ type: 'varchar', length: 255 })
  full_name: string;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => Department, (d) => d.employees)
  @JoinColumn({ name: 'department_id' })
  department: Department;

  @OneToMany(() => LoginSession, (s) => s.employee)
  loginSessions: LoginSession[];

  @OneToMany(() => ActivityLog, (a) => a.employee)
  activityLogs: ActivityLog[];
}

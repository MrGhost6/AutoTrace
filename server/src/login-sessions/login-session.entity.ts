import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { Employee } from '../employees/employee.entity';
import { Department } from '../departments/department.entity';

@Entity('login_sessions')
export class LoginSession {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  employee_id: number;

  @Column({ type: 'int' })
  department_id: number;

  @Column({ type: 'varchar', length: 500 })
  token: string;

  @Column({ type: 'varchar', length: 45, nullable: true })
  ip_address: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  device_info: string | null;

  @CreateDateColumn()
  logged_in_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  logged_out_at: Date | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @ManyToOne(() => Employee, (e) => e.loginSessions)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @ManyToOne(() => Department, (d) => d.loginSessions)
  @JoinColumn({ name: 'department_id' })
  department: Department;
}

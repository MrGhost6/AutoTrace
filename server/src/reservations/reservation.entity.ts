import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, ManyToOne, JoinColumn, OneToMany,
} from 'typeorm';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { Employee } from '../employees/employee.entity';
import { ReservationDocument } from './reservation-document.entity';

export enum ReservationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
  COMPLETED = 'COMPLETED',
}

export enum PdfValidationStatus {
  NONE = 'NONE',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

@Entity('reservations')
export class Reservation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  vehicle_id: number;

  @Column({ type: 'int' })
  employee_id: number;

  @Column({ type: 'enum', enum: ReservationStatus, default: ReservationStatus.PENDING })
  status: ReservationStatus;

  @Column({ type: 'int', nullable: true })
  approved_by: number | null;

  @Column({ type: 'text', nullable: true })
  remarks: string | null;

  @Column({ type: 'text' })
  motif: string;

  @Column({ type: 'timestamp', nullable: true })
  desired_delivery_date: Date | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  expires_at: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  approved_at: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  pdf_file_name: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  pdf_storage_path: string | null;

  @Column({ type: 'timestamp', nullable: true })
  pdf_uploaded_at: Date | null;

  @Column({ type: 'int', nullable: true })
  pdf_uploaded_by: number | null;

  @Column({ type: 'enum', enum: PdfValidationStatus, default: PdfValidationStatus.NONE })
  pdf_validation_status: PdfValidationStatus;

  @Column({ type: 'timestamp', nullable: true })
  pdf_validated_at: Date | null;

  @Column({ type: 'int', nullable: true })
  pdf_validated_by: number | null;

  @Column({ type: 'text', nullable: true })
  pdf_rejection_reason: string | null;

  @Column({ type: 'timestamp', nullable: true })
  expired_at: Date | null;

  @ManyToOne(() => Vehicle)
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'approved_by' })
  approvedBy: Employee;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'pdf_uploaded_by' })
  pdfUploadedBy: Employee;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'pdf_validated_by' })
  pdfValidatedBy: Employee;

  @OneToMany(() => ReservationDocument, (d) => d.reservation)
  documents: ReservationDocument[];
}

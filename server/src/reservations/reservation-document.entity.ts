import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { Reservation } from './reservation.entity';
import { Employee } from '../employees/employee.entity';

@Entity('reservation_documents')
export class ReservationDocument {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  reservation_id: number;

  @Column({ type: 'int' })
  uploaded_by: number;

  @Column({ type: 'varchar', length: 255 })
  original_name: string;

  @Column({ type: 'varchar', length: 255 })
  stored_name: string;

  @Column({ type: 'varchar', length: 100 })
  mime_type: string;

  @Column({ type: 'int' })
  file_size: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  document_type: string | null;

  @Column({ type: 'text', nullable: true })
  commentaire: string | null;

  @Column({ type: 'varchar', length: 500 })
  file_path: string;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => Reservation, (r) => r.documents)
  @JoinColumn({ name: 'reservation_id' })
  reservation: Reservation;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'uploaded_by' })
  uploader: Employee;
}

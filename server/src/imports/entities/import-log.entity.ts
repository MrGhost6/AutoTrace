import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('imports')
export class ImportLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  file_name: string;

  @Column({ type: 'varchar', length: 50 })
  file_type: string;

  @Column({ default: 0 })
  rows_imported: number;

  @Column({ default: 0 })
  sheets_count: number;

  @Column({ type: 'simple-json', nullable: true })
  details: Record<string, number> | null;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status: string;

  @CreateDateColumn()
  uploaded_at: Date;
}

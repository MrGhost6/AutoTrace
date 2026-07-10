import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('import_data')
export class ImportData {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  import_id: number;

  @Column({ type: 'varchar', length: 255 })
  file_name: string;

  @Column({ type: 'varchar', length: 255 })
  sheet_name: string;

  @Column()
  row_number: number;

  @Column({ type: 'simple-json' })
  col_data: Record<string, string | null>;

  @CreateDateColumn()
  created_at: Date;
}

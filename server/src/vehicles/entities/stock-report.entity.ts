import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('stock_report')
export class StockReport {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ type: 'varchar', length: 17 })
  vin: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  warehouse: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  zone: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  colone: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'range' })
  range: string | null;

  @Column({ type: 'date', nullable: true })
  operation_date: string | null;

  @CreateDateColumn()
  created_at: Date;
}

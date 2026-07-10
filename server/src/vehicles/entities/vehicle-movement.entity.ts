import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('vehicle_movements')
@Index(['vin', 'emplacement', 'movement_date', 'source'], { unique: false })
export class VehicleMovement {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ type: 'varchar', length: 17 })
  vin: string;

  @Column({ type: 'varchar', length: 255 })
  emplacement: string;

  @Column({ type: 'date', nullable: true })
  movement_date: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cause: string | null;

  @Column({ type: 'varchar', length: 50, default: 'ACHAT' })
  source: string;

  @CreateDateColumn()
  created_at: Date;
}

import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn, Unique } from 'typeorm';

@Entity('vehicle_catalog')
@Unique(['brand', 'model', 'version'])
export class VehicleCatalog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  brand: string;

  @Column({ type: 'varchar', length: 100 })
  model: string;

  @Column({ type: 'varchar', length: 100 })
  version: string;

  @Column({ type: 'int', default: 0 })
  quantity: number;

  @UpdateDateColumn()
  updated_at: Date;
}

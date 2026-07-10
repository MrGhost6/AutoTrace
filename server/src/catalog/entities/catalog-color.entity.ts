import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';
import { VehicleCatalog } from './catalog.entity';

@Entity('vehicle_catalog_colors')
@Unique(['catalog_id', 'color_name'])
export class CatalogColor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'catalog_id' })
  catalog_id: number;

  @ManyToOne(() => VehicleCatalog, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'catalog_id' })
  catalog: VehicleCatalog;

  @Column({ type: 'varchar', length: 100 })
  color_name: string;

  @Column({ type: 'int', default: 0 })
  quantity: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

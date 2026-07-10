import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 17 })
  vin: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  commande: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  stock: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  marque: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  modele: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  version: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  code_couleur_ext: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  couleur_ext: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  code_couleur_int: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  couleur_int: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  affectation: string | null;

  @Column({ type: 'date', nullable: true })
  date_affectation: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  current_emplacement: string | null;

  @Column({ type: 'date', nullable: true })
  current_movement_date: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  current_cause: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  last_source: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  statut: string | null;

  @Column({ type: 'date', nullable: true })
  entree_stock: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  registration: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  owner: string | null;

  @Column({ type: 'text', nullable: true })
  comment: string | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('search_history')
export class SearchHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ type: 'varchar', length: 50 })
  search_value: string;

  @Column({ type: 'varchar', length: 10 })
  search_type: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  result: string | null;

  @CreateDateColumn()
  searched_at: Date;
}

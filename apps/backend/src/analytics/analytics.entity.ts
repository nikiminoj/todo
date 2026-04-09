import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('analytics')
export class AnalyticsEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  key: string;

  @Column({ type: 'integer', default: 0 })
  value: number;
}

import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

const decimalTransformer = {
  to: (value: number): number => value,
  from: (value: string | number): number =>
    typeof value === 'number' ? value : Number(value),
};

@Entity('payment_events')
export class PaymentEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  eventId: string;

  @Column()
  type: string;

  @Column()
  accountId: string;

  @Column('decimal', {
    precision: 18,
    scale: 2,
    transformer: decimalTransformer,
  })
  amount: number;

  @Column({ length: 3 })
  currency: string;

  @Column({ type: 'datetime' })
  occurredAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}

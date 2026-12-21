import { Type } from 'class-transformer';
import {
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export const PAYMENT_EVENT_TYPES = [
  'payment.authorized',
  'payment.captured',
  'payment.refunded',
  'payment.failed',
] as const;

export type PaymentEventType = (typeof PAYMENT_EVENT_TYPES)[number];

export class CreatePaymentEventDto {
  @IsString()
  @IsNotEmpty()
  eventId: string;

  @IsString()
  @IsIn(PAYMENT_EVENT_TYPES)
  type: PaymentEventType;

  @IsString()
  @IsNotEmpty()
  accountId: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount: number;

  @IsString()
  @Length(3, 3)
  @Matches(/^[A-Z]{3}$/)
  currency: string;

  @IsISO8601()
  occurredAt: string;
}

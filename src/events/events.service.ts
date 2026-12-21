import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { CreatePaymentEventDto } from './dto/create-payment-event.dto';
import { PaymentEvent } from './entities/payment-event.entity';

export type CreatePaymentEventResult = {
  event: PaymentEvent;
  created: boolean;
};

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(PaymentEvent)
    private readonly paymentEvents: Repository<PaymentEvent>,
  ) {}

  async create(dto: CreatePaymentEventDto): Promise<CreatePaymentEventResult> {
    const existing = await this.findByEventId(dto.eventId);
    if (existing) {
      return { event: existing, created: false };
    }

    const event = this.paymentEvents.create({
      eventId: dto.eventId,
      type: dto.type,
      accountId: dto.accountId,
      amount: dto.amount,
      currency: dto.currency,
      occurredAt: new Date(dto.occurredAt),
    });

    try {
      const saved = await this.paymentEvents.save(event);
      return { event: saved, created: true };
    } catch (error) {
      if (!this.isUniqueEventIdViolation(error)) {
        throw error;
      }

      const raced = await this.findByEventId(dto.eventId);
      if (!raced) {
        throw error;
      }

      return { event: raced, created: false };
    }
  }

  async getByEventId(eventId: string): Promise<PaymentEvent> {
    const event = await this.findByEventId(eventId);
    if (!event) {
      throw new NotFoundException(`Payment event ${eventId} was not found`);
    }

    return event;
  }

  private async findByEventId(eventId: string): Promise<PaymentEvent | null> {
    return this.paymentEvents.findOne({ where: { eventId } });
  }

  private isUniqueEventIdViolation(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) {
      return false;
    }

    const driverError = error.driverError as {
      code?: string;
      errno?: number;
    };

    return (
      driverError.code === 'SQLITE_CONSTRAINT' ||
      driverError.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
      driverError.code === 'ER_DUP_ENTRY' ||
      driverError.errno === 1062
    );
  }
}

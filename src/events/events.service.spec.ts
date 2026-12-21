import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { CreatePaymentEventDto } from './dto/create-payment-event.dto';
import { PaymentEvent } from './entities/payment-event.entity';
import { EventsService } from './events.service';

describe('EventsService', () => {
  let service: EventsService;
  let repository: jest.Mocked<
    Pick<Repository<PaymentEvent>, 'findOne' | 'create' | 'save'>
  >;

  const dto: CreatePaymentEventDto = {
    eventId: 'evt_123',
    type: 'payment.authorized',
    accountId: 'acc_456',
    amount: 150.5,
    currency: 'USD',
    occurredAt: '2026-03-21T15:04:05.000Z',
  };

  const storedEvent: PaymentEvent = {
    id: '11111111-1111-1111-1111-111111111111',
    eventId: dto.eventId,
    type: dto.type,
    accountId: dto.accountId,
    amount: dto.amount,
    currency: dto.currency,
    occurredAt: new Date(dto.occurredAt),
    createdAt: new Date('2026-03-21T15:04:06.000Z'),
  };

  beforeEach(async () => {
    repository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        {
          provide: getRepositoryToken(PaymentEvent),
          useValue: repository,
        },
      ],
    }).compile();

    service = module.get(EventsService);
  });

  describe('create', () => {
    it('stores a new payment event', async () => {
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(storedEvent);
      repository.save.mockResolvedValue(storedEvent);

      const result = await service.create(dto);

      expect(result).toEqual({ event: storedEvent, created: true });
      expect(repository.create).toHaveBeenCalledWith({
        eventId: dto.eventId,
        type: dto.type,
        accountId: dto.accountId,
        amount: dto.amount,
        currency: dto.currency,
        occurredAt: new Date(dto.occurredAt),
      });
      expect(repository.save).toHaveBeenCalledWith(storedEvent);
    });

    it('returns the existing event when eventId was already stored', async () => {
      repository.findOne.mockResolvedValue(storedEvent);

      const result = await service.create(dto);

      expect(result).toEqual({ event: storedEvent, created: false });
      expect(repository.create).not.toHaveBeenCalled();
      expect(repository.save).not.toHaveBeenCalled();
    });

    it('returns the existing event after a unique constraint race', async () => {
      repository.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(storedEvent);
      repository.create.mockReturnValue(storedEvent);
      repository.save.mockRejectedValue(
        new QueryFailedError('INSERT', [], {
          code: 'SQLITE_CONSTRAINT',
        } as unknown as Error),
      );

      const result = await service.create(dto);

      expect(result).toEqual({ event: storedEvent, created: false });
    });

    it('rethrows unexpected persistence errors', async () => {
      const unexpected = new Error('disk full');
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(storedEvent);
      repository.save.mockRejectedValue(unexpected);

      await expect(service.create(dto)).rejects.toThrow(unexpected);
    });
  });

  describe('getByEventId', () => {
    it('returns the stored event', async () => {
      repository.findOne.mockResolvedValue(storedEvent);

      await expect(service.getByEventId(dto.eventId)).resolves.toEqual(
        storedEvent,
      );
    });

    it('throws NotFoundException when the event does not exist', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.getByEventId('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});

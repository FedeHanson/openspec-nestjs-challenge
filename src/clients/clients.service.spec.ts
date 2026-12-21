import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { CreateClientDto } from './dto/create-client.dto';
import { Client } from './entities/client.entity';
import { ClientsService } from './clients.service';

describe('ClientsService', () => {
  let service: ClientsService;
  let repository: jest.Mocked<
    Pick<Repository<Client>, 'findOne' | 'create' | 'save'>
  >;

  const dto: CreateClientDto = {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
  };

  const storedClient: Client = {
    id: '11111111-1111-1111-1111-111111111111',
    name: dto.name,
    email: dto.email,
    status: 'ACTIVE',
    createdAt: new Date('2026-03-21T15:04:06.000Z'),
    updatedAt: new Date('2026-03-21T15:04:06.000Z'),
  };

  beforeEach(async () => {
    repository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClientsService,
        {
          provide: getRepositoryToken(Client),
          useValue: repository,
        },
      ],
    }).compile();

    service = module.get(ClientsService);
  });

  describe('create', () => {
    it('stores a new client with status ACTIVE', async () => {
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(storedClient);
      repository.save.mockResolvedValue(storedClient);

      const result = await service.create(dto);

      expect(result).toEqual(storedClient);
      expect(repository.create).toHaveBeenCalledWith({
        name: dto.name,
        email: dto.email,
        status: 'ACTIVE',
      });
      expect(repository.save).toHaveBeenCalledWith(storedClient);
    });

    it('throws ConflictException when the email already exists', async () => {
      repository.findOne.mockResolvedValue(storedClient);

      await expect(service.create(dto)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(repository.create).not.toHaveBeenCalled();
      expect(repository.save).not.toHaveBeenCalled();
    });

    it('throws ConflictException after a unique constraint race', async () => {
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(storedClient);
      repository.save.mockRejectedValue(
        new QueryFailedError('INSERT', [], {
          code: 'SQLITE_CONSTRAINT',
        } as unknown as Error),
      );

      await expect(service.create(dto)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('rethrows unexpected persistence errors', async () => {
      const unexpected = new Error('disk full');
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(storedClient);
      repository.save.mockRejectedValue(unexpected);

      await expect(service.create(dto)).rejects.toThrow(unexpected);
    });
  });

  describe('getById', () => {
    it('returns the stored client', async () => {
      repository.findOne.mockResolvedValue(storedClient);

      await expect(service.getById(storedClient.id)).resolves.toEqual(
        storedClient,
      );
    });

    it('throws NotFoundException when the client does not exist', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.getById('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});

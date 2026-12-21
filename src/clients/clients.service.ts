import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { CreateClientDto } from './dto/create-client.dto';
import { Client } from './entities/client.entity';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly clients: Repository<Client>,
  ) {}

  async create(dto: CreateClientDto): Promise<Client> {
    const existing = await this.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException(
        `Client with email ${dto.email} already exists`,
      );
    }

    const client = this.clients.create({
      name: dto.name,
      email: dto.email,
      status: 'ACTIVE',
    });

    try {
      return await this.clients.save(client);
    } catch (error) {
      if (this.isUniqueEmailViolation(error)) {
        throw new ConflictException(
          `Client with email ${dto.email} already exists`,
        );
      }

      throw error;
    }
  }

  async getById(id: string): Promise<Client> {
    const client = await this.clients.findOne({ where: { id } });
    if (!client) {
      throw new NotFoundException(`Client ${id} was not found`);
    }

    return client;
  }

  private async findByEmail(email: string): Promise<Client | null> {
    return this.clients.findOne({ where: { email } });
  }

  private isUniqueEmailViolation(error: unknown): boolean {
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

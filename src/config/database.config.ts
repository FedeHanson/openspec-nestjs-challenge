import { mkdirSync } from 'fs';
import { dirname, resolve } from 'path';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

function ensureSqliteDirectory(database: string): void {
  if (database === ':memory:') {
    return;
  }

  mkdirSync(dirname(resolve(database)), { recursive: true });
}

export function buildDatabaseOptions(): TypeOrmModuleOptions {
  const dbType = (process.env.DB_TYPE ?? 'sqlite').toLowerCase();

  if (dbType === 'mysql') {
    return {
      type: 'mysql',
      host: process.env.DB_HOST ?? '127.0.0.1',
      port: Number(process.env.DB_PORT ?? 3306),
      username: process.env.DB_USERNAME ?? 'payments',
      password: process.env.DB_PASSWORD ?? 'payments',
      database: process.env.DB_DATABASE ?? 'payments',
      autoLoadEntities: true,
      synchronize: true,
    };
  }

  const database = process.env.DB_DATABASE ?? 'data/payments.sqlite';
  ensureSqliteDirectory(database);

  return {
    type: 'better-sqlite3',
    database,
    autoLoadEntities: true,
    synchronize: true,
  };
}

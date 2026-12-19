import { Injectable } from '@nestjs/common';
import { TypeOrmHealthIndicator } from '@nestjs/terminus';
import type { HealthDto } from './health.dto';

@Injectable()
export class HealthService {
  constructor(private readonly database: TypeOrmHealthIndicator) {}

  async check(): Promise<HealthDto> {
    const { database } = await this.database
      .pingCheck('database')
      .withTimeout(6_000);

    if (database?.status === 'up') {
      return { status: 'ok', app: 'up', database: 'up' };
    }
    return { status: 'degraded', app: 'up', database: 'down' };
  }
}

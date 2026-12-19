import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { getDataSourceToken } from '@nestjs/typeorm';
import { deepStrictEqual, equal } from 'node:assert/strict';
import { test } from 'node:test';
import { configureHttp } from '../src/common/http';
import { HealthModule } from '../src/modules/health/health.module';

test('health distinguishes a database outage from API liveness', async () => {
  let databaseAvailable = true;
  let queryCount = 0;
  const module = await Test.createTestingModule({
    imports: [HealthModule],
  })
    .useMocker((token) => {
      if (token === getDataSourceToken()) {
        return {
          query: (statement: string) => {
            equal(statement, 'SELECT 1');
            queryCount++;
            if (!databaseAvailable) throw new Error('Database unavailable');
            return [{ '?column?': 1 }];
          },
        };
      }
    })
    .compile();

  const app = module.createNestApplication();
  configureHttp(app, ['http://localhost:5173']);
  try {
    await app.listen(0, '127.0.0.1');
    const baseUrl = await app.getUrl();

    const healthy = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    equal(healthy.status, 200);
    equal(
      healthy.headers.get('access-control-allow-origin'),
      'http://localhost:5173',
    );
    deepStrictEqual(await healthy.json(), {
      status: 'ok',
      app: 'up',
      database: 'up',
    });

    databaseAvailable = false;
    const degraded = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://example.invalid' },
    });
    equal(degraded.status, 503);
    equal(degraded.headers.get('access-control-allow-origin'), null);
    deepStrictEqual(await degraded.json(), {
      status: 'degraded',
      app: 'up',
      database: 'down',
    });

    const live = await fetch(`${baseUrl}/api/health/live`);
    equal(live.status, 200);
    deepStrictEqual(await live.json(), { app: 'up' });
    equal(queryCount, 2);

    const missing = await fetch(`${baseUrl}/api/missing`);
    equal(missing.status, 404);
    equal((await missing.json()).statusCode, 404);
  } finally {
    await app.close();
  }
});

import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { getDataSourceToken } from '@nestjs/typeorm';
import { Logger } from 'nestjs-pino';
import { equal, match } from 'node:assert/strict';
import type { Server } from 'node:http';
import { test, type TestContext } from 'node:test';
import request from 'supertest';
import { AppModule, environment } from '../src/app.module';
import { configureHttp } from '../src/common/http';

const origin = 'http://localhost:5173';
const healthyBody = { status: 'ok', app: 'up', database: 'up' };

async function createApi(
  context: TestContext,
  query: (statement: string) => unknown,
) {
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(environment.KEY)
    .useValue({
      port: 0,
      logLevel: 'silent',
      databaseUrl: new URL('postgresql://localhost/unused'),
      databaseTls: false,
      corsOrigins: [origin],
    })
    .overrideProvider(getDataSourceToken())
    .useValue({ query, options: { type: 'postgres' }, isInitialized: false })
    .compile();

  const app = module.createNestApplication({ bufferLogs: true });
  context.after(() => app.close());
  app.useLogger(app.get(Logger));
  configureHttp(app, [origin]);
  await app.listen(0, '127.0.0.1');
  const server: Server = app.getHttpServer();
  return request(server);
}

test('health distinguishes a database outage from API liveness', async (context) => {
  let databaseAvailable = true;
  let queryCount = 0;
  const api = await createApi(context, (statement) => {
    equal(statement, 'SELECT 1');
    queryCount++;
    if (!databaseAvailable) throw new Error('Database unavailable');
    return [];
  });

  await api
    .get('/api/health')
    .set('Origin', origin)
    .expect('Access-Control-Allow-Origin', origin)
    .expect(200, healthyBody);

  databaseAvailable = false;
  const degraded = await api
    .get('/api/health')
    .set('Origin', 'https://example.invalid')
    .expect(503, { status: 'degraded', app: 'up', database: 'down' });
  equal(degraded.headers['access-control-allow-origin'], undefined);

  await api.get('/api/health/live').expect(200, { app: 'up' });
  equal(queryCount, 2);

  await api.get('/api/missing').expect(404, {
    message: 'Cannot GET /api/missing',
    error: 'Not Found',
    statusCode: 404,
  });
});

test('readiness requests are rate-limited and liveness remains available', async (context) => {
  let queryCount = 0;
  const api = await createApi(context, () => {
    queryCount++;
    return [];
  });

  const first = await api.get('/api/health').expect(200, healthyBody);
  const limit = Number(first.headers['x-ratelimit-limit']);
  equal(limit, 120);
  for (let index = 1; index < limit; index++) {
    await api.get('/api/health').expect(200);
  }

  const blocked = await api.get('/api/health').expect(429);
  equal(blocked.body.statusCode, 429);
  match(blocked.headers['retry-after'] ?? '', /^\d+$/);
  equal(queryCount, limit);
  const live = await api.get('/api/health/live').expect(200, { app: 'up' });
  equal(live.headers['x-ratelimit-limit'], undefined);
});

import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApiApp } from '../src/api.app.js';

// Probes that do not touch Postgres/Redis, so this suite runs without infrastructure.
describe('API (e2e)', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    Object.assign(process.env, {
      DATABASE_URL: 'postgresql://seatrush:seatrush@localhost:1/seatrush',
      REDIS_URL: 'redis://localhost:1',
      KAFKA_BROKERS: 'localhost:1',
      OIDC_ISSUER_URL: 'http://localhost:1/realms/seatrush',
    });
    app = await createApiApp();
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /healthz reports the process as alive', async () => {
    const res = await app.inject({ method: 'GET', url: '/healthz' });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'ok' });
  });

  it('returns problem details with the caller request id for unknown routes', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/v1/does-not-exist',
      headers: { 'x-request-id': 'e2e-req-1' },
    });

    expect(res.statusCode).toBe(404);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.headers['x-request-id']).toBe('e2e-req-1');
    expect(res.json()).toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
      instance: '/v1/does-not-exist',
      requestId: 'e2e-req-1',
    });
  });

  it('GET /readyz returns 503 when dependencies are unreachable', async () => {
    const res = await app.inject({ method: 'GET', url: '/readyz' });

    expect(res.statusCode).toBe(503);
    expect(res.json()).toMatchObject({ status: 'not_ready' });
  });
});

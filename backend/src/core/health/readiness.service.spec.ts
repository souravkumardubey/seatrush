import { describe, expect, it } from 'vitest';
import type { Redis } from 'ioredis';
import type { PrismaService } from '../database/prisma.service.js';
import { ReadinessService } from './readiness.service.js';

function service(postgres: () => Promise<unknown>, redis: () => Promise<unknown>) {
  const prisma = { $queryRaw: postgres } as unknown as PrismaService;
  return new ReadinessService(prisma, { ping: redis } as unknown as Redis);
}

const never = () => new Promise(() => undefined);

describe('ReadinessService', () => {
  it('is ready when every dependency responds', async () => {
    const result = await service(
      () => Promise.resolve(1),
      () => Promise.resolve('PONG'),
    ).check();

    expect(result.status).toBe('ready');
    expect(result.checks.postgres.status).toBe('up');
    expect(result.checks.redis.status).toBe('up');
  });

  it('is not ready when a dependency fails, and reports the error', async () => {
    const result = await service(
      () => Promise.resolve(1),
      () => Promise.reject(new Error('ECONNREFUSED')),
    ).check();

    expect(result.status).toBe('not_ready');
    expect(result.checks.redis).toEqual({ status: 'down', error: 'ECONNREFUSED' });
  });

  it('treats a hanging dependency as down after the timeout', async () => {
    const result = await service(never, () => Promise.resolve('PONG')).check(20);

    expect(result.status).toBe('not_ready');
    expect(result.checks.postgres).toEqual({ status: 'down', error: 'timed out after 20ms' });
  });
});

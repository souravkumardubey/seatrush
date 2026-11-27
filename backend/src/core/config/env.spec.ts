import { describe, expect, it } from 'vitest';
import { loadEnv } from './env.js';

const validEnv = {
  DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
  REDIS_URL: 'redis://localhost:6379',
  KAFKA_BROKERS: 'localhost:9092, localhost:9093',
  OIDC_ISSUER_URL: 'http://localhost:8080/realms/seatrush',
};

describe('loadEnv', () => {
  it('applies defaults and parses comma-separated lists', () => {
    const env = loadEnv({ ...validEnv });

    expect(env.API_PORT).toBe(4000);
    expect(env.KAFKA_BROKERS).toEqual(['localhost:9092', 'localhost:9093']);
    expect(env.CORS_ORIGINS).toEqual([]);
  });

  it('coerces numeric ports from strings', () => {
    expect(loadEnv({ ...validEnv, API_PORT: '8080' }).API_PORT).toBe(8080);
  });

  it('fails fast with a readable message when required values are missing', () => {
    expect(() => loadEnv({ REDIS_URL: 'redis://localhost:6379' })).toThrow(/DATABASE_URL/);
  });
});

import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { Logger } from 'nestjs-pino';
import { ApiModule } from './api.module.js';
import { APP_CONFIG, type Env } from './core/config/env.js';
import { echoRequestId, generateRequestId } from './core/logging/request-id.js';
import { MetricsService } from './core/metrics/metrics.service.js';

const PROBE_ROUTES = ['healthz', 'readyz', 'metrics'];

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestFastifyApplication>(
    ApiModule,
    new FastifyAdapter({ trustProxy: true, requestIdHeader: false, genReqId: generateRequestId }),
    { bufferLogs: true },
  );
  app.useLogger(app.get(Logger));
  echoRequestId(app.getHttpAdapter().getInstance());
  app.get(MetricsService).instrument(app.getHttpAdapter().getInstance());
  const config = app.get<Env>(APP_CONFIG);

  app.setGlobalPrefix('v1', { exclude: PROBE_ROUTES });
  app.enableCors({ origin: config.CORS_ORIGINS, credentials: true });
  app.enableShutdownHooks();

  await app.listen(config.API_PORT, '0.0.0.0');
}

void bootstrap();

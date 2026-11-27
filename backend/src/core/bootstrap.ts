import 'reflect-metadata';
import type { Type } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { Logger } from 'nestjs-pino';
import { echoRequestId, generateRequestId } from './logging/request-id.js';
import { MetricsService } from './metrics/metrics.service.js';

/** Creates a Fastify-backed Nest app with logging, request ids, metrics and graceful shutdown. */
export async function createHttpApp(module: Type<unknown>): Promise<NestFastifyApplication> {
  const app = await NestFactory.create<NestFastifyApplication>(
    module,
    new FastifyAdapter({ trustProxy: true, requestIdHeader: false, genReqId: generateRequestId }),
    { bufferLogs: true },
  );
  app.useLogger(app.get(Logger));

  const fastify = app.getHttpAdapter().getInstance();
  echoRequestId(fastify);
  app.get(MetricsService).instrument(fastify);
  app.enableShutdownHooks();

  return app;
}

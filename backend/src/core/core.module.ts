import { type DynamicModule, Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from './config/config.module.js';
import { DatabaseModule } from './database/database.module.js';
import { ProblemDetailsFilter } from './errors/problem-details.filter.js';
import { HealthModule } from './health/health.module.js';
import { LoggingModule } from './logging/logging.module.js';
import { MetricsModule, type ServiceName } from './metrics/metrics.module.js';
import { RedisModule } from './redis/redis.module.js';

/** Cross-cutting infrastructure shared by the api, realtime and worker processes. */
@Module({})
export class CoreModule {
  static forRoot(service: ServiceName): DynamicModule {
    return {
      module: CoreModule,
      imports: [
        ConfigModule,
        LoggingModule,
        DatabaseModule,
        RedisModule,
        HealthModule,
        MetricsModule.forRoot(service),
      ],
      providers: [{ provide: APP_FILTER, useClass: ProblemDetailsFilter }],
    };
  }
}

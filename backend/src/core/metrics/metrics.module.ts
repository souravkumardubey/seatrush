import { type DynamicModule, Global, Module } from '@nestjs/common';
import { MetricsController } from './metrics.controller.js';
import { MetricsService } from './metrics.service.js';

export type ServiceName = 'api' | 'realtime' | 'worker';

@Global()
@Module({})
export class MetricsModule {
  static forRoot(service: ServiceName): DynamicModule {
    return {
      module: MetricsModule,
      controllers: [MetricsController],
      providers: [{ provide: MetricsService, useFactory: () => new MetricsService(service) }],
      exports: [MetricsService],
    };
  }
}

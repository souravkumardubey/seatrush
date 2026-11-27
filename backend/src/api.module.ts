import { Module } from '@nestjs/common';
import { ConfigModule } from './core/config/config.module.js';
import { HealthModule } from './core/health/health.module.js';
import { LoggingModule } from './core/logging/logging.module.js';

@Module({
  imports: [ConfigModule, LoggingModule, HealthModule],
})
export class ApiModule {}

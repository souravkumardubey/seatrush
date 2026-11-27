import { Module } from '@nestjs/common';
import { ConfigModule } from './core/config/config.module.js';
import { HealthModule } from './core/health/health.module.js';

@Module({
  imports: [ConfigModule, HealthModule],
})
export class ApiModule {}

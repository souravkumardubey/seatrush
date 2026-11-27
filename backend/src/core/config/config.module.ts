import { Global, Inject, Module } from '@nestjs/common';
import { APP_CONFIG, loadEnv } from './env.js';

export const InjectConfig = () => Inject(APP_CONFIG);

@Global()
@Module({
  providers: [{ provide: APP_CONFIG, useFactory: () => loadEnv() }],
  exports: [APP_CONFIG],
})
export class ConfigModule {}

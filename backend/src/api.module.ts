import { Module } from '@nestjs/common';
import { CoreModule } from './core/core.module.js';

@Module({
  imports: [CoreModule.forRoot('api')],
})
export class ApiModule {}

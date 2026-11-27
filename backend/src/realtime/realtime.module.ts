import { Module } from '@nestjs/common';
import { CoreModule } from '../core/core.module.js';
import { ShowsGateway } from './shows.gateway.js';

@Module({
  imports: [CoreModule.forRoot('realtime')],
  providers: [ShowsGateway],
})
export class RealtimeModule {}

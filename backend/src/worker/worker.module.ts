import { Module } from '@nestjs/common';
import { CoreModule } from '../core/core.module.js';

/** Background jobs (hold expiry, outbox relay, notifications) are registered here. */
@Module({
  imports: [CoreModule.forRoot('worker')],
})
export class WorkerModule {}

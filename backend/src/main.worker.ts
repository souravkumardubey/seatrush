import { createHttpApp } from './core/bootstrap.js';
import { APP_CONFIG, type Env } from './core/config/env.js';
import { WorkerModule } from './worker/worker.module.js';

async function bootstrap(): Promise<void> {
  const app = await createHttpApp(WorkerModule);
  const config = app.get<Env>(APP_CONFIG);

  // The worker serves HTTP only for health, readiness and metrics probes.
  await app.listen(config.WORKER_METRICS_PORT, '0.0.0.0');
}

void bootstrap();

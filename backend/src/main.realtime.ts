import { createHttpApp } from './core/bootstrap.js';
import { APP_CONFIG, type Env } from './core/config/env.js';
import { RealtimeModule } from './realtime/realtime.module.js';
import { RedisIoAdapter } from './realtime/redis-io.adapter.js';

async function bootstrap(): Promise<void> {
  const app = await createHttpApp(RealtimeModule);
  const config = app.get<Env>(APP_CONFIG);

  const ioAdapter = new RedisIoAdapter(app, config.REDIS_URL, config.CORS_ORIGINS);
  await ioAdapter.connectToRedis();
  app.useWebSocketAdapter(ioAdapter);

  await app.listen(config.REALTIME_PORT, '0.0.0.0');
}

void bootstrap();

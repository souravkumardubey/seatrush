import { createApiApp } from './api.app.js';
import { APP_CONFIG, type Env } from './core/config/env.js';

async function bootstrap(): Promise<void> {
  const app = await createApiApp();
  const config = app.get<Env>(APP_CONFIG);

  await app.listen(config.API_PORT, '0.0.0.0');
}

void bootstrap();

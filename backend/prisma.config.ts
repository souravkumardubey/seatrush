import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Prisma CLI does not load .env files on its own; the repo-level .env holds DATABASE_URL.
for (const file of ['.env', '../.env']) {
  if (existsSync(file)) {
    process.loadEnvFile(file);
    break;
  }
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // Optional so `prisma generate` works in CI/Docker builds; migrate commands still require it.
    url: process.env.DATABASE_URL ?? '',
  },
});

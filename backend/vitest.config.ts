import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: false,
    environment: 'node',
    include: ['src/**/*.spec.ts', 'test/**/*.e2e-spec.ts'],
    env: {
      NODE_ENV: 'test',
      LOG_LEVEL: 'fatal',
    },
  },
  // SWC emits decorator metadata, which Nest dependency injection relies on.
  plugins: [swc.vite({ module: { type: 'es6' } })],
});

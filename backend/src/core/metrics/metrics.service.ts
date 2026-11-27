import { Injectable } from '@nestjs/common';
import type { FastifyInstance } from 'fastify';
import { collectDefaultMetrics, Histogram, Registry } from '@prometheus-io/client';

const UNINSTRUMENTED_ROUTES = new Set(['/healthz', '/readyz', '/metrics']);

@Injectable()
export class MetricsService {
  readonly registry: Registry;
  private readonly httpDuration: Histogram<'method' | 'route' | 'status_code'>;

  constructor(service: string) {
    this.registry = new Registry();
    this.registry.setDefaultLabels({ service });
    collectDefaultMetrics({ register: this.registry });

    this.httpDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'HTTP request duration in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
      registers: [this.registry],
    });
  }

  /** Records request latency per route pattern (not raw URL) to keep label cardinality bounded. */
  instrument(fastify: FastifyInstance): void {
    fastify.addHook('onResponse', (request, reply, done) => {
      const route = request.routeOptions.url ?? 'unmatched';
      if (!UNINSTRUMENTED_ROUTES.has(route)) {
        this.httpDuration
          .labels(request.method, route, String(reply.statusCode))
          .observe(reply.elapsedTime / 1000);
      }
      done();
    });
  }
}

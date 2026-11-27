import type { Schemas } from '@seatrush/contracts';
import { api } from '@/lib/api';

type Readiness = Schemas['ReadinessStatus'];

async function fetchReadiness(): Promise<Readiness | null> {
  try {
    const { data, error } = await api.GET('/readyz', { signal: AbortSignal.timeout(2000) });
    if (data) return data;
    return error && 'checks' in error ? error : null;
  } catch {
    return null;
  }
}

function Dot({ up }: { up: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-block h-2.5 w-2.5 rounded-full ${up ? 'bg-emerald-500' : 'bg-rose-500'}`}
    />
  );
}

export async function SystemStatus() {
  const readiness = await fetchReadiness();

  if (!readiness) {
    return (
      <p className="flex items-center gap-2 text-sm text-rose-600">
        <Dot up={false} /> API unreachable. Is the backend running on port 4000?
      </p>
    );
  }

  return (
    <ul className="space-y-2 text-sm">
      <li className="flex items-center gap-2 font-medium">
        <Dot up={readiness.status === 'ready'} />
        API {readiness.status === 'ready' ? 'ready' : 'degraded'}
      </li>
      {Object.entries(readiness.checks).map(([name, check]) => (
        <li key={name} className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
          <Dot up={check.status === 'up'} />
          <span className="capitalize">{name}</span>
          <span className="ml-auto font-mono text-xs">
            {check.status === 'up' ? `${check.latencyMs ?? '?'} ms` : (check.error ?? 'down')}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function SystemStatusSkeleton() {
  return <p className="text-sm text-zinc-500">Checking platform status…</p>;
}

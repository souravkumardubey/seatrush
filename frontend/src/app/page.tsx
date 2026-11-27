import { Suspense } from 'react';
import { SystemStatus, SystemStatusSkeleton } from '@/components/system-status';

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-12 px-6 py-24">
      <section className="space-y-4">
        <p className="text-sm font-semibold tracking-widest text-indigo-600 uppercase">SeatRush</p>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl dark:text-zinc-50">
          Fair, fast ticketing for flash sales.
        </h1>
        <p className="max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
          Atomic seat holds, a virtual waiting room and zero double bookings, even when 100k fans
          show up for 5k seats.
        </p>
      </section>

      <section className="rounded-xl border border-zinc-200 p-6 dark:border-zinc-800">
        <h2 className="mb-4 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
          Platform status
        </h2>
        <Suspense fallback={<SystemStatusSkeleton />}>
          <SystemStatus />
        </Suspense>
      </section>
    </main>
  );
}

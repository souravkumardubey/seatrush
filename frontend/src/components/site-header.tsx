import Link from 'next/link';
import { Suspense } from 'react';
import { UserMenu, UserMenuSkeleton } from '@/components/user-menu';

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-6">
        <Link href="/" className="font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          SeatRush
        </Link>
        <Suspense fallback={<UserMenuSkeleton />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}

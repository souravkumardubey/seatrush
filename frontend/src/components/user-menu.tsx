import { connection } from 'next/server';
import { auth, signIn, signOut } from '@/auth';

const buttonClass =
  'rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900';

export async function UserMenu() {
  // Auth.js generates random values before reading cookies, so opt out of prerendering first.
  await connection();
  const session = await auth();

  if (!session?.user) {
    return (
      <form
        action={async () => {
          'use server';
          await signIn('keycloak');
        }}
      >
        <button type="submit" className={buttonClass}>
          Sign in
        </button>
      </form>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="text-right text-sm leading-tight">
        <p className="font-medium text-zinc-950 dark:text-zinc-50">
          {session.user.name ?? session.user.email}
        </p>
        <p className="text-xs text-zinc-500">{session.user.roles.join(' · ') || 'no roles'}</p>
      </div>
      <form
        action={async () => {
          'use server';
          await signOut();
        }}
      >
        <button type="submit" className={buttonClass}>
          Sign out
        </button>
      </form>
    </div>
  );
}

export function UserMenuSkeleton() {
  return <div className="h-8 w-20 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-900" />;
}

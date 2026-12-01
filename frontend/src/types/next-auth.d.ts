import type { DefaultSession } from 'next-auth';
import type { Role } from '@/auth';

declare module 'next-auth' {
  interface Session {
    user: { roles: Role[] } & DefaultSession['user'];
  }
}

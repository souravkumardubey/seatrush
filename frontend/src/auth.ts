import NextAuth from 'next-auth';
import Keycloak from 'next-auth/providers/keycloak';

export type Role = 'customer' | 'organizer' | 'admin';

function rolesFrom(claims: unknown): Role[] {
  const roles = (claims as { roles?: unknown } | undefined)?.roles;
  return Array.isArray(roles)
    ? roles.filter((r): r is Role => r === 'customer' || r === 'organizer' || r === 'admin')
    : [];
}

// Provider credentials come from AUTH_KEYCLOAK_ID / AUTH_KEYCLOAK_SECRET / AUTH_KEYCLOAK_ISSUER.
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Keycloak],
  session: { strategy: 'jwt' },
  callbacks: {
    jwt({ token, profile }) {
      if (profile) {
        token.roles = rolesFrom(profile);
      }
      return token;
    },
    session({ session, token }) {
      session.user.roles = rolesFrom(token);
      return session;
    },
  },
});

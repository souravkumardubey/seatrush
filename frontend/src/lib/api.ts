import 'server-only';
import { createApiClient } from '@seatrush/contracts';

// Server-side calls can use an internal URL (e.g. a cluster service name); browsers use the public one.
const baseUrl = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export const api = createApiClient({ baseUrl });

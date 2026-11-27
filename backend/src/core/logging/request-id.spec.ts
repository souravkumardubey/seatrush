import { describe, expect, it } from 'vitest';
import { generateRequestId } from './request-id.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('generateRequestId', () => {
  it('reuses a well-formed incoming request id', () => {
    expect(generateRequestId({ headers: { 'x-request-id': 'trace.abc-123' } })).toBe(
      'trace.abc-123',
    );
  });

  it.each([['has spaces'], ['<script>'], ['x'.repeat(129)]])(
    'replaces an unsafe incoming id (%s)',
    (incoming) => {
      expect(generateRequestId({ headers: { 'x-request-id': incoming } })).toMatch(UUID);
    },
  );

  it('generates a uuid when no id is provided', () => {
    expect(generateRequestId({ headers: {} })).toMatch(UUID);
  });
});

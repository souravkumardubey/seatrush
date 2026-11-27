import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AppError } from './app-error.js';
import { toProblem } from './problem.js';

describe('toProblem', () => {
  it('maps an AppError to a typed problem with its extensions', () => {
    const error = new AppError(409, 'SEAT_UNAVAILABLE', 'Seat A-12 is held', {
      unavailableSeatIds: ['sst_1'],
    });

    expect(toProblem(error, { requestId: 'req-1' })).toEqual({
      type: 'https://seatrush.dev/errors/seat-unavailable',
      title: 'Conflict',
      status: 409,
      code: 'SEAT_UNAVAILABLE',
      detail: 'Seat A-12 is held',
      unavailableSeatIds: ['sst_1'],
      requestId: 'req-1',
    });
  });

  it('does not let extensions override core problem fields', () => {
    const error = new AppError(409, 'SEAT_UNAVAILABLE', 'held', { status: 200, code: 'OK' });

    expect(toProblem(error)).toMatchObject({ status: 409, code: 'SEAT_UNAVAILABLE' });
  });

  it('maps a Nest HttpException using its status and message', () => {
    expect(toProblem(new NotFoundException('Show not found'))).toMatchObject({
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      code: 'NOT_FOUND',
      detail: 'Show not found',
    });
  });

  it('joins validation message arrays into a single detail string', () => {
    const problem = toProblem(new BadRequestException(['limit must be positive', 'q is required']));

    expect(problem.detail).toBe('limit must be positive; q is required');
  });

  it('hides internal details of unknown errors behind a 500', () => {
    const problem = toProblem(new Error('connection string leaked'));

    expect(problem).toMatchObject({ status: 500, code: 'INTERNAL_SERVER_ERROR' });
    expect(JSON.stringify(problem)).not.toContain('connection string');
  });
});

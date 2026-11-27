import { STATUS_CODES } from 'node:http';
import { HttpException, HttpStatus } from '@nestjs/common';
import { AppError } from './app-error.js';

export const PROBLEM_CONTENT_TYPE = 'application/problem+json';
const ERROR_TYPE_BASE = 'https://seatrush.dev/errors/';

export interface Problem {
  type: string;
  title: string;
  status: number;
  code: string;
  detail?: string;
  instance?: string;
  requestId?: string;
  [extension: string]: unknown;
}

function statusTitle(status: number): string {
  return STATUS_CODES[status] ?? 'Error';
}

function statusCode(status: number): string {
  return statusTitle(status)
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_');
}

function httpExceptionDetail(exception: HttpException): string | undefined {
  const response = exception.getResponse();
  if (typeof response === 'string') return response;

  const message = (response as { message?: unknown }).message;
  if (Array.isArray(message)) return message.join('; ');
  return typeof message === 'string' ? message : undefined;
}

export function toProblem(
  exception: unknown,
  context: { instance?: string; requestId?: string } = {},
): Problem {
  if (exception instanceof AppError) {
    return {
      ...exception.extensions,
      type: `${ERROR_TYPE_BASE}${exception.code.toLowerCase().replace(/_/g, '-')}`,
      title: statusTitle(exception.status),
      status: exception.status,
      code: exception.code,
      detail: exception.message,
      ...context,
    };
  }

  if (exception instanceof HttpException) {
    const status = exception.getStatus();
    return {
      type: 'about:blank',
      title: statusTitle(status),
      status,
      code: statusCode(status),
      detail: httpExceptionDetail(exception),
      ...context,
    };
  }

  const status = HttpStatus.INTERNAL_SERVER_ERROR;
  return {
    type: 'about:blank',
    title: statusTitle(status),
    status,
    code: statusCode(status),
    ...context,
  };
}

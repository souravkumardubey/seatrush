/**
 * Base class for expected domain errors. These are mapped to RFC 9457
 * problem details by {@link ProblemDetailsFilter}.
 */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly extensions: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = new.target.name;
  }
}

/**
 * Application error class for known, safe-to-expose errors.
 *
 * Use AppError when you want to send a specific status code + message to the client.
 * For unknown/unexpected errors, let them propagate to the global error handler,
 * which returns only a generic "Internal server error" message.
 *
 * Federal requirement: error messages in AppError must be generic enough
 * that they do not reveal internal architecture, file paths, or data schemas.
 */
export class AppError extends Error {
  public readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }

  static notFound(resource = 'Resource'): AppError {
    return new AppError(404, `${resource} not found`);
  }

  static badRequest(message: string): AppError {
    return new AppError(400, message);
  }

  static unauthorized(): AppError {
    return new AppError(401, 'Unauthorized');
  }

  static forbidden(): AppError {
    return new AppError(403, 'Forbidden');
  }
}

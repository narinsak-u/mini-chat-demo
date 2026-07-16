/**
 * Base application error with HTTP status code.
 * Caught by the error handler middleware which sends the status code and message as JSON.
 */
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

/** 404 — resource not found. */
export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, `${resource} not found`);
  }
}

/** 401 — authentication required or invalid credentials. */
export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(401, message);
  }
}

/** 400 — invalid request data. */
export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, message);
  }
}

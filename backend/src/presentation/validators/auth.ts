import { ValidationError } from '../../shared/errors.js';

/** Validate register request body — username (3+ chars), email (with @), password (6+ chars). */
export function validateRegister(body: any) {
  if (!body.username || typeof body.username !== 'string' || body.username.length < 3)
    throw new ValidationError('Username must be at least 3 characters');
  if (!body.email || typeof body.email !== 'string' || !body.email.includes('@'))
    throw new ValidationError('Valid email is required');
  if (!body.password || typeof body.password !== 'string' || body.password.length < 6)
    throw new ValidationError('Password must be at least 6 characters');
}

/** Validate login request body — email and password are required. */
export function validateLogin(body: any) {
  if (!body.email || !body.password)
    throw new ValidationError('Email and password are required');
}

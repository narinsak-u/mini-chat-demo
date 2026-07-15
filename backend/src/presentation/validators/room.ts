import { ValidationError } from '../../shared/errors.js';

export function validateCreateRoom(body: any) {
  if (!body.name || typeof body.name !== 'string' || body.name.length === 0)
    throw new ValidationError('Room name is required');
}

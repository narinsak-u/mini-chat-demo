import type { RoomRepository } from '../../../domain/repositories/room-repository.js';
import { NotFoundError, ValidationError } from '../../../shared/errors.js';

/**
 * Add a user to a room's membership.
 * Validates that the room exists and the user isn't already a member.
 */
export async function joinRoom(
  roomRepo: RoomRepository,
  roomId: string,
  userId: string,
): Promise<void> {
  const room = await roomRepo.findById(roomId);
  if (!room) throw new NotFoundError('Room');
  const isMember = await roomRepo.isMember(roomId, userId);
  if (isMember) throw new ValidationError('Already a member');
  await roomRepo.addMember(roomId, userId);
}

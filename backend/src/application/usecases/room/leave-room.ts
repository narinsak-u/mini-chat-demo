import type { RoomRepository } from '../../../domain/repositories/room-repository.js';
import { NotFoundError, ValidationError } from '../../../shared/errors.js';

/**
 * Remove a user from a room's membership.
 * Validates that the room exists and the user is currently a member.
 */
export async function leaveRoom(
  roomRepo: RoomRepository,
  roomId: string,
  userId: string,
): Promise<void> {
  const room = await roomRepo.findById(roomId);
  if (!room) throw new NotFoundError('Room');
  const isMember = await roomRepo.isMember(roomId, userId);
  if (!isMember) throw new ValidationError('Not a member');
  await roomRepo.removeMember(roomId, userId);
}

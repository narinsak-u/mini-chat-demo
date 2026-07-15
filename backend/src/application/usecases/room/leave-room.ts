import type { RoomRepository } from '../../../domain/repositories/room-repository.js';
import { NotFoundError, ValidationError } from '../../../shared/errors.js';

export class LeaveRoomUseCase {
  constructor(private roomRepo: RoomRepository) {}

  async execute(roomId: string, userId: string): Promise<void> {
    const room = await this.roomRepo.findById(roomId);
    if (!room) throw new NotFoundError('Room');
    const isMember = await this.roomRepo.isMember(roomId, userId);
    if (!isMember) throw new ValidationError('Not a member');
    await this.roomRepo.removeMember(roomId, userId);
  }
}

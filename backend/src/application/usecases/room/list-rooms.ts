import type { RoomRepository } from '../../../domain/repositories/room-repository.js';

/**
 * List all rooms a user is a member of.
 * Used to populate the rooms sidebar/overview page.
 */
export class ListRoomsUseCase {
  constructor(private roomRepo: RoomRepository) {}

  async execute(userId: string) {
    return this.roomRepo.findByUserId(userId);
  }
}

import type { RoomRepository } from '../../../domain/repositories/room-repository.js';

export class ListRoomsUseCase {
  constructor(private roomRepo: RoomRepository) {}

  async execute(userId: string) {
    return this.roomRepo.findByUserId(userId);
  }
}

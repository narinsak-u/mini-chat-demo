import type { RoomRepository } from '../../../domain/repositories/room-repository.js';
import type { CreateRoomDTO, RoomResponse } from '../../dtos/room.js';

/**
 * Create a new chat room and automatically add the creator as the first member.
 */
export class CreateRoomUseCase {
  constructor(private roomRepo: RoomRepository) {}

  async execute(dto: CreateRoomDTO, userId: string): Promise<RoomResponse> {
    // Create the room in the database
    const room = await this.roomRepo.create({
      name: dto.name,
      type: dto.type || 'group',
      createdBy: userId,
    });
    // Auto-join the creator as the first member
    await this.roomRepo.addMember(room.id, userId);
    return room;
  }
}

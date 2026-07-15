import type { RoomRepository } from '../../../domain/repositories/room-repository.js';
import type { CreateRoomDTO, RoomResponse } from '../../dtos/room.js';

export class CreateRoomUseCase {
  constructor(private roomRepo: RoomRepository) {}

  async execute(dto: CreateRoomDTO, userId: string): Promise<RoomResponse> {
    const room = await this.roomRepo.create({
      name: dto.name,
      type: dto.type || 'group',
      createdBy: userId,
    });
    await this.roomRepo.addMember(room.id, userId);
    return room;
  }
}

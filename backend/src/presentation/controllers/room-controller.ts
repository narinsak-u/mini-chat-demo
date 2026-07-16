import type { Request, Response, NextFunction } from 'express';
import { CreateRoomUseCase } from '../../application/usecases/room/create-room.js';
import { JoinRoomUseCase } from '../../application/usecases/room/join-room.js';
import { LeaveRoomUseCase } from '../../application/usecases/room/leave-room.js';
import { ListRoomsUseCase } from '../../application/usecases/room/list-rooms.js';
import { validateCreateRoom } from '../validators/room.js';
import type { RoomRepository } from '../../domain/repositories/room-repository.js';

/**
 * Room controller — handles room CRUD and membership.
 * All routes require authentication (applied at the router level).
 */
export class RoomController {
  private create: CreateRoomUseCase;
  private join: JoinRoomUseCase;
  private leave: LeaveRoomUseCase;
  private list: ListRoomsUseCase;
  private roomRepo: RoomRepository;

  constructor(roomRepo: RoomRepository) {
    this.roomRepo = roomRepo;
    this.create = new CreateRoomUseCase(roomRepo);
    this.join = new JoinRoomUseCase(roomRepo);
    this.leave = new LeaveRoomUseCase(roomRepo);
    this.list = new ListRoomsUseCase(roomRepo);
  }

  createHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      validateCreateRoom(req.body);
      const room = await this.create.execute(req.body, (req as any).userId);
      res.status(201).json(room);
    } catch (err) { next(err); }
  };

  listHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rooms = await this.list.execute((req as any).userId);
      res.json(rooms);
    } catch (err) { next(err); }
  };

  getByIdHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const room = await this.roomRepo.findById(req.params.id as string);
      if (!room) { res.status(404).json({ error: 'Room not found' }); return; }
      res.json(room);
    } catch (err) { next(err); }
  };

  joinHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.join.execute(req.params.id as string, (req as any).userId);
      res.json({ message: 'Joined room' });
    } catch (err) { next(err); }
  };

  leaveHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.leave.execute(req.params.id as string, (req as any).userId);
      res.json({ message: 'Left room' });
    } catch (err) { next(err); }
  };
}

import type { Request, Response, NextFunction } from 'express';
import { createRoom } from '../../application/usecases/room/create-room.js';
import { joinRoom } from '../../application/usecases/room/join-room.js';
import { leaveRoom } from '../../application/usecases/room/leave-room.js';
import { listRooms } from '../../application/usecases/room/list-rooms.js';
import { validateCreateRoom } from '../validators/room.js';
import type { RoomRepository } from '../../domain/repositories/room-repository.js';

/**
 * Create room handler functions.
 * All routes require authentication (applied at the router level).
 */
export function createRoomController(roomRepo: RoomRepository) {
  return {
    createHandler: async (req: Request, res: Response, next: NextFunction) => {
      try {
        validateCreateRoom(req.body);
        const room = await createRoom(roomRepo, req.body, (req as any).userId);
        res.status(201).json(room);
      } catch (err) { next(err); }
    },

    listHandler: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const rooms = await listRooms(roomRepo, (req as any).userId);
        res.json(rooms);
      } catch (err) { next(err); }
    },

    getByIdHandler: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const room = await roomRepo.findById(req.params.id as string);
        if (!room) { res.status(404).json({ error: 'Room not found' }); return; }
        res.json(room);
      } catch (err) { next(err); }
    },

    joinHandler: async (req: Request, res: Response, next: NextFunction) => {
      try {
        await joinRoom(roomRepo, req.params.id as string, (req as any).userId);
        res.json({ message: 'Joined room' });
      } catch (err) { next(err); }
    },

    leaveHandler: async (req: Request, res: Response, next: NextFunction) => {
      try {
        await leaveRoom(roomRepo, req.params.id as string, (req as any).userId);
        res.json({ message: 'Left room' });
      } catch (err) { next(err); }
    },
  };
}

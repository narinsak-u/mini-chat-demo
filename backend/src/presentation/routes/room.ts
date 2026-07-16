import { Router } from 'express';
import type { RoomController } from '../controllers/room-controller.js';

/** GET/POST /rooms, GET /rooms/:id, POST /rooms/:id/join, POST /rooms/:id/leave — all require auth. */
export function createRoomRoutes(controller: RoomController) {
  const router = Router();
  router.get('/', controller.listHandler);
  router.post('/', controller.createHandler);
  router.get('/:id', controller.getByIdHandler);
  router.post('/:id/join', controller.joinHandler);
  router.post('/:id/leave', controller.leaveHandler);
  return router;
}

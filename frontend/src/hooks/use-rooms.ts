import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { roomsApi } from '../api/rooms';

/** Fetch the user's room list. */
export function useRooms() {
  return useQuery({
    queryKey: ['rooms'],
    queryFn: roomsApi.list,
  });
}

/** Create a room and invalidate the room list cache. */
export function useCreateRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: roomsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rooms'] }),
  });
}

/** Join a room and invalidate the room list cache. */
export function useJoinRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ roomId }: { roomId: string }) => roomsApi.join(roomId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rooms'] }),
  });
}

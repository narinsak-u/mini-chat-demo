import type { Room } from '../../api/rooms';
import { RoomCard } from './room-card';
import { Spinner } from '../ui/spinner';

interface Props {
  rooms: Room[] | undefined;
  isLoading: boolean;
  onRoomClick: (roomId: string) => void;
}

/** Renders a list of RoomCards, or a spinner/empty state. */
export function RoomList({ rooms, isLoading, onRoomClick }: Props) {
  if (isLoading) return <Spinner />;
  if (!rooms?.length) return <p className="text-gray-500">No rooms yet. Create one!</p>;
  return (
    <div className="space-y-2">
      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} onClick={() => onRoomClick(room.id)} />
      ))}
    </div>
  );
}

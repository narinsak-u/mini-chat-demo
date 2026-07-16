import type { Room } from '../../api/rooms';

export function RoomCard({ room, onClick }: { room: Room; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="cursor-pointer rounded border p-3 hover:bg-gray-50"
    >
      <h3 className="font-semibold">{room.name}</h3>
      <p className="text-sm text-gray-500">{room.type}</p>
    </div>
  );
}

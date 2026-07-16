import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useRooms } from '../hooks/use-rooms';
import { useLogout } from '../hooks/use-auth';
import { RoomList } from '../components/rooms/room-list';
import { CreateRoomDialog } from '../components/rooms/create-room-dialog';
import { Button } from '../components/ui/button';

/**
 * Rooms overview page — lists the user's rooms with options to create new ones or logout.
 * Clicking a room navigates to the chat page for that room.
 */
export function RoomsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const { data: rooms, isLoading } = useRooms();
  const navigate = useNavigate();
  const logout = useLogout();

  return (
    <div className="mx-auto max-w-2xl p-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Rooms</h1>
        <div className="flex gap-2">
          <Button onClick={() => setShowCreate(true)}>Create Room</Button>
          <Button onClick={logout} className="bg-gray-500">Logout</Button>
        </div>
      </div>
      <RoomList rooms={rooms} isLoading={isLoading} onRoomClick={(id) => navigate(`/chat/${id}`)} />
      {showCreate && <CreateRoomDialog onClose={() => setShowCreate(false)} />}
    </div>
  );
}

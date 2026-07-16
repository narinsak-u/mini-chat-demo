import { useParams, useNavigate } from 'react-router';
import { useMessages } from '../hooks/use-messages';
import { useSocket } from '../hooks/use-socket';
import { MessageList } from '../components/chat/message-list';
import { MessageInput } from '../components/chat/message-input';
import { TypingIndicator } from '../components/chat/typing-indicator';
import { Button } from '../components/ui/button';

/**
 * Chat page — real-time messaging interface for a single room.
 * - Connects to Socket.io on mount (joins the room)
 * - Fetches message history via REST API on mount
 * - New messages arrive via socket and are added to the Zustand store
 * - Typing indicators shown via socket events
 */
export function ChatPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { sendMessage, sendTyping, sendStopTyping } = useSocket(roomId);
  useMessages(roomId!);

  if (!roomId) return <div>Room not found</div>;

  return (
    <div className="flex h-screen flex-col">
      <div className="flex items-center gap-4 border-b p-4">
        <Button onClick={() => navigate('/rooms')} className="bg-gray-500">Back</Button>
        <h1 className="text-lg font-semibold">Chat</h1>
      </div>
      <MessageList roomId={roomId} />
      <TypingIndicator roomId={roomId} />
      <MessageInput onSend={sendMessage} onTyping={sendTyping} onStopTyping={sendStopTyping} />
    </div>
  );
}

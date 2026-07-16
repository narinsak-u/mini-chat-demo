import { useChatStore } from '../../stores/chat-store';

const EMPTY: string[] = [];

/**
 * Typing indicator — shows when other users in the room are typing.
 * Reads from the Zustand chat store which is updated by socket `typing`/`stop-typing` events.
 * Returns null when no one is typing.
 */
export function TypingIndicator({ roomId }: { roomId: string }) {
  const typing = useChatStore((s) => s.typingUsers[roomId] ?? EMPTY);
  if (typing.length === 0) return null;
  return (
    <p className="px-4 py-1 text-sm italic text-gray-500">
      {typing.length === 1 ? 'Someone is typing...' : `${typing.length} people are typing...`}
    </p>
  );
}

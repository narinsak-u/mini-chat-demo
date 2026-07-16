import { useChatStore } from '../../stores/chat-store';

export function TypingIndicator({ roomId }: { roomId: string }) {
  const typing = useChatStore((s) => s.typingUsers[roomId] || []);
  if (typing.length === 0) return null;
  return (
    <p className="px-4 py-1 text-sm italic text-gray-500">
      {typing.length === 1 ? 'Someone is typing...' : `${typing.length} people are typing...`}
    </p>
  );
}

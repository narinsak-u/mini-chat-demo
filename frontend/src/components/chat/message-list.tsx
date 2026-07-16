import { useEffect, useRef } from 'react';
import { useChatStore } from '../../stores/chat-store';

export function MessageList({ roomId }: { roomId: string }) {
  const messages = useChatStore((s) => s.messages[roomId] || []);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-2">
      {messages.map((msg) => (
        <div key={msg.id} className="rounded bg-gray-100 p-2">
          <p className="text-sm font-medium">User {msg.senderId.slice(0, 8)}</p>
          <p>{msg.content}</p>
          <p className="text-xs text-gray-400">{msg.status}</p>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}

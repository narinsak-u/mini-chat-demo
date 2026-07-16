import { useState, useRef } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface Props {
  onSend: (content: string) => void;
  onTyping: () => void;
  onStopTyping: () => void;
}

/**
 * Message input bar with send button and typing indicator.
 * - Emits `typing` on input change (debounced: clears after 2s of inactivity via `stop-typing`)
 * - Emits `send-message` on submit
 */
export function MessageInput({ onSend, onTyping, onStopTyping }: Props) {
  const [text, setText] = useState('');
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText('');
    onStopTyping();
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
  };

  const handleChange = (value: string) => {
    setText(value);
    onTyping();
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(onStopTyping, 2000);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 border-t p-4">
      <Input
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Type a message..."
        className="flex-1"
      />
      <Button type="submit">Send</Button>
    </form>
  );
}

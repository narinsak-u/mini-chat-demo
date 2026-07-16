import { useQuery } from '@tanstack/react-query';
import { messagesApi } from '../api/messages';
import { useChatStore } from '../stores/chat-store';
import { useEffect } from 'react';

/**
 * Fetch message history for a room via REST API.
 * The messages are loaded into the Zustand chat store so the MessageList
 * component (which subscribes to the store) renders them.
 * Subsequent real-time messages arrive via socket and are added to the store directly.
 */
export function useMessages(roomId: string) {
  const setMessages = useChatStore((s) => s.setMessages);

  const query = useQuery({
    queryKey: ['messages', roomId],
    queryFn: () => messagesApi.getByRoom(roomId),
    enabled: !!roomId,
  });

  useEffect(() => {
    if (query.data) {
      setMessages(roomId, query.data);
    }
  }, [query.data, roomId]);

  return query;
}

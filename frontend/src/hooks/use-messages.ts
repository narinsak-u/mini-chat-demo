import { useQuery } from '@tanstack/react-query';
import { messagesApi } from '../api/messages';
import { useChatStore } from '../stores/chat-store';
import { useEffect } from 'react';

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

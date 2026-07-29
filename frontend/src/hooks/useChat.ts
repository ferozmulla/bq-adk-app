import { useState, useCallback } from 'react';
import type { ChatMessage } from '../lib/types';
import { sendChatMessage } from '../lib/api';

function generateSessionId(): string {
  return 'session-' + Math.random().toString(36).substring(2, 11) + '-' + Date.now();
}

export function useChat() {
  const [sessionId, setSessionId] = useState<string>(generateSessionId);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return;

      const userMessage: ChatMessage = {
        id: 'msg-' + Date.now(),
        role: 'user',
        content: text.trim(),
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        const response = await sendChatMessage(text.trim(), sessionId);

        if (response.sessionId) {
          setSessionId(response.sessionId);
        }

        const agentMessage: ChatMessage = {
          id: 'msg-' + (Date.now() + 1),
          role: 'agent',
          content: response.text,
          sqlQuery: response.sqlQuery,
          tabularData: response.tabularData,
          agentName: response.agentName,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, agentMessage]);
      } catch (err: any) {
        const errorMessage: ChatMessage = {
          id: 'msg-err-' + Date.now(),
          role: 'agent',
          content: `Error: ${err.message || 'Something went wrong while processing your query.'}`,
          timestamp: new Date(),
          isError: true,
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    },
    [sessionId, isLoading]
  );

  const clearChat = useCallback(() => {
    setMessages([]);
    setSessionId(generateSessionId());
  }, []);

  return {
    sessionId,
    messages,
    isLoading,
    sendMessage,
    clearChat,
  };
}

import React from 'react';
import { useChat } from '../hooks/useChat';
import { Header } from './Header';
import { MessageThread } from './MessageThread';
import { ChatInput } from './ChatInput';

export const ChatContainer: React.FC = () => {
  const { messages, isLoading, sendMessage, clearChat } = useChat();

  return (
    <div className="flex h-screen w-full flex-col bg-[#E4F2E8] text-[#163826] font-sans antialiased selection:bg-[#A3E5BE] selection:text-[#0E2C1D]">
      <Header onNewChat={clearChat} />
      <MessageThread
        messages={messages}
        isLoading={isLoading}
        onSelectSuggestion={sendMessage}
      />
      <ChatInput onSendMessage={sendMessage} disabled={isLoading} />
    </div>
  );
};

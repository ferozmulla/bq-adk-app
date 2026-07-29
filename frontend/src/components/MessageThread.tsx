import React, { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import type { ChatMessage } from '../lib/types';
import { UserMessage } from './UserMessage';
import { AgentMessage } from './AgentMessage';
import { TypingIndicator } from './TypingIndicator';
import { SportsHeaderIcon } from './SportsIcon';

interface MessageThreadProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSelectSuggestion: (text: string) => void;
}

export const MessageThread: React.FC<MessageThreadProps> = ({
  messages,
  isLoading,
  onSelectSuggestion,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const suggestions = [
    'Who are the top 5 highest scoring NBA players of all time?',
    'Which NBA team had the most home wins in the 2023 season?',
    'How many season ticket holders do the Portland Picklers have?',
    'What is the average food satisfaction rating from Picklers surveys?',
  ];

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#BBEAD0] border border-[#A4DFBF] text-[#154A31] mb-4 shadow-sm">
          <SportsHeaderIcon className="h-8 w-8 text-[#154A31]" />
        </div>

        <h2 className="text-xl font-bold text-[#143B27] mb-2">How can I help with your data today?</h2>
        <p className="max-w-md text-sm text-[#427357] mb-6">
          Ask natural-language questions to analyze NBA basketball statistics or Portland Picklers fan engagement data.
        </p>

        <div className="grid w-full max-w-lg grid-cols-1 gap-2.5 sm:grid-cols-2">
          {suggestions.map((suggestion, idx) => (
            <button
              key={idx}
              onClick={() => onSelectSuggestion(suggestion)}
              className="flex items-start space-x-2 rounded-xl border border-[#C1E2CE] bg-[#E4F4EC] p-3 text-left text-xs text-[#154A31] hover:border-[#98D8B2] hover:bg-[#D4ECE0] transition-all duration-200 cursor-pointer shadow-2xs"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#184D35] shrink-0 mt-0.5" />
              <span>{suggestion}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mx-auto max-w-4xl">
        {messages.map((message) =>
          message.role === 'user' ? (
            <UserMessage key={message.id} message={message} />
          ) : (
            <AgentMessage key={message.id} message={message} />
          )
        )}

        {isLoading && <TypingIndicator />}

        <div ref={bottomRef} />
      </div>
    </div>
  );
};

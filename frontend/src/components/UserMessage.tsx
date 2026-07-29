import React from 'react';
import { User } from 'lucide-react';
import type { ChatMessage } from '../lib/types';
import { formatTimestamp } from '../lib/utils';

interface UserMessageProps {
  message: ChatMessage;
}

export const UserMessage: React.FC<UserMessageProps> = ({ message }) => {
  return (
    <div className="flex w-full justify-end space-x-3 my-4">
      <div className="flex max-w-[80%] flex-col items-end">
        <div className="rounded-2xl rounded-tr-none bg-[#A1E5BF] border border-[#8CD9AC] px-4 py-3 text-[#123624] shadow-xs">
          <p className="text-sm leading-relaxed whitespace-pre-wrap font-normal">{message.content}</p>
        </div>
        <span className="mt-1 text-[11px] text-[#4A7C61] font-medium">{formatTimestamp(message.timestamp)}</span>
      </div>

      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#BBEAD0] border border-[#A4DFBF] text-[#154A31]">
        <User className="h-4 w-4" />
      </div>
    </div>
  );
};

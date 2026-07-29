import React from 'react';
import { AlertTriangle } from 'lucide-react';
import type { ChatMessage } from '../lib/types';
import { formatTimestamp } from '../lib/utils';
import { SqlCodeBlock } from './SqlCodeBlock';
import { DataTable } from './DataTable';
import { SportsAvatarIcon } from './SportsIcon';

interface AgentMessageProps {
  message: ChatMessage;
}

export const AgentMessage: React.FC<AgentMessageProps> = ({ message }) => {
  const hasText = message.content && message.content.trim().length > 0 && message.content !== 'Received empty response from agent.';

  return (
    <div className="flex w-full space-x-3 my-4">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
          message.isError
            ? 'bg-red-100 border-red-300 text-red-700'
            : 'bg-[#BBEAD0] border-[#A4DFBF] text-[#154A31]'
        }`}
      >
        {message.isError ? <AlertTriangle className="h-4 w-4" /> : <SportsAvatarIcon className="h-4 w-4" />}
      </div>

      <div className="flex max-w-[85%] flex-col items-start">
        {message.agentName && (
          <span className="mb-1 text-[11px] font-mono font-medium text-[#3E6E54]">
            {message.agentName}
          </span>
        )}

        <div
          className={`w-full rounded-2xl rounded-tl-none px-4 py-3 text-[#163826] shadow-sm border ${
            message.isError
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-white border-[#CDE5D6]'
          }`}
        >
          {hasText && <div className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</div>}

          {message.sqlQuery && <SqlCodeBlock sql={message.sqlQuery} />}

          {message.tabularData && <DataTable data={message.tabularData} />}

          {!hasText && !message.sqlQuery && !message.tabularData && (
            <div className="text-sm leading-relaxed text-[#5F8C72] italic">No response text received.</div>
          )}
        </div>

        <span className="mt-1 text-[11px] text-[#4A7C61] font-medium">{formatTimestamp(message.timestamp)}</span>
      </div>
    </div>
  );
};

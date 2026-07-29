import React from 'react';
import { SportsAvatarIcon } from './SportsIcon';

export const TypingIndicator: React.FC = () => {
  return (
    <div className="flex w-full space-x-3 my-4">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#BBEAD0] border border-[#A4DFBF] text-[#154A31]">
        <SportsAvatarIcon className="h-4 w-4" />
      </div>

      <div className="flex items-center space-x-2 rounded-2xl rounded-tl-none bg-white border border-[#CDE5D6] px-4 py-3 text-[#3E6E54] shadow-sm">
        <span className="text-xs font-medium text-[#3E6E54]">Agent thinking</span>
        <div className="flex items-center space-x-1">
          <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#184D35] [animation-delay:-0.3s]"></div>
          <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#184D35] [animation-delay:-0.15s]"></div>
          <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#184D35]"></div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { PlusCircle, Sparkles } from 'lucide-react';
import { SportsHeaderIcon } from './SportsIcon';

interface HeaderProps {
  onNewChat: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onNewChat }) => {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-[#CDE5D6] bg-[#EDF7F1]/95 px-6 py-4 backdrop-blur-md shadow-xs">
      <div className="flex items-center space-x-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#BBEAD0] border border-[#A4DFBF] shadow-xs">
          <SportsHeaderIcon className="h-5 w-5 text-[#154A31]" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold text-[#143B27]">ADK Data Agents</h1>
            <span className="inline-flex items-center rounded-md bg-[#D6F4E3] px-2 py-0.5 text-xs font-medium text-[#184D35] ring-1 ring-inset ring-[#B2E5C7]">
              <Sparkles className="mr-1 h-3 w-3 text-[#184D35]" /> Multi-Agent
            </span>
          </div>
          <p className="text-xs text-[#427357]">Conversational BigQuery Analytics Engine</p>
        </div>
      </div>

      <button
        onClick={onNewChat}
        id="new-chat-btn"
        className="flex items-center space-x-2 rounded-lg bg-[#C5EDD2] px-3.5 py-2 text-sm font-medium text-[#143B27] hover:bg-[#B5E3C4] transition-all duration-200 border border-[#A9DCBA] shadow-xs active:scale-95 cursor-pointer"
      >
        <PlusCircle className="h-4 w-4 text-[#154A31]" />
        <span>New Chat</span>
      </button>
    </header>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import { SendHorizontal } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, disabled = false }) => {
  const [text, setText] = useState<string>('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!disabled && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [disabled]);

  const handleSend = () => {
    if (text.trim() && !disabled) {
      onSendMessage(text);
      setText('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    // Auto-expand textarea
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
  };

  return (
    <div className="sticky bottom-0 z-40 border-t border-[#CDE5D6] bg-[#EDF7F1]/95 p-4 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-end space-x-2 rounded-2xl border border-[#A3DEBE] bg-[#BBEAD0] p-2 shadow-sm focus-within:border-[#78D59F] focus-within:ring-2 focus-within:ring-[#8AE0AE]/50 transition-all">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about NBA stats or Portland Picklers fans..."
          disabled={disabled}
          id="chat-input-textarea"
          rows={1}
          className="max-h-36 min-h-[44px] w-full resize-none bg-transparent px-3 py-2 text-sm text-[#123624] placeholder-[#3B6B52] focus:outline-none disabled:opacity-50 font-normal"
        />

        <button
          onClick={handleSend}
          disabled={!text.trim() || disabled}
          id="send-message-btn"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#133E2B] text-[#EAFBF1] hover:bg-[#0F3323] disabled:bg-[#A3D1B9] disabled:text-[#4F7A63] transition-colors active:scale-95 cursor-pointer shadow-xs"
          title="Send message"
        >
          <SendHorizontal className="h-5 w-5" />
        </button>
      </div>
      <p className="mt-2 text-center text-[11px] text-[#4D7D63]">
        Ask about NBA team stats, player stats, season records, or Portland Picklers fan demographics & ticket sales.
      </p>
    </div>
  );
};

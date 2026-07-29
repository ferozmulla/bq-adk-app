import React, { useState } from 'react';
import { Check, Code2, Copy, ChevronDown, ChevronRight } from 'lucide-react';

interface SqlCodeBlockProps {
  sql: string;
}

export const SqlCodeBlock: React.FC<SqlCodeBlockProps> = ({ sql }) => {
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[#225841] bg-[#123324] shadow-md">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex cursor-pointer items-center justify-between bg-[#174330] px-4 py-2 text-xs text-[#D1FAE5] hover:bg-[#1D523C] transition-colors"
      >
        <div className="flex items-center space-x-2">
          {isOpen ? <ChevronDown className="h-4 w-4 text-[#A7F3D0]" /> : <ChevronRight className="h-4 w-4 text-[#A7F3D0]" />}
          <Code2 className="h-4 w-4 text-[#6EE7B7]" />
          <span className="font-mono font-medium text-[#E6F9F0]">BigQuery SQL Query</span>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center space-x-1 rounded px-2 py-1 text-[11px] font-medium text-[#A7F3D0] hover:bg-[#225841] transition-colors cursor-pointer"
          title="Copy SQL"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#34D399]" />
              <span className="text-[#34D399]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {isOpen && (
        <div className="overflow-x-auto p-4 bg-[#123324] font-mono text-xs text-[#A7F3D0] leading-relaxed border-t border-[#1C4C38]">
          <pre className="whitespace-pre-wrap">{sql}</pre>
        </div>
      )}
    </div>
  );
};

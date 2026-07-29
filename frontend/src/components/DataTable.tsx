import React from 'react';
import { Table } from 'lucide-react';

interface DataTableProps {
  data: {
    headers: string[];
    rows: string[][];
  };
}

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
  if (!data || !data.headers || data.headers.length === 0) return null;

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[#CDE5D6] bg-[#F8FCFA] shadow-xs">
      <div className="flex items-center space-x-2 bg-[#E4F4EC] px-4 py-2 text-xs font-medium text-[#154A31] border-b border-[#C1E2CE]">
        <Table className="h-4 w-4 text-[#1A5B3D]" />
        <span>Query Results ({data.rows.length} rows)</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-[#163826]">
          <thead className="bg-[#EEF7F2] text-[#1C4833] font-semibold border-b border-[#CDE5D6]">
            <tr>
              {data.headers.map((header, idx) => (
                <th key={idx} className="px-4 py-2.5 font-mono">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCEEE3]">
            {data.rows.map((row, rowIdx) => (
              <tr
                key={rowIdx}
                className={rowIdx % 2 === 0 ? 'bg-white hover:bg-[#EEF7F2]' : 'bg-[#F5FAF7] hover:bg-[#EEF7F2]'}
              >
                {row.map((cell, cellIdx) => (
                  <td key={cellIdx} className="px-4 py-2 font-mono whitespace-nowrap text-[#163826]">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

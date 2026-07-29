import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimestamp(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  }).format(date);
}

export function parseSqlFromResponse(text: string): { sql?: string; cleanText: string } {
  const sqlRegex = /(?:###?\s*SQL\s*Query\s*(?:Used)?:?\s*)?```sql\s*([\s\S]*?)\s*```/i;
  const match = text.match(sqlRegex);

  if (match && match[1]) {
    const sql = match[1].trim();
    // Remove the SQL code block and optional heading from main text
    const cleanText = text.replace(sqlRegex, '').trim();
    return { sql, cleanText };
  }

  return { cleanText: text };
}

export function parseTableFromResponse(text: string): {
  tabularData?: { headers: string[]; rows: string[][] };
  cleanText: string;
} {
  // Regex matching optional markdown table header + markdown table grid
  const tableRegex = /(?:###?\s*(?:Results?|Summary|Season\s*Ticket\s*Holder\s*Summary):?\s*)?\|(.+)\|[\r\n]+\|[-:| ]+\|[\r\n]+((?:\|.+\|[\r\n]*)+)/i;
  const match = text.match(tableRegex);

  if (match) {
    const headerLine = match[1];
    const bodyLines = match[2].trim().split('\n');

    const headers = headerLine.split('|').map((h) => h.trim()).filter((h) => h.length > 0);
    const rows = bodyLines.map((line) =>
      line
        .split('|')
        .map((cell) => cell.trim())
        .filter((cell, idx, arr) => (idx > 0 && idx < arr.length - 1) || cell.length > 0)
    );

    const cleanText = text.replace(tableRegex, '').trim();
    return {
      tabularData: { headers, rows },
      cleanText,
    };
  }

  return { cleanText: text };
}

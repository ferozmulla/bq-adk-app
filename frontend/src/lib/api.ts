import type { AgentResponse } from './types';
import { parseSqlFromResponse, parseTableFromResponse } from './utils';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export async function sendChatMessage(
  message: string,
  sessionId?: string
): Promise<AgentResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: message,
        sessionId,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || `Server error (${response.status})`);
    }

    const data = await response.json();
    const rawText = data.text || data.answer?.text || data.response || 'No response text received.';

    const { sql, cleanText: textAfterSql } = parseSqlFromResponse(rawText);
    const { tabularData, cleanText: finalText } = parseTableFromResponse(textAfterSql);

    const displayText = finalText && finalText.trim().length > 0 ? finalText : rawText;

    return {
      text: displayText,
      sqlQuery: sql,
      tabularData: tabularData,
      agentName: data.agentName || 'router_agent',
      sessionId: data.sessionId,
    };
  } catch (error: any) {
    console.error('API Chat error:', error);
    throw new Error(error.message || 'Failed to connect to agent server');
  }
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  sqlQuery?: string;
  tabularData?: {
    headers: string[];
    rows: string[][];
  };
  agentName?: string;
  timestamp: Date;
  isError?: boolean;
}

export interface AgentResponse {
  text: string;
  sqlQuery?: string;
  tabularData?: {
    headers: string[];
    rows: string[][];
  };
  agentName?: string;
  sessionId?: string;
}

export interface ChatSession {
  sessionId: string;
  messages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface ChatRequest {
  message: string;
  history: { role: string; content: string }[];
  trace?: boolean;
}

export interface ChatResponse {
  response: string;
}

export interface RetrievalCandidate {
  section: string;
  similarity: number;
  /** Position after reranking, or null if the model never saw it */
  rank: number | null;
}

export interface RetrievalTrace {
  search_ms: number;
  rerank_ms: number;
  threshold: number;
  candidates: RetrievalCandidate[];
}

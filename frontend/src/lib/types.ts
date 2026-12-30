export type ChatRole = "user" | "assistant";

export interface Source {
  title: string;
  url: string;
  doc_type?: string;
  snippet?: string;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
  sources?: Source[];
  mode?: "openai" | "local" | "unavailable";
  error?: boolean;
}

export interface ChatApiResponse {
  answer: string;
  sources: Source[];
  mode: "openai" | "local" | "unavailable";
  model?: string | null;
  retrieved: number;
  usage?: { input_tokens?: number; output_tokens?: number } | null;
}

export interface HealthResponse {
  status: string;
  knowledge: {
    backend: string;
    chunks: number;
    documents: number;
    embedding_model: string;
    built_at: string;
    ready: boolean;
  };
  llm: {
    configured: boolean;
    mode: "openai" | "local" | "unavailable";
    model: string | null;
  };
  web_search?: {
    enabled: boolean;
    max_results: number;
  };
}

import type { HealthResponse, Source, ChatMessage } from "./types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") || "";

async function parseError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { detail?: string };
    if (data?.detail) return data.detail;
  } catch {
    /* ignore malformed error bodies */
  }
  return `Request failed (${response.status}). Please try again.`;
}

export function conversationId(): string {
  const key = "issdc-assistant-conversation-id";
  try {
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = `web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return `web-${Date.now().toString(36)}`;
  }
}

const MAX_HISTORY = 12;

export type ChatStreamEvent =
  | { type: "meta"; sources: Source[]; mode: "openai" | "local" | "unavailable"; model?: string | null; retrieved: number }
  | { type: "delta"; text: string }
  | { type: "done"; answer?: string }
  | { type: "error"; detail: string };

export async function streamChat(
  messages: ChatMessage[],
  onDelta: (text: string) => void,
  signal?: AbortSignal,
): Promise<{ sources: Source[]; mode: "openai" | "local" | "unavailable"; model?: string | null; answer?: string }> {
  const response = await fetch(`${API_BASE}/api/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: messages.slice(-12).map(({ role, content }) => ({ role, content })),
      conversationId: conversationId(),
    }),
  });

  if (!response.ok || !response.body) {
    throw new Error(await parseError(response as Response));
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let meta: { sources: Source[]; mode: "openai" | "local" | "unavailable"; model?: string | null } | null = null;
  let errorDetail: string | null = null;
  let finalAnswer: string | undefined;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";
    for (const frame of frames) {
      const line = frame.split("\n").find((part) => part.startsWith("data:"));
      if (!line) continue;
      try {
        const event = JSON.parse(line.slice(5).trim()) as ChatStreamEvent;
        if (event.type === "meta") {
          meta = { sources: event.sources ?? [], mode: event.mode ?? "unavailable", model: event.model };
        } else if (event.type === "delta") {
          onDelta(event.text);
        } else if (event.type === "done") {
          finalAnswer = event.answer;
        } else if (event.type === "error") {
          errorDetail = event.detail;
        }
      } catch {
        /* ignore malformed frame */
      }
    }
  }
  // Flush any remaining buffered frame.
  if (buffer.trim()) {
    const line = buffer.split("\n").find((part) => part.startsWith("data:"));
    if (line) {
      try {
        const event = JSON.parse(line.slice(5).trim()) as ChatStreamEvent;
        if (event.type === "meta") {
          meta = { sources: event.sources ?? [], mode: event.mode ?? "unavailable", model: event.model };
        } else if (event.type === "delta") {
          onDelta(event.text);
        } else if (event.type === "done") {
          finalAnswer = event.answer;
        } else if (event.type === "error") {
          errorDetail = event.detail;
        }
      } catch {
        /* ignore malformed frame */
      }
    }
  }

  if (errorDetail) {
    throw new Error(errorDetail);
  }
  return { ...(meta ?? { sources: [], mode: "unavailable" as const, model: null }), answer: finalAnswer };
}

export async function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE}/api/health`, { signal });
  if (!response.ok) {
    throw new Error("Health check failed");
  }
  return (await response.json()) as HealthResponse;
}
import type { Conversation, Message } from "./types";

const BASE = "/api";

export async function listConversations(): Promise<Conversation[]> {
  const res = await fetch(`${BASE}/conversations`);
  return res.json();
}

export async function createConversation(systemPrompt: string): Promise<Conversation> {
  const res = await fetch(`${BASE}/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ systemPrompt }),
  });
  return res.json();
}

export async function getConversation(id: string): Promise<{ conversation: Conversation; messages: Message[] }> {
  const res = await fetch(`${BASE}/conversations/${id}`);
  return res.json();
}

export async function updateConversation(id: string, data: { systemPrompt?: string; title?: string }): Promise<Conversation> {
  const res = await fetch(`${BASE}/conversations/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteConversation(id: string): Promise<void> {
  await fetch(`${BASE}/conversations/${id}`, { method: "DELETE" });
}

// Streams the assistant's reply via SSE, invoking onDelta for each text chunk.
export async function streamChat(
  conversationId: string,
  content: string,
  onDelta: (text: string) => void
): Promise<void> {
  const res = await fetch(`${BASE}/chat/${conversationId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });

  if (!res.body) throw new Error("No response body");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const payload = JSON.parse(line.slice(6)) as { delta?: string; done?: boolean; error?: string };
      if (payload.delta) onDelta(payload.delta);
      if (payload.error) throw new Error(payload.error);
    }
  }
}

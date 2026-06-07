import { useEffect, useRef, useState } from "react";
import * as api from "./api";
import type { Conversation, Message } from "./types";

const DEFAULT_SYSTEM_PROMPT = "You are a helpful assistant.";

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_SYSTEM_PROMPT);
  const [showSettings, setShowSettings] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.listConversations().then(setConversations);
  }, []);

  useEffect(() => {
    if (!activeId) {
      setConversation(null);
      setMessages([]);
      return;
    }
    // Skip refetching when we already hold this conversation locally — e.g.
    // right after creating it inline from handleSend, where overwriting state
    // here would clobber the in-flight optimistic/streaming messages.
    if (conversation?._id === activeId) return;
    api.getConversation(activeId).then(({ conversation, messages }) => {
      setConversation(conversation);
      setMessages(messages);
      setSystemPrompt(conversation.systemPrompt);
    });
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleNewConversation() {
    const created = await api.createConversation(DEFAULT_SYSTEM_PROMPT);
    setConversations((prev) => [created, ...prev]);
    setActiveId(created._id);
  }

  async function handleDeleteConversation(id: string) {
    await api.deleteConversation(id);
    setConversations((prev) => prev.filter((c) => c._id !== id));
    if (activeId === id) setActiveId(null);
  }

  async function handleSaveSystemPrompt() {
    if (!conversation) return;
    const updated = await api.updateConversation(conversation._id, { systemPrompt });
    setConversation(updated);
    setConversations((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
    setShowSettings(false);
  }

  async function handleSend() {
    const content = input.trim();
    if (!content || isStreaming) return;

    let targetId = activeId;
    if (!targetId) {
      const created = await api.createConversation(systemPrompt);
      setConversations((prev) => [created, ...prev]);
      setConversation(created);
      targetId = created._id;
      setActiveId(created._id);
    }

    setInput("");
    const userMessage: Message = {
      _id: `temp-user-${Date.now()}`,
      conversationId: targetId,
      role: "user",
      content,
      createdAt: new Date().toISOString(),
    };
    const assistantMessage: Message = {
      _id: `temp-assistant-${Date.now()}`,
      conversationId: targetId,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setIsStreaming(true);

    try {
      await api.streamChat(targetId, content, (delta) => {
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          next[next.length - 1] = { ...last, content: last.content + delta };
          return next;
        });
      });
      const refreshed = await api.listConversations();
      setConversations(refreshed);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = { ...next[next.length - 1], content: `⚠️ Error: ${message}` };
        return next;
      });
    } finally {
      setIsStreaming(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <button className="new-chat-btn" onClick={handleNewConversation}>
          + 새 대화
        </button>
        <ul className="conversation-list">
          {conversations.map((c) => (
            <li key={c._id} className={c._id === activeId ? "active" : ""}>
              <button className="conversation-item" onClick={() => setActiveId(c._id)}>
                {c.title}
              </button>
              <button className="delete-btn" onClick={() => handleDeleteConversation(c._id)} aria-label="삭제">
                ✕
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <main className="chat">
        <header className="chat-header">
          <h1>{conversation?.title ?? "새 대화"}</h1>
          <button onClick={() => setShowSettings((v) => !v)}>⚙ 시스템 프롬프트</button>
        </header>

        {showSettings && (
          <div className="settings-panel">
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={3}
              placeholder="챗봇의 역할/성격을 설정하세요"
            />
            <div className="settings-actions">
              <button onClick={handleSaveSystemPrompt} disabled={!conversation}>
                저장
              </button>
              <button onClick={() => setShowSettings(false)}>닫기</button>
            </div>
            {!conversation && <p className="hint">대화를 시작하면 시스템 프롬프트가 함께 저장됩니다.</p>}
          </div>
        )}

        <div className="messages">
          {messages.map((m) => (
            <div key={m._id} className={`message ${m.role}`}>
              <div className="message-role">{m.role === "user" ? "나" : "AI"}</div>
              <div className="message-content">{m.content || (isStreaming ? "…" : "")}</div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="composer">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="메시지를 입력하세요 (Shift+Enter로 줄바꿈)"
            rows={2}
          />
          <button onClick={handleSend} disabled={isStreaming || !input.trim()}>
            전송
          </button>
        </div>
      </main>
    </div>
  );
}

"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import Sidebar from "@/components/Sidebar";
import HexagonLogo from "@/components/HexagonLogo";
import {
  getMe, getComplaints, getCategories, getDepartments,
  Complaint, Category, Department,
} from "@/lib/api";

const STATUSES = [
  "Thinking",
  "Reading complaints",
  "Looking for patterns",
  "Writing a response",
];

const SUGGESTION_CHIPS = [
  "What are the latest problems?",
  "Show overdue complaints",
  "Suggest resolutions",
  "Summarize feedback trends",
];

export default function AgentPage() {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gradientId = useId();
  const [input, setInput] = useState("");
  const [statusIndex, setStatusIndex] = useState(0);
  const [me, setMe] = useState<{ id: number; role: string; username: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const { messages, sendMessage, setMessages, status, error, clearError } = useChat<UIMessage>({
    transport: new DefaultChatTransport({
      api: "/api/agent",
    }),
  });

  const busy = status === "submitted" || status === "streaming";
  const chatting = messages.length > 0;

  const lastMessage = messages[messages.length - 1];
  const lastAssistantHasText =
    lastMessage?.role === "assistant" &&
    lastMessage.parts.some((part) => part.type === "text" && part.text.length > 0);
  const showThinking = busy && !lastAssistantHasText;

  useEffect(() => {
    getMe().then((u) => {
      if (!u) {
        router.push("/login");
        return;
      }
      if (u.role !== "staff") {
        router.push("/dashboard");
        return;
      }
      setMe(u);
      setLoading(false);
    });
  }, [router]);

  useEffect(() => {
    if (!showThinking) return;
    const timer = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % STATUSES.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [showThinking]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, showThinking, error]);

  useEffect(() => {
    if (!loading && me) {
      textareaRef.current?.focus();
    }
  }, [loading, me]);

  const resizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
    el.style.overflowY = el.scrollHeight > 200 ? "auto" : "hidden";
  };

  const handleSend = (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || busy) return;

    if (error) {
      clearError();
    }
    setStatusIndex(0);
    sendMessage({ text });
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.overflowY = "hidden";
      textareaRef.current.focus();
    }
  };

  const handleNewChat = () => {
    if (error) {
      clearError();
    }
    setMessages([]);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.overflowY = "hidden";
      textareaRef.current.focus();
    }
  };

  if (loading) {
    return (
      <>
        <Sidebar username="…" role="student" />
        <section className="pn ld" style={{ height: 300 }} />
      </>
    );
  }

  if (!me) {
    return null;
  }

  return (
    <>
      <Sidebar username={me.username} role={me.role} />
      <main style={{ flex: 1, display: "flex", flexDirection: "column", height: "calc(100vh - 32px)" }}>
        <header className="top" style={{ padding: "6px 18px" }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>Resolve AI Agent</div>
          <div className="sp" style={{ flex: 1 }} />
          <button onClick={handleNewChat}>New chat</button>
        </header>

        <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: "0 18px" }}>
          <div style={{ maxWidth: 800, margin: "0 auto", padding: "20px 0" }}>
            {!chatting && (
              <section style={{ textAlign: "center", marginBottom: 40 }}>
                <h1 style={{ fontSize: 32, fontWeight: 500, marginBottom: 8 }}>Hello</h1>
                <p className="mu">Ask about complaints, suggestions, or feedback</p>
              </section>
            )}

            <section aria-live="polite">
              {messages.map((message) => {
                const text = message.parts
                  .filter((part): part is { type: "text"; text: string } => part.type === "text")
                  .map((part) => part.text)
                  .join("");

                if (message.role === "assistant" && !text) {
                  return null;
                }

                return (
                  <div
                    key={message.id}
                    style={{
                      marginBottom: 20,
                      display: "flex",
                      justifyContent: message.role === "user" ? "flex-end" : "flex-start",
                    }}
                  >
                    <div
                      className="pn"
                      style={{
                        maxWidth: "70%",
                        padding: "12px 16px",
                        background: message.role === "user" ? "var(--ice)" : "var(--p2)",
                        color: message.role === "user" ? "#0b0c0e" : "var(--tx)",
                      }}
                    >
                      {text}
                    </div>
                  </div>
                );
              })}

              {showThinking && (
                <div style={{ marginBottom: 20, display: "flex", justifyContent: "flex-start", alignItems: "center", gap: 12 }} role="status">
                  <div style={{ animation: "rotateScale 2s ease-in-out infinite" }}>
                    <HexagonLogo size={32} />
                  </div>
                  <span key={statusIndex} className="mu">
                    {STATUSES[statusIndex]}
                  </span>
                </div>
              )}

              {error && (
                <div style={{ marginBottom: 20 }}>
                  <p className="err">Could not get a response. Check your connection and try again.</p>
                </div>
              )}
            </section>
          </div>
        </div>

        <div style={{ padding: "16px 18px", borderTop: "1px solid var(--ln)" }}>
          <div style={{ maxWidth: 800, margin: "0 auto" }}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  resizeTextarea(e.target);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask about complaints, suggestions, or feedback"
                aria-label="Message"
                style={{
                  flex: 1,
                  background: "var(--p2)",
                  border: "1px solid var(--ln)",
                  borderRadius: 10,
                  padding: "9px 11px",
                  color: "var(--tx)",
                  resize: "none",
                  fontFamily: "inherit",
                  fontSize: 13,
                }}
              />
              <button
                disabled={busy || !input.trim()}
                onClick={() => handleSend()}
                style={{
                  padding: "9px 16px",
                  borderRadius: 10,
                  background: "var(--ice)",
                  color: "#0b0c0e",
                  border: "none",
                  cursor: busy || !input.trim() ? "default" : "pointer",
                  opacity: busy || !input.trim() ? 0.6 : 1,
                }}
              >
                Send
              </button>
            </div>

            {!chatting && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                {SUGGESTION_CHIPS.map((label) => (
                  <button
                    key={label}
                    onClick={() => handleSend(label)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      background: "var(--p2)",
                      border: "1px solid var(--ln)",
                      color: "var(--mu)",
                      fontSize: 12,
                      cursor: "pointer",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            <p className="mu" style={{ marginTop: 8, fontSize: 12 }}>
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </div>
      </main>
    </>
  );
}

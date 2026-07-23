import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Send, Plus, ArrowLeft } from "lucide-react";
import cityLogo from "@/assets/butuan-city-logo.png";
import butuanOnLogo from "@/assets/butuan-on-logo-clean.svg";
import dostAstiLogo from "@/assets/dost-asti-powered-logo.png";
import itanongLogo from "@/assets/itanong-powered-logo.png";
import WaveBackground from "@/components/landing/WaveBackground";
import { parseAssistantResponse, renderInlineText } from "@/lib/assistantResponseParser";
import { sendChatMessage, streamChatMessage, type ChatTurn } from "@/lib/ragApi";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

/**
 * Maximum allowed question length in characters
 */
const MAX_QUESTION_LENGTH = 2000;

type AssistantBlock = ReturnType<typeof parseAssistantResponse>[number];
type DefensiveAssistantBlock = AssistantBlock & {
  headers?: unknown;
  rows?: unknown;
  items?: unknown;
  text?: unknown;
};

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isStringMatrix(value: unknown): value is string[][] {
  return Array.isArray(value) && value.every(isStringArray);
}

export function AssistantMessageContent({ content }: { content: string }) {
  const blocks = parseAssistantResponse(content);

  return (
    <div className="space-y-4">
      {blocks.map((block, index) => {
        const safeBlock = block as DefensiveAssistantBlock;

        if (block.type === "heading") {
          return (
            <h3
              key={`${block.type}-${index}`}
              className="text-[0.8rem] font-heading font-bold uppercase tracking-[0.14em] text-cyan"
            >
              {block.text}
            </h3>
          );
        }

        if (block.type === "paragraph") {
          return (
            <p key={`${block.type}-${index}`} className="text-sm leading-7 text-primary-foreground/95">
              {renderInlineText(block.text)}
            </p>
          );
        }

        const hasTableShape = isStringArray(safeBlock.headers) && isStringMatrix(safeBlock.rows);

        if (block.type === "table" || hasTableShape) {
          const headers = hasTableShape ? safeBlock.headers : [];
          const rows = hasTableShape ? safeBlock.rows : [];

          if (headers.length === 0 || rows.length === 0) {
            return null;
          }

          return (
            <div
              key={`${block.type}-${index}`}
              className="overflow-x-auto rounded-lg border border-primary-foreground/15 bg-navy/20"
            >
              <table className="min-w-full border-collapse text-left text-xs text-primary-foreground/95">
                <thead className="bg-primary-foreground/10 text-cyan">
                  <tr>
                    {headers.map((header, headerIndex) => (
                      <th
                        key={`${header}-${headerIndex}`}
                        scope="col"
                        className="whitespace-nowrap border-b border-primary-foreground/15 px-3 py-2 font-heading font-bold uppercase"
                      >
                        {renderInlineText(header)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rowIndex) => (
                    <tr key={`${row.join("-")}-${rowIndex}`} className="odd:bg-primary-foreground/[0.03]">
                      {headers.map((_, cellIndex) => (
                        <td
                          key={`${rowIndex}-${cellIndex}`}
                          className="min-w-[7rem] border-t border-primary-foreground/10 px-3 py-2 align-top leading-6"
                        >
                          {renderInlineText(row[cellIndex] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type !== "list") {
          const fallbackText = typeof safeBlock.text === "string" ? safeBlock.text : "";
          return fallbackText ? (
            <p key={`fallback-${index}`} className="text-sm leading-7 text-primary-foreground/95">
              {renderInlineText(fallbackText)}
            </p>
          ) : null;
        }

        const items = isStringArray(safeBlock.items) ? safeBlock.items : [];
        const ListTag = block.ordered ? "ol" : "ul";

        const listItems = items.map((item, itemIndex) => (
          <li key={`${item}-${itemIndex}`} className="pl-1">
            {renderInlineText(item)}
          </li>
        ));

        if (block.ordered) {
          return (
            <ol
              key={`${block.type}-${index}`}
              start={block.start}
              className="space-y-3 text-sm leading-7 text-primary-foreground/95 list-decimal pl-5 marker:text-cyan marker:font-semibold"
            >
              {listItems}
            </ol>
          );
        }

        return (
          <ListTag
            key={`${block.type}-${index}`}
            className="space-y-3 text-sm leading-7 text-primary-foreground/95 list-disc pl-5 marker:text-cyan"
          >
            {listItems}
          </ListTag>
        );
      })}
    </div>
  );
}

function ButuanLogoMark({ className }: { className: string }) {
  return (
    <img
      src={cityLogo}
      alt="City of Butuan Official Seal"
      className={`${className} rounded-full object-contain`}
      loading="eager"
    />
  );
}

/**
 * Main conversation component for interacting with the AI assistant
 */
const Conversation = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const initialQuestionSentRef = useRef(false);
  const streamingMessageIdRef = useRef<string | null>(null);

  /**
   * Sends a question to the chat API and handles the response
   */
  const sendQuestion = useCallback(async (question: string, history: ChatTurn[] = []) => {
    const normalizedQuestion = question.trim();
    
    // Early return if question is empty or already sending
    if (!normalizedQuestion || isSending) {
      return;
    }

    // Validate question length
    if (normalizedQuestion.length > MAX_QUESTION_LENGTH) {
      const errorMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: `Please keep your question under ${MAX_QUESTION_LENGTH.toLocaleString()} characters.`,
      };
      setMessages(prev => [...prev, errorMsg]);
      return;
    }

    // Create user message
    const userMsg: Message = { 
      id: crypto.randomUUID(), 
      role: "user", 
      content: normalizedQuestion 
    };
    
    // Setup abort controller for request cancellation
    const controller = new AbortController();
    abortControllerRef.current?.abort();
    abortControllerRef.current = controller;

    // Clear input and set sending state
    setInput("");
    setIsSending(true);
    setMessages(prev => [...prev, userMsg]);

    try {
      const assistantMsgId = crypto.randomUUID();
      streamingMessageIdRef.current = assistantMsgId;

      const response = await streamChatMessage(
        {
          question: normalizedQuestion,
          history,
        },
        controller.signal,
        {
          onThinking(status) {
            if (!streamingMessageIdRef.current) return;
            setMessages(prev => {
              const exists = prev.some(m => m.id === assistantMsgId);
              if (!exists) {
                return [...prev, { id: assistantMsgId, role: "assistant" as const, content: status }];
              }
              return prev.map(m =>
                m.id === assistantMsgId ? { ...m, content: status } : m
              );
            });
          },
          onToken(token) {
            if (!streamingMessageIdRef.current) return;
            setMessages(prev => {
              const existing = prev.find(m => m.id === assistantMsgId);
              if (!existing) {
                return [...prev, { id: assistantMsgId, role: "assistant" as const, content: token }];
              }
              return prev.map(m =>
                m.id === assistantMsgId ? { ...m, content: m.content + token } : m
              );
            });
          },
        },
      );

      // Finalize — replace streaming content with the final parsed answer
      setMessages(prev => prev.map(m =>
        m.id === assistantMsgId ? { ...m, content: response.answer } : m
      ));
      streamingMessageIdRef.current = null;
    } catch (error) {
      // Handle abort errors silently — remove any half-streamed message
      if (error instanceof DOMException && error.name === "AbortError") {
        setMessages(prev => prev.filter(m => m.id !== streamingMessageIdRef.current));
        streamingMessageIdRef.current = null;
        return;
      }

      // Remove half-streamed message and show error
      setMessages(prev => prev.filter(m => m.id !== streamingMessageIdRef.current));
      streamingMessageIdRef.current = null;
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          error instanceof Error
            ? error.message
            : "The ordinance assistant API is currently unavailable. Please try again.",
      };
      setMessages(prev => [...prev, assistantMsg]);
    } finally {
      // Reset abort controller and sending state
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsSending(false);
    }
  }, [isSending]);

  /**
   * Handle initial question from URL parameters
   */
  useEffect(() => {
    const initialQuestion = searchParams.get("q");
    if (initialQuestion && !initialQuestionSentRef.current) {
      initialQuestionSentRef.current = true;
      void sendQuestion(initialQuestion);
    }
  }, [searchParams, sendQuestion]);

  /**
   * Auto-scroll to bottom when messages change
   */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  /**
   * Handle sending a new message
   */
  const handleSend = () => {
    if (!input.trim() || isSending) return;
    void sendQuestion(input, messages.map(({ role, content }) => ({ role, content })));
  };

  /**
   * Start a new conversation
   */
  const handleNewConversation = () => {
    abortControllerRef.current?.abort();
    setMessages([]);
    setInput("");
    setIsSending(false);
    initialQuestionSentRef.current = false;
    streamingMessageIdRef.current = null;
    navigate("/conversation", { replace: true });
  };

  return (
    <div className="h-[100dvh] flex flex-col bg-hero-gradient relative overflow-hidden">
      <WaveBackground variant="hero" />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-navy/80 backdrop-blur-md border-b border-primary-foreground/10">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/")}
                className="flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground transition-colors mr-2"
                aria-label="Back to home"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-sm font-medium hidden sm:inline">Home</span>
              </button>
              <div className="hidden sm:block w-px h-8 bg-primary-foreground/20" />
              <img
                src={cityLogo}
                alt="City of Butuan Official Seal"
                className="h-10 lg:h-12 rounded-full"
                width={48}
                height={48}
              />
              <div className="hidden sm:block w-px h-8 bg-primary-foreground/20" />
              <img
                src={butuanOnLogo}
                alt="Butuan ON"
                className="h-7 lg:h-9 hidden sm:block"
                width={120}
                height={36}
              />
            </div>

            <button
              onClick={handleNewConversation}
              className="flex items-center gap-2 bg-cta-gradient text-primary-foreground px-4 lg:px-6 py-2.5 rounded-lg text-sm font-semibold shadow-lg hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Conversation</span>
            </button>
          </div>
        </div>
      </header>

      {/* Chat area */}
      <main className="flex-1 flex flex-col relative z-10 min-h-0">
        {messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center max-w-lg space-y-6" style={{ animation: "fade-in-up 0.8s ease-out forwards" }}>
              <div className="w-20 h-20 rounded-2xl glass-surface flex items-center justify-center mx-auto">
                <ButuanLogoMark className="w-14 h-14" />
              </div>
              <div className="space-y-3">
                <p className="text-cyan text-xs font-semibold tracking-widest uppercase">
                  speaks.AI Public Service
                </p>
                <h2 className="text-3xl md:text-4xl font-heading font-extrabold text-primary-foreground">
                  How can I help you?
                </h2>
                <p className="text-primary-foreground/70 text-base leading-relaxed">
                  Ask me about Butuan City ordinances, resolutions, executive orders, memoranda, or any local issuance.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <div className="container mx-auto max-w-3xl px-4 py-8 space-y-5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
                  style={{ animation: "fade-in-up 0.4s ease-out forwards" }}
                >
                  {msg.role === "assistant" && (
                    <div className="w-9 h-9 rounded-full glass-surface flex items-center justify-center flex-shrink-0 mt-1">
                      <ButuanLogoMark className="w-7 h-7" />
                    </div>
                  )}
                  <div
                    className={`break-words rounded-2xl px-4 sm:px-5 py-3.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "max-w-[78%] whitespace-pre-wrap bg-cta-gradient text-primary-foreground rounded-tr-sm shadow-lg"
                        : "min-w-0 flex-1 glass-surface text-primary-foreground rounded-tl-sm shadow-card"
                    }`}
                  >
                    {msg.role === "assistant"
                      ? msg.id === streamingMessageIdRef.current
                        ? (
                          <p className="text-sm leading-7 text-primary-foreground/95 whitespace-pre-wrap">
                            {msg.content}
                            <span className="inline-block w-[0.5em] h-[1.2em] bg-cyan align-middle ml-[0.05em] animate-[typing-cursor_1s_step-end_infinite]" />
                          </p>
                        )
                        : <AssistantMessageContent content={msg.content} />
                      : msg.content}
                  </div>
                </div>
              ))}
              {isSending && !streamingMessageIdRef.current && (
                <div className="flex gap-3" style={{ animation: "fade-in-up 0.4s ease-out forwards" }}>
                  <div className="w-9 h-9 rounded-full glass-surface flex items-center justify-center flex-shrink-0 mt-1">
                    <ButuanLogoMark className="w-7 h-7" />
                  </div>
                  <div className="glass-surface text-primary-foreground rounded-2xl rounded-tl-sm px-5 py-3.5 text-sm leading-relaxed">
                    Searching Butuan City issuances...
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </div>
        )}

        {/* Input */}
        <div className="shrink-0 bg-navy/80 backdrop-blur-md border-t border-primary-foreground/10">
          <div className="container mx-auto max-w-3xl px-4 py-4">
            <div className="glass-surface rounded-2xl p-1">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-3 bg-primary-foreground/5 rounded-xl px-4 py-3"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about a city ordinance, executive order, or local issuance..."
                  maxLength={MAX_QUESTION_LENGTH}
                  disabled={isSending}
                  className="flex-1 bg-transparent text-primary-foreground text-base sm:text-sm placeholder:text-primary-foreground/40 outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isSending}
                  className="w-10 h-10 rounded-xl bg-cta-gradient text-primary-foreground flex items-center justify-center shadow-lg hover:opacity-90 transition-opacity disabled:opacity-40"
                  aria-label="Send"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
            <p className="text-center text-xs text-primary-foreground/50 mt-2">
              Speaks.AI can make mistakes. Check important information.
            </p>
            <div className="mt-2 flex items-center justify-center gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary-foreground/45">
                Powered by
              </p>
              <div className="flex items-center gap-4">
                <img
                  src={dostAstiLogo}
                  alt="DOST-ASTI logo"
                  className="h-auto w-16 object-contain sm:w-20"
                  width={80}
                  height={40}
                  loading="lazy"
                />
                <img
                  src={itanongLogo}
                  alt="iTANONG logo"
                  className="h-auto w-24 object-contain sm:w-28"
                  width={112}
                  height={33}
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Conversation;

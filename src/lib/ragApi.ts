export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  answer: string;
  citations: string[];
  recommended_queries: string[];
  model: string;
}

export interface StreamCallbacks {
  onThinking?: (status: string) => void;
  onToken?: (token: string) => void;
}

interface ChatRequest {
  question: string;
  history: ChatTurn[];
}

const primaryUrl = (import.meta.env.VITE_RAG_API_BASE_URL?.trim() ?? "").replace(/\/$/, "");
const fallbackUrl = (import.meta.env.VITE_RAG_API_FALLBACK_URL?.trim() ?? "").replace(/\/$/, "");
const apiKey = (import.meta.env.VITE_RAG_API_KEY?.trim() ?? "");

const ITANONG_SESSION_KEY = "itanong_session_id";

function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (apiKey) {
    headers["X-API-Key"] = apiKey;
  }
  return headers;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object" && "detail" in payload) {
    const detail = (payload as { detail?: unknown }).detail;
    if (typeof detail === "string" && detail.trim()) {
      return detail;
    }
  }
  return fallback;
}

function isNetworkError(err: unknown): boolean {
  return err instanceof TypeError && err.message === "Failed to fetch";
}

function isItanongUrl(url: string): boolean {
  return url.includes("itanong");
}

// ---------------------------------------------------------------------------
// Standard JSON API client
// ---------------------------------------------------------------------------

async function fetchJsonApi(url: string, request: ChatRequest, signal?: AbortSignal): Promise<ChatResponse> {
  const response = await fetch(`${url}/api/chat`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(request),
    signal,
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(payload, "The ordinance assistant API could not process the request."));
  }

  const data = payload as Partial<ChatResponse>;
  if (!data.answer || typeof data.answer !== "string") {
    throw new Error("The ordinance assistant API returned an invalid response.");
  }

  return {
    answer: data.answer,
    citations: Array.isArray(data.citations) ? data.citations : [],
    recommended_queries: Array.isArray(data.recommended_queries) ? data.recommended_queries : [],
    model: typeof data.model === "string" ? data.model : "unknown",
  };
}

// ---------------------------------------------------------------------------
// itanong session helpers
// ---------------------------------------------------------------------------

function loadItanongSessionId(): string {
  try {
    return localStorage.getItem(ITANONG_SESSION_KEY) ?? "";
  } catch {
    return "";
  }
}

function saveItanongSessionId(id: string): void {
  try {
    localStorage.setItem(ITANONG_SESSION_KEY, id);
  } catch {
    // localStorage unavailable — session is per-tab
  }
}

async function createItanongSession(baseUrl: string): Promise<string> {
  const res = await fetch(`${baseUrl}/api/session`, { method: "POST" });
  if (!res.ok) {
    throw new Error("Failed to create chat session.");
  }
  const data = await res.json();
  const id: string = data.session_id;
  if (!id) {
    throw new Error("Session creation returned no ID.");
  }
  saveItanongSessionId(id);
  return id;
}

// ---------------------------------------------------------------------------
// SSE parsing (batch — extracts final answer from full response text)
// ---------------------------------------------------------------------------

async function parseSSEDataEvents(text: string): Promise<string> {
  const lines = text.split("\n");
  let answer = "";

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim() === "event: TeamRunCompleted") {
      const nextLine = lines[i + 1]?.trim();
      if (nextLine?.startsWith("data: ")) {
        try {
          const payload = JSON.parse(nextLine.slice(6));
          if (payload.content && typeof payload.content === "string") {
            answer = payload.content;
          }
        } catch {
          // malformed JSON line, skip
        }
      }
    }
  }

  return answer;
}

// ---------------------------------------------------------------------------
// Live SSE streaming via ReadableStream
// ---------------------------------------------------------------------------

async function parseSSEStreamLive(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  signal: AbortSignal,
  callbacks: StreamCallbacks,
): Promise<string> {
  const decoder = new TextDecoder();
  let buffer = "";
  let currentEvent = "";
  let finalContent = "";
  let accumulatedContent = "";

  const abortHandler = () => reader.cancel();
  signal.addEventListener("abort", abortHandler, { once: true });

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const rawLine of lines) {
        const line = rawLine.trim();

        if (line.startsWith("event: ")) {
          currentEvent = line.slice(7);
          continue;
        }

        if (!line.startsWith("data: ")) continue;

        const payloadStr = line.slice(6);
        let payload: Record<string, unknown> | null = null;
        try {
          payload = JSON.parse(payloadStr);
        } catch {
          continue;
        }

        if (!payload) continue;

        if (currentEvent === "TeamRunStarted") {
          callbacks.onThinking?.("Analyzing your question...");
        } else if (currentEvent === "TeamRunPaused") {
          callbacks.onThinking?.("Searching Butuan City issuances...");
        } else if (currentEvent === "TeamToolCallCompleted") {
          callbacks.onThinking?.("Reading documents...");
        } else if (currentEvent === "TeamRunContent") {
          const token = typeof payload.content === "string" ? payload.content : "";
          if (token) {
            accumulatedContent += token;
            callbacks.onToken?.(token);
          }
        } else if (payload.event === "TeamRunCompleted" && typeof payload.content === "string") {
          finalContent = payload.content;
        }

        currentEvent = "";
      }
    }
  } finally {
    signal.removeEventListener("abort", abortHandler);
    try { reader.releaseLock(); } catch { /* already released */ }
  }

  return finalContent || accumulatedContent;
}

// ---------------------------------------------------------------------------
// Citation parsing
// ---------------------------------------------------------------------------

function parseCitations(answer: string): { body: string; citations: string[] } {
  const sourcesHeader = "**Sources:**";
  const idx = answer.indexOf(sourcesHeader);
  if (idx === -1) {
    return { body: answer, citations: [] };
  }

  const body = answer.slice(0, idx).trim();
  const sourcesBlock = answer.slice(idx + sourcesHeader.length);

  const citations: string[] = [];
  for (const raw of sourcesBlock.split(/\n- /)) {
    const cleaned = raw.replace(/^- /, "").trim();
    if (cleaned) {
      citations.push(cleaned);
    }
  }

  return { body, citations };
}

// ---------------------------------------------------------------------------
// itanong — batch fetch (non-streaming, for fallback / sendChatMessage)
// ---------------------------------------------------------------------------

async function fetchItanongApi(url: string, request: ChatRequest, signal?: AbortSignal): Promise<ChatResponse> {
  let sessionId = loadItanongSessionId();

  const doChatRequest = async (sid: string): Promise<string> => {
    const formBody = new URLSearchParams({ message: request.question, session_id: sid });
    const res = await fetch(`${url}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formBody.toString(),
      signal,
    });

    if (!res.ok) {
      throw new Error("The ordinance assistant API could not process the request.");
    }

    const raw = await res.text();
    return parseSSEDataEvents(raw);
  };

  if (sessionId) {
    try {
      const sseContent = await doChatRequest(sessionId);
      if (sseContent) {
        const { body, citations } = parseCitations(sseContent);
        return { answer: body, citations, recommended_queries: [], model: "itanong" };
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") throw err;
    }
  }

  sessionId = await createItanongSession(url);
  const sseContent = await doChatRequest(sessionId);

  if (!sseContent) {
    throw new Error("The ordinance assistant API returned an invalid response.");
  }

  const { body, citations } = parseCitations(sseContent);
  return { answer: body, citations, recommended_queries: [], model: "itanong" };
}

// ---------------------------------------------------------------------------
// itanong — streaming fetch (for streamChatMessage)
// ---------------------------------------------------------------------------

async function fetchItanongStream(
  url: string,
  request: ChatRequest,
  callbacks: StreamCallbacks,
  signal?: AbortSignal,
): Promise<ChatResponse> {
  let sessionId = loadItanongSessionId();

  const doStreamRequest = async (sid: string): Promise<string> => {
    const formBody = new URLSearchParams({ message: request.question, session_id: sid });
    const res = await fetch(`${url}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formBody.toString(),
      signal,
    });

    if (!res.ok) {
      throw new Error("The ordinance assistant API could not process the request.");
    }

    const reader = res.body?.getReader();
    if (!reader) {
      // Fallback — no streaming body available
      const raw = await res.text();
      return parseSSEDataEvents(raw);
    }

    return parseSSEStreamLive(reader, signal ?? new AbortController().signal, callbacks);
  };

  // Try with cached session first
  if (sessionId) {
    try {
      const content = await doStreamRequest(sessionId);
      if (content) {
        const { body, citations } = parseCitations(content);
        return { answer: body, citations, recommended_queries: [], model: "itanong" };
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") throw err;
    }
  }

  // Fresh session
  sessionId = await createItanongSession(url);
  const content = await doStreamRequest(sessionId);

  if (!content) {
    throw new Error("The ordinance assistant API returned an invalid response.");
  }

  const { body, citations } = parseCitations(content);
  return { answer: body, citations, recommended_queries: [], model: "itanong" };
}

// ---------------------------------------------------------------------------
// SSE streaming for non-itanong backend (/api/chat/stream)
// ---------------------------------------------------------------------------

async function fetchRagStream(
  url: string,
  request: ChatRequest,
  callbacks: StreamCallbacks,
  signal?: AbortSignal,
): Promise<ChatResponse> {
  const response = await fetch(`${url}/api/chat/stream`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(request),
    signal,
  });

  if (!response.ok) {
    let payload: unknown = null;
    try { payload = await response.json(); } catch { payload = null; }
    throw new Error(getErrorMessage(payload, "The ordinance assistant API could not process the request."));
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("Streaming not supported by the browser.");
  }

  const decoder = new TextDecoder();
  let buffer = "";
  let fullAnswer = "";
  let citations: string[] = [];
  let recommendedQueries: string[] = [];
  let model = "unknown";

  const abortHandler = () => reader.cancel();
  if (signal) signal.addEventListener("abort", abortHandler, { once: true });

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      let currentEvent = "";
      for (const line of lines) {
        if (line.startsWith("event: ")) {
          currentEvent = line.slice(7).trim();
          continue;
        }
        if (!line.startsWith("data: ")) continue;

        const dataStr = line.slice(6);
        let data: Record<string, unknown> | null = null;
        try { data = JSON.parse(dataStr); } catch { continue; }
        if (!data) continue;

        if (currentEvent === "thinking") {
          callbacks.onThinking?.(data.status as string);
        } else if (currentEvent === "token") {
          const token = (data.token as string) ?? "";
          fullAnswer += token;
          callbacks.onToken?.(token);
        } else if (currentEvent === "error") {
          throw new Error((data.detail as string) ?? "Stream error");
        } else if (currentEvent === "done") {
          citations = Array.isArray(data.citations) ? data.citations as string[] : [];
          recommendedQueries = Array.isArray(data.recommended_queries) ? data.recommended_queries as string[] : [];
          model = typeof data.model === "string" ? data.model : "unknown";
        }

        currentEvent = "";
      }
    }
  } finally {
    if (signal) signal.removeEventListener("abort", abortHandler);
    try { reader.releaseLock(); } catch { /* already released */ }
  }

  if (!fullAnswer) {
    throw new Error("The ordinance assistant API returned an empty response.");
  }

  return { answer: fullAnswer, citations, recommended_queries: recommendedQueries, model };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function sendChatMessage(
  request: ChatRequest,
  signal?: AbortSignal,
): Promise<ChatResponse> {
  if (primaryUrl) {
    try {
      if (isItanongUrl(primaryUrl)) {
        return await fetchItanongApi(primaryUrl, request, signal);
      }
      return await fetchJsonApi(primaryUrl, request, signal);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") throw err;
      if (!fallbackUrl || !isNetworkError(err)) throw err;
      console.warn("Primary API unreachable, falling back.");
    }
  }

  if (fallbackUrl) {
    if (isItanongUrl(fallbackUrl)) {
      return fetchItanongApi(fallbackUrl, request, signal);
    }
    return fetchJsonApi(fallbackUrl, request, signal);
  }

  return fetchJsonApi("", request, signal);
}

export async function streamChatMessage(
  request: ChatRequest,
  signal?: AbortSignal,
  callbacks?: StreamCallbacks,
): Promise<ChatResponse> {
  const cbs = callbacks ?? {};

  // ---- primary ----
  if (primaryUrl) {
    try {
      if (isItanongUrl(primaryUrl)) {
        return await fetchItanongStream(primaryUrl, request, cbs, signal);
      }
      return await fetchRagStream(primaryUrl, request, cbs, signal);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") throw err;
      if (!fallbackUrl || !isNetworkError(err)) throw err;
      console.warn("Primary API unreachable, falling back.");
    }
  }

  // ---- fallback ----
  if (fallbackUrl) {
    if (isItanongUrl(fallbackUrl)) {
      return fetchItanongStream(fallbackUrl, request, cbs, signal);
    }
    return await fetchRagStream(fallbackUrl, request, cbs, signal);
  }

  // ---- no URLs set → relative path (Vite proxy) ----
  return await fetchRagStream("", request, cbs, signal);
}

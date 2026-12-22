export type Health = {
  status: string;
  services: Record<string, "available" | "unavailable">;
};

export type Model = {
  id: string;
  name: string;
  type: string;
  engine: string;
  capabilities: string[];
  status: string;
};

export type Job = {
  job_id: string;
  status: string;
  created_at: string;
  result?: Record<string, unknown>;
  error?: string;
};

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL as string | undefined
)?.replace(/\/$/, "") ?? "";

const apiHeaders = (json = false): HeadersInit => ({
  "ngrok-skip-browser-warning": "true",
  ...(json ? { "Content-Type": "application/json" } : {}),
});

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path}`;
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(apiUrl(path), { headers: apiHeaders() });
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json() as Promise<T>;
}

export const api = {
  health: () => getJson<Health>("/api/v1/health"),
  providers: () => getJson<{ data: unknown[] }>("/api/v1/providers"),
  models: () => getJson<{ data: Model[] }>("/api/v1/models"),
  jobs: () => getJson<{ data: Job[] }>("/api/v1/jobs"),
  getJob: (jobId: string) => getJson<Job>(`/api/v1/jobs/${jobId}`),
  chat: (body: object) =>
    fetch(apiUrl("/api/v1/chat/completions"), {
      method: "POST",
      headers: apiHeaders(true),
      body: JSON.stringify(body),
    }).then((response) => {
      if (!response.ok) throw new Error("Chat request failed");
      return response.json();
    }),
  streamChat: async (body: object, onChunk: (content: string) => void) => {
    const response = await fetch(apiUrl("/api/v1/chat/completions"), {
      method: "POST",
      headers: apiHeaders(true),
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error("Chat request failed");
    if (!response.body) throw new Error("Streaming is not supported by this response");

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";
      for (const event of events) {
        for (const line of event.split("\n")) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);
          if (data === "[DONE]") return;
          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (typeof content === "string" && content) onChunk(content);
          } catch {
            // Ignore malformed stream events instead of failing the whole response.
          }
        }
      }
    }
  },
  createImage: (body: object) =>
    fetch(apiUrl("/api/v1/images/generations"), {
      method: "POST",
      headers: apiHeaders(true),
      body: JSON.stringify(body),
    }).then((response) => response.json()),
  createVideo: (body: object) =>
    fetch(apiUrl("/api/v1/videos/generations"), {
      method: "POST",
      headers: apiHeaders(true),
      body: JSON.stringify(body),
    }).then((response) => response.json()),
};

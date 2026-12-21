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

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL as string | undefined
)?.replace(/\/$/, "") ?? "";

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path}`;
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(apiUrl(path));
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
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((response) => {
      if (!response.ok) throw new Error("Chat request failed");
      return response.json();
    }),
  createImage: (body: object) =>
    fetch(apiUrl("/api/v1/images/generations"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((response) => response.json()),
  createVideo: (body: object) =>
    fetch(apiUrl("/api/v1/videos/generations"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((response) => response.json()),
};

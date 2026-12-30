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
  started_at?: string | null;
  completed_at?: string | null;
  job_type?: string | null;
  progress?: number | null;
  stage?: string | null;
  estimated_seconds?: number | null;
  eta_seconds?: number | null;
  result?: Record<string, unknown>;
  error?: string;
};

export type QueueStatus = {
  active_count: number;
  total_queued: number;
  position: number | null;
  job_status: string | null;
  avg_duration_seconds: number;
  estimated_wait_seconds: number | null;
};

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL as string | undefined
)?.replace(/\/$/, "") ?? "";

const apiHeaders = (json = false): HeadersInit => {
  const token =
    localStorage.getItem("giva_access_token") || sessionStorage.getItem("giva_access_token");
  return {
    "ngrok-skip-browser-warning": "true",
    ...(json ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export function apiUrl(path: string): string {
  const full = /^https?:\/\//i.test(path) ? path : `${API_BASE_URL}${path}`;
  if (/\/(?:images|videos)\/output\//.test(full)) {
    const token =
      localStorage.getItem("giva_access_token") || sessionStorage.getItem("giva_access_token");
    if (token && !/[?&]token=/.test(full)) {
      const sep = full.includes("?") ? "&" : "?";
      return `${full}${sep}token=${encodeURIComponent(token)}`;
    }
  }
  return full;
}

const inFlightGets = new Map<string, Promise<unknown>>();
let refreshPromise: Promise<string | null> | null = null;

function getStoredRefreshToken(): string | null {
  return (
    localStorage.getItem("giva_refresh_token") || sessionStorage.getItem("giva_refresh_token")
  );
}

function storeTokens(accessToken: string, refreshToken?: string) {
  const target = localStorage.getItem("giva_refresh_token") ? localStorage : sessionStorage;
  target.setItem("giva_access_token", accessToken);
  if (refreshToken) target.setItem("giva_refresh_token", refreshToken);
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return null;

  refreshPromise = fetch(apiUrl("/api/v1/auth/refresh"), {
    method: "POST",
    headers: {
      "ngrok-skip-browser-warning": "true",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })
    .then(async (response) => {
      if (!response.ok) return null;
      const data = (await response.json().catch(() => ({}))) as {
        access_token?: string;
        refresh_token?: string;
      };
      if (!data.access_token) return null;
      storeTokens(data.access_token, data.refresh_token);
      return data.access_token;
    })
    .catch(() => null)
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

function clearStoredAuth() {
  for (const key of ["giva_access_token", "giva_refresh_token", "giva_user"]) {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  }
  window.dispatchEvent(new Event("giva-auth-change"));
}

async function fetchWithRefresh(url: string, init: RequestInit): Promise<Response> {
  const response = await fetch(url, init);
  if (response.status !== 401 && response.status !== 403) return response;

  const nextToken = await refreshAccessToken();
  if (!nextToken) {
    if (response.status === 401) {
      clearStoredAuth();
      if (window.location.pathname !== "/login" && window.location.pathname !== "/signup") {
        window.location.replace("/login");
      }
    }
    return response;
  }

  const retryHeaders = new Headers(init.headers);
  retryHeaders.set("Authorization", `Bearer ${nextToken}`);
  return fetch(url, { ...init, headers: retryHeaders });
}

async function getJson<T>(path: string): Promise<T> {
  const url = apiUrl(path);
  const existing = inFlightGets.get(url);
  if (existing) return existing as Promise<T>;

  const request = fetchWithRefresh(url, { headers: apiHeaders() })
    .then((response) => {
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      return response.json() as Promise<T>;
    })
    .finally(() => {
      inFlightGets.delete(url);
    });

  inFlightGets.set(url, request);
  return request;
}

export const api = {
  health: () => getJson<Health>("/api/v1/health"),
  providers: () => getJson<{ data: unknown[] }>("/api/v1/providers"),
  models: () => getJson<{ data: Model[] }>("/api/v1/models"),
  jobs: () => getJson<{ data: Job[] }>("/api/v1/jobs"),
  getJob: (jobId: string) => getJson<Job>(`/api/v1/jobs/${jobId}`),
  getQueueStatus: (jobId?: string) =>
    getJson<QueueStatus>(
      jobId
        ? `/api/v1/db/queue?job_id=${encodeURIComponent(jobId)}`
        : "/api/v1/db/queue",
    ),
  deleteJob: (jobId: string) =>
    fetch(apiUrl(`/api/v1/jobs/${jobId}`), {
      method: "DELETE",
      headers: apiHeaders(),
    }).then((response) => {
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      return response.json() as Promise<{ deleted: boolean; job_id: string; files_removed: number }>;
    }),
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
  editImage: (formData: FormData) =>
    fetch(apiUrl("/api/v1/images/edits"), {
      method: "POST",
      headers: apiHeaders(false),
      body: formData,
    }).then((response) => response.json()),
  createVideo: (body: object) =>
    fetch(apiUrl("/api/v1/videos/generations"), {
      method: "POST",
      headers: apiHeaders(true),
      body: JSON.stringify(body),
    }).then((response) => response.json()),
  createVideoFromReference: (formData: FormData) =>
    fetch(apiUrl("/api/v1/videos/reference"), {
      method: "POST",
      headers: apiHeaders(false),
      body: formData,
    }).then((response) => response.json()),
  auth: {
    signup: (body: { name?: string; email: string; password: string }) =>
      postAuthJson<AuthResponse>("/api/v1/auth/signup", body),
    login: (body: { email: string; password: string }) =>
      postAuthJson<AuthResponse>("/api/v1/auth/login", body),
    refresh: (refresh_token: string) =>
      postAuthJson<AuthResponse>("/api/v1/auth/refresh", { refresh_token }),
    recover: (email: string) =>
      postAuthJson<{ ok?: boolean }>("/api/v1/auth/recover", { email }),
    me: (accessToken: string) =>
      fetchWithRefresh(apiUrl("/api/v1/auth/me"), {
        headers: {
          ...apiHeaders(),
          Authorization: `Bearer ${accessToken}`,
        },
      }).then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.detail || `Request failed: ${response.status}`);
        }
        return data;
      }),
    logout: (accessToken: string) =>
      fetch(apiUrl("/api/v1/auth/logout"), {
        method: "POST",
        headers: {
          ...apiHeaders(),
          Authorization: `Bearer ${accessToken}`,
        },
      }).then(async (response) => {
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.detail || `Request failed: ${response.status}`);
        }
        return response.json().catch(() => ({ ok: true }));
      }),
    deleteAccount: (accessToken: string) =>
      fetch(apiUrl("/api/v1/auth/me"), {
        method: "DELETE",
        headers: {
          ...apiHeaders(),
          Authorization: `Bearer ${accessToken}`,
        },
      }).then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.detail || `Request failed: ${response.status}`);
        }
        return data as { deleted: boolean };
      }),
  },
  db: {
    getProfile: () => dbRequest("GET", "/api/v1/db/profile"),
    updateProfile: (body: { full_name?: string; avatar_url?: string }) =>
      dbRequest("PATCH", "/api/v1/db/profile", body),
    getSettings: () => dbRequest("GET", "/api/v1/db/settings"),
    saveSettings: (body: {
      default_chat_model?: string;
      default_image_model?: string;
      default_video_model?: string;
      preferences?: Record<string, unknown>;
    }) => dbRequest("PUT", "/api/v1/db/settings", body),
    listApiKeys: () => dbRequest("GET", "/api/v1/db/api-keys"),
    createApiKey: (name: string) => dbRequest("POST", "/api/v1/db/api-keys", { name }),
    deleteApiKey: (id: string) => dbRequest("DELETE", `/api/v1/db/api-keys/${id}`),
    listConversations: () => dbRequest("GET", "/api/v1/db/conversations"),
    createConversation: (body: { title?: string; model?: string }) =>
      dbRequest("POST", "/api/v1/db/conversations", body),
    deleteConversation: (id: string) => dbRequest("DELETE", `/api/v1/db/conversations/${id}`),
    listMessages: (conversationId: string) =>
      dbRequest("GET", `/api/v1/db/conversations/${conversationId}/messages`),
    createMessage: (conversationId: string, body: { role: string; content: string }) =>
      dbRequest("POST", `/api/v1/db/conversations/${conversationId}/messages`, body),
    listJobs: (limit = 50) => dbRequest("GET", `/api/v1/db/jobs?limit=${limit}`),
    createJob: (body: Record<string, unknown>) => dbRequest("POST", "/api/v1/db/jobs", body),
    updateJob: (jobId: string, body: Record<string, unknown>) =>
      dbRequest("PATCH", `/api/v1/db/jobs/${jobId}`, body),
    listUsage: (limit = 100) => dbRequest("GET", `/api/v1/db/usage?limit=${limit}`),
    recordUsage: (body: {
      event_type: string;
      model?: string;
      tokens_in?: number;
      tokens_out?: number;
    }) => dbRequest("POST", "/api/v1/db/usage", body),
  },
};

function getStoredAccessToken(): string | null {
  return (
    localStorage.getItem("giva_access_token") || sessionStorage.getItem("giva_access_token")
  );
}

async function dbRequest<T = any>(
  method: string,
  path: string,
  body?: object
): Promise<T> {
  const token = getStoredAccessToken();
  const response = await fetchWithRefresh(apiUrl(path), {
    method,
    headers: {
      ...apiHeaders(body !== undefined),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || `Request failed: ${response.status}`);
  }
  return data as T;
}

export type AuthResponse = {
  access_token?: string;
  refresh_token?: string;
  token_type?: string;
  expires_in?: number;
  user?: {
    id: string;
    email?: string;
    user_metadata?: { full_name?: string };
  };
};

async function postAuthJson<T>(path: string, body: object): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method: "POST",
    headers: apiHeaders(true),
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || `Authentication failed: ${response.status}`);
  }
  return data as T;
}

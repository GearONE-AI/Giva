import { FormEvent, useEffect, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { api } from "../api";

type Message = { role: "system" | "user" | "assistant"; content: string };

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modelNames, setModelNames] = useState<string[]>([]);
  const [model, setModel] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [systemPrompt, setSystemPrompt] = useState("");

  useEffect(() => {
    api.models()
      .then(({ data }) => {
        const names = data.filter((item) => item.engine === "ollama").map((item) => item.name);
        setModelNames(names);
        setModel((current) => current || names[0] || "");
      })
      .catch((reason) => {
        setError(reason instanceof Error ? reason.message : "Unable to load Ollama models");
      });
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!input.trim()) return;
    const prompt = input.trim();
    setMessages((current) => [...current, { role: "user", content: prompt }]);
    setInput("");
    setLoading(true);
    setError("");
    try {
      const requestMessages: Message[] = [];
      if (systemPrompt.trim()) {
        requestMessages.push({ role: "system", content: systemPrompt.trim() });
      }
      requestMessages.push(...messages, { role: "user", content: prompt });
      const response = await api.chat({
        model,
        messages: requestMessages,
        stream: false,
        temperature,
      });
      setMessages((current) => [
        ...current,
        { role: "assistant", content: response.choices?.[0]?.message?.content ?? "No response returned." },
      ]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Chat request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="chat-layout">
      <div className="chat-main panel">
        <div className="chat-stream">
          {messages.length === 0 ? (
            <div className="chat-welcome">
              <span><Sparkles size={22} /></span>
              <h2>How can I help you today?</h2>
              <p>Start a conversation with the configured Ollama model.</p>
            </div>
          ) : messages.map((message, index) => (
            <div className={`chat-message ${message.role}`} key={index}>
              <span className="message-avatar">{message.role === "user" ? "U" : "G"}</span>
              <p>{message.content}</p>
            </div>
          ))}
          {loading && <div className="typing">Thinking<span>.</span><span>.</span><span>.</span></div>}
          {error && <div className="form-error">{error}</div>}
        </div>
        <form className="chat-form" onSubmit={submit}>
          <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Message the model..." />
          <button type="submit" disabled={loading || !model || !input.trim()} aria-label="Send message"><Send size={18} /></button>
        </form>
      </div>
      <aside className="chat-options panel">
        <p className="eyebrow">Configuration</p>
        <h3>Chat settings</h3>
        <label>
          Model
          <select value={model} onChange={(event) => setModel(event.target.value)} disabled={modelNames.length === 0}>
            {modelNames.length === 0 && <option value="">No Ollama models found</option>}
            {modelNames.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <label>
          Temperature
          <div className="range-row">
            <input type="range" min="0" max="2" step="0.1" value={temperature} onChange={(event) => setTemperature(Number(event.target.value))} />
            <span>{temperature}</span>
          </div>
        </label>
        <label>
          System prompt
          <textarea value={systemPrompt} onChange={(event) => setSystemPrompt(event.target.value)} placeholder="You are a helpful assistant." />
        </label>
      </aside>
    </section>
  );
}

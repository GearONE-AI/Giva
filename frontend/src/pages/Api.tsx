import { Copy } from "lucide-react";

export default function ApiPage() {
  const copy = (text: string) => navigator.clipboard?.writeText(text);

  return (
    <section className="api-layout">
      <article className="panel">
        <p className="eyebrow">Base configuration</p>
        <h3>API access</h3>
        <div className="code-row"><code>http://127.0.0.1:8000/api/v1</code><button type="button" onClick={() => copy("http://127.0.0.1:8000/api/v1")}><Copy size={16} /></button></div>
        <p className="muted-copy">External access and API key authentication can be configured when the remote deployment is ready.</p>
      </article>
      <article className="panel">
        <p className="eyebrow">Resources</p>
        <h3>Endpoints</h3>
        <div className="endpoint-list">
          {["GET /health", "POST /chat/completions", "POST /images/generations", "POST /videos/generations", "GET /models", "GET /jobs"].map((endpoint) => (
            <div key={endpoint}><span>{endpoint.split(" ")[0]}</span><code>{endpoint.split(" ").slice(1).join(" ")}</code></div>
          ))}
        </div>
      </article>
    </section>
  );
}

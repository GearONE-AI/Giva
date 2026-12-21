import { useEffect, useState } from "react";
import { Cpu, Layers3, ListChecks, Zap } from "lucide-react";
import { api, type Health, type Job, type Model } from "../api";

export default function Dashboard() {
  const [health, setHealth] = useState<Health>();
  const [models, setModels] = useState<Model[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    Promise.all([api.health(), api.models(), api.jobs()]).then(([h, m, j]) => {
      setHealth(h);
      setModels(m.data);
      setJobs(j.data);
    }).catch(() => undefined);
  }, []);

  const cards = [
    { label: "GPU Status", value: "RTX 5070 Ti", detail: "Local inference", icon: Cpu, tone: "violet" },
    { label: "Registered Models", value: String(models.length), detail: "Across 2 engines", icon: Layers3, tone: "blue" },
    { label: "Active Jobs", value: String(jobs.filter((job) => job.status !== "COMPLETED").length), detail: "Queue monitored", icon: ListChecks, tone: "amber" },
  ];

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Inference workspace</h2>
        </div>
        <div className={`system-pill ${health?.status === "ok" ? "online" : ""}`}>
          <span />
          System {health?.status === "ok" ? "operational" : "offline"}
        </div>
      </section>

      <section className="metric-grid">
        {cards.map(({ label, value, detail, icon: Icon, tone }) => (
          <article className="metric-card" key={label}>
            <div className={`metric-icon ${tone}`}><Icon size={20} /></div>
            <div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="panel provider-panel">
          <div className="panel-heading"><div><p className="eyebrow">Infrastructure</p><h3>Inference providers</h3></div><Zap size={18} /></div>
          <div className="provider-list">
            {["ollama", "comfyui"].map((name) => (
              <div className="provider-row" key={name}>
                <span className={`provider-logo ${name}`}>{name === "ollama" ? "O" : "C"}</span>
                <div><strong>{name === "ollama" ? "Ollama" : "ComfyUI"}</strong><small>{name === "ollama" ? "127.0.0.1:11434" : "127.0.0.1:8188"}</small></div>
                <span className={`status-chip ${health?.services[name] === "available" ? "online" : "offline"}`}>
                  {health?.services[name] === "available" ? "Available" : "Unavailable"}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel activity-panel">
          <div className="panel-heading"><div><p className="eyebrow">Recent activity</p><h3>Generation jobs</h3></div></div>
          {jobs.length ? (
            <div className="activity-list">
              {jobs.slice(0, 5).map((job) => (
                <div className="activity-row" key={job.job_id}>
                  <span className="activity-dot" />
                  <div><strong>{job.job_id}</strong><small>{job.status}</small></div>
                  <time>{new Date(job.created_at).toLocaleTimeString()}</time>
                </div>
              ))}
            </div>
          ) : <div className="empty-state">No jobs yet. Start a generation to see activity.</div>}
        </article>
      </section>
    </>
  );
}

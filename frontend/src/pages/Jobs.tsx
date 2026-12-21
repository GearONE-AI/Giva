import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { api, type Job } from "../api";

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const load = () => api.jobs().then((response) => setJobs(response.data)).catch(() => undefined);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 5000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="panel table-panel">
      <div className="panel-heading">
        <div><p className="eyebrow">Execution</p><h3>Job queue</h3></div>
        <button className="secondary-button" type="button" onClick={load}><RefreshCw size={16} />Refresh</button>
      </div>
      {jobs.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Job ID</th><th>Status</th><th>Created</th><th>Output</th></tr></thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.job_id}>
                  <td><code>{job.job_id}</code></td>
                  <td><span className={`status-chip ${job.status === "COMPLETED" ? "online" : "queued"}`}>{job.status}</span></td>
                  <td>{new Date(job.created_at).toLocaleString()}</td>
                  <td>{job.result ? "Available" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div className="empty-table">No generation jobs have been created.</div>}
    </section>
  );
}

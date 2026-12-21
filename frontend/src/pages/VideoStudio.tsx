import { useEffect, useState } from "react";
import { Clapperboard, Clock, Download, Loader2, Play, Video } from "lucide-react";
import { api, apiUrl, type Job } from "../api";

function formatTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusClass(status?: string) {
  if (status === "COMPLETED") return "status-chip online";
  if (status === "FAILED") return "status-chip offline";
  return "status-chip queued";
}

function getStatusLabel(status?: string) {
  if (status === "COMPLETED") return "Completed";
  if (status === "FAILED") return "Failed";
  return "Processing";
}

export default function VideoStudio() {
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState("5");
  const [jobId, setJobId] = useState("");
  const [job, setJob] = useState<Job | null>(null);
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadRecentJobs() {
      try {
        const response = await api.jobs();
        const videoJobs = response.data.filter(
          (item) => item.status === "COMPLETED" && item.result?.kind === "video-generation",
        );
        if (cancelled) return;
        setRecentJobs(videoJobs);
        if (!jobId && videoJobs[0]) {
          setJobId(videoJobs[0].job_id);
          setJob(videoJobs[0]);
        }
      } catch {
        // The controls remain usable if history cannot be loaded.
      }
    }

    void loadRecentJobs();
    return () => {
      cancelled = true;
    };
  }, []);

  async function generate() {
    if (!prompt.trim()) return;
    const createdJob = await api.createVideo({
      model: "default",
      prompt,
      duration: Number(duration),
      width: 1280,
      height: 720,
    });
    setJobId(createdJob.job_id);
    setJob(createdJob);

    const pollJob = async () => {
      for (let attempt = 0; attempt < 900; attempt += 1) {
        await new Promise((resolve) => window.setTimeout(resolve, 2000));
        const status = await api.getJob(createdJob.job_id);
        setJob(status);
        if (status.status === "COMPLETED" || status.status === "FAILED") {
          if (status.status === "COMPLETED") {
            setRecentJobs((current) =>
              [status, ...current.filter((item) => item.job_id !== status.job_id)].slice(0, 8),
            );
          }
          return;
        }
      }
    };
    void pollJob();
  }

  const activeOutput =
    job?.status === "COMPLETED" && typeof job.result?.output === "string"
      ? apiUrl(job.result.output)
      : null;

  return (
    <section className="studio-layout">
      <aside className="studio-controls panel">
        <p className="eyebrow">ComfyUI Workflow</p>
        <h2>Generate video</h2>
        <label>
          Prompt
          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="A slow aerial camera move..."
          />
        </label>
        <div className="form-grid">
          <label>
            Duration
            <select value={duration} onChange={(event) => setDuration(event.target.value)}>
              <option value="5">5 seconds</option>
              <option value="10">10 seconds</option>
            </select>
          </label>
          <label>
            Resolution
            <select>
              <option>1280 × 720</option>
            </select>
          </label>
        </div>
        <button
          className="primary-button"
          type="button"
          onClick={generate}
          disabled={!prompt.trim()}
        >
          <Clapperboard size={18} />
          Generate video
        </button>
      </aside>

      <div className="video-studio-workspace">
        {jobId ? (
          <article className="panel video-featured-card">
            <div className="video-featured-header">
              <div>
                <p className="eyebrow">Active Preview</p>
                <h3>
                  {job?.status === "COMPLETED"
                    ? "Video ready"
                    : job?.status === "FAILED"
                      ? "Generation failed"
                      : "Video processing"}
                </h3>
              </div>
              <div className="video-featured-actions">
                <span className={getStatusClass(job?.status)}>
                  {getStatusLabel(job?.status)}
                </span>
                {activeOutput ? (
                  <a className="secondary-button" href={activeOutput} download>
                    <Download size={14} />
                    Download
                  </a>
                ) : null}
              </div>
            </div>

            {activeOutput ? (
              <div className="video-featured-player">
                <video
                  controls
                  playsInline
                  preload="metadata"
                  src={activeOutput}
                  className="video-preview-card"
                />
              </div>
            ) : job?.status === "FAILED" ? (
              <div className="video-featured-state failed">
                <Video size={32} />
                <p>{job.error || "Something went wrong while generating this video."}</p>
              </div>
            ) : (
              <div className="video-featured-state">
                <Loader2 size={32} className="spin-icon" />
                <p>Rendering your video. This may take a moment...</p>
              </div>
            )}

            <div className="video-featured-meta">
              <span>
                Job <code>{jobId}</code>
              </span>
              {job?.created_at ? (
                <span className="video-meta-time">
                  <Clock size={12} />
                  {formatTimestamp(job.created_at)}
                </span>
              ) : null}
            </div>
          </article>
        ) : (
          <div className="panel studio-canvas">
            <div className="canvas-empty">
              <Video size={38} />
              <h3>Video preview</h3>
              <p>Your generated video will appear here.</p>
            </div>
          </div>
        )}

        {recentJobs.length > 0 ? (
          <div className="video-library-section">
            <div className="video-library-header">
              <div>
                <p className="eyebrow">Library</p>
                <h3>Generated videos</h3>
              </div>
              <span className="video-count-badge">{recentJobs.length}</span>
            </div>

            <div className="video-cards-grid" aria-label="Recent generated videos">
              {recentJobs.map((recentJob) => {
                const isActive = recentJob.job_id === jobId;
                const output =
                  typeof recentJob.result?.output === "string"
                    ? recentJob.result.output
                    : null;

                return (
                  <button
                    type="button"
                    key={recentJob.job_id}
                    className={isActive ? "video-card active" : "video-card"}
                    onClick={() => {
                      setJobId(recentJob.job_id);
                      setJob(recentJob);
                    }}
                  >
                    <div className="video-card-thumb">
                      {output ? (
                        <video
                          src={output}
                          muted
                          playsInline
                          preload="metadata"
                          aria-hidden="true"
                        />
                      ) : (
                        <Video size={24} />
                      )}
                      <span className="video-card-play" aria-hidden="true">
                        <Play size={14} fill="currentColor" />
                      </span>
                    </div>
                    <div className="video-card-body">
                      <div className="video-card-title-row">
                        <strong title={recentJob.job_id}>
                          {recentJob.job_id.slice(0, 12)}
                        </strong>
                        <span className={getStatusClass(recentJob.status)}>
                          {getStatusLabel(recentJob.status)}
                        </span>
                      </div>
                      <span className="video-card-time">
                        <Clock size={11} />
                        {formatTimestamp(recentJob.created_at)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

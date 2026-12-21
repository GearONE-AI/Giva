import { useState } from "react";
import { ImagePlus, WandSparkles } from "lucide-react";
import { api } from "../api";

export default function ImageStudio() {
  const [prompt, setPrompt] = useState("");
  const [size, setSize] = useState("1024");
  const [jobId, setJobId] = useState("");
  const [loading, setLoading] = useState(false);

  async function generate() {
    if (!prompt.trim()) return;
    setLoading(true);
    const dimension = Number(size);
    const job = await api.createImage({
      model: "flux",
      prompt,
      width: dimension,
      height: dimension,
      seed: -1,
    });
    setJobId(job.job_id);
    setLoading(false);
  }

  return (
    <section className="studio-layout">
      <aside className="studio-controls panel">
        <p className="eyebrow">ComfyUI Workflow</p>
        <h2>Generate image</h2>
        <label>Prompt<textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="A cinematic landscape..." /></label>
        <label>Negative prompt<textarea placeholder="blurry, low quality" /></label>
        <div className="form-grid">
          <label>Width<select value={size} onChange={(event) => setSize(event.target.value)}><option value="1024">1024</option><option value="768">768</option><option value="512">512</option></select></label>
          <label>Model<select><option>FLUX</option></select></label>
        </div>
        <button className="primary-button" type="button" onClick={generate} disabled={loading || !prompt.trim()}>
          <WandSparkles size={18} />{loading ? "Queueing..." : "Generate"}
        </button>
      </aside>
      <div className="studio-canvas panel">
        {jobId ? (
          <div className="generation-result">
            <span className="success-icon"><ImagePlus size={24} /></span>
            <h3>Generation queued</h3>
            <p>Job <code>{jobId}</code></p>
          </div>
        ) : (
          <div className="canvas-empty"><ImagePlus size={38} /><h3>Your canvas is ready</h3><p>Describe an image to start a generation.</p></div>
        )}
      </div>
    </section>
  );
}

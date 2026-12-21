import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { api, type Model } from "../api";

export default function ModelsPage() {
  const [models, setModels] = useState<Model[]>([]);
  const load = () => api.models().then((response) => setModels(response.data)).catch(() => undefined);

  useEffect(() => { load(); }, []);

  return (
    <section className="panel table-panel">
      <div className="panel-heading">
        <div><p className="eyebrow">Registry</p><h3>Registered models</h3></div>
        <button className="secondary-button" type="button" onClick={load}><RefreshCw size={16} />Refresh</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Model</th><th>Type</th><th>Engine</th><th>Capabilities</th><th>Status</th></tr></thead>
          <tbody>
            {models.map((model) => (
              <tr key={model.id}>
                <td><strong>{model.name}</strong><small>{model.id}</small></td>
                <td><span className="type-chip">{model.type}</span></td>
                <td>{model.engine}</td>
                <td>{model.capabilities.join(", ")}</td>
                <td><span className="status-chip online">{model.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

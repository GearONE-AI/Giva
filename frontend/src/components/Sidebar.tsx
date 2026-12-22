import {
  Blocks,
  Bot,
  Gauge,
  Image,
  Layers3,
  MessageSquareText,
  Settings,
  Video,
  ListChecks,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const items = [
  { to: "/", label: "Dashboard", icon: Gauge },
  { to: "/chat", label: "AI Chat", icon: MessageSquareText },
  { to: "/images", label: "Image Studio", icon: Image },
  { to: "/videos", label: "Video Studio", icon: Video },
  { to: "/models", label: "Models", icon: Layers3 },
  { to: "/jobs", label: "Job Queue", icon: ListChecks },
  { to: "/api", label: "API Access", icon: Blocks },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <NavLink className="brand" to="/" aria-label="GearONE AI Gateway dashboard">
        <span className="brand-mark"><Bot size={20} /></span>
        <span>GearONE</span>
      </NavLink>
      <nav className="nav-list" aria-label="Main navigation">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === "/"} className="nav-item">
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <button className="settings-button" type="button" aria-label="Settings">
        <Settings size={18} />
        <span>Settings</span>
      </button>
    </aside>
  );
}

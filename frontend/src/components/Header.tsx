import { Bell, ChevronDown, Search } from "lucide-react";

type Props = { title: string };

export default function Header({ title }: Props) {
  return (
    <header className="topbar">
      <h1>{title}</h1>
      <div className="topbar-actions">
        <label className="search-box">
          <Search size={16} />
          <input aria-label="Search" placeholder="Search" />
          <kbd>⌘ K</kbd>
        </label>
        <button className="icon-button" type="button" aria-label="Notifications">
          <Bell size={18} />
          <span className="notification-dot" />
        </button>
        <button className="profile-button" type="button">
          <span className="avatar">U</span>
          <span className="profile-copy">
            <strong>Admin</strong>
            <small>Local workspace</small>
          </span>
          <ChevronDown size={15} />
        </button>
      </div>
    </header>
  );
}

import { Bell, Menu, Search } from 'lucide-react'
import '../styles/navbar.css'

function Navbar({
  searchQuery,
  onSearchChange,
  isSidebarOpen,
  onToggleSidebar,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
          aria-controls="app-sidebar"
          aria-expanded={isSidebarOpen}
        >
          <Menu size={18} />
        </button>

        <div className="topbar-search">
          <Search size={16} className="topbar-search-icon" aria-hidden="true" />
          <input
            type="search"
            className="topbar-search-input"
            placeholder="Search tasks, events, or ask AI..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Search workspace"
          />
          <span className="topbar-search-shortcut" aria-hidden="true">
            Ctrl K
          </span>
        </div>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="topbar-icon-btn"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={18} />
          <span className="topbar-notification-dot" aria-hidden="true" />
        </button>

        <button
          type="button"
          className="topbar-profile"
          aria-label="User profile"
        >
          <span className="topbar-avatar" aria-hidden="true">
            AM
          </span>
          <span className="topbar-profile-info">
            <span className="topbar-profile-name">Alex Morgan</span>
            <span className="topbar-profile-role">Pro Plan</span>
          </span>
        </button>
      </div>
    </header>
  )
}

export default Navbar

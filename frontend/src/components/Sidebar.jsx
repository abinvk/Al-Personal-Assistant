import {
  Calendar,
  CheckSquare,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Sparkles,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import '../styles/sidebar.css'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/ai-chat', label: 'AI Chat', icon: MessageSquare },
  { to: '/tasks', label: 'Task Manager', icon: CheckSquare },
  { to: '/notes', label: 'Notes', icon: FileText },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function Sidebar({ isOpen, onClose }) {
  return (
    <aside
      className={`sidebar${isOpen ? ' open' : ''}`}
      aria-label="Sidebar navigation"
    >
      <div className="sidebar-top">
        <div className="sidebar-brand-row">
          <NavLink to="/" className="sidebar-brand" onClick={onClose}>
            <span className="sidebar-brand-icon" aria-hidden="true">
              <Sparkles size={18} />
            </span>
            <span className="sidebar-brand-text">
              <span className="sidebar-brand-name">AssistantOS</span>
              <span className="sidebar-brand-subtitle">AI Workspace</span>
            </span>
          </NavLink>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div>
          <p className="sidebar-section-label">Workspace</p>
          <nav className="sidebar-nav" aria-label="Primary">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  isActive ? 'sidebar-link active' : 'sidebar-link'
                }
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-status">
          <span className="sidebar-status-dot" aria-hidden="true" />
          <span>Assistant Online</span>
        </div>
        <p className="sidebar-footer-desc">
          Context sync active across your tasks, notes, and schedule.
        </p>
      </div>
    </aside>
  )
}

export default Sidebar

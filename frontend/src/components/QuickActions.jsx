import { FilePlus2, Plus, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const QUICK_ACTIONS = [
  {
    id: 'create-task',
    label: 'Create Task',
    icon: Plus,
    to: '/tasks',
    variant: 'primary',
  },
  {
    id: 'add-note',
    label: 'Add Note',
    icon: FilePlus2,
    to: '/notes',
    variant: 'default',
  },
  {
    id: 'ask-ai',
    label: 'Ask AI',
    icon: Sparkles,
    to: '/ai-chat',
    variant: 'ai-accent',
  },
]

function QuickActions() {
  const navigate = useNavigate()

  return (
    <div className="quick-actions" role="group" aria-label="Quick actions">
      {QUICK_ACTIONS.map(({ id, label, icon: Icon, to, variant }) => (
        <button
          key={id}
          type="button"
          className={`quick-action-btn${variant !== 'default' ? ` ${variant}` : ''}`}
          onClick={() => navigate(to)}
        >
          <Icon size={16} aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  )
}

export default QuickActions

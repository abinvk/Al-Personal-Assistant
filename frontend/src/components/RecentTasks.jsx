import { ArrowUpRight, CheckCircle2, Circle } from 'lucide-react'
import { Link } from 'react-router-dom'

const PRIORITY_CLASS = {
  High: 'badge-priority-high',
  Medium: 'badge-priority-medium',
  Low: 'badge-priority-low',
}

const STATUS_CLASS = {
  Completed: 'badge-status-completed',
  'In Progress': 'badge-status-progress',
  Pending: 'badge-status-pending',
}

function RecentTasks({ tasks, onToggleTask }) {
  return (
    <section className="panel-card" aria-labelledby="recent-tasks-heading">
      <div className="panel-header">
        <div className="panel-title-group">
          <h2 id="recent-tasks-heading" className="panel-title">
            Recent Tasks
          </h2>
          <p className="panel-subtitle">
            Priority items and active deliverables
          </p>
        </div>

        <Link to="/tasks" className="panel-link">
          <span>View all</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>

      {tasks.length === 0 ? (
        <p className="empty-state">No tasks match your current search.</p>
      ) : (
        <div className="task-list">
          {tasks.map((task) => {
            const isCompleted = task.status === 'Completed'
            return (
              <article key={task.id} className="task-item">
                <div className="task-item-left">
                  <button
                    type="button"
                    className={`task-toggle-btn${isCompleted ? ' completed' : ''}`}
                    onClick={() => onToggleTask(task.id)}
                    aria-label={
                      isCompleted
                        ? `Mark "${task.title}" as pending`
                        : `Mark "${task.title}" as completed`
                    }
                  >
                    {isCompleted ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <Circle size={18} />
                    )}
                  </button>

                  <div className="task-content">
                    <span
                      className={`task-title${isCompleted ? ' completed' : ''}`}
                    >
                      {task.title}
                    </span>
                    <div className="task-meta">
                      <span className="task-category">{task.category}</span>
                      <span>{task.due}</span>
                    </div>
                  </div>
                </div>

                <div className="task-badges">
                  <span className={`badge ${PRIORITY_CLASS[task.priority]}`}>
                    {task.priority}
                  </span>
                  <span className={`badge ${STATUS_CLASS[task.status]}`}>
                    {task.status}
                  </span>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default RecentTasks

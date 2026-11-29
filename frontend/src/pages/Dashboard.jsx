import {
  CalendarClock,
  CheckCircle2,
  Clock,
  ListTodo,
} from 'lucide-react'
import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import RecentTasks from '../components/RecentTasks.jsx'
import StatCard from '../components/StatCard.jsx'
import UpcomingEvents from '../components/UpcomingEvents.jsx'
import WelcomeBanner from '../components/WelcomeBanner.jsx'
import '../styles/dashboard.css'
import { INITIAL_TASKS, UPCOMING_EVENTS } from './dashboardData.js'

function Dashboard() {
  const outletContext = useOutletContext()
  const searchQuery = (outletContext?.searchQuery ?? '').trim().toLowerCase()
  const [tasks, setTasks] = useState(INITIAL_TASKS)

  const handleToggleTask = (taskId) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id !== taskId) return task
        const nextCompleted = task.status !== 'Completed'
        return {
          ...task,
          status: nextCompleted ? 'Completed' : 'Pending',
        }
      })
    )
  }

  const completedCount = tasks.filter(
    (task) => task.status === 'Completed'
  ).length
  const totalCount = tasks.length
  const pendingCount = totalCount - completedCount
  const completionRate =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const filteredTasks = searchQuery
    ? tasks.filter(
        (task) =>
          task.title.toLowerCase().includes(searchQuery) ||
          task.category.toLowerCase().includes(searchQuery)
      )
    : tasks

  const filteredEvents = searchQuery
    ? UPCOMING_EVENTS.filter(
        (event) =>
          event.title.toLowerCase().includes(searchQuery) ||
          event.location.toLowerCase().includes(searchQuery)
      )
    : UPCOMING_EVENTS

  const stats = [
    {
      label: 'Total Tasks',
      value: totalCount,
      meta: 'Active workspace items',
      icon: ListTodo,
    },
    {
      label: 'Completed Tasks',
      value: completedCount,
      meta: `${completionRate}% completion rate`,
      icon: CheckCircle2,
    },
    {
      label: 'Pending Tasks',
      value: pendingCount,
      meta: 'Remaining on queue',
      icon: Clock,
    },
    {
      label: 'Upcoming Events',
      value: UPCOMING_EVENTS.length,
      meta: 'Next at 2:00 PM',
      icon: CalendarClock,
    },
  ]

  return (
    <div className="dashboard">
      <WelcomeBanner
        userName="Alex"
        pendingCount={pendingCount}
        upcomingCount={UPCOMING_EVENTS.length}
      />

      <section className="stats-grid" aria-label="Workspace statistics">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <div className="dashboard-panels">
        <RecentTasks tasks={filteredTasks} onToggleTask={handleToggleTask} />
        <UpcomingEvents events={filteredEvents} />
      </div>
    </div>
  )
}

export default Dashboard

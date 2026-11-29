import { useState } from 'react'
import QuickActions from './QuickActions.jsx'

function getGreeting(hour) {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function getDateSummary() {
  const now = new Date()
  return {
    greeting: getGreeting(now.getHours()),
    formattedDate: now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }),
  }
}

function WelcomeBanner({ userName, pendingCount, upcomingCount }) {
  const [{ greeting, formattedDate }] = useState(getDateSummary)

  return (
    <section className="welcome-banner" aria-labelledby="welcome-heading">
      <div className="welcome-copy">
        <span className="welcome-date">{formattedDate}</span>
        <h1 id="welcome-heading" className="welcome-title">
          {greeting}, {userName}
        </h1>
        <p className="welcome-subtitle">
          You have {pendingCount} pending tasks and {upcomingCount} upcoming
          events on your schedule today.
        </p>
      </div>

      <QuickActions />
    </section>
  )
}

export default WelcomeBanner

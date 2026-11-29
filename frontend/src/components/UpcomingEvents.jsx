import { ArrowUpRight, MapPin, Users, Video } from 'lucide-react'
import { Link } from 'react-router-dom'

function UpcomingEvents({ events }) {
  return (
    <section className="panel-card" aria-labelledby="upcoming-events-heading">
      <div className="panel-header">
        <div className="panel-title-group">
          <h2 id="upcoming-events-heading" className="panel-title">
            Upcoming Events
          </h2>
          <p className="panel-subtitle">Today&apos;s meetings and focus blocks</p>
        </div>

        <Link to="/calendar" className="panel-link">
          <span>Open calendar</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>

      {events.length === 0 ? (
        <p className="empty-state">No upcoming events match your search.</p>
      ) : (
        <div className="event-list">
          {events.map((event) => {
            const LocationIcon = event.isVirtual ? Video : MapPin
            return (
              <article key={event.id} className="event-item">
                <div className="event-time-box">
                  <span className="event-time">{event.time}</span>
                  <span className="event-duration">{event.duration}</span>
                </div>

                <div className="event-details">
                  <span className="event-title">{event.title}</span>
                  <div className="event-meta">
                    <span className="event-meta-item">
                      <LocationIcon size={13} aria-hidden="true" />
                      <span>{event.location}</span>
                    </span>
                    <span className="event-meta-item">
                      <Users size={13} aria-hidden="true" />
                      <span>{event.attendees} attendees</span>
                    </span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default UpcomingEvents

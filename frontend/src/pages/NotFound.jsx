import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import '../styles/not-found.css'

function NotFound() {
  return (
    <section className="not-found" aria-labelledby="not-found-heading">
      <div className="not-found-card">
        <span className="not-found-icon" aria-hidden="true">
          <Compass size={26} />
        </span>
        <span className="not-found-code">404 Error</span>
        <h1 id="not-found-heading" className="not-found-title">
          Page not found
        </h1>
        <p className="not-found-description">
          The page you are looking for does not exist or has been moved. Use the
          sidebar or return to your dashboard.
        </p>
        <Link to="/dashboard" className="not-found-btn">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    </section>
  )
}

export default NotFound

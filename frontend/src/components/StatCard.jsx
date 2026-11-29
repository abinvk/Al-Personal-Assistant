function StatCard({ label, value, meta, icon: Icon }) {
  return (
    <article className="stat-card">
      <div className="stat-card-header">
        <span className="stat-card-label">{label}</span>
        <span className="stat-card-icon" aria-hidden="true">
          <Icon size={18} />
        </span>
      </div>
      <div className="stat-card-body">
        <span className="stat-card-value">{value}</span>
        <span className="stat-card-meta">{meta}</span>
      </div>
    </article>
  )
}

export default StatCard

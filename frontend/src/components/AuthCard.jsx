export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="auth-wrap">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="d-flex flex-column gap-1">
          <h1 id="auth-title" className="h3 mb-0">
            {title}
          </h1>
          {subtitle && <p className="text-body-secondary mb-0">{subtitle}</p>}
        </div>
        {children}
        {footer && <div className="auth-footer">{footer}</div>}
      </section>
    </div>
  )
}

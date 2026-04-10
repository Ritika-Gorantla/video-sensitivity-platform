export const AuthShell = ({ title, subtitle, children, footer }) => (
  <div className="auth-layout">
    <div className="auth-card">
      <p className="eyebrow">Multi-tenant video workflow</p>
      <h1>{title}</h1>
      <p className="auth-subtitle">{subtitle}</p>
      {children}
      {footer ? <div className="auth-footer">{footer}</div> : null}
    </div>
  </div>
);


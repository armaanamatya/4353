import Logo from './Logo.jsx'

// Split auth layout: branded "arrival board" panel on the left, form on the right.
export default function AuthShell({ headline, sub, children }) {
  return (
    <div className="auth">
      <div className="auth__brand">
        {/* faint "shrinking queue" watermark, anchored bottom-left */}
        <svg className="auth__rail" viewBox="0 0 400 300" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
          <g fill="#F2A900">
            <rect x="0" y="70"  width="360" height="30" rx="15" opacity="0.05" />
            <rect x="0" y="120" width="290" height="30" rx="15" opacity="0.06" />
            <rect x="0" y="170" width="220" height="30" rx="15" opacity="0.08" />
            <rect x="0" y="220" width="150" height="30" rx="15" opacity="0.11" />
            <rect x="0" y="270" width="90"  height="30" rx="15" opacity="0.16" />
          </g>
        </svg>

        <div className="auth__brand-top"><Logo size={28} /></div>
        <div className="auth__brand-body">
          <div className="auth__tag">Smart queue management</div>
          <h1 className="auth__headline">{headline}</h1>
          <p className="auth__sub">{sub}</p>
        </div>
        <div className="auth__foot">Group 16 · Assignment 2 · Front-end demo</div>
      </div>

      <div className="auth__panel">
        <div className="auth__form-wrap">{children}</div>
      </div>
    </div>
  )
}

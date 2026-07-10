// QueueSmart wordmark + mark.
// The mark is a "line shrinking to the front" — three stacked bars that
// narrow toward a leading amber tick: a queue being served down.

export default function Logo({ size = 26, showText = true, tone = 'light' }) {
  const text = tone === 'light' ? '#fff' : 'var(--ink)'
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="3" y="6" width="26" height="5" rx="2.5" fill="currentColor" opacity="0.35" />
        <rect x="3" y="13.5" width="19" height="5" rx="2.5" fill="currentColor" opacity="0.6" />
        <rect x="3" y="21" width="12" height="5" rx="2.5" fill="#F2A900" />
      </svg>
      {showText && (
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: size * 0.66,
            letterSpacing: '-0.02em',
            color: text,
          }}
        >
          Queue<span style={{ color: '#F2A900' }}>Smart</span>
        </span>
      )}
    </span>
  )
}

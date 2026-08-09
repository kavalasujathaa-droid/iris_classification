/**
 * TopStatusBar — monospace HUD bar showing current scan status.
 * status: 'idle' | 'scanning' | 'result'
 */
export default function TopStatusBar({ status }) {
  const statusMap = {
    idle:     { text: 'STATUS// STANDBY',            color: 'var(--text-muted)' },
    scanning: { text: 'STATUS// ANALYZING SPECIMEN', color: 'var(--glow-cyan)' },
    result:   { text: 'STATUS// MATCH CONFIRMED',    color: 'var(--gold-confirm)' },
  };

  const { text, color } = statusMap[status] || statusMap.idle;

  return (
    <div style={{
      height: 48,
      borderBottom: '1px solid var(--border-cyan)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 20px',
      position: 'relative',
      zIndex: 10,
      background: 'rgba(5, 7, 10, 0.9)',
      backdropFilter: 'blur(8px)',
    }}>
      {/* Left: app identity */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Iris "eye" glyph */}
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <ellipse cx="10" cy="10" rx="9" ry="6" stroke="var(--glow-cyan)" strokeWidth="1" opacity="0.6"/>
          <circle cx="10" cy="10" r="3" stroke="var(--glow-cyan)" strokeWidth="1"/>
          <circle cx="10" cy="10" r="1" fill="var(--glow-cyan)" opacity="0.8"/>
          {/* radial tick marks */}
          {[0,45,90,135,180,225,270,315].map(deg => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 10 + 4.5 * Math.cos(rad);
            const y1 = 10 + 3   * Math.sin(rad);
            const x2 = 10 + 6   * Math.cos(rad);
            const y2 = 10 + 4   * Math.sin(rad);
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--glow-cyan)" strokeWidth="0.5" opacity="0.4"/>;
          })}
        </svg>
        <span style={{
          fontFamily: 'var(--font-hud)',
          fontSize: '0.8rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: 'var(--text-primary)',
        }}>
          IRIS PROTOCOL
        </span>
        <span style={{
          fontFamily: 'var(--font-hud)',
          fontSize: '0.6rem',
          letterSpacing: '0.1em',
          color: 'var(--text-muted)',
        }}>
          v2.1
        </span>
      </div>

      {/* Separator dots */}
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 3,
            height: 3,
            borderRadius: '50%',
            background: i === 0 ? 'var(--glow-cyan)' : 'var(--text-muted)',
            opacity: i === 0 ? (status === 'scanning' ? 1 : 0.4) : 0.2,
            transition: 'opacity 0.3s',
          }} />
        ))}
      </div>

      {/* Right: status */}
      <div style={{
        fontFamily: 'var(--font-hud)',
        fontSize: '0.65rem',
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color,
        transition: 'color 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
        textShadow: status === 'result'
          ? '0 0 8px rgba(212, 175, 55, 0.6)'
          : status === 'scanning'
          ? '0 0 8px rgba(0, 240, 255, 0.6)'
          : 'none',
      }}>
        {text}
      </div>
    </div>
  );
}

/**
 * ScanButton — glowing CTA with deliberate hover/active micro-states.
 * Never static. Has a pre-click pulse animation so it feels alive even idle.
 */
export default function ScanButton({ onScan, disabled }) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '14px 0',
      borderTop: '1px solid var(--border-cyan)',
      position: 'relative',
      background: 'rgba(5, 7, 10, 0.8)',
      backdropFilter: 'blur(8px)',
    }}>
      {/* Decorative bracket lines */}
      <div style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        width: 360,
        height: 52,
        pointerEvents: 'none',
      }}>
        {/* Left bracket */}
        <div style={{
          position: 'absolute',
          left: 0, top: 8, bottom: 8,
          width: 20,
          borderTop: '1px solid rgba(0,240,255,0.2)',
          borderLeft: '1px solid rgba(0,240,255,0.2)',
          borderBottom: '1px solid rgba(0,240,255,0.2)',
        }}/>
        {/* Right bracket */}
        <div style={{
          position: 'absolute',
          right: 0, top: 8, bottom: 8,
          width: 20,
          borderTop: '1px solid rgba(0,240,255,0.2)',
          borderRight: '1px solid rgba(0,240,255,0.2)',
          borderBottom: '1px solid rgba(0,240,255,0.2)',
        }}/>
      </div>

      <button
        className="scan-btn"
        onClick={onScan}
        disabled={disabled}
        id="scan-initiate-btn"
        aria-label="Initiate specimen scan"
      >
        <span style={{ marginRight: 12, opacity: 0.6 }}>⟩</span>
        {disabled ? 'ANALYZING...' : 'INITIATE SCAN'}
        <span style={{ marginLeft: 12, opacity: 0.6 }}>⟨</span>
      </button>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const BOOT_LINES = [
  'INITIALIZING IRIS PROTOCOL...',
  'CALIBRATING SENSORS...',
  'SPECIMEN BAY READY',
];

/**
 * Boot sequence — typed terminal lines, session-scoped (in-memory state).
 * Shows once per React session mount. Skippable after first line appears.
 */
export default function BootSequence({ onComplete }) {
  const [lines, setLines] = useState([]);
  const [currentLine, setCurrentLine] = useState('');
  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const skipRef = useRef(false);

  const skip = () => {
    skipRef.current = true;
    onComplete();
  };

  // Typing effect
  useEffect(() => {
    if (skipRef.current) return;
    if (lineIndex >= BOOT_LINES.length) {
      // All lines typed — pause then complete
      const t = setTimeout(() => {
        if (!skipRef.current) onComplete();
      }, 600);
      return () => clearTimeout(t);
    }

    const target = BOOT_LINES[lineIndex];

    if (charIndex < target.length) {
      const t = setTimeout(() => {
        setCurrentLine(prev => prev + target[charIndex]);
        setCharIndex(c => c + 1);
        if (lineIndex === 0 && charIndex === 3) setShowSkip(true);
      }, 38);
      return () => clearTimeout(t);
    } else {
      // Line complete — pause then move to next
      const t = setTimeout(() => {
        setLines(prev => [...prev, target]);
        setCurrentLine('');
        setCharIndex(0);
        setLineIndex(l => l + 1);
      }, lineIndex === BOOT_LINES.length - 1 ? 500 : 300);
      return () => clearTimeout(t);
    }
  }, [lineIndex, charIndex, onComplete]);

  return (
    <motion.div
      className="boot-terminal"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Top corner marks */}
      <div style={{ position: 'absolute', top: 24, left: 24, width: 20, height: 20, borderTop: '1px solid rgba(0,240,255,0.4)', borderLeft: '1px solid rgba(0,240,255,0.4)' }} />
      <div style={{ position: 'absolute', top: 24, right: 24, width: 20, height: 20, borderTop: '1px solid rgba(0,240,255,0.4)', borderRight: '1px solid rgba(0,240,255,0.4)' }} />
      <div style={{ position: 'absolute', bottom: 24, left: 24, width: 20, height: 20, borderBottom: '1px solid rgba(0,240,255,0.4)', borderLeft: '1px solid rgba(0,240,255,0.4)' }} />
      <div style={{ position: 'absolute', bottom: 24, right: 24, width: 20, height: 20, borderBottom: '1px solid rgba(0,240,255,0.4)', borderRight: '1px solid rgba(0,240,255,0.4)' }} />

      {/* IRIS logo mark */}
      <div style={{ marginBottom: 48, textAlign: 'center' }}>
        <div style={{ fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--text-muted)', fontFamily: 'var(--font-hud)', marginBottom: 8 }}>
          BIOMETRIC ANALYSIS SYSTEM
        </div>
        <div style={{ fontSize: 'clamp(2rem, 6vw, 3.5rem)', fontFamily: 'var(--font-hud)', letterSpacing: '0.2em', color: 'var(--glow-cyan)', textShadow: '0 0 24px rgba(0,240,255,0.5)' }}>
          IRIS
        </div>
        <div style={{ fontSize: '0.55rem', letterSpacing: '0.25em', color: 'var(--text-muted)', fontFamily: 'var(--font-hud)', marginTop: 4 }}>
          PROTOCOL v2.1
        </div>
      </div>

      {/* Terminal output */}
      <div style={{ minHeight: 80, textAlign: 'center' }}>
        {lines.map((line, i) => (
          <div key={i} className="terminal-line" style={{ opacity: 0.6 }}>
            <span style={{ color: 'var(--text-muted)', marginRight: 8 }}>›</span>
            {line}
          </div>
        ))}
        {lineIndex < BOOT_LINES.length && (
          <div className="terminal-line">
            <span style={{ color: 'var(--text-muted)', marginRight: 8 }}>›</span>
            {currentLine}
            <span style={{
              display: 'inline-block',
              width: '0.5em',
              height: '1em',
              background: 'var(--glow-cyan)',
              marginLeft: 2,
              verticalAlign: 'text-bottom',
              animation: 'idlePulse 0.8s ease-in-out infinite',
            }} />
          </div>
        )}
      </div>

      {/* Skip button */}
      <AnimatePresence>
        {showSkip && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={skip}
            style={{
              position: 'absolute',
              bottom: 40,
              right: 40,
              background: 'transparent',
              border: '1px solid rgba(107, 118, 133, 0.4)',
              borderRadius: 2,
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-hud)',
              fontSize: '0.6rem',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              padding: '8px 20px',
              cursor: 'pointer',
              transition: 'all 0.2s ease-out',
            }}
            onMouseEnter={e => {
              e.target.style.color = 'var(--text-primary)';
              e.target.style.borderColor = 'rgba(107, 118, 133, 0.8)';
            }}
            onMouseLeave={e => {
              e.target.style.color = 'var(--text-muted)';
              e.target.style.borderColor = 'rgba(107, 118, 133, 0.4)';
            }}
          >
            SKIP ›
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

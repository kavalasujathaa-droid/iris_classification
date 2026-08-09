import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { SPECIES_DOSSIER } from '../model/irisKNN.js';

export default function ResultCard({ species, confidence, onReset }) {
  const [shake, setShake] = useState(false);
  const [gaugeWidth, setGaugeWidth] = useState(0);
  const isLowConfidence = confidence < 0.6;
  const dossier = SPECIES_DOSSIER[species] || {};

  // Trigger shake + gauge on mount
  useEffect(() => {
    setShake(true);
    const t = setTimeout(() => setShake(false), 400);

    // Animate gauge width
    setGaugeWidth(0);
    const startTime = performance.now();
    const duration = 600;
    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setGaugeWidth(ease * confidence * 100);
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);

    return () => clearTimeout(t);
  }, [species, confidence]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        className={`hud-panel result-card-gold ${shake ? 'result-shake' : ''}`}
        style={{
          margin: '16px',
          padding: '20px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Gold flash shimmer on appear */}
        <motion.div
          initial={{ x: '-100%', opacity: 0.6 }}
          animate={{ x: '200%', opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          style={{
            position: 'absolute',
            top: 0, bottom: 0,
            width: '40%',
            background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.15), transparent)',
            pointerEvents: 'none',
          }}
        />

        {/* Header row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <div style={{
              fontFamily: 'var(--font-hud)',
              fontSize: '0.55rem',
              letterSpacing: '0.2em',
              color: 'var(--text-muted)',
              marginBottom: 4,
            }}>
              SPECIMEN IDENTIFICATION
            </div>
            <div style={{
              fontFamily: 'var(--font-hud)',
              fontSize: 'clamp(0.9rem, 2.5vw, 1.2rem)',
              letterSpacing: '0.16em',
              color: 'var(--gold-confirm)',
              textShadow: '0 0 12px rgba(212,175,55,0.5)',
            }}>
              {dossier.displayName || species?.toUpperCase()}
            </div>
            <div style={{
              fontFamily: 'var(--font-hud)',
              fontSize: '0.55rem',
              letterSpacing: '0.12em',
              color: 'var(--text-muted)',
              marginTop: 2,
            }}>
              {dossier.classification}
            </div>
          </div>

          {/* Confidence index */}
          <div style={{ textAlign: 'right' }}>
            <div style={{
              fontFamily: 'var(--font-hud)',
              fontSize: '0.5rem',
              letterSpacing: '0.15em',
              color: 'var(--text-muted)',
              marginBottom: 4,
            }}>
              CONFIDENCE_INDEX
            </div>
            <div style={{
              fontFamily: 'var(--font-hud)',
              fontSize: '1.4rem',
              letterSpacing: '0.05em',
              color: isLowConfidence ? 'var(--alert-red)' : 'var(--gold-confirm)',
              textShadow: isLowConfidence
                ? '0 0 8px rgba(255,77,77,0.5)'
                : '0 0 8px rgba(212,175,55,0.6)',
            }}>
              {Math.round(confidence * 100)}%
            </div>
          </div>
        </div>

        {/* Confidence bar */}
        <div style={{ marginBottom: 16 }}>
          <div style={{
            height: 2,
            background: 'rgba(107,118,133,0.2)',
            borderRadius: 1,
            overflow: 'hidden',
          }}>
            <div style={{
              height: '100%',
              width: `${gaugeWidth}%`,
              background: isLowConfidence
                ? 'var(--alert-red)'
                : 'linear-gradient(90deg, var(--gold-confirm), rgba(212,175,55,0.6))',
              boxShadow: isLowConfidence
                ? '0 0 8px rgba(255,77,77,0.5)'
                : '0 0 8px rgba(212,175,55,0.4)',
              transition: 'none',
            }} />
          </div>
          {/* Low confidence warning */}
          {isLowConfidence && (
            <div style={{
              fontFamily: 'var(--font-hud)',
              fontSize: '0.5rem',
              letterSpacing: '0.1em',
              color: 'var(--alert-red)',
              marginTop: 6,
              textShadow: '0 0 6px rgba(255,77,77,0.4)',
            }}>
              SIGNAL AMBIGUOUS — SPECIMEN NEAR CLASSIFICATION BOUNDARY
            </div>
          )}
        </div>

        {/* Dossier divider */}
        <div style={{
          height: 1,
          background: 'rgba(212,175,55,0.15)',
          marginBottom: 14,
        }} />

        {/* Dossier body text */}
        <p className="body-text" style={{ marginBottom: 12, lineHeight: 1.65 }}>
          {dossier.description}
        </p>

        {/* Threat classification */}
        <div style={{
          fontFamily: 'var(--font-hud)',
          fontSize: '0.5rem',
          letterSpacing: '0.14em',
          color: 'var(--text-muted)',
          marginBottom: 20,
        }}>
          {dossier.threat}
        </div>

        {/* Reset button */}
        <button
          onClick={onReset}
          className="result-reset-btn"
          aria-label="Scan next specimen"
        >
          SCAN NEXT SPECIMEN
        </button>
      </div>
    </motion.div>
  );
}

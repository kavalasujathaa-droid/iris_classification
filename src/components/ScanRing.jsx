import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SPECIES_NAMES = {
  setosa:     'IRIS SETOSA',
  versicolor: 'IRIS VERSICOLOR',
  virginica:  'IRIS VIRGINICA',
};

/**
 * ScanRing — THE signature element.
 *
 * scanState: 'idle' | 'scanning' | 'locked'
 *
 * idle:     slow cyan pulse, faint rings — near-imperceptible motion
 * scanning: ring accelerates, concentric rings sweep inward, particles converge
 * locked:   ring snaps gold + gold flash pulse + species types out + gauge fills
 */
export default function ScanRing({ scanState, species, confidence }) {
  const canvasRef     = useRef(null);
  const animRef       = useRef(null);
  const [typedText,     setTypedText]     = useState('');
  const [showGoldFlash, setShowGoldFlash] = useState(false);
  const [gaugeAngle,    setGaugeAngle]    = useState(0);

  // ─── Canvas animation loop ───────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const SIZE = canvas.width;   // 220
    const cx   = SIZE / 2;
    const cy   = SIZE / 2;

    let angle     = 0;
    let scanSpeed = 0;
    let particles = [];

    const initParticles = () => {
      particles = Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        const r = 65 + Math.random() * 30;
        return {
          x: cx + r * Math.cos(a),
          y: cy + r * Math.sin(a),
          progress: 0,
          speed: 0.018 + Math.random() * 0.025,
          a,
        };
      });
    };
    initParticles();

    const draw = () => {
      ctx.clearRect(0, 0, SIZE, SIZE);

      // ── IDLE ──────────────────────────────────────────────────────────────
      if (scanState === 'idle') {
        const pulse = 0.28 + 0.14 * Math.sin(angle * 0.5);
        angle += 0.01;

        // Outer faint rings (3 concentric)
        for (let i = 3; i >= 1; i--) {
          ctx.beginPath();
          ctx.arc(cx, cy, 90 + i * 16, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 240, 255, ${pulse * 0.06 * (4 - i)})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }

        // Main ring
        ctx.beginPath();
        ctx.arc(cx, cy, 90, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 240, 255, ${pulse})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // 8 tick marks
        for (let i = 0; i < 8; i++) {
          const a   = (i / 8) * Math.PI * 2;
          const r1  = 84;
          const r2  = 92;
          ctx.beginPath();
          ctx.moveTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a));
          ctx.lineTo(cx + r2 * Math.cos(a), cy + r2 * Math.sin(a));
          ctx.strokeStyle = `rgba(0, 240, 255, ${pulse * 0.5})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Center dot
        ctx.beginPath();
        ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 240, 255, ${pulse * 0.9})`;
        ctx.fill();

      // ── SCANNING ──────────────────────────────────────────────────────────
      } else if (scanState === 'scanning') {
        scanSpeed = Math.min(scanSpeed + 0.005, 0.16);
        angle += scanSpeed;

        // Sweeping arc — bright leading edge
        ctx.beginPath();
        ctx.arc(cx, cy, 90, angle, angle + Math.PI * 1.1);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.95)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Trailing fade arcs (4 layers)
        for (let i = 1; i <= 5; i++) {
          ctx.beginPath();
          ctx.arc(cx, cy, 90, angle - i * 0.12, angle - (i - 1) * 0.12 + Math.PI * 1.1);
          ctx.strokeStyle = `rgba(0, 240, 255, ${Math.max(0, 0.14 - i * 0.025)})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Concentric violet rings sweeping inward — phase synced to angle
        for (let i = 0; i < 3; i++) {
          const phase = (angle * 25 + i * 12) % 36;
          const r = 115 - phase;
          if (r > 58 && r < 115) {
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(177, 78, 255, ${0.08 - i * 0.02})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Particles converging to centre
        particles.forEach((p, i) => {
          p.progress = Math.min(p.progress + p.speed, 1);
          const ease = 1 - Math.pow(1 - p.progress, 3); // cubic ease-out
          const px   = p.x + (cx - p.x) * ease;
          const py   = p.y + (cy - p.y) * ease;
          // Fade in then out
          const alpha = p.progress < 0.7 ? (p.progress / 0.7) * 0.8 : ((1 - p.progress) / 0.3) * 0.8;
          ctx.beginPath();
          ctx.arc(px, py, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 240, 255, ${alpha})`;
          ctx.fill();

          // Reset particle when it reaches centre
          if (p.progress >= 1) {
            const a = (i / 24) * Math.PI * 2 + angle * 0.3;
            const r = 65 + Math.random() * 30;
            p.x = cx + r * Math.cos(a);
            p.y = cy + r * Math.sin(a);
            p.progress = 0;
          }
        });

        // Base ring — dim background
        ctx.beginPath();
        ctx.arc(cx, cy, 90, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.18)';
        ctx.lineWidth = 1;
        ctx.stroke();

      // ── LOCKED ────────────────────────────────────────────────────────────
      } else if (scanState === 'locked') {
        // Full gold ring
        ctx.shadowColor = 'rgba(212, 175, 55, 0.55)';
        ctx.shadowBlur  = 18;
        ctx.beginPath();
        ctx.arc(cx, cy, 90, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.9)';
        ctx.lineWidth   = 2;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // 4 quadrant bracket "locks" — thicker arcs at 0°, 90°, 180°, 270°
        [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach(a => {
          ctx.beginPath();
          ctx.arc(cx, cy, 90, a - 0.28, a + 0.28);
          ctx.strokeStyle = 'rgba(212, 175, 55, 1)';
          ctx.lineWidth   = 4;
          ctx.stroke();
        });

        // Inner echo rings
        [76, 62].forEach((r, i) => {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(212, 175, 55, ${0.07 - i * 0.02})`;
          ctx.lineWidth   = 1;
          ctx.stroke();
        });

        // 32 precision tick marks
        for (let i = 0; i < 32; i++) {
          const a      = (i / 32) * Math.PI * 2;
          const isMain = i % 8 === 0;
          const r1     = isMain ? 80 : 84;
          const r2     = 94;
          ctx.beginPath();
          ctx.moveTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a));
          ctx.lineTo(cx + r2 * Math.cos(a), cy + r2 * Math.sin(a));
          ctx.strokeStyle = `rgba(212, 175, 55, ${isMain ? 0.75 : 0.22})`;
          ctx.lineWidth   = isMain ? 1.5 : 0.5;
          ctx.stroke();
        }

        // Cross-hair
        ctx.beginPath();
        ctx.moveTo(cx - 12, cy); ctx.lineTo(cx + 12, cy);
        ctx.moveTo(cx, cy - 12); ctx.lineTo(cx, cy + 12);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
        ctx.lineWidth   = 1;
        ctx.stroke();

        // Static locked — cancel the loop
        cancelAnimationFrame(animRef.current);
        return;
      }

      animRef.current = requestAnimationFrame(draw);
    };

    cancelAnimationFrame(animRef.current);
    scanSpeed = 0;
    if (scanState !== 'locked') initParticles();
    animRef.current = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(animRef.current);
  }, [scanState]);

  // ─── When locked: gold flash + letter-by-letter typeout + gauge fill ─────
  useEffect(() => {
    if (scanState !== 'locked' || !species) return;

    setTypedText('');
    setGaugeAngle(0);
    setShowGoldFlash(true);

    const flashOff = setTimeout(() => setShowGoldFlash(false), 700);

    // Typeout — 65ms per character
    const name = SPECIES_NAMES[species] || species.toUpperCase();
    let i = 0;
    const typeTimer = setInterval(() => {
      i++;
      setTypedText(name.slice(0, i));
      if (i >= name.length) clearInterval(typeTimer);
    }, 65);

    // Radial gauge fill — eased over 550ms, delayed 200ms after flash
    const targetAngle  = confidence * 360;
    const startTime    = performance.now();
    const gaugeDuration = 550;

    const fillGauge = (now) => {
      const t    = Math.min((now - startTime) / gaugeDuration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setGaugeAngle(ease * targetAngle);
      if (t < 1) requestAnimationFrame(fillGauge);
    };
    const gaugeStart = setTimeout(() => requestAnimationFrame(fillGauge), 200);

    return () => {
      clearTimeout(flashOff);
      clearTimeout(gaugeStart);
      clearInterval(typeTimer);
    };
  }, [scanState, species, confidence]);

  // ─── Reset on non-locked ─────────────────────────────────────────────────
  useEffect(() => {
    if (scanState !== 'locked') {
      setTypedText('');
      setGaugeAngle(0);
      setShowGoldFlash(false);
    }
  }, [scanState]);

  // ─── Derived: circumference for gauge stroke-dasharray ───────────────────
  const GAUGE_R    = 28;
  const GAUGE_CIRC = 2 * Math.PI * GAUGE_R;
  const dashLength = (gaugeAngle / 360) * GAUGE_CIRC;

  const canvasSize = 220;
  const fullName   = species ? (SPECIES_NAMES[species] || '') : '';

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
      minHeight: 320,
      position: 'relative',
      padding: '40px 16px 24px',
    }}>
      {/* ── Panel header ── */}
      <div style={{
        position: 'absolute',
        top: 14,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontFamily: 'var(--font-hud)',
        fontSize: '0.52rem',
        letterSpacing: '0.22em',
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        opacity: 0.6,
      }}>
        BIOMETRIC SCAN MODULE
      </div>

      {/* ── Canvas ring ── */}
      <div style={{ position: 'relative', width: canvasSize, height: canvasSize }}>
        <canvas
          ref={canvasRef}
          width={canvasSize}
          height={canvasSize}
          style={{ display: 'block' }}
          aria-label={`Scan ring — ${scanState}`}
          role="img"
        />

        {/* Gold flash radial burst */}
        <AnimatePresence>
          {showGoldFlash && (
            <motion.div
              key="goldflash"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: [0, 0.9, 0.5, 0], scale: [0.8, 1.1, 1.05, 1.2] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, times: [0, 0.2, 0.55, 1], ease: 'easeOut' }}
              style={{
                position: 'absolute',
                inset: -28,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(212,175,55,0.45) 0%, rgba(212,175,55,0.12) 45%, transparent 70%)',
                pointerEvents: 'none',
              }}
            />
          )}
        </AnimatePresence>

        {/* ── Text overlay inside canvas ── */}
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          gap: 8,
        }}>
          {/* IDLE */}
          {scanState === 'idle' && (
            <div style={{
              fontFamily: 'var(--font-hud)',
              fontSize: '0.48rem',
              letterSpacing: '0.14em',
              color: 'var(--text-muted)',
              textAlign: 'center',
              opacity: 0.45,
              lineHeight: 1.8,
            }}>
              AWAITING<br />SPECIMEN
            </div>
          )}

          {/* SCANNING */}
          {scanState === 'scanning' && (
            <motion.div
              animate={{ opacity: [0.4, 0.9, 0.4] }}
              transition={{ repeat: Infinity, duration: 0.7, ease: 'easeInOut' }}
              style={{
                fontFamily: 'var(--font-hud)',
                fontSize: '0.5rem',
                letterSpacing: '0.16em',
                color: 'var(--glow-cyan)',
                textShadow: '0 0 8px rgba(0,240,255,0.6)',
                textAlign: 'center',
              }}
            >
              SCANNING...
            </motion.div>
          )}

          {/* LOCKED — species typeout */}
          {scanState === 'locked' && (
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              {/* Species name */}
              <div style={{
                fontFamily: 'var(--font-hud)',
                fontSize: '0.52rem',
                letterSpacing: '0.2em',
                color: 'var(--gold-confirm)',
                textShadow: '0 0 10px rgba(212,175,55,0.75)',
                lineHeight: 1.5,
                maxWidth: 110,
                wordBreak: 'break-word',
                minHeight: '2em',
              }}>
                {typedText}
                {/* Blinking cursor while typing */}
                {typedText.length < fullName.length && (
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ repeat: Infinity, duration: 0.5 }}
                    style={{
                      display: 'inline-block',
                      width: '0.4em',
                      height: '1em',
                      background: 'var(--gold-confirm)',
                      verticalAlign: 'text-bottom',
                      marginLeft: 2,
                    }}
                  />
                )}
              </div>

              {/* Radial confidence gauge — SVG arc */}
              <svg width={72} height={72} viewBox="0 0 72 72" aria-hidden="true">
                {/* Track */}
                <circle cx="36" cy="36" r={GAUGE_R} fill="none"
                  stroke="rgba(212,175,55,0.12)" strokeWidth="3.5" />
                {/* Animated fill */}
                <circle cx="36" cy="36" r={GAUGE_R} fill="none"
                  stroke="var(--gold-confirm)"
                  strokeWidth="3.5"
                  strokeDasharray={`${dashLength} ${GAUGE_CIRC}`}
                  strokeLinecap="butt"
                  transform="rotate(-90 36 36)"
                  style={{ filter: 'drop-shadow(0 0 5px rgba(212,175,55,0.65))' }}
                />
                {/* Confidence % text */}
                <text
                  x="36" y="40"
                  textAnchor="middle"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="10"
                  fontWeight="600"
                  fill="var(--gold-confirm)"
                  letterSpacing="0"
                >
                  {Math.round(confidence * 100)}%
                </text>
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* ── State label below ring ── */}
      <div style={{
        marginTop: 20,
        fontFamily: 'var(--font-hud)',
        fontSize: '0.52rem',
        letterSpacing: '0.22em',
        color: scanState === 'locked'   ? 'var(--gold-confirm)'
             : scanState === 'scanning' ? 'var(--glow-cyan)'
             : 'var(--text-muted)',
        textTransform: 'uppercase',
        transition: 'color 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
        textShadow: scanState === 'locked'
          ? '0 0 10px rgba(212,175,55,0.55)'
          : scanState === 'scanning'
          ? '0 0 6px rgba(0,240,255,0.4)'
          : 'none',
      }}>
        {scanState === 'idle'     && '◯  STANDBY'}
        {scanState === 'scanning' && '◉  SCANNING'}
        {scanState === 'locked'   && '⬛  MATCH CONFIRMED'}
      </div>
    </div>
  );
}

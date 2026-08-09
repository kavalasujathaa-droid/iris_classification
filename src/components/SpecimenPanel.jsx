import { useState, useRef, useCallback } from 'react';

const SLIDER_CONFIG = [
  { key: 'sepalLength', label: 'SPECIMEN.SEPAL_LENGTH', min: 4.0, max: 8.0, step: 0.1, unit: 'cm' },
  { key: 'sepalWidth',  label: 'SPECIMEN.SEPAL_WIDTH',  min: 2.0, max: 4.5, step: 0.1, unit: 'cm' },
  { key: 'petalLength', label: 'SPECIMEN.PETAL_LENGTH', min: 1.0, max: 7.0, step: 0.1, unit: 'cm' },
  { key: 'petalWidth',  label: 'SPECIMEN.PETAL_WIDTH',  min: 0.1, max: 2.5, step: 0.1, unit: 'cm' },
];

function SliderControl({ config, value, onChange }) {
  const { key, label, min, max, step, unit } = config;
  const [ripples, setRipples] = useState([]);
  const rippleId = useRef(0);

  const pct = ((value - min) / (max - min)) * 100;

  const handleChange = useCallback((e) => {
    const newVal = parseFloat(e.target.value);
    onChange(key, newVal);

    // Trigger ripple
    const id = rippleId.current++;
    setRipples(prev => [...prev, id]);
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r !== id));
    }, 450);
  }, [key, onChange]);

  return (
    <div style={{ marginBottom: 20 }}>
      {/* Label row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
        <label
          htmlFor={`slider-${key}`}
          style={{
            fontFamily: 'var(--font-hud)',
            fontSize: '0.6rem',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
          }}
        >
          {label}
        </label>
        <span style={{
          fontFamily: 'var(--font-hud)',
          fontSize: '0.72rem',
          letterSpacing: '0.06em',
          color: 'var(--glow-cyan)',
          textShadow: '0 0 8px rgba(0, 240, 255, 0.4)',
          minWidth: 48,
          textAlign: 'right',
        }}>
          {value.toFixed(1)} {unit}
        </span>
      </div>

      {/* Slider + ripple container */}
      <div style={{ position: 'relative', height: 20, display: 'flex', alignItems: 'center' }}>
        <input
          id={`slider-${key}`}
          type="range"
          className="iris-slider"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleChange}
          style={{
            '--slider-pct': `${pct}%`,
          }}
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
        />
        {/* Ripple bursts */}
        {ripples.map(id => (
          <div key={id} className="ripple" style={{ left: `${pct}%`, transform: 'translate(-50%, -50%)' }} />
        ))}
      </div>

      {/* Min/max ticks */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ fontFamily: 'var(--font-hud)', fontSize: '0.5rem', color: 'var(--text-muted)', opacity: 0.5 }}>
          {min.toFixed(1)}
        </span>
        <span style={{ fontFamily: 'var(--font-hud)', fontSize: '0.5rem', color: 'var(--text-muted)', opacity: 0.5 }}>
          {max.toFixed(1)}
        </span>
      </div>
    </div>
  );
}

export default function SpecimenPanel({ sliders, onChange }) {
  return (
    <div
      className="hud-panel"
      style={{
        padding: '20px 18px',
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        borderRight: 'none',
        borderBottom: 'none',
        borderTop: 'none',
        borderLeft: 'none',
        borderRadius: 0,
        overflowY: 'auto',
      }}
    >
      {/* Panel header */}
      <div style={{ marginBottom: 24, paddingBottom: 12, borderBottom: '1px solid rgba(0,240,255,0.12)' }}>
        <div style={{
          fontFamily: 'var(--font-hud)',
          fontSize: '0.6rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: 'var(--glow-cyan)',
          marginBottom: 4,
        }}>
          SPECIMEN INPUT
        </div>
        <div style={{
          fontFamily: 'var(--font-hud)',
          fontSize: '0.5rem',
          letterSpacing: '0.1em',
          color: 'var(--text-muted)',
        }}>
          MORPHOLOGICAL DATA ENTRY
        </div>
      </div>

      {/* Sliders */}
      {SLIDER_CONFIG.map(cfg => (
        <SliderControl
          key={cfg.key}
          config={cfg}
          value={sliders[cfg.key]}
          onChange={onChange}
        />
      ))}

      {/* Footer note */}
      <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid rgba(0,240,255,0.08)' }}>
        <div style={{
          fontFamily: 'var(--font-hud)',
          fontSize: '0.5rem',
          letterSpacing: '0.1em',
          color: 'var(--text-muted)',
          opacity: 0.5,
        }}>
          SYS// SENSOR ARRAY ACTIVE
        </div>
      </div>
    </div>
  );
}

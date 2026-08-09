import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Tooltip, ZAxis,
} from 'recharts';
import { SCATTER_DATA } from '../model/irisKNN.js';
import { useMemo } from 'react';

const SPECIES_COLORS = {
  setosa:     '#00F0FF',
  versicolor: '#B14EFF',
  virginica:  '#4EFFB0',
};

const SPECIES_DISPLAY = {
  setosa:     'SETOSA',
  versicolor: 'VERSICOLOR',
  virginica:  'VIRGINICA',
};

// Pre-bucket data by species
const SPECIES_BUCKETS = {
  setosa:     SCATTER_DATA.filter(d => d.species === 'setosa'),
  versicolor: SCATTER_DATA.filter(d => d.species === 'versicolor'),
  virginica:  SCATTER_DATA.filter(d => d.species === 'virginica'),
};

function CustomDot({ cx, cy, species }) {
  const color = SPECIES_COLORS[species] || '#fff';
  return (
    <g>
      <circle cx={cx} cy={cy} r={3} fill={color} opacity={0.7} />
      <circle cx={cx} cy={cy} r={5} fill={color} opacity={0.08} />
    </g>
  );
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div style={{
      background: 'rgba(5,7,10,0.95)',
      border: '1px solid rgba(0,240,255,0.25)',
      borderRadius: 2,
      padding: '8px 12px',
      fontFamily: 'var(--font-hud)',
      fontSize: '0.55rem',
      letterSpacing: '0.1em',
      color: 'var(--text-primary)',
    }}>
      <div style={{ color: SPECIES_COLORS[d.species], marginBottom: 4 }}>
        {SPECIES_DISPLAY[d.species]}
      </div>
      <div>PETAL_L: {d.x}</div>
      <div>PETAL_W: {d.y}</div>
    </div>
  );
}

export default function ClusterMap({ liveInput }) {
  const livePoint = useMemo(() => [{
    x: liveInput.petalLength,
    y: liveInput.petalWidth,
    species: 'live',
  }], [liveInput.petalLength, liveInput.petalWidth]);

  return (
    <div
      className="hud-panel"
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '1px solid var(--border-cyan)',
        borderBottom: 'none',
        borderTop: 'none',
        borderRight: 'none',
        borderRadius: 0,
        padding: '20px 12px 12px',
        minHeight: 0,
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: 12, paddingBottom: 10, borderBottom: '1px solid rgba(0,240,255,0.12)' }}>
        <div style={{
          fontFamily: 'var(--font-hud)',
          fontSize: '0.6rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: 'var(--glow-cyan)',
          marginBottom: 2,
        }}>
          CLUSTER MAP
        </div>
        <div style={{
          fontFamily: 'var(--font-hud)',
          fontSize: '0.5rem',
          letterSpacing: '0.1em',
          color: 'var(--text-muted)',
        }}>
          PETAL_L × PETAL_W • n=150
        </div>
      </div>

      {/* Scatter chart */}
      <div style={{ flex: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 4, right: 8, bottom: 4, left: -10 }}>
            <CartesianGrid
              strokeDasharray="2 4"
              stroke="rgba(0, 240, 255, 0.06)"
              strokeWidth={1}
            />
            <XAxis
              dataKey="x"
              type="number"
              domain={[0.8, 7.2]}
              tick={{ fontFamily: 'var(--font-hud)', fontSize: 8, fill: 'var(--text-muted)', letterSpacing: '0.05em' }}
              tickLine={{ stroke: 'rgba(0,240,255,0.15)' }}
              axisLine={{ stroke: 'rgba(0,240,255,0.15)' }}
              label={{ value: 'PETAL_L', position: 'insideBottom', offset: -2, fontFamily: 'var(--font-hud)', fontSize: 7, fill: 'var(--text-muted)' }}
            />
            <YAxis
              dataKey="y"
              type="number"
              domain={[-0.1, 2.6]}
              tick={{ fontFamily: 'var(--font-hud)', fontSize: 8, fill: 'var(--text-muted)', letterSpacing: '0.05em' }}
              tickLine={{ stroke: 'rgba(0,240,255,0.15)' }}
              axisLine={{ stroke: 'rgba(0,240,255,0.15)' }}
              label={{ value: 'PETAL_W', angle: -90, position: 'insideLeft', offset: 12, fontFamily: 'var(--font-hud)', fontSize: 7, fill: 'var(--text-muted)' }}
            />
            <ZAxis range={[20, 20]} />
            <Tooltip content={<CustomTooltip />} />

            {/* Dataset clusters */}
            <Scatter
              data={SPECIES_BUCKETS.setosa}
              fill={SPECIES_COLORS.setosa}
              opacity={0.65}
              shape={<CustomDot species="setosa" />}
              name="SETOSA"
            />
            <Scatter
              data={SPECIES_BUCKETS.versicolor}
              fill={SPECIES_COLORS.versicolor}
              opacity={0.65}
              shape={<CustomDot species="versicolor" />}
              name="VERSICOLOR"
            />
            <Scatter
              data={SPECIES_BUCKETS.virginica}
              fill={SPECIES_COLORS.virginica}
              opacity={0.65}
              shape={<CustomDot species="virginica" />}
              name="VIRGINICA"
            />

            {/* Live input marker — CSS transition on SVG transform for smooth 250ms ease-out movement */}
            <Scatter
              data={livePoint}
              shape={(props) => {
                const { cx, cy } = props;
                return (
                  <g
                    style={{
                      transform: `translate(${cx}px, ${cy}px)`,
                      transition: 'transform 250ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    {/* Outer glow rings at (0,0) */}
                    <circle cx={0} cy={0} r={11} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={1} />
                    <circle cx={0} cy={0} r={7}  fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={1.5} />
                    {/* Cross-hair */}
                    <line x1={-7} y1={0} x2={7}  y2={0} stroke="#fff" strokeWidth={1} opacity={0.75} />
                    <line x1={0}  y1={-7} x2={0} y2={7} stroke="#fff" strokeWidth={1} opacity={0.75} />
                    {/* Center dot */}
                    <circle cx={0} cy={0} r={2.5} fill="#fff" opacity={0.95} />
                  </g>
                );
              }}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div style={{
        marginTop: 8,
        display: 'flex',
        gap: 12,
        justifyContent: 'center',
        paddingTop: 8,
        borderTop: '1px solid rgba(0,240,255,0.08)',
      }}>
        {Object.entries(SPECIES_DISPLAY).map(([key, label]) => (
          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: SPECIES_COLORS[key],
              boxShadow: `0 0 4px ${SPECIES_COLORS[key]}`,
            }} />
            <span style={{
              fontFamily: 'var(--font-hud)',
              fontSize: '0.48rem',
              letterSpacing: '0.1em',
              color: 'var(--text-muted)',
            }}>
              {label}
            </span>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            background: '#fff', border: '1px solid rgba(255,255,255,0.5)',
          }} />
          <span style={{
            fontFamily: 'var(--font-hud)',
            fontSize: '0.48rem',
            letterSpacing: '0.1em',
            color: 'var(--text-muted)',
          }}>
            SPECIMEN
          </span>
        </div>
      </div>
    </div>
  );
}

import { useState, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import './index.css';

import BootSequence   from './components/BootSequence.jsx';
import TopStatusBar   from './components/TopStatusBar.jsx';
import SpecimenPanel  from './components/SpecimenPanel.jsx';
import ScanRing       from './components/ScanRing.jsx';
import ClusterMap     from './components/ClusterMap.jsx';
import ScanButton     from './components/ScanButton.jsx';
import ResultCard     from './components/ResultCard.jsx';
import { classifyIris } from './model/irisKNN.js';

const DEFAULT_SLIDERS = {
  sepalLength: 5.4,
  sepalWidth:  3.2,
  petalLength: 1.4,
  petalWidth:  0.2,
};

export default function App() {
  // Session-scoped: show boot once per React mount (in-memory, not localStorage)
  const [bootDone, setBootDone]   = useState(false);
  const [sliders, setSliders]     = useState(DEFAULT_SLIDERS);
  const [scanState, setScanState] = useState('idle'); // 'idle' | 'scanning' | 'result'
  const [result, setResult]       = useState(null);
  const [mobileClusterOpen, setMobileClusterOpen] = useState(false);
  const scanTimers = useRef([]);

  const handleSliderChange = useCallback((key, value) => {
    setSliders(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleScan = useCallback(() => {
    if (scanState === 'scanning') return;
    scanTimers.current.forEach(clearTimeout);
    scanTimers.current = [];

    // k-NN classification runs synchronously and instantly
    const prediction = classifyIris(
      sliders.sepalLength,
      sliders.sepalWidth,
      sliders.petalLength,
      sliders.petalWidth,
    );

    setResult(null);
    setScanState('scanning');

    // 1.8s artificial delay — purely for cinematic animation, NOT latency
    const t1 = setTimeout(() => {
      setScanState('result');
      setResult(prediction);
    }, 1800);
    scanTimers.current.push(t1);
  }, [scanState, sliders]);

  const handleReset = useCallback(() => {
    scanTimers.current.forEach(clearTimeout);
    setScanState('idle');
    setResult(null);
  }, []);

  const ringState = scanState === 'result'   ? 'locked'
                  : scanState === 'scanning' ? 'scanning'
                  : 'idle';

  const barStatus = scanState === 'result'   ? 'result'
                  : scanState === 'scanning' ? 'scanning'
                  : 'idle';

  return (
    <div className="iris-bg" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* ─── Boot Sequence (session-once, fades out) ─── */}
      <AnimatePresence>
        {!bootDone && (
          <BootSequence key="boot" onComplete={() => setBootDone(true)} />
        )}
      </AnimatePresence>

      {/* ─── Main App ─── */}
      <AnimatePresence>
        {bootDone && (
          <motion.div
            key="app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              height: '100vh',
              overflow: 'hidden',
            }}
          >
            <TopStatusBar status={barStatus} />

            {/* ─── 3-zone responsive grid ─── */}
            <div
              className="main-grid"
              style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}
            >
              {/* ZONE 1: Specimen sliders */}
              <SpecimenPanel sliders={sliders} onChange={handleSliderChange} />

              {/* ZONE 2: Scan ring + result card + scan button */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                borderLeft: '1px solid var(--border-cyan)',
                borderRight: '1px solid var(--border-cyan)',
                overflow: 'hidden',
                minHeight: 0,
              }}>
                {/* Scrollable ring+result area */}
                <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
                  <ScanRing
                    scanState={ringState}
                    species={result?.species}
                    confidence={result?.confidence ?? 0}
                  />
                  <AnimatePresence>
                    {scanState === 'result' && result && (
                      <ResultCard
                        key={`${result.species}-${result.confidence}`}
                        species={result.species}
                        confidence={result.confidence}
                        onReset={handleReset}
                      />
                    )}
                  </AnimatePresence>
                </div>

                {/* Scan button — always anchored at the bottom */}
                <ScanButton
                  onScan={handleScan}
                  disabled={scanState === 'scanning'}
                />
              </div>

              {/* ZONE 3: Cluster map */}
              {/* On mobile the cluster-zone gets the .mobile-collapsible class treatment via CSS */}
              <div
                className="cluster-zone"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  minHeight: 0,
                }}
              >
                {/* Mobile-only toggle header (hidden on desktop/tablet via CSS) */}
                <button
                  id="cluster-toggle-btn"
                  className="mobile-cluster-toggle"
                  onClick={() => setMobileClusterOpen(o => !o)}
                  aria-expanded={mobileClusterOpen}
                  aria-controls="cluster-map-panel"
                >
                  {mobileClusterOpen ? '▾  CLUSTER MAP — COLLAPSE' : '▸  CLUSTER MAP — EXPAND'}
                </button>

                {/* Cluster map — always visible on desktop/tablet, collapsible on mobile */}
                <div
                  id="cluster-map-panel"
                  className={`cluster-map-wrapper ${mobileClusterOpen ? 'open' : ''}`}
                  style={{ flex: 1, minHeight: 0 }}
                >
                  <ClusterMap liveInput={sliders} />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

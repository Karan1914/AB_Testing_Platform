import { useEffect, useState } from 'react'
import { runSimulation } from '../utils/simulation.js'

const SIM_STEPS = [
  { label: 'Initializing experiment groups…',    icon: '⚙️' },
  { label: 'Generating random data samples…',    icon: '🔢' },
  { label: 'Running statistical tests…',         icon: '📐' },
  { label: 'Calculating effect sizes & power…',  icon: '⚡' },
  { label: 'Generating interpretation…',         icon: '💡' },
  { label: 'Finalizing results…',                icon: '✅' },
]

export default function SimulatePage({ config, onComplete }) {
  const [phase, setPhase] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let results = null

    const timers = SIM_STEPS.map((_, i) =>
      setTimeout(() => {
        setPhase(i + 1)
        setProgress(((i + 1) / SIM_STEPS.length) * 100)
        if (i === SIM_STEPS.length - 1) {
          // run actual simulation right before final step
          results = runSimulation(config)
          setTimeout(() => onComplete(results), 600)
        }
      }, 500 + i * 450)
    )

    // Kick off simulation computation at step 3 to avoid blocking
    setTimeout(() => { results = runSimulation(config) }, 400)

    return () => timers.forEach(clearTimeout)
  }, []) // eslint-disable-line

  const totalSamples = config.sampleSizePerGroup * (config.testType === 'ABN' ? config.variants : 2)

  return (
    <div style={{
      height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: 32, padding: '2rem',
    }}>
      {/* Spinning icon */}
      <div style={{ position: 'relative', width: 100, height: 100 }}>
        <div style={{
          width: '100%', height: '100%', borderRadius: '50%',
          border: '3px solid #334155', borderTop: '3px solid #6366f1',
          animation: 'spin-slow 1s linear infinite',
        }} />
        <div style={{
          position: 'absolute', inset: 0, display: 'flex',
          alignItems: 'center', justifyContent: 'center', fontSize: 36,
        }}>🧪</div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <h2 style={{ margin: '0 0 8px', fontSize: '1.4rem', fontWeight: 700 }}>
          <span className="gradient-text">Running Simulation</span>
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.875rem' }}>
          Simulating {totalSamples.toLocaleString()} observations across {config.testType === 'ABN' ? config.variants : 2} groups
        </p>
      </div>

      {/* Progress bar */}
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ height: 6, background: '#1e293b', borderRadius: 3, overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 3, transition: 'width 0.4s ease',
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: '0.72rem', color: '#475569' }}>
          <span>{phase} of {SIM_STEPS.length} steps</span>
          <span>{progress.toFixed(0)}%</span>
        </div>
      </div>

      {/* Steps list */}
      <div style={{ width: '100%', maxWidth: 480, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {SIM_STEPS.map((s, i) => {
          const done    = i < phase
          const active  = i === phase - 1
          const pending = i >= phase
          return (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '0.6rem 0.875rem',
              background: active ? 'rgba(99,102,241,0.1)' : done ? 'rgba(16,185,129,0.06)' : 'transparent',
              borderRadius: 8, border: `1px solid ${active ? '#6366f1' : done ? 'rgba(16,185,129,0.2)' : 'transparent'}`,
              transition: 'all 0.3s',
            }}>
              <span style={{ fontSize: 16 }}>
                {done ? '✅' : active ? <span style={{ display: 'inline-block', animation: 'spin-slow 1s linear infinite' }}>⟳</span> : '⬜'}
              </span>
              <span style={{
                fontSize: '0.82rem', fontWeight: active ? 600 : 400,
                color: done ? '#34d399' : active ? '#f1f5f9' : '#475569',
              }}>
                {s.label}
              </span>
            </div>
          )
        })}
      </div>

      <p style={{ margin: 0, fontSize: '0.75rem', color: '#334155', textAlign: 'center' }}>
        All calculations run locally in your browser — no data is sent anywhere.
      </p>
    </div>
  )
}

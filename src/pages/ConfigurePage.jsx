import { useState } from 'react'
import Tooltip from '../components/Tooltip.jsx'
import { proportionTestSampleSize } from '../utils/statistics.js'

const STEPS = ['Test Type', 'Metric', 'Statistical Test', 'Parameters', 'Review']

const TEST_TYPES = [
  { id: 'AB',  icon: '🔵🟡', title: 'A/B Test',    desc: 'One control vs one variant. The standard split test.', common: true },
  { id: 'AA',  icon: '🔵🔵', title: 'A/A Test',    desc: 'Two identical groups. Validates your testing setup.' },
  { id: 'ABN', icon: '🔵🟡🟢', title: 'A/B/n Test', desc: 'One control vs multiple variants simultaneously.' },
]

const METRICS = [
  { id: 'conversion', icon: '🎯', title: 'Conversion Rate',   desc: 'Binary outcome — did the user convert? (click, signup, purchase)', unit: '%', statTests: ['z-test', 'chi-square'] },
  { id: 'revenue',    icon: '💰', title: 'Revenue / Value',   desc: 'Continuous numeric value per user (revenue, score, duration)', unit: 'value', statTests: ['t-test'] },
  { id: 'engagement', icon: '⏱️', title: 'Engagement Score',  desc: 'Continuous metric — time on page, scroll depth, clicks per session', unit: 'units', statTests: ['t-test'] },
]

const STAT_TESTS = {
  conversion: [
    { id: 'z-test',    title: 'Z-Test (Proportions)',  desc: 'Best for large samples (n > 30) comparing two proportions. Uses normal approximation to binomial. Most common in industry.' },
    { id: 'chi-square', title: 'Chi-Square Test',      desc: 'Tests independence in a 2×2 contingency table. Mathematically equivalent to Z-test for 2 groups; preferred when you have multiple categories.' },
  ],
  revenue: [
    { id: 't-test', title: "Welch's T-Test",          desc: 'Compares means of two independent groups without assuming equal variances. Robust for continuous metrics.' },
  ],
  engagement: [
    { id: 't-test', title: "Welch's T-Test",          desc: 'Compares means of two independent groups. Ideal for continuous engagement metrics like time-on-page.' },
  ],
}

export default function ConfigurePage({ config, setConfig, onSimulate }) {
  const [step, setStep] = useState(0)

  const update = patch => setConfig(c => ({ ...c, ...patch }))

  const recommendedN = config.metric === 'conversion'
    ? proportionTestSampleSize({
        p1: config.baselineRate,
        p2: config.baselineRate * (1 + config.expectedLift),
        alpha: 1 - config.confidence,
        power: 0.8,
        twoTailed: config.hypothesis === 'two-tailed',
      })
    : null

  const variantCount = config.testType === 'ABN' ? config.variants : 2

  return (
    <div style={{ overflowY: 'auto', height: '100vh', padding: '2rem 2.5rem', maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.5rem', fontWeight: 800 }}>
        <span className="gradient-text">Configure Your Experiment</span>
      </h1>
      <p style={{ margin: '0 0 1.75rem', color: '#64748b', fontSize: '0.875rem' }}>
        Set up your test parameters before running the simulation.
      </p>

      {/* Step indicators */}
      <div className="step-indicator" style={{ marginBottom: '2rem' }}>
        {STEPS.map((label, i) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 0, flex: i < STEPS.length - 1 ? 1 : 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flexShrink: 0 }}>
              <div className={`step-dot ${i < step ? 'done' : i === step ? 'active' : 'inactive'}`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: '0.65rem', color: i === step ? '#a5b4fc' : '#475569', whiteSpace: 'nowrap' }}>{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`step-line ${i < step ? 'done' : ''}`} style={{ margin: '0 4px', marginBottom: 18 }} />
            )}
          </div>
        ))}
      </div>

      {/* Step 0: Test Type */}
      {step === 0 && (
        <div className="animate-fadeIn">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '1rem' }}>
            Step 1: Choose Experiment Type
          </h2>
          <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {TEST_TYPES.map(t => (
              <button
                key={t.id}
                onClick={() => {
                  update({ testType: t.id, variants: t.id === 'ABN' ? 3 : 2 })
                }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 16, padding: '1rem 1.25rem',
                  background: config.testType === t.id ? 'rgba(99,102,241,0.12)' : '#1e293b',
                  border: `2px solid ${config.testType === t.id ? '#6366f1' : '#334155'}`,
                  borderRadius: 10, cursor: 'pointer', textAlign: 'left',
                  transition: 'all 0.15s',
                }}
              >
                <span style={{ fontSize: 28, flexShrink: 0 }}>{t.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '0.92rem', fontWeight: 700, color: '#f1f5f9' }}>{t.title}</span>
                    {t.common && <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>Most Common</span>}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 2 }}>{t.desc}</div>
                </div>
                <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${config.testType === t.id ? '#6366f1' : '#475569'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {config.testType === t.id && <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#6366f1' }} />}
                </div>
              </button>
            ))}
          </div>

          {config.testType === 'ABN' && (
            <div className="card" style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
                Number of total groups (including control)
                <span style={{ color: '#6366f1' }}>{config.variants}</span>
              </label>
              <input type="range" min={3} max={6} value={config.variants}
                onChange={e => update({ variants: +e.target.value })}
                style={{ width: '100%', marginTop: 8 }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#475569', marginTop: 4 }}>
                <span>3</span><span>4</span><span>5</span><span>6</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 1: Metric */}
      {step === 1 && (
        <div className="animate-fadeIn">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '1rem' }}>
            Step 2: Choose Success Metric
          </h2>
          <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {METRICS.map(m => (
              <button
                key={m.id}
                onClick={() => {
                  update({ metric: m.id, statisticalTest: m.statTests[0] })
                }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 16, padding: '1rem 1.25rem',
                  background: config.metric === m.id ? 'rgba(99,102,241,0.12)' : '#1e293b',
                  border: `2px solid ${config.metric === m.id ? '#6366f1' : '#334155'}`,
                  borderRadius: 10, cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s',
                }}
              >
                <span style={{ fontSize: 28, flexShrink: 0 }}>{m.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#f1f5f9' }}>{m.title}</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 2 }}>{m.desc}</div>
                </div>
                <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${config.metric === m.id ? '#6366f1' : '#475569'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {config.metric === m.id && <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#6366f1' }} />}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Statistical Test */}
      {step === 2 && (
        <div className="animate-fadeIn">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '1rem' }}>
            Step 3: Choose Statistical Test
          </h2>
          <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {(STAT_TESTS[config.metric] || STAT_TESTS.conversion).map(t => (
              <button
                key={t.id}
                onClick={() => update({ statisticalTest: t.id })}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 16, padding: '1rem 1.25rem',
                  background: config.statisticalTest === t.id ? 'rgba(99,102,241,0.12)' : '#1e293b',
                  border: `2px solid ${config.statisticalTest === t.id ? '#6366f1' : '#334155'}`,
                  borderRadius: 10, cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#f1f5f9' }}>{t.title}</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 4, lineHeight: 1.5 }}>{t.desc}</div>
                </div>
                <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${config.statisticalTest === t.id ? '#6366f1' : '#475569'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                  {config.statisticalTest === t.id && <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#6366f1' }} />}
                </div>
              </button>
            ))}
          </div>

          {/* Hypothesis direction */}
          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.875rem', fontWeight: 600, color: '#f1f5f9' }}>
              Hypothesis Direction{' '}
              <Tooltip text="Two-tailed: test for any difference (A ≠ B). One-tailed: test for improvement only (B > A). Two-tailed is almost always recommended.">
                <span style={{ color: '#6366f1', cursor: 'help', fontSize: '0.8rem' }}>ⓘ</span>
              </Tooltip>
            </h3>
            <div style={{ display: 'flex', gap: 12 }}>
              {[['two-tailed', 'Two-Tailed', 'Test for any difference (A ≠ B) — recommended'], ['one-tailed', 'One-Tailed', 'Test only for improvement (B > A)']].map(([val, label, sub]) => (
                <button key={val} onClick={() => update({ hypothesis: val })}
                  style={{
                    flex: 1, padding: '0.75rem', border: `2px solid ${config.hypothesis === val ? '#6366f1' : '#334155'}`,
                    background: config.hypothesis === val ? 'rgba(99,102,241,0.1)' : '#0f172a',
                    borderRadius: 8, cursor: 'pointer', textAlign: 'left',
                  }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#f1f5f9' }}>{label}</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 2 }}>{sub}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Parameters */}
      {step === 3 && (
        <div className="animate-fadeIn">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '1rem' }}>
            Step 4: Configure Parameters
          </h2>
          <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>

            {/* Confidence Level */}
            <div className="card">
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f5f9', display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span>Confidence Level (1 − α){' '}
                  <Tooltip text="The probability that the confidence interval contains the true effect. Higher confidence means you need more data but makes fewer false positive claims. 95% is the industry standard.">
                    <span style={{ color: '#6366f1', fontSize: '0.8rem' }}>ⓘ</span>
                  </Tooltip>
                </span>
                <span style={{ color: '#6366f1' }}>{(config.confidence * 100).toFixed(0)}%</span>
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[0.90, 0.95, 0.99].map(v => (
                  <button key={v} onClick={() => update({ confidence: v })}
                    style={{
                      flex: 1, padding: '0.6rem', border: `2px solid ${config.confidence === v ? '#6366f1' : '#334155'}`,
                      background: config.confidence === v ? 'rgba(99,102,241,0.1)' : '#0f172a',
                      borderRadius: 8, cursor: 'pointer', color: config.confidence === v ? '#a5b4fc' : '#64748b',
                      fontWeight: 600, fontSize: '0.875rem',
                    }}>{(v * 100).toFixed(0)}%</button>
                ))}
              </div>
            </div>

            {/* Sample size */}
            <div className="card">
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f5f9', display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span>Sample Size per Group{' '}
                  <Tooltip text="Number of observations (users) per experimental group. Larger samples give more precise estimates and higher statistical power, but take longer to collect.">
                    <span style={{ color: '#6366f1', fontSize: '0.8rem' }}>ⓘ</span>
                  </Tooltip>
                </span>
                <span style={{ color: '#6366f1' }}>{config.sampleSizePerGroup.toLocaleString()}</span>
              </label>
              <input type="range" min={100} max={10000} step={100} value={config.sampleSizePerGroup}
                onChange={e => update({ sampleSizePerGroup: +e.target.value })} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#475569', marginTop: 4 }}>
                <span>100</span><span>2,500</span><span>5,000</span><span>10,000</span>
              </div>
              {recommendedN && !isNaN(recommendedN) && isFinite(recommendedN) && (
                <div style={{ marginTop: 10, padding: '0.5rem 0.75rem', background: 'rgba(99,102,241,0.08)', borderRadius: 6, fontSize: '0.75rem', color: '#94a3b8' }}>
                  💡 Recommended for 80% power with your current settings:{' '}
                  <span style={{ color: '#a5b4fc', fontWeight: 600 }}>{recommendedN.toLocaleString()}</span> per group
                  {config.sampleSizePerGroup < recommendedN && (
                    <span style={{ color: '#f59e0b' }}> (current may be underpowered)</span>
                  )}
                </div>
              )}
            </div>

            {/* Baseline rate */}
            {config.metric === 'conversion' && (
              <div className="card">
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f5f9', display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span>Baseline Conversion Rate{' '}
                    <Tooltip text="Your control group's expected conversion rate. This is your current 'before' performance. Industry average varies widely: email CTR ~2%, e-commerce checkout ~1-3%, free trial signup ~5-15%.">
                      <span style={{ color: '#6366f1', fontSize: '0.8rem' }}>ⓘ</span>
                    </Tooltip>
                  </span>
                  <span style={{ color: '#6366f1' }}>{(config.baselineRate * 100).toFixed(1)}%</span>
                </label>
                <input type="range" min={0.01} max={0.5} step={0.005} value={config.baselineRate}
                  onChange={e => update({ baselineRate: +e.target.value })} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#475569', marginTop: 4 }}>
                  <span>1%</span><span>10%</span><span>25%</span><span>50%</span>
                </div>
              </div>
            )}

            {config.metric === 'revenue' && (
              <div className="card">
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f5f9', display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span>Baseline Mean Value (Control)</span>
                  <span style={{ color: '#6366f1' }}>{config.baselineRate.toFixed(1)}</span>
                </label>
                <input type="range" min={1} max={500} step={1} value={config.baselineRate}
                  onChange={e => update({ baselineRate: +e.target.value })} />
              </div>
            )}

            {/* Expected lift */}
            {config.testType !== 'AA' && (
              <div className="card">
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f5f9', display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span>Expected Relative Lift{' '}
                    <Tooltip text="Minimum Detectable Effect (MDE): the smallest improvement you consider business-relevant. A 10% lift on a 10% baseline means you expect the variant to convert at ~11%. Smaller MDE requires larger samples.">
                      <span style={{ color: '#6366f1', fontSize: '0.8rem' }}>ⓘ</span>
                    </Tooltip>
                  </span>
                  <span style={{ color: '#6366f1' }}>+{(config.expectedLift * 100).toFixed(0)}%</span>
                </label>
                <input type="range" min={0.01} max={0.5} step={0.01} value={config.expectedLift}
                  onChange={e => update({ expectedLift: +e.target.value })} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#475569', marginTop: 4 }}>
                  <span>+1%</span><span>+10%</span><span>+25%</span><span>+50%</span>
                </div>
                <div style={{ marginTop: 8, fontSize: '0.75rem', color: '#64748b' }}>
                  Variant target rate: <span style={{ color: '#a5b4fc' }}>
                    {config.metric === 'conversion'
                      ? `${(config.baselineRate * (1 + config.expectedLift) * 100).toFixed(2)}%`
                      : (config.baselineRate * (1 + config.expectedLift)).toFixed(2)
                    }
                  </span>
                </div>
              </div>
            )}

            {/* Variant names */}
            <div className="card">
              <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.85rem', fontWeight: 600, color: '#f1f5f9' }}>Group Names (optional)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px,1fr))', gap: 8 }}>
                {Array.from({ length: variantCount }, (_, i) => (
                  <div key={i}>
                    <label style={{ fontSize: '0.72rem', color: '#64748b', display: 'block', marginBottom: 4 }}>
                      {i === 0 ? 'Control' : `Variant ${String.fromCharCode(65 + i)}`}
                    </label>
                    <input
                      type="text"
                      placeholder={i === 0 ? 'Control (A)' : `Variant (${String.fromCharCode(65 + i)})`}
                      value={(config.variantNames || [])[i] || ''}
                      onChange={e => {
                        const names = [...(config.variantNames || Array(variantCount).fill(''))]
                        names[i] = e.target.value
                        update({ variantNames: names })
                      }}
                      style={{ width: '100%' }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Review */}
      {step === 4 && (
        <div className="animate-fadeIn">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '1rem' }}>Step 5: Review & Run</h2>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem 1.5rem' }}>
              {[
                ['Experiment Type', config.testType === 'ABN' ? `A/B/n (${config.variants} groups)` : config.testType === 'AA' ? 'A/A Test' : 'A/B Test'],
                ['Success Metric', config.metric.charAt(0).toUpperCase() + config.metric.slice(1)],
                ['Statistical Test', config.statisticalTest.toUpperCase()],
                ['Hypothesis', config.hypothesis === 'two-tailed' ? 'Two-Tailed (H₁: A ≠ B)' : 'One-Tailed (H₁: B > A)'],
                ['Confidence Level', `${(config.confidence * 100).toFixed(0)}% (α = ${(1 - config.confidence).toFixed(2)})`],
                ['Sample Size / Group', config.sampleSizePerGroup.toLocaleString()],
                ...(config.metric === 'conversion' && config.testType !== 'AA' ? [
                  ['Baseline Rate', `${(config.baselineRate * 100).toFixed(2)}%`],
                  ['Expected Lift', `+${(config.expectedLift * 100).toFixed(0)}% → ${(config.baselineRate * (1 + config.expectedLift) * 100).toFixed(2)}%`],
                ] : []),
              ].map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: '0.72rem', color: '#475569', marginBottom: 2 }}>{k}</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#f1f5f9' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginBottom: '1.5rem', borderColor: '#6366f1', background: 'rgba(99,102,241,0.06)' }}>
            <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.875rem', fontWeight: 700, color: '#a5b4fc' }}>What the simulation will do</h3>
            <ul style={{ margin: 0, padding: '0 0 0 1rem', color: '#94a3b8', fontSize: '0.82rem', lineHeight: 1.8 }}>
              <li>Generate {config.sampleSizePerGroup.toLocaleString()} random observations per group using realistic statistical distributions</li>
              <li>Apply the {config.statisticalTest.toUpperCase()} to compare group performance</li>
              <li>Calculate p-value, confidence intervals, effect size, and statistical power</li>
              <li>Provide a plain-language interpretation and actionable recommendations</li>
            </ul>
          </div>

          <button className="btn-primary" onClick={onSimulate} style={{ fontSize: '1rem', padding: '0.875rem 2rem' }}>
            ▶ Run Simulation
          </button>
        </div>
      )}

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
        <button className="btn-secondary" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
          style={{ opacity: step === 0 ? 0.4 : 1 }}>← Back</button>
        {step < STEPS.length - 1 && (
          <button className="btn-primary" onClick={() => setStep(s => s + 1)}>Next →</button>
        )}
      </div>
    </div>
  )
}

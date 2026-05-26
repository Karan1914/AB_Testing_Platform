const TESTS = [
  {
    id: 'AB',
    icon: '🔵🟡',
    title: 'A/B Test',
    tagline: 'The Classic Experiment',
    description: 'Compare two versions — a Control (A) and a Variant (B). Randomly split traffic and measure which version performs better.',
    when: 'When you have one clear hypothesis and one proposed change.',
    example: 'Does a green button convert better than a blue button?',
    badge: 'Most Common',
    badgeColor: '#6366f1',
  },
  {
    id: 'AA',
    icon: '🔵🔵',
    title: 'A/A Test',
    tagline: 'Validate Your Setup',
    description: 'Both groups see the exact same experience. Used to verify your testing infrastructure and randomization are unbiased.',
    when: 'Before launching any A/B program, or when debugging unexpected results.',
    example: 'Do two identical groups show similar metrics?',
    badge: 'Health Check',
    badgeColor: '#10b981',
  },
  {
    id: 'ABN',
    icon: '🔵🟡🟢',
    title: 'A/B/n Test',
    tagline: 'Multiple Variants',
    description: 'Test one Control against two or more Variants simultaneously. Requires multiple comparison correction (Bonferroni).',
    when: 'When you have several competing design ideas and want to find the best one.',
    example: 'Which of three checkout flow designs converts best?',
    badge: 'Multi-Variant',
    badgeColor: '#f59e0b',
  },
]

const FLOW = [
  { step: '01', title: 'Formulate Hypothesis', desc: 'Define what you expect to change and how you will measure success.', icon: '💡' },
  { step: '02', title: 'Calculate Sample Size', desc: 'Determine how many users you need for adequate statistical power.', icon: '🔢' },
  { step: '03', title: 'Randomize & Run', desc: 'Randomly assign users to groups and collect data over a defined period.', icon: '▶️' },
  { step: '04', title: 'Analyze Results', desc: 'Apply statistical tests to determine if differences are real or random.', icon: '📊' },
  { step: '05', title: 'Decide & Ship', desc: 'Reject or accept the null hypothesis and make a product decision.', icon: '🚀' },
]

export default function HomePage({ onStart }) {
  return (
    <div style={{ overflowY: 'auto', height: '100vh', padding: '2rem 2.5rem', maxWidth: 900, margin: '0 auto' }}>
      {/* Hero */}
      <div className="animate-fadeIn" style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <span style={{ fontSize: 40 }}>🧪</span>
          <div>
            <h1 style={{ margin: 0, fontSize: '2rem', fontWeight: 800 }}>
              <span className="gradient-text">Interactive A/B Testing</span>
            </h1>
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.95rem' }}>Educational Platform · Learn by Doing</p>
          </div>
        </div>
        <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: 1.7, maxWidth: 680, margin: 0 }}>
          Run realistic statistical simulations, understand hypothesis testing, interpret p-values and confidence intervals, and learn everything companies use to make data-driven decisions — all in one interactive tool.
        </p>
        <div style={{ marginTop: '1.25rem', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={onStart} style={{ fontSize: '0.9rem', padding: '0.75rem 1.5rem' }}>
            Get Started →
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {['Statistical Tests', 'Visual Charts', 'AI Interpretations', 'URL Comparison'].map(tag => (
              <span key={tag} className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{tag}</span>
            ))}
          </div>
        </div>
      </div>

      {/* What is A/B Testing */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: '#a5b4fc' }}>What is A/B Testing?</h2>
        <p style={{ margin: 0, color: '#94a3b8', lineHeight: 1.7, fontSize: '0.9rem' }}>
          A/B testing (also called split testing or controlled experiment) is a randomized experiment where two or more variants of a product, webpage, or feature are shown to different user segments simultaneously. Statistical analysis determines which version better achieves a defined goal. It is the gold standard for causally attributing observed changes to specific product decisions — removing confounding variables that plague observational analysis.
        </p>
      </div>

      {/* Test types */}
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '1rem' }}>Choose Your Experiment Type</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {TESTS.map(t => (
          <div key={t.id} className="card card-hover animate-fadeIn" style={{ cursor: 'default' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <span style={{ fontSize: 24 }}>{t.icon}</span>
              <span style={{ fontSize: '0.68rem', fontWeight: 600, padding: '2px 8px', borderRadius: 99, background: t.badgeColor + '25', color: t.badgeColor, border: `1px solid ${t.badgeColor}50` }}>
                {t.badge}
              </span>
            </div>
            <h3 style={{ margin: '0 0 2px', fontSize: '0.95rem', fontWeight: 700, color: '#f1f5f9' }}>{t.title}</h3>
            <p style={{ margin: '0 0 8px', fontSize: '0.72rem', color: '#6366f1', fontWeight: 600 }}>{t.tagline}</p>
            <p style={{ margin: '0 0 10px', fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.6 }}>{t.description}</p>
            <div style={{ fontSize: '0.75rem', color: '#64748b', borderTop: '1px solid #334155', paddingTop: 10 }}>
              <div style={{ marginBottom: 4 }}><span style={{ color: '#475569' }}>When: </span>{t.when}</div>
              <div><span style={{ color: '#475569' }}>Example: </span><em style={{ color: '#cbd5e1' }}>{t.example}</em></div>
            </div>
          </div>
        ))}
      </div>

      {/* Experiment flow */}
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '1rem' }}>The Experimentation Process</h2>
      <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '2rem' }}>
        {FLOW.map((step, i) => (
          <div key={step.step} className="card" style={{ minWidth: 150, flex: '1 1 150px', position: 'relative' }}>
            {i < FLOW.length - 1 && (
              <div style={{ position: 'absolute', right: -13, top: '50%', transform: 'translateY(-50%)', color: '#334155', zIndex: 1, fontSize: 18 }}>→</div>
            )}
            <div style={{ fontSize: 24, marginBottom: 6 }}>{step.icon}</div>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#6366f1', marginBottom: 2 }}>STEP {step.step}</div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f1f5f9', marginBottom: 6 }}>{step.title}</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', lineHeight: 1.5 }}>{step.desc}</div>
          </div>
        ))}
      </div>

      {/* Key metrics */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 700, color: '#a5b4fc' }}>Key Metrics You'll Learn</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: '0.75rem' }}>
          {[
            { name: 'P-Value', desc: 'Probability of observing results as extreme as yours under the null hypothesis' },
            { name: 'Confidence Interval', desc: 'Range of plausible values for the true effect size' },
            { name: 'Statistical Power', desc: 'Probability of detecting a real effect when it exists (target ≥ 80%)' },
            { name: 'Effect Size', desc: 'Standardized measure of the practical magnitude of a difference' },
            { name: 'Type I Error', desc: 'False positive — concluding a difference exists when it does not' },
            { name: 'Type II Error', desc: 'False negative — missing a real difference that actually exists' },
          ].map(m => (
            <div key={m.name} style={{ background: '#0f172a', borderRadius: 8, padding: '0.75rem', border: '1px solid #334155' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#c4b5fd', marginBottom: 4 }}>{m.name}</div>
              <div style={{ fontSize: '0.73rem', color: '#64748b', lineHeight: 1.5 }}>{m.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ textAlign: 'center', paddingBottom: '1.5rem' }}>
        <button className="btn-primary" onClick={onStart} style={{ fontSize: '0.95rem', padding: '0.875rem 2.5rem' }}>
          Start Your First Experiment →
        </button>
      </div>
    </div>
  )
}

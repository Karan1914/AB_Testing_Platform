import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip,
  ResponsiveContainer, AreaChart, Area, ReferenceLine, LineChart, Line, Legend,
  ErrorBar,
} from 'recharts'
import Tooltip from '../components/Tooltip.jsx'
import { testDistributionPoints, powerCurveData } from '../utils/statistics.js'

const FMT_PCT = v => (v != null ? (v * 100).toFixed(2) + '%' : '—')
const FMT_NUM = (v, d = 4) => (v != null ? v.toFixed(d) : '—')

const PRIORITY_COLOR = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' }

function MetricCard({ label, value, sub, color, tooltip }) {
  return (
    <div className="stat-card" style={{ borderColor: color + '33' }}>
      <div style={{ fontSize: '0.72rem', color: '#64748b', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
        {label}
        {tooltip && (
          <Tooltip text={tooltip}>
            <span style={{ color: '#6366f1', fontSize: '0.7rem' }}>ⓘ</span>
          </Tooltip>
        )}
      </div>
      <div style={{ fontSize: '1.35rem', fontWeight: 800, color: color || '#f1f5f9' }}>{value}</div>
      {sub && <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: 2 }}>{sub}</div>}
    </div>
  )
}

function ConversionChart({ groups }) {
  const data = groups.map(g => ({
    name: g.name,
    rate: parseFloat((g.rate * 100).toFixed(3)),
    ciLow: parseFloat((g.ci1 || g.ci2 ? (g.isControl ? (g.ci1?.[0] ?? g.rate - 0.01) : (g.ci2?.[0] ?? g.rate - 0.01)) : g.rate - 0.01) * 100),
    ciHigh: parseFloat((g.ci1 || g.ci2 ? (g.isControl ? (g.ci1?.[1] ?? g.rate + 0.01) : (g.ci2?.[1] ?? g.rate + 0.01)) : g.rate + 0.01) * 100),
  }))

  const enriched = data.map(d => ({
    ...d,
    errorLow: parseFloat((d.rate - d.ciLow).toFixed(3)),
    errorHigh: parseFloat((d.ciHigh - d.rate).toFixed(3)),
  }))

  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={enriched} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
        <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => v.toFixed(1) + '%'} />
        <RTooltip
          contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: '0.8rem' }}
          formatter={(value, name) => [value.toFixed(3) + '%', 'Conversion Rate']}
        />
        {enriched.map((d, i) => (
          <Bar key={d.name} dataKey="rate" name={d.name} fill={colors[i % colors.length]} radius={[4, 4, 0, 0]} isAnimationActive data={[d]}>
            <ErrorBar dataKey={['errorLow', 'errorHigh']} width={6} strokeWidth={2} stroke={colors[i % colors.length]} />
          </Bar>
        ))}
        <Bar dataKey="rate" fill="#6366f1" radius={[4, 4, 0, 0]} hide>
          {enriched.map((d, i) => null)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

function SimpleBarChart({ groups }) {
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']
  const data = groups.map((g, i) => ({
    name: g.name,
    value: parseFloat((g.rate * 100).toFixed(3)),
    fill: colors[i % colors.length],
  }))
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
        <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => v.toFixed(1) + '%'} />
        <RTooltip
          contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: '0.8rem' }}
          formatter={v => [v.toFixed(3) + '%']}
        />
        {data.map((d, i) => (
          <Bar key={i} dataKey="value" name={d.name} fill={d.fill} radius={[4, 4, 0, 0]} data={[d]} />
        ))}
        <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} hide />
      </BarChart>
    </ResponsiveContainer>
  )
}

function DistributionChart({ testResult }) {
  const { testStat, criticalValue } = testResult
  const pts = testDistributionPoints({ testStat, criticalValue: Math.abs(criticalValue ?? 1.96), numPts: 200 })
  const statX = parseFloat((testStat ?? 0).toFixed(3))

  return (
    <div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={pts} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="x" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={v => v.toFixed(1)} />
          <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
          <Area type="monotone" dataKey="accepted" fill="rgba(99,102,241,0.2)" stroke="#6366f1" strokeWidth={1.5} name="Acceptance region" dot={false} />
          <Area type="monotone" dataKey="rejected" fill="rgba(239,68,68,0.25)" stroke="#ef4444" strokeWidth={1.5} name="Rejection region" dot={false} />
          <ReferenceLine x={criticalValue} stroke="#ef4444" strokeDasharray="4 2" label={{ value: `+CV`, fill: '#ef4444', fontSize: 10 }} />
          <ReferenceLine x={-(Math.abs(criticalValue ?? 1.96))} stroke="#ef4444" strokeDasharray="4 2" label={{ value: `-CV`, fill: '#ef4444', fontSize: 10 }} />
          {statX !== 0 && (
            <ReferenceLine x={statX} stroke="#fbbf24" strokeWidth={2} label={{ value: 'z', fill: '#fbbf24', fontSize: 11 }} />
          )}
        </AreaChart>
      </ResponsiveContainer>
      <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 8, fontSize: '0.72rem', color: '#64748b' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 3, background: '#6366f1', display: 'inline-block', borderRadius: 2 }} />Acceptance region</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 3, background: '#ef4444', display: 'inline-block', borderRadius: 2 }} />Rejection region (α)</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 3, background: '#fbbf24', display: 'inline-block', borderRadius: 2 }} />Your test statistic</span>
      </div>
    </div>
  )
}

function PowerCurveChart({ config, results }) {
  if (config.metric !== 'conversion') return null
  const ctrl = results.groups[0]
  const vari = results.groups[1]
  const data = powerCurveData({
    p1: ctrl.rate,
    p2: vari.rate,
    alpha: results.testResult.alpha,
    twoTailed: results.testResult.twoTailed,
    maxN: Math.max(config.sampleSizePerGroup * 3, 3000),
  })
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis dataKey="n" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={v => v.toLocaleString()} />
        <YAxis tick={{ fill: '#64748b', fontSize: 10 }} domain={[0, 100]} tickFormatter={v => v + '%'} />
        <RTooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: '0.78rem' }}
          formatter={v => [v.toFixed(1) + '%', 'Power']} />
        <ReferenceLine y={80} stroke="#10b981" strokeDasharray="4 2" label={{ value: '80% target', fill: '#10b981', fontSize: 10 }} />
        <ReferenceLine x={config.sampleSizePerGroup} stroke="#6366f1" strokeDasharray="4 2" label={{ value: 'Current n', fill: '#6366f1', fontSize: 10 }} />
        <Line type="monotone" dataKey="power" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Power" />
      </LineChart>
    </ResponsiveContainer>
  )
}

function GroupTable({ groups, metric }) {
  const isConv = metric === 'conversion'
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #334155' }}>
            {['Group', 'n', isConv ? 'Conversions' : null, isConv ? 'Rate' : 'Mean', '95% CI', isConv ? null : 'Std Dev'].filter(Boolean).map(h => (
              <th key={h} style={{ padding: '0.5rem 0.75rem', textAlign: 'left', color: '#64748b', fontWeight: 600 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {groups.map((g, i) => (
            <tr key={g.name} style={{ borderBottom: '1px solid #1e293b' }}>
              <td style={{ padding: '0.6rem 0.75rem', fontWeight: 600, color: i === 0 ? '#94a3b8' : '#a5b4fc' }}>
                {g.name}{g.isControl && <span style={{ marginLeft: 6, fontSize: '0.68rem', color: '#475569' }}>(control)</span>}
              </td>
              <td style={{ padding: '0.6rem 0.75rem', color: '#f1f5f9' }}>{g.n.toLocaleString()}</td>
              {isConv && <td style={{ padding: '0.6rem 0.75rem', color: '#f1f5f9' }}>{(g.conversions ?? '—')}</td>}
              <td style={{ padding: '0.6rem 0.75rem', color: '#f1f5f9', fontWeight: 600 }}>
                {isConv ? FMT_PCT(g.rate) : FMT_NUM(g.mean, 2)}
              </td>
              <td style={{ padding: '0.6rem 0.75rem', color: '#94a3b8', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                {g.isControl
                  ? (g.ci1 ? `[${FMT_PCT(g.ci1[0])}, ${FMT_PCT(g.ci1[1])}]` : '—')
                  : (g.ci2 ? `[${FMT_PCT(g.ci2[0])}, ${FMT_PCT(g.ci2[1])}]` : '—')}
              </td>
              {!isConv && <td style={{ padding: '0.6rem 0.75rem', color: '#64748b' }}>{FMT_NUM(g.std, 2)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function ResultsPage({ results, config, onReconfigure }) {
  if (!results) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 40 }}>📊</div>
      <p style={{ color: '#64748b' }}>No results yet. Configure and run a simulation first.</p>
      <button className="btn-primary" onClick={onReconfigure}>Configure a Test</button>
    </div>
  )

  const { groups, testResult, power, effectSize, effectSizeLabel, interpretation, recommendations } = results
  const { significant, pValue, testStat, criticalValue, lift, absDiff, testName, df, anova, pairwiseResults } = testResult
  const alpha = testResult.alpha

  const verdictColor = significant ? '#10b981' : config.testType === 'AA' ? (significant ? '#ef4444' : '#10b981') : '#f59e0b'
  const verdictBg    = significant ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.08)'

  return (
    <div style={{ overflowY: 'auto', height: '100vh', padding: '2rem 2.5rem', maxWidth: 960, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: '1.5rem', fontWeight: 800 }}>
            <span className="gradient-text">Experiment Results</span>
          </h1>
          <p style={{ margin: 0, color: '#475569', fontSize: '0.8rem' }}>
            {config.testType} Test · {testName} · Simulated {results.timestamp}
          </p>
        </div>
        <button className="btn-secondary" onClick={onReconfigure}>↺ New Experiment</button>
      </div>

      {/* Verdict banner */}
      <div className="animate-fadeIn" style={{
        marginBottom: '1.5rem', padding: '1.25rem 1.5rem', borderRadius: 12,
        background: interpretation.verdict === 'warning' ? 'rgba(239,68,68,0.08)' : verdictBg,
        border: `1px solid ${interpretation.verdict === 'warning' ? '#ef4444' : verdictColor}40`,
      }}>
        <div style={{ fontSize: '1.05rem', fontWeight: 700, color: interpretation.verdict === 'warning' ? '#f87171' : interpretation.verdict === 'success' ? '#34d399' : '#fbbf24', marginBottom: 6 }}>
          {significant ? '✅' : interpretation.verdict === 'warning' ? '⚠️' : '❌'} {interpretation.headline}
        </div>
        <p style={{ margin: '0 0 8px', color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.65 }}>{interpretation.body}</p>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.8rem', lineHeight: 1.6, fontStyle: 'italic' }}>{interpretation.details}</p>
      </div>

      {/* Key metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px,1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <MetricCard
          label="P-Value"
          value={pValue < 0.0001 ? '< 0.0001' : FMT_NUM(pValue, 4)}
          sub={`vs α = ${alpha.toFixed(2)}`}
          color={pValue < alpha ? '#10b981' : '#f59e0b'}
          tooltip="Probability of observing this result (or more extreme) if H₀ is true. Lower p-value = stronger evidence against null hypothesis."
        />
        <MetricCard
          label={testName === "Welch's T-Test" ? 'T-Statistic' : testName === 'Chi-Square Test' ? 'χ² Statistic' : 'Z-Statistic'}
          value={FMT_NUM(testStat, 3)}
          sub={df ? `df = ${FMT_NUM(df, 1)}` : `Critical: ±${FMT_NUM(criticalValue, 3)}`}
          color="#a5b4fc"
          tooltip="The test statistic measures how many standard errors the observed difference is from zero under the null hypothesis."
        />
        <MetricCard
          label="Effect Size"
          value={FMT_NUM(effectSize, 3)}
          sub={effectSizeLabel + ' effect (Cohen\'s h/d)'}
          color="#c084fc"
          tooltip="Standardized magnitude of the difference. Cohen's h for proportions, Cohen's d for continuous. Negligible <0.2, Small 0.2-0.5, Medium 0.5-0.8, Large >0.8"
        />
        <MetricCard
          label="Statistical Power"
          value={power != null ? (power * 100).toFixed(1) + '%' : 'N/A'}
          sub="Prob. of detecting true effect"
          color={power != null && power >= 0.8 ? '#10b981' : '#f59e0b'}
          tooltip="Probability of correctly rejecting H₀ when the effect is real. Target ≥ 80%. Low power means risk of missing real effects (Type II error)."
        />
        {lift != null && (
          <MetricCard
            label="Relative Lift"
            value={(lift >= 0 ? '+' : '') + (lift * 100).toFixed(2) + '%'}
            sub={`Abs. diff: ${(absDiff >= 0 ? '+' : '') + (absDiff * 100).toFixed(3)}%`}
            color={lift > 0 ? '#10b981' : lift < 0 ? '#ef4444' : '#94a3b8'}
            tooltip="Relative change from control to variant. (+10% means variant performs 10% better than control in relative terms)"
          />
        )}
        <MetricCard
          label="Confidence Level"
          value={(results.config.confidence * 100).toFixed(0) + '%'}
          sub={`H₁: ${config.hypothesis}`}
          color="#6366f1"
          tooltip="The confidence level (1−α) is the long-run probability that confidence intervals contain the true parameter."
        />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.5rem' }}>
        {/* Conversion rate chart */}
        <div className="card">
          <h3 style={{ margin: '0 0 1rem', fontSize: '0.875rem', fontWeight: 700, color: '#f1f5f9' }}>
            {config.metric === 'conversion' ? 'Conversion Rate Comparison' : 'Mean Value Comparison'}
            <span style={{ marginLeft: 8, fontSize: '0.7rem', color: '#475569', fontWeight: 400 }}>with 95% CI</span>
          </h3>
          <SimpleBarChart groups={groups} />
        </div>

        {/* Distribution chart */}
        <div className="card">
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.875rem', fontWeight: 700, color: '#f1f5f9' }}>
            Null Distribution & Test Statistic
          </h3>
          <p style={{ margin: '0 0 0.75rem', fontSize: '0.72rem', color: '#475569' }}>
            Red regions = rejection zone (α). Yellow line = your test statistic.
          </p>
          <DistributionChart testResult={testResult} />
        </div>
      </div>

      {/* Power curve */}
      {config.metric === 'conversion' && groups.length >= 2 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.875rem', fontWeight: 700, color: '#f1f5f9' }}>
            Statistical Power vs Sample Size
            <span style={{ marginLeft: 8, fontSize: '0.7rem', color: '#475569', fontWeight: 400 }}>for observed rates</span>
          </h3>
          <PowerCurveChart config={config} results={results} />
        </div>
      )}

      {/* Pairwise results for ABN */}
      {pairwiseResults && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ margin: '0 0 1rem', fontSize: '0.875rem', fontWeight: 700, color: '#f1f5f9' }}>
            Pairwise Comparisons (vs Control)
            <span style={{ marginLeft: 8, fontSize: '0.7rem', color: '#475569', fontWeight: 400 }}>
              Bonferroni-corrected α = {testResult.correctedAlpha?.toFixed(4)}
            </span>
          </h3>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {pairwiseResults.map(r => (
              <div key={r.name} style={{
                display: 'flex', alignItems: 'center', gap: 16, padding: '0.75rem 1rem',
                background: '#0f172a', borderRadius: 8, border: `1px solid ${r.significant ? '#10b98133' : '#33415533'}`,
              }}>
                <span style={{ flex: 1, fontSize: '0.85rem', fontWeight: 600, color: '#f1f5f9' }}>{r.name}</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#94a3b8' }}>z = {FMT_NUM(r.testStat, 3)}</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#94a3b8' }}>p = {r.pValue < 0.0001 ? '<0.0001' : FMT_NUM(r.pValue, 4)}</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: r.lift >= 0 ? '#34d399' : '#f87171' }}>
                  {r.lift >= 0 ? '+' : ''}{(r.lift * 100).toFixed(2)}%
                </span>
                <span className={`badge ${r.significant ? 'badge-success' : 'badge-neutral'}`}>
                  {r.significant ? 'Significant' : 'Not Significant'}
                </span>
              </div>
            ))}
          </div>
          {anova && (
            <div style={{ marginTop: '0.75rem', padding: '0.625rem 0.875rem', background: 'rgba(99,102,241,0.08)', borderRadius: 8, fontSize: '0.78rem', color: '#94a3b8' }}>
              ANOVA overall: F({anova.dfBetween}, {anova.dfWithin}) = {FMT_NUM(anova.F, 3)}, p = {anova.pValue < 0.0001 ? '< 0.0001' : FMT_NUM(anova.pValue, 4)}
            </div>
          )}
        </div>
      )}

      {/* Group stats table */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '0.875rem', fontWeight: 700, color: '#f1f5f9' }}>Group Statistics</h3>
        <GroupTable groups={groups} metric={config.metric} />
      </div>

      {/* Interpretation */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ margin: '0 0 0.875rem', fontSize: '0.875rem', fontWeight: 700, color: '#a5b4fc' }}>How to Read These Results</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
          {[
            { title: 'The Null Hypothesis (H₀)', body: `H₀: There is NO real difference between groups. Any observed difference is due to random sampling variation.` },
            { title: 'The P-Value Means…', body: `If H₀ were true, you would see a difference this large or larger in ${(pValue * 100).toFixed(2)}% of experiments. ${pValue < alpha ? 'This is unlikely enough to reject H₀.' : 'This is not unlikely enough to reject H₀.'}` },
            { title: 'Type I Error Risk', body: `By setting α = ${alpha.toFixed(2)}, you accept a ${(alpha * 100).toFixed(0)}% chance of a false positive — declaring significance when there's actually no real difference.` },
            { title: 'Type II Error Risk', body: `Power = ${power != null ? (power * 100).toFixed(0) + '%' : 'N/A'}. There is a ${power != null ? (100 - power * 100).toFixed(0) : '?'}% chance of missing a real effect of the observed size (false negative).` },
          ].map(item => (
            <div key={item.title} style={{ padding: '0.875rem', background: '#0f172a', borderRadius: 8, border: '1px solid #1e293b' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#c4b5fd', marginBottom: 4 }}>{item.title}</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.6 }}>{item.body}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ margin: '0 0 1rem', fontSize: '0.875rem', fontWeight: 700, color: '#f1f5f9' }}>Recommendations</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {recommendations.map((rec, i) => (
              <div key={i} style={{
                display: 'flex', gap: 14, padding: '0.875rem 1rem',
                background: '#0f172a', borderRadius: 8,
                borderLeft: `3px solid ${PRIORITY_COLOR[rec.priority]}`,
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f1f5f9' }}>{rec.title}</span>
                    <span style={{ fontSize: '0.65rem', fontWeight: 600, padding: '1px 7px', borderRadius: 99,
                      background: PRIORITY_COLOR[rec.priority] + '20', color: PRIORITY_COLOR[rec.priority],
                      border: `1px solid ${PRIORITY_COLOR[rec.priority]}40` }}>
                      {rec.priority}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', lineHeight: 1.55 }}>{rec.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

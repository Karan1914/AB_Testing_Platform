import { useState } from 'react'

const TERMS = [
  {
    category: 'Experiment Design',
    terms: [
      { term: 'A/B Test', aka: 'Split Test, Controlled Experiment', definition: 'A randomized experiment that compares two versions (A=control, B=variant) of a product feature, design, or message. Users are randomly assigned to see one version, and statistical analysis determines which performs better on a defined metric.', formula: null },
      { term: 'A/A Test', aka: 'Sanity Check', definition: 'An experiment where both groups see the exact same experience. Used to validate your testing infrastructure, randomization quality, and measurement setup. A correctly calibrated A/A test should show no significant difference approximately (1−α)×100% of the time.', formula: null },
      { term: 'A/B/n Test', aka: 'Multivariate Test (MVT)', definition: 'An experiment with one control and two or more treatment variants running simultaneously. Requires multiple comparison correction to control the family-wise error rate. Efficient when you have several competing hypotheses to test.', formula: null },
      { term: 'Control Group', aka: 'Group A, Baseline', definition: 'The group that receives the existing, unchanged experience. Serves as the benchmark against which all variants are compared. Should represent the current production state.', formula: null },
      { term: 'Treatment Group', aka: 'Variant, Group B', definition: 'The group that receives the new, modified experience being tested. Any single experiment should ideally change only ONE thing in the variant vs. control to isolate the causal effect of that specific change.', formula: null },
      { term: 'Randomization', aka: 'Random Assignment', definition: 'The process of randomly assigning users to experimental groups. Ensures that the groups are equivalent on all measured and unmeasured confounding variables, making the treatment the only systematic difference between them. Unit of randomization is typically a user or session.', formula: null },
      { term: 'Novelty Effect', aka: null, definition: 'A temporary performance boost for a new variant simply because it is new and different, not because it is genuinely better. Fades over time as users become accustomed to it. Mitigated by running experiments long enough and using returning users.', formula: null },
    ],
  },
  {
    category: 'Hypothesis Testing',
    terms: [
      { term: 'Null Hypothesis (H₀)', aka: null, definition: 'The default assumption that there is NO real difference between the groups. E.g., "The conversion rates of Control A and Variant B are equal." The goal of a statistical test is to determine whether data provides sufficient evidence to reject H₀.', formula: 'H₀: μ₁ = μ₂  or  H₀: p₁ = p₂' },
      { term: 'Alternative Hypothesis (H₁)', aka: null, definition: 'The claim being tested — that there IS a real difference. H₁: μ₁ ≠ μ₂ (two-tailed) or H₁: μ₂ > μ₁ (one-tailed). You "reject H₀ in favor of H₁" when evidence is strong enough, but you never "prove H₁."', formula: 'H₁: μ₁ ≠ μ₂  (two-tailed)' },
      { term: 'P-Value', aka: null, definition: 'The probability of observing a test statistic as extreme as (or more extreme than) the one computed, assuming H₀ is true. A small p-value (< α) means the data is inconsistent with H₀. Common misinterpretation: p-value is NOT the probability that H₀ is true.', formula: 'P(|T| ≥ |t_obs| | H₀ is true)' },
      { term: 'Significance Level (α)', aka: 'Alpha', definition: 'The threshold below which you reject H₀. Also the acceptable Type I error rate (false positive rate). Set before running the experiment. Industry standard is α = 0.05 (5%). More conservative tests use α = 0.01; less strict ones α = 0.10.', formula: 'Typical: α = 0.05' },
      { term: 'Two-Tailed Test', aka: 'Non-Directional Test', definition: 'Tests whether the variant is different from control in EITHER direction (better OR worse). More conservative and generally recommended because it protects against unexpected negative effects. Splits α across both tails of the distribution.', formula: 'p = 2 × P(Z ≥ |z_obs|)' },
      { term: 'One-Tailed Test', aka: 'Directional Test', definition: 'Tests only whether the variant is BETTER than control. Requires less data to achieve significance but is only appropriate when you have strong prior reason to expect improvement in one direction only. Risk: misses harmful effects.', formula: 'p = P(Z ≥ z_obs)' },
    ],
  },
  {
    category: 'Statistical Tests',
    terms: [
      { term: 'Z-Test (Proportions)', aka: 'Two-Sample Proportion Test', definition: 'Tests whether two proportions are significantly different. Uses the normal approximation to the binomial distribution. Best for large samples (n > 30) and proportion metrics like conversion rate, CTR, or sign-up rate.', formula: 'z = (p̂₁ − p̂₂) / √(p̂(1−p̂)(1/n₁ + 1/n₂))' },
      { term: "Welch's T-Test", aka: 'Two-Sample T-Test', definition: 'Compares means of two independent groups without assuming equal variances (unlike Student\'s t-test). Robust for continuous metrics like revenue, time-on-page, or engagement scores. Works well for both small and large samples.', formula: 't = (x̄₁ − x̄₂) / √(s₁²/n₁ + s₂²/n₂)' },
      { term: 'Chi-Square Test', aka: 'χ² Test of Independence', definition: 'Tests whether two categorical variables are independent. For A/B tests with binary outcomes, it produces the same result as the z-test. Used for 2×2 contingency tables (e.g., converted vs. not converted, by group).', formula: 'χ² = Σ(O − E)² / E' },
      { term: 'ANOVA (F-Test)', aka: 'Analysis of Variance', definition: 'Tests whether the means of three or more groups are equal. Used in A/B/n tests to determine if there is any overall difference before running pairwise comparisons. Followed by post-hoc tests with correction.', formula: 'F = MS_between / MS_within' },
      { term: 'Mann-Whitney U Test', aka: 'Wilcoxon Rank-Sum Test', definition: 'A non-parametric alternative to the t-test that does not assume normal distribution. Compares ranks of observations. Useful for highly skewed metrics like revenue where the normality assumption may not hold.', formula: null },
    ],
  },
  {
    category: 'Error Types & Power',
    terms: [
      { term: 'Type I Error', aka: 'False Positive, α-error', definition: 'Incorrectly rejecting a true H₀ — declaring a winner when there is no real effect. Controlled by your significance level α. At α = 0.05, you accept a 5% chance of false positives. Running many tests inflates this risk.', formula: 'P(Type I) = α' },
      { term: 'Type II Error', aka: 'False Negative, β-error, Miss', definition: 'Failing to reject a false H₀ — missing a real effect that exists. Controlled by statistical power. Underpowered tests have high Type II error rates. Often caused by insufficient sample size.', formula: 'P(Type II) = β = 1 − Power' },
      { term: 'Statistical Power', aka: '1 − β, Sensitivity', definition: 'The probability of correctly detecting a real effect when it exists. Increases with larger sample size, larger effect size, and higher α. Target ≥ 80% (often 80-90%) before running an experiment. Calculated during sample size planning.', formula: 'Power = P(reject H₀ | H₁ true)' },
      { term: 'Sample Size (n)', aka: 'Required n per group', definition: 'Number of observations needed per group to detect the Minimum Detectable Effect with the desired power and confidence. Increases when: baseline rate is near 50%, MDE is small, power target is high, or α is strict.', formula: 'n ≈ (z_α/2 + z_β)² × (p₁(1−p₁) + p₂(1−p₂)) / (p₁−p₂)²' },
    ],
  },
  {
    category: 'Effect & Confidence',
    terms: [
      { term: 'Confidence Interval', aka: 'CI', definition: 'A range of plausible values for the true parameter, constructed so that (1−α)×100% of such intervals would contain the true value in repeated experiments. A 95% CI means: if you ran the experiment 100 times, ~95 CIs would capture the true rate.', formula: 'CI = p̂ ± z_α/2 × √(p̂(1−p̂)/n)' },
      { term: 'Effect Size', aka: "Cohen's h / Cohen's d", definition: 'A standardized measure of the practical magnitude of a difference, independent of sample size. Cohen\'s h is used for proportions; Cohen\'s d for means. Negligible <0.2, Small 0.2–0.5, Medium 0.5–0.8, Large >0.8.', formula: "Cohen's d = |μ₁ − μ₂| / s_pooled" },
      { term: 'Minimum Detectable Effect', aka: 'MDE, Practical Significance Threshold', definition: 'The smallest effect size that is practically meaningful for your business. Used to determine required sample size. Setting it too small requires unrealistically large samples; too large may miss important real-world effects.', formula: null },
      { term: 'Relative Lift', aka: '% Change', definition: 'The percentage improvement of variant over control: (p₂ − p₁) / p₁. A 10% baseline with a 5% absolute improvement is a 50% relative lift. Relative lift is often more intuitive for business stakeholders.', formula: 'Lift = (p₂ − p₁) / p₁ × 100%' },
    ],
  },
  {
    category: 'Common Pitfalls',
    terms: [
      { term: 'Peeking Problem', aka: 'Optional Stopping, p-hacking', definition: 'Repeatedly checking results and stopping early when significance is reached inflates the Type I error rate far above α. For example, checking 5 times at α=0.05 can inflate actual error to ~23%. Use sequential testing or pre-commit to a fixed sample size.', formula: null },
      { term: "Multiple Comparisons Problem", aka: 'Multiple Testing, Family-Wise Error', definition: 'Running many simultaneous tests (as in A/B/n) inflates the probability that at least one will be spuriously significant. With 20 tests at α=0.05, expect ~1 false positive. Fix with Bonferroni correction or Benjamini-Hochberg FDR control.', formula: 'P(≥1 false positive) = 1 − (1−α)^k' },
      { term: 'Bonferroni Correction', aka: null, definition: 'A conservative multiple-testing correction that divides α by the number of comparisons (k). Ensures family-wise error rate ≤ α. For 3 variants vs. control (2 comparisons), use α/2 = 0.025 per test.', formula: 'α_corrected = α / k' },
      { term: "Simpson's Paradox", aka: null, definition: 'A statistical phenomenon where a trend appears in individual groups but reverses when groups are combined. Common when traffic mix differs between control and variant (e.g., different device ratios). Always segment your results.', formula: null },
      { term: 'Sample Ratio Mismatch', aka: 'SRM', definition: 'When the observed group sizes do not match the intended assignment ratio. E.g., you intended 50/50 but got 48/52. Signals a bug in your randomization or tracking. Always perform an SRM check before trusting results.', formula: null },
    ],
  },
]

export default function GlossaryPage() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState(null)

  const categories = TERMS.map(c => c.category)

  const filtered = TERMS.map(cat => ({
    ...cat,
    terms: cat.terms.filter(t => {
      const q = search.toLowerCase()
      return (
        (!q || t.term.toLowerCase().includes(q) || t.definition.toLowerCase().includes(q) || (t.aka || '').toLowerCase().includes(q)) &&
        (!activeCategory || cat.category === activeCategory)
      )
    }),
  })).filter(c => c.terms.length > 0)

  return (
    <div style={{ overflowY: 'auto', height: '100vh', padding: '2rem 2.5rem', maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.5rem', fontWeight: 800 }}>
        <span className="gradient-text">A/B Testing Glossary</span>
      </h1>
      <p style={{ margin: '0 0 1.5rem', color: '#64748b', fontSize: '0.875rem' }}>
        Every term you need to understand and communicate A/B test results.
      </p>

      {/* Search & filter */}
      <div style={{ display: 'flex', gap: 12, marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search terms…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: '1 1 200px', minWidth: 200 }}
        />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => setActiveCategory(null)}
            style={{ padding: '4px 12px', borderRadius: 99, border: `1px solid ${!activeCategory ? '#6366f1' : '#334155'}`, background: !activeCategory ? 'rgba(99,102,241,0.12)' : 'transparent', color: !activeCategory ? '#a5b4fc' : '#64748b', fontSize: '0.75rem', cursor: 'pointer' }}>
            All
          </button>
          {categories.map(c => (
            <button key={c} onClick={() => setActiveCategory(activeCategory === c ? null : c)}
              style={{ padding: '4px 12px', borderRadius: 99, border: `1px solid ${activeCategory === c ? '#6366f1' : '#334155'}`, background: activeCategory === c ? 'rgba(99,102,241,0.12)' : 'transparent', color: activeCategory === c ? '#a5b4fc' : '#64748b', fontSize: '0.75rem', cursor: 'pointer' }}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#475569' }}>
          No terms found for "{search}"
        </div>
      )}

      {filtered.map(cat => (
        <div key={cat.category} style={{ marginBottom: '2rem' }}>
          <h2 style={{ margin: '0 0 1rem', fontSize: '0.875rem', fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {cat.category}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {cat.terms.map(t => (
              <div key={t.term} className="card animate-fadeIn">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                  <div>
                    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f1f5f9' }}>{t.term}</span>
                    {t.aka && <span style={{ marginLeft: 10, fontSize: '0.72rem', color: '#475569' }}>also: {t.aka}</span>}
                  </div>
                </div>
                <p style={{ margin: '0 0 6px', fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.65 }}>{t.definition}</p>
                {t.formula && (
                  <div style={{ marginTop: 8, padding: '0.5rem 0.875rem', background: '#0f172a', borderRadius: 6, border: '1px solid #334155', fontFamily: 'monospace', fontSize: '0.8rem', color: '#a5b4fc' }}>
                    {t.formula}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

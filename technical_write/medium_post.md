# Medium Post

**Title:** I Built an A/B Testing Simulator in React — Without a Single External Math Library

**Subtitle:** What I learned implementing statistical tests from scratch, and why your next experiment might be lying to you.

---

A/B testing is everywhere. Product teams run them on buttons, headlines, checkout flows, and onboarding sequences. But when I started digging into *how* the math actually works, I realized most teams are treating statistics as a black box — trusting tools they can't explain.

So I built one myself.

This is the story of building an interactive A/B Testing Platform: a React application where users can configure experiments, simulate results with real statistical models, and get live, visual feedback on what the numbers actually mean.

---

## What It Does

The app walks users through a 5-step wizard:

1. **Choose test type** — AA (sanity check), AB (standard two-variant), or ABN (multi-variant)
2. **Select your metric** — conversion rate or continuous metric (revenue, session length)
3. **Pick a statistical test** — Z-test for proportions, Welch's T-test for means, Chi-square for categorical
4. **Set parameters** — baseline rate, expected lift, sample size, significance level, statistical power
5. **Review and simulate** — results render with charts, interpretation, and prioritized recommendations

The results page surfaces a bar chart of observed rates, a distribution chart showing overlap between control and variant, a power curve, and — for ABN tests — a pairwise comparison table with Bonferroni-corrected significance flags.

---

## The Math (This Is the Interesting Part)

I made a deliberate choice: **no external statistics library**. Everything is implemented from scratch in `src/utils/statistics.js`. Here's why that mattered.

### Z-Test for Proportions

The two-proportion Z-test is the workhorse of conversion rate experiments:

```js
export function zTestProportions(x1, n1, x2, n2) {
  const p1 = x1 / n1
  const p2 = x2 / n2
  const pPool = (x1 + x2) / (n1 + n2)
  const se = Math.sqrt(pPool * (1 - pPool) * (1 / n1 + 1 / n2))
  const z = (p1 - p2) / se
  const pValue = 2 * (1 - normalCDF(Math.abs(z)))
  return { z, pValue, p1, p2, se }
}
```

The pooled standard error is what most people miss: you're estimating variance under the null hypothesis (where both groups have the same true rate). Once you internalize that, the formula makes intuitive sense.

### Welch's T-Test (Not Student's)

For continuous metrics, I implemented Welch's T-test rather than Student's. The difference matters more than most people think.

Student's T-test assumes equal variance across groups. Welch's doesn't — and in real experiments, you almost never have equal variance. The Welch–Satterthwaite equation approximates degrees of freedom from the observed variances:

```js
export function welchTTest(samples1, samples2) {
  const n1 = samples1.length, n2 = samples2.length
  const m1 = mean(samples1), m2 = mean(samples2)
  const v1 = variance(samples1), v2 = variance(samples2)
  const se = Math.sqrt(v1 / n1 + v2 / n2)
  const t = (m1 - m2) / se
  // Welch–Satterthwaite degrees of freedom
  const df = Math.pow(v1/n1 + v2/n2, 2) /
    (Math.pow(v1/n1, 2)/(n1-1) + Math.pow(v2/n2, 2)/(n2-1))
  const pValue = 2 * tCDF(-Math.abs(t), df)
  return { t, df, pValue, meanDiff: m1 - m2, se }
}
```

### The Gamma Function and Why It's Hiding Everywhere

The T-distribution's CDF involves the regularized incomplete beta function, which requires the gamma function. I used the Lanczos approximation (9-coefficient version) to compute `logGamma` stably, then fed it into the Lentz continued fraction algorithm for the incomplete beta:

```js
function logGamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x)
  x -= 1
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ]
  let sum = c[0]
  for (let i = 1; i <= 8; i++) sum += c[i] / (x + i)
  const t = x + 7.5
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(sum)
}
```

The Lanczos approximation gives 15+ digits of precision across the positive real line. Once you have a stable gamma, the rest of the special functions follow.

---

## Three Things That Changed How I Think About Experiments

### 1. AA Tests Catch Broken Measurement Systems

An AA test runs two identical groups against each other. No actual variant — same experience, same users. If your test returns p < 0.05 on an AA test, your measurement is broken, not your product.

I built this into the simulator as a first-class test type. The interpretation panel explicitly flags AA results and explains what a false positive here implies for downstream AB trust.

### 2. Multiple Comparisons Will Fool You

Run 20 independent AB tests at α = 0.05 and you should expect *one false positive* by chance alone. ABN tests with 4 variants make 6 pairwise comparisons. Without correction, your experiment-wide false positive rate inflates to:

```
1 - (1 - 0.05)^6 ≈ 26%
```

The platform applies Bonferroni correction automatically: divide α by the number of comparisons. Simpler than Holm-Bonferroni or Benjamini-Hochberg, slightly conservative, but transparent enough that non-statisticians can follow the logic.

### 3. Underpowered Tests Are Silent Lies

A test with 40% power has a 60% chance of missing a real effect. You ship the null result, conclude "no difference," and move on. But there *was* a difference — you just didn't have enough data to see it.

The power curve on the results page shows exactly this: how power varies with sample size for your specific baseline rate and target lift. There's an inflection point where marginal gains in power start requiring dramatically more data — and seeing it visually makes the trade-off obvious.

---

## The Tech Stack (And Why Recharts)

- **React 18 + Vite** — fast HMR, ES modules out of the box
- **Recharts** — declarative chart components that compose nicely with React state; no D3 imperative ceremony
- **No backend** — all simulation runs in-browser. Box-Muller transform generates normal samples; binomial sampling loops over Bernoulli trials

The dark slate design system is all vanilla CSS custom properties — no Tailwind runtime needed for the styling approach used here.

---

## What's Next

The platform is a solid foundation for a few natural extensions:
- **Bayesian A/B testing** — posterior distributions instead of p-values
- **Sequential testing** — SPRT or always-valid p-values for peeking without penalty
- **Stratified analysis** — segment-level breakdowns to catch Simpson's paradox

---

## Try It / Get the Code

The project is open source. If you're learning experimentation, teaching it to a team, or just want to see what goes into a statistical test — clone it, run `npm install && npm run dev`, and start breaking things intentionally.

Questions about the implementation? Drop them in the comments.

---

*Tags: A/B Testing, Statistics, React, JavaScript, Data Science, Experimentation, Product Analytics*

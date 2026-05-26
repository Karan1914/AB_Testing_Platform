import {
  zTestProportions,
  welchTTest,
  chiSquare2x2,
  oneWayAnova,
  cohensH,
  cohensD,
  effectSizeLabel,
  proportionTestPower,
  normalInverse,
} from './statistics.js'

// ─── Random data generation ───────────────────────────────────────────

function randn() {
  let u
  do { u = Math.random() } while (u === 0)
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random())
}

function binomialSample(n, p) {
  let count = 0
  for (let i = 0; i < n; i++) if (Math.random() < p) count++
  return count
}

function normalSamples(n, mu, sigma) {
  return Array.from({ length: n }, () => mu + sigma * randn())
}

// ─── Group builder ────────────────────────────────────────────────────

function buildGroups(config) {
  const { testType, baselineRate, expectedLift, variants } = config
  const names = config.variantNames || []

  if (testType === 'AA') {
    return [
      { id: 0, name: names[0] || 'Group A', trueRate: baselineRate, isControl: true },
      { id: 1, name: names[1] || 'Group B', trueRate: baselineRate, isControl: false },
    ]
  }

  if (testType === 'AB') {
    return [
      { id: 0, name: names[0] || 'Control (A)', trueRate: baselineRate, isControl: true },
      {
        id: 1,
        name: names[1] || 'Variant (B)',
        trueRate: Math.min(0.99, baselineRate * (1 + expectedLift)),
        isControl: false,
      },
    ]
  }

  // ABN
  const groups = [{ id: 0, name: names[0] || 'Control (A)', trueRate: baselineRate, isControl: true }]
  for (let i = 1; i < variants; i++) {
    const fraction = i / (variants - 1)
    const lift = expectedLift * (0.3 + 0.7 * fraction) // stagger lifts
    groups.push({
      id: i,
      name: names[i] || `Variant (${String.fromCharCode(65 + i)})`,
      trueRate: Math.min(0.99, baselineRate * (1 + lift)),
      isControl: false,
    })
  }
  return groups
}

// ─── Data generation per group ────────────────────────────────────────

function generateGroupData(group, metric, n) {
  if (metric === 'conversion') {
    const conversions = binomialSample(n, Math.max(0.001, Math.min(0.999, group.trueRate)))
    const rate = conversions / n
    return {
      ...group,
      n,
      conversions,
      rate,
      mean: rate,
      variance: rate * (1 - rate),
      std: Math.sqrt(rate * (1 - rate)),
    }
  }

  if (metric === 'revenue') {
    const mu = group.trueRate   // mean revenue per user
    const sigma = mu * 0.8      // realistic variance
    const samples = normalSamples(n, mu, sigma).map(v => Math.max(0, v))
    const sampleMean = samples.reduce((s, x) => s + x, 0) / n
    const sampleVar = samples.reduce((s, x) => s + (x - sampleMean) ** 2, 0) / (n - 1)
    return {
      ...group,
      n,
      mean: sampleMean,
      rate: sampleMean,
      variance: sampleVar,
      std: Math.sqrt(sampleVar),
    }
  }

  if (metric === 'engagement') {
    const mu = group.trueRate
    const sigma = mu * 0.4
    const samples = normalSamples(n, mu, sigma).map(v => Math.max(0, v))
    const sampleMean = samples.reduce((s, x) => s + x, 0) / n
    const sampleVar = samples.reduce((s, x) => s + (x - sampleMean) ** 2, 0) / (n - 1)
    return {
      ...group,
      n,
      mean: sampleMean,
      rate: sampleMean,
      variance: sampleVar,
      std: Math.sqrt(sampleVar),
    }
  }

  return group
}

// ─── Run the test ─────────────────────────────────────────────────────

function runTest(groupData, config) {
  const { statisticalTest, metric, hypothesis, confidence } = config
  const alpha = 1 - confidence
  const twoTailed = hypothesis === 'two-tailed'
  const ctrl = groupData[0]
  const vari = groupData[1]

  let primary = null

  if (statisticalTest === 'z-test' && metric === 'conversion') {
    primary = zTestProportions({ n1: ctrl.n, x1: ctrl.conversions, n2: vari.n, x2: vari.conversions, twoTailed, alpha })
  } else if (statisticalTest === 't-test') {
    primary = welchTTest({ n1: ctrl.n, m1: ctrl.mean, s1: ctrl.std, n2: vari.n, m2: vari.mean, s2: vari.std, twoTailed, alpha })
  } else if (statisticalTest === 'chi-square' && metric === 'conversion') {
    primary = chiSquare2x2({ n1: ctrl.n, x1: ctrl.conversions, n2: vari.n, x2: vari.conversions })
  }

  if (!primary) {
    // Fallback to z-test
    primary = zTestProportions({ n1: ctrl.n, x1: ctrl.conversions ?? Math.round(ctrl.n * ctrl.rate), n2: vari.n, x2: vari.conversions ?? Math.round(vari.n * vari.rate), twoTailed, alpha })
  }

  // Pairwise comparisons for ABN
  let pairwiseResults = null
  if (groupData.length > 2) {
    const correctedAlpha = alpha / (groupData.length - 1)
    pairwiseResults = groupData.slice(1).map(g => {
      const r = zTestProportions({ n1: ctrl.n, x1: ctrl.conversions, n2: g.n, x2: g.conversions, twoTailed, alpha: correctedAlpha })
      return r ? { name: g.name, ...r, significant: r.pValue < correctedAlpha } : null
    }).filter(Boolean)

    // ANOVA for overall test
    const anovaGroups = groupData.map(g => ({ n: g.n, mean: g.mean, variance: g.variance }))
    const anova = oneWayAnova(anovaGroups)
    primary = { ...primary, anova, pairwiseResults, correctedAlpha }
  }

  return { ...primary, alpha, twoTailed, significant: primary.pValue < alpha }
}

// ─── Interpretation generator ─────────────────────────────────────────

function makeInterpretation(testResult, config, groupData) {
  const { testType, metric, confidence } = config
  const alpha = 1 - confidence
  const ctrl = groupData[0]
  const vari = groupData[1]
  const { pValue, significant, lift, absDiff, testName } = testResult

  const metricLabel = metric === 'conversion' ? 'conversion rate' : metric === 'revenue' ? 'revenue per user' : 'engagement score'
  const ctrlVal = metric === 'conversion' ? (ctrl.rate * 100).toFixed(2) + '%' : ctrl.mean.toFixed(2)
  const varVal  = metric === 'conversion' ? (vari.rate * 100).toFixed(2) + '%' : vari.mean.toFixed(2)

  if (testType === 'AA') {
    if (significant) {
      return {
        headline: 'Warning: Unexpected Significance in AA Test',
        verdict: 'warning',
        body: `Your AA test detected a statistically significant difference (p = ${pValue.toFixed(4)}) even though both groups experience the same thing. This is a red flag — it suggests your randomization may be biased, there are pre-existing user segment differences, or your traffic splitting is flawed. Fix this before running any real A/B tests.`,
        details: `At α = ${alpha}, approximately ${(alpha * 100).toFixed(0)}% of perfectly calibrated AA tests will show false positives by chance. If your AA tests consistently show significance, investigate your assignment mechanism.`,
      }
    }
    return {
      headline: 'AA Test Passed — Infrastructure Validated',
      verdict: 'success',
      body: `No statistically significant difference detected (p = ${pValue.toFixed(4)} > α = ${alpha.toFixed(2)}). Both groups performed as expected when exposed to the identical experience. Your randomization and measurement infrastructure appears correctly calibrated.`,
      details: 'This is the expected result. You can now run real A/B tests with confidence that your platform is not introducing systematic bias.',
    }
  }

  if (significant) {
    const direction = (lift ?? 0) >= 0 ? 'increased' : 'decreased'
    const liftPct = Math.abs((lift ?? 0) * 100).toFixed(1)
    return {
      headline: `Statistically Significant Difference Detected`,
      verdict: 'success',
      body: `The ${metricLabel} ${direction} from ${ctrlVal} (Control) to ${varVal} (Variant), a ${direction === 'increased' ? '+' : '-'}${liftPct}% relative change. With p = ${pValue.toFixed(4)} < α = ${alpha.toFixed(2)}, we reject the null hypothesis. There is strong statistical evidence that the variant performs differently from the control.`,
      details: `This means if the null hypothesis were true (no real difference), you would observe a difference this extreme or more only ${(pValue * 100).toFixed(2)}% of the time. The result is statistically significant at the ${(confidence * 100).toFixed(0)}% confidence level.`,
    }
  }

  return {
    headline: 'No Statistically Significant Difference Found',
    verdict: 'neutral',
    body: `The ${testName} did not reach statistical significance (p = ${pValue.toFixed(4)} > α = ${alpha.toFixed(2)}). The observed difference between ${ctrlVal} (Control) and ${varVal} (Variant) could plausibly be due to random sampling variation.`,
    details: 'A non-significant result does NOT prove the null hypothesis — it means there is insufficient evidence to conclude a real effect exists. Consider increasing your sample size, revisiting your hypothesis, or running the experiment longer.',
  }
}

// ─── Recommendations ──────────────────────────────────────────────────

function makeRecommendations(testResult, power, config, groupData) {
  const recs = []
  const alpha = 1 - config.confidence
  const { significant, lift, pValue, testType } = testResult

  if (power !== null && power < 0.8) {
    const targetN = Math.ceil(groupData[0].n * (0.8 / Math.max(power, 0.01)) ** 1.5)
    recs.push({
      type: 'power',
      priority: 'high',
      title: 'Insufficient Statistical Power',
      description: `Current power ≈ ${(power * 100).toFixed(0)}%. Target is ≥ 80%. Try increasing sample size to ~${targetN.toLocaleString()} per group to reliably detect your target effect size.`,
    })
  }

  if (significant && Math.abs(lift ?? 0) < 0.02) {
    recs.push({
      type: 'practical',
      priority: 'medium',
      title: 'Check Practical Significance',
      description: `Result is statistically significant but the effect is very small (${((lift ?? 0) * 100).toFixed(1)}% relative lift). Evaluate whether this improvement is worth the engineering cost to implement.`,
    })
  }

  if (!significant && (power === null || power >= 0.8)) {
    recs.push({
      type: 'null',
      priority: 'medium',
      title: 'Well-Powered Null Result',
      description: `With adequate power, this non-significant result is informative. The variant likely has a smaller real-world effect than your Minimum Detectable Effect. Consider whether the null is practically acceptable.`,
    })
  }

  if (!significant && (power === null || power < 0.8)) {
    recs.push({
      type: 'extend',
      priority: 'medium',
      title: 'Consider Extending the Test',
      description: `The test may be underpowered. Extending the runtime or collecting more samples could reveal a real effect if one exists.`,
    })
  }

  if (testType === 'ABN' && groupData.length > 2) {
    const numTests = groupData.length - 1
    recs.push({
      type: 'multiple',
      priority: 'high',
      title: 'Multiple Comparison Correction Applied',
      description: `Bonferroni correction applied: adjusted α = ${(alpha / numTests).toFixed(4)} (original α = ${alpha.toFixed(2)} ÷ ${numTests} comparisons). This controls the family-wise error rate.`,
    })
  }

  if (significant && (lift ?? 0) > 0) {
    recs.push({
      type: 'deploy',
      priority: 'low',
      title: 'Gradual Rollout Recommended',
      description: `You have statistical evidence to ship the variant. Consider a staged rollout (10% → 25% → 100%) and monitor downstream metrics for unexpected side effects.`,
    })
  }

  if (testType === 'AA' && !significant) {
    recs.push({
      type: 'proceed',
      priority: 'low',
      title: 'Ready to Run Real Experiments',
      description: `Your AA test passed. Your experimentation platform appears unbiased. You can now run A/B tests with confidence in your measurement setup.`,
    })
  }

  return recs
}

// ─── Main entry ───────────────────────────────────────────────────────

export function runSimulation(config) {
  const groups = buildGroups(config)
  const n = config.sampleSizePerGroup

  const groupData = groups.map(g => generateGroupData(g, config.metric, n))
  const testResult = runTest(groupData, config)

  let power = null
  if (config.metric === 'conversion' && groupData.length >= 2) {
    power = proportionTestPower({
      n: groupData[0].n,
      p1: groupData[0].rate,
      p2: groupData[1].rate,
      alpha: 1 - config.confidence,
      twoTailed: config.hypothesis === 'two-tailed',
    })
  }

  const effectSize = config.metric === 'conversion'
    ? cohensH(groupData[0].rate, groupData[1]?.rate ?? groupData[0].rate)
    : cohensD(groupData[0].mean, groupData[0].std, groupData[1]?.mean ?? groupData[0].mean, groupData[1]?.std ?? groupData[0].std)

  return {
    config,
    groups: groupData,
    testResult,
    power,
    effectSize,
    effectSizeLabel: effectSizeLabel(effectSize),
    interpretation: makeInterpretation(testResult, config, groupData),
    recommendations: makeRecommendations(testResult, power, config, groupData),
    timestamp: new Date().toLocaleString(),
  }
}

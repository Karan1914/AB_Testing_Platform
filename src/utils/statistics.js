// Core statistical functions for A/B testing calculations

const SQRT2 = Math.sqrt(2)
const SQRT2PI = Math.sqrt(2 * Math.PI)

// ─── Internal helpers ───────────────────────────────────────────────

function erf(x) {
  const sign = x >= 0 ? 1 : -1
  x = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * x)
  const y =
    1 -
    (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) *
      t *
      Math.exp(-x * x)
  return sign * y
}

function logGamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x)
  x -= 1
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
    1.5056327351493116e-7,
  ]
  let sum = c[0]
  for (let i = 1; i <= 8; i++) sum += c[i] / (x + i)
  const t = x + 7.5
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(sum)
}

// Regularized incomplete beta I(x; a, b) via continued fractions (Lentz)
function betaI(a, b, x) {
  if (x <= 0) return 0
  if (x >= 1) return 1
  if (x > (a + 1) / (a + b + 2)) return 1 - betaI(b, a, 1 - x)

  const lbeta = logGamma(a) + logGamma(b) - logGamma(a + b)
  const front = Math.exp(a * Math.log(x) + b * Math.log(1 - x) - lbeta) / a

  const FPMIN = 1e-30
  let f = 1,
    C = 1,
    D = 1 - ((a + b) * x) / (a + 1)
  if (Math.abs(D) < FPMIN) D = FPMIN
  D = 1 / D
  f = D

  for (let m = 1; m <= 200; m++) {
    let num = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m))
    D = 1 + num * D
    if (Math.abs(D) < FPMIN) D = FPMIN
    C = 1 + num / C
    if (Math.abs(C) < FPMIN) C = FPMIN
    D = 1 / D
    f *= C * D

    num = (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1))
    D = 1 + num * D
    if (Math.abs(D) < FPMIN) D = FPMIN
    C = 1 + num / C
    if (Math.abs(C) < FPMIN) C = FPMIN
    D = 1 / D
    const delta = C * D
    f *= delta
    if (Math.abs(delta - 1) < 3e-7) break
  }
  return front * f
}

// Regularized lower incomplete gamma P(a, x)
function gammaP(a, x) {
  if (x <= 0) return 0
  if (x < a + 1) {
    let sum = 1 / a,
      term = 1 / a
    for (let n = 1; n < 300; n++) {
      term *= x / (a + n)
      sum += term
      if (Math.abs(term) < 1e-10 * Math.abs(sum)) break
    }
    return sum * Math.exp(-x + a * Math.log(x) - logGamma(a))
  }
  const FPMIN = 1e-30
  let b = x + 1 - a,
    c = 1 / FPMIN,
    d = 1 / b,
    h = d
  for (let i = 1; i <= 300; i++) {
    const an = -i * (i - a)
    b += 2
    d = an * d + b
    if (Math.abs(d) < FPMIN) d = FPMIN
    c = b + an / c
    if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < 3e-7) break
  }
  return 1 - Math.exp(-x + a * Math.log(x) - logGamma(a)) * h
}

// ─── Public API ──────────────────────────────────────────────────────

export function normalPDF(x) {
  return Math.exp(-0.5 * x * x) / SQRT2PI
}

export function normalCDF(x) {
  return 0.5 * (1 + erf(x / SQRT2))
}

// Rational approximation (Beasley-Springer-Moro), error < 4.5e-4
export function normalInverse(p) {
  if (p <= 0) return -Infinity
  if (p >= 1) return Infinity
  const LOW = 0.02425,
    HIGH = 1 - LOW
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239]
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1]
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416]
  if (p < LOW) {
    const q = Math.sqrt(-2 * Math.log(p))
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  }
  if (p <= HIGH) {
    const q = p - 0.5,
      r = q * q
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
  }
  const q = Math.sqrt(-2 * Math.log(1 - p))
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
}

// Student's t-distribution CDF P(T ≤ t | df)
export function tDistCDF(t, df) {
  const x = df / (df + t * t)
  const ib = betaI(df / 2, 0.5, x)
  return t >= 0 ? 1 - 0.5 * ib : 0.5 * ib
}

// Chi-square p-value P(X² > chi2 | df)
export function chiSquarePValue(chi2, df) {
  return 1 - gammaP(df / 2, chi2 / 2)
}

export function mean(arr) {
  return arr.reduce((s, x) => s + x, 0) / arr.length
}

export function sampleVariance(arr) {
  const m = mean(arr)
  return arr.reduce((s, x) => s + (x - m) ** 2, 0) / (arr.length - 1)
}

export function sampleStd(arr) {
  return Math.sqrt(sampleVariance(arr))
}

// ─── Statistical tests ────────────────────────────────────────────────

export function zTestProportions({ n1, x1, n2, x2, twoTailed = true, alpha = 0.05 }) {
  const p1 = x1 / n1,
    p2 = x2 / n2
  const pPool = (x1 + x2) / (n1 + n2)
  const se = Math.sqrt(pPool * (1 - pPool) * (1 / n1 + 1 / n2))
  if (se === 0) return null
  const z = (p1 - p2) / se
  const pValue = twoTailed ? 2 * (1 - normalCDF(Math.abs(z))) : normalCDF(-Math.abs(z))
  const zCrit = normalInverse(1 - alpha / 2)
  const se1 = Math.sqrt(p1 * (1 - p1) / n1)
  const se2 = Math.sqrt(p2 * (1 - p2) / n2)
  return {
    testStat: z,
    pValue,
    p1, p2,
    ci1: [Math.max(0, p1 - zCrit * se1), Math.min(1, p1 + zCrit * se1)],
    ci2: [Math.max(0, p2 - zCrit * se2), Math.min(1, p2 + zCrit * se2)],
    lift: p1 > 0 ? (p2 - p1) / p1 : 0,
    absDiff: p2 - p1,
    se,
    criticalValue: zCrit,
    testName: 'Two-Sample Z-Test',
  }
}

export function welchTTest({ n1, m1, s1, n2, m2, s2, twoTailed = true, alpha = 0.05 }) {
  const v1 = s1 ** 2 / n1,
    v2 = s2 ** 2 / n2
  const se = Math.sqrt(v1 + v2)
  if (se === 0) return null
  const t = (m1 - m2) / se
  const df = (v1 + v2) ** 2 / (v1 ** 2 / (n1 - 1) + v2 ** 2 / (n2 - 1))
  const pValue = twoTailed ? 2 * (1 - tDistCDF(Math.abs(t), df)) : 1 - tDistCDF(Math.abs(t), df)
  const zCrit = normalInverse(1 - alpha / 2)
  const ciDiff = [(m1 - m2) - zCrit * se, (m1 - m2) + zCrit * se]
  const lift = m1 !== 0 ? (m2 - m1) / Math.abs(m1) : 0
  return {
    testStat: t,
    df,
    pValue,
    p1: m1, p2: m2,
    lift,
    absDiff: m2 - m1,
    se,
    ciDiff,
    criticalValue: zCrit,
    testName: "Welch's T-Test",
  }
}

export function chiSquare2x2({ n1, x1, n2, x2 }) {
  const total = n1 + n2
  const tConv = x1 + x2
  const tNo = (n1 - x1) + (n2 - x2)
  if (tConv === 0 || tNo === 0) return null
  const e11 = (n1 * tConv) / total, e12 = (n1 * tNo) / total
  const e21 = (n2 * tConv) / total, e22 = (n2 * tNo) / total
  const chi2 = (x1 - e11) ** 2 / e11 + (n1 - x1 - e12) ** 2 / e12 + (x2 - e21) ** 2 / e21 + (n2 - x2 - e22) ** 2 / e22
  const p1 = x1 / n1, p2 = x2 / n2
  return {
    testStat: chi2,
    df: 1,
    pValue: chiSquarePValue(chi2, 1),
    p1, p2,
    lift: p1 > 0 ? (p2 - p1) / p1 : 0,
    absDiff: p2 - p1,
    criticalValue: 3.841,
    testName: 'Chi-Square Test',
  }
}

export function oneWayAnova(groups) {
  const k = groups.length
  const N = groups.reduce((s, g) => s + g.n, 0)
  const grandMean = groups.reduce((s, g) => s + g.mean * g.n, 0) / N
  const ssBetween = groups.reduce((s, g) => s + g.n * (g.mean - grandMean) ** 2, 0)
  const ssWithin = groups.reduce((s, g) => s + (g.n - 1) * (g.variance || 0), 0)
  const dfB = k - 1, dfW = N - k
  const F = (ssBetween / dfB) / (ssWithin / dfW)
  const pValue = betaI(dfW / 2, dfB / 2, dfW / (dfW + dfB * F))
  return { F, dfBetween: dfB, dfWithin: dfW, pValue, testName: 'One-Way ANOVA' }
}

// ─── Effect size & power ─────────────────────────────────────────────

export function cohensH(p1, p2) {
  return Math.abs(2 * Math.asin(Math.sqrt(p2)) - 2 * Math.asin(Math.sqrt(p1)))
}

export function cohensD(m1, s1, m2, s2) {
  const pooledSD = Math.sqrt((s1 ** 2 + s2 ** 2) / 2)
  return pooledSD > 0 ? Math.abs(m1 - m2) / pooledSD : 0
}

export function effectSizeLabel(d) {
  if (d < 0.2) return 'Negligible'
  if (d < 0.5) return 'Small'
  if (d < 0.8) return 'Medium'
  return 'Large'
}

export function proportionTestPower({ n, p1, p2, alpha = 0.05, twoTailed = true }) {
  const zAlpha = normalInverse(1 - (twoTailed ? alpha / 2 : alpha))
  const seH0 = Math.sqrt((p1 * (1 - p1) + p2 * (1 - p2)) / n)
  if (seH0 === 0) return 0
  const ncp = Math.abs(p2 - p1) / seH0
  if (twoTailed) return normalCDF(ncp - zAlpha) + normalCDF(-ncp - zAlpha)
  return normalCDF(ncp - zAlpha)
}

export function proportionTestSampleSize({ p1, p2, alpha = 0.05, power = 0.8, twoTailed = true }) {
  if (p1 === p2) return Infinity
  const zAlpha = normalInverse(1 - (twoTailed ? alpha / 2 : alpha))
  const zBeta = normalInverse(power)
  const n = ((zAlpha + zBeta) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2))) / (p2 - p1) ** 2
  return Math.ceil(Math.abs(n))
}

// ─── Visualization helpers ────────────────────────────────────────────

export function normalCurvePoints(center, sd, numPts = 120) {
  const pts = []
  for (let i = 0; i <= numPts; i++) {
    const x = center - 4 * sd + (8 * sd * i) / numPts
    pts.push({ x: parseFloat(x.toFixed(4)), y: normalPDF((x - center) / sd) / sd })
  }
  return pts
}

export function testDistributionPoints({ testStat, criticalValue, numPts = 200 }) {
  const pts = []
  for (let i = 0; i <= numPts; i++) {
    const x = -4 + (8 * i) / numPts
    const y = normalPDF(x)
    pts.push({
      x: parseFloat(x.toFixed(3)),
      y,
      rejected: Math.abs(x) > criticalValue ? y : 0,
      accepted: Math.abs(x) <= criticalValue ? y : 0,
    })
  }
  return pts
}

export function powerCurveData({ p1, p2, alpha = 0.05, twoTailed = true, maxN = 5000 }) {
  const pts = []
  for (let n = 50; n <= maxN; n += Math.max(10, Math.floor(maxN / 100))) {
    const pw = proportionTestPower({ n, p1, p2, alpha, twoTailed })
    pts.push({ n, power: parseFloat((pw * 100).toFixed(1)) })
  }
  return pts
}

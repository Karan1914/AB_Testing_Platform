# LinkedIn Post

---

**I built an A/B Testing Simulator from scratch — here's why every product person should care about the math behind "ship it or kill it" decisions.**

Most companies run A/B tests. Very few understand what's actually happening under the hood.

I spent the last few weeks building an interactive A/B Testing Platform — a React app where you can simulate experiments, visualize statistical distributions, and get plain-English explanations of results. No backend. All the math runs live in the browser.

Here's what building it taught me:

**🔢 The math is not optional.**
P-values, Welch's T-test, Chi-square — these aren't just jargon. They're the difference between shipping a feature that helps users and shipping one that looks like it helps (but doesn't). I implemented every formula from scratch: Lanczos gamma approximation, Lentz continued fractions for the incomplete beta function. Understanding *why* these work changed how I think about data.

**⚠️ AA tests are underrated.**
Before running an AB test, run an AA test — two identical groups. If you see a "significant" result there, your measurement system is broken. I built this directly into the simulator and it's eye-opening how often it catches instrumentation bugs.

**📊 Multiple variants = multiple problems.**
ABN tests (3+ variants) need Bonferroni correction or you're inflating false positive rates with every added arm. The platform calculates adjusted alpha automatically and shows you why that matters with a live power curve.

**The features:**
→ AB, AA, and ABN test configuration wizard
→ Z-test, Welch's T-test, Chi-square statistical tests
→ Power analysis and sample size calculator
→ Distribution charts and pairwise comparison tables
→ Natural-language result interpretation
→ 35-term searchable A/B testing glossary
→ URL comparison tool for visual diff of variants

Built with React + Vite, Recharts for visualization, zero external math libraries.

If you're in product, growth, data science, or engineering — understanding A/B testing at this level is a genuine competitive advantage.

Happy to share the repo. Drop a comment or DM me.

#ABTesting #ProductAnalytics #DataScience #Statistics #React #ExperimentDesign #GrowthEngineering

---
*Target: ~1,200 characters. Best posted Tuesday–Thursday, 8–10am local time.*

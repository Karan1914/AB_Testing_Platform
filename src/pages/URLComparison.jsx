import { useState, useRef } from 'react'

function VersionPanel({ version, label, color }) {
  const [url, setUrl] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [mode, setMode] = useState('url') // 'url' | 'html'
  const [htmlContent, setHtmlContent] = useState('')
  const [blobUrl, setBlobUrl] = useState('')
  const fileRef = useRef()

  const loadUrl = () => {
    setError('')
    setLoaded(false)
    if (!url.trim()) { setError('Please enter a URL'); return }
    try {
      const u = new URL(url.trim().startsWith('http') ? url.trim() : 'https://' + url.trim())
      setUrl(u.href)
      setLoaded(true)
    } catch {
      setError('Invalid URL format')
    }
  }

  const loadHtml = () => {
    setError('')
    if (!htmlContent.trim()) { setError('Please paste some HTML'); return }
    const blob = new Blob([htmlContent], { type: 'text/html' })
    const prev = blobUrl
    const next = URL.createObjectURL(blob)
    setBlobUrl(next)
    setLoaded(true)
    if (prev) URL.revokeObjectURL(prev)
  }

  const loadFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setHtmlContent(ev.target.result)
      setMode('html')
    }
    reader.readAsText(file)
  }

  const iframeSrc = mode === 'html' ? blobUrl : url

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: color }} />
        <h3 style={{ margin: 0, fontSize: '0.875rem', fontWeight: 700, color: '#f1f5f9' }}>{label}</h3>
      </div>

      {/* Mode toggle */}
      <div style={{ display: 'flex', background: '#0f172a', borderRadius: 8, padding: 2, gap: 2 }}>
        {[['url', '🔗 URL'], ['html', '📄 HTML Code']].map(([id, lbl]) => (
          <button key={id} onClick={() => { setMode(id); setLoaded(false); setError('') }}
            style={{
              flex: 1, padding: '0.4rem', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 500,
              background: mode === id ? '#1e293b' : 'transparent',
              color: mode === id ? '#f1f5f9' : '#475569',
            }}>{lbl}</button>
        ))}
      </div>

      {mode === 'url' && (
        <div style={{ display: 'flex', gap: 8 }}>
          <input type="text" placeholder="https://example.com or GitHub Pages URL…" value={url} onChange={e => { setUrl(e.target.value); setLoaded(false) }}
            onKeyDown={e => e.key === 'Enter' && loadUrl()}
            style={{ flex: 1 }} />
          <button className="btn-primary" onClick={loadUrl} style={{ padding: '0.5rem 0.875rem', fontSize: '0.8rem' }}>Load</button>
        </div>
      )}

      {mode === 'html' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-secondary" onClick={() => fileRef.current.click()} style={{ fontSize: '0.78rem', padding: '0.4rem 0.875rem' }}>
              📁 Upload HTML File
            </button>
            <input ref={fileRef} type="file" accept=".html,.htm" style={{ display: 'none' }} onChange={loadFile} />
            <button className="btn-primary" onClick={loadHtml} style={{ fontSize: '0.78rem', padding: '0.4rem 0.875rem' }}>
              ▶ Render
            </button>
          </div>
          <textarea
            rows={4}
            placeholder="Paste your HTML here…"
            value={htmlContent}
            onChange={e => { setHtmlContent(e.target.value); setLoaded(false) }}
            style={{
              width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: 6,
              color: '#f1f5f9', padding: '0.625rem', fontSize: '0.78rem', fontFamily: 'monospace',
              resize: 'vertical', outline: 'none',
            }}
          />
        </div>
      )}

      {error && <p style={{ margin: 0, fontSize: '0.78rem', color: '#f87171' }}>{error}</p>}

      {/* Preview area */}
      <div style={{
        flex: 1, minHeight: 400, borderRadius: 10, overflow: 'hidden',
        border: `2px solid ${loaded ? color : '#334155'}`,
        background: '#0f172a', position: 'relative',
      }}>
        {!loaded ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, color: '#334155' }}>
            <div style={{ fontSize: 48 }}>{mode === 'url' ? '🌐' : '📄'}</div>
            <p style={{ margin: 0, fontSize: '0.8rem' }}>
              {mode === 'url' ? 'Enter a URL above to preview' : 'Paste HTML above and click Render'}
            </p>
          </div>
        ) : (
          <iframe
            src={iframeSrc}
            style={{ width: '100%', height: '100%', border: 'none', minHeight: 400 }}
            title={label}
            sandbox="allow-scripts allow-same-origin allow-forms"
            onError={() => setError('Could not load — the site may block embedding (X-Frame-Options). Try HTML mode instead.')}
          />
        )}
      </div>

      {loaded && mode === 'url' && (
        <p style={{ margin: 0, fontSize: '0.7rem', color: '#475569' }}>
          ⚠️ Some sites block iframe embedding. If the preview is blank, use HTML mode.
        </p>
      )}
    </div>
  )
}

export default function URLComparison() {
  return (
    <div style={{ overflowY: 'auto', height: '100vh', padding: '2rem 2.5rem' }}>
      <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.5rem', fontWeight: 800 }}>
        <span className="gradient-text">Side-by-Side Comparison</span>
      </h1>
      <p style={{ margin: '0 0 1rem', color: '#64748b', fontSize: '0.875rem' }}>
        Preview two versions of a page side by side. Load URLs, paste HTML, or upload local HTML files.
      </p>

      <div className="card" style={{ marginBottom: '1.5rem', background: 'rgba(99,102,241,0.06)', borderColor: 'rgba(99,102,241,0.2)' }}>
        <div style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.7 }}>
          <strong style={{ color: '#a5b4fc' }}>What this tool does:</strong> Lets you visually compare two versions of any web page before running an experiment — helpful for design reviews and hypothesis formulation. <br />
          <strong style={{ color: '#a5b4fc' }}>Tips:</strong> Use <strong>HTML mode</strong> for local files or static HTML. For live URLs, the site must allow iframe embedding (many production sites block it via X-Frame-Options or CSP). GitHub Pages and raw HTML files work well.
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
        <VersionPanel version="A" label="Version A — Control" color="#6366f1" />
        <div style={{ width: 1, minHeight: 500, background: '#1e293b', alignSelf: 'stretch', flexShrink: 0 }} />
        <VersionPanel version="B" label="Version B — Variant" color="#10b981" />
      </div>

      {/* Tips */}
      <div style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
        {[
          { icon: '💡', title: 'Focus on One Change', desc: 'For valid A/B tests, ensure your control and variant differ by exactly one element.' },
          { icon: '📐', title: 'Check Visual Hierarchy', desc: 'Does the CTA stand out? Is the information architecture clear in both versions?' },
          { icon: '📱', title: 'Test Responsiveness', desc: 'Resize your browser to check how both versions behave on mobile screen sizes.' },
          { icon: '⚡', title: 'Performance Matters', desc: "Slower page load on the variant can negate UX improvements. Monitor Core Web Vitals." },
        ].map(tip => (
          <div key={tip.title} style={{ padding: '0.875rem', background: '#1e293b', borderRadius: 8, border: '1px solid #334155' }}>
            <div style={{ fontSize: 20, marginBottom: 6 }}>{tip.icon}</div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>{tip.title}</div>
            <div style={{ fontSize: '0.74rem', color: '#64748b', lineHeight: 1.5 }}>{tip.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

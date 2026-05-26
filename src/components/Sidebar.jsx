import { useState } from 'react'

const NAV = [
  { id: 'home',       icon: '🏠', label: 'Home',          sub: 'Overview' },
  { id: 'configure',  icon: '⚙️',  label: 'Configure',     sub: 'Set up your test' },
  { id: 'simulate',   icon: '▶️',  label: 'Simulate',      sub: 'Run experiment' },
  { id: 'results',    icon: '📊', label: 'Results',        sub: 'Analyze output' },
  { id: 'glossary',   icon: '📖', label: 'Glossary',       sub: 'Learn the terms' },
  { id: 'comparison', icon: '🔀', label: 'URL Comparison', sub: 'Compare versions' },
]

export default function Sidebar({ currentPage, onNavigate, hasResults }) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      style={{
        width: collapsed ? 64 : 220,
        minWidth: collapsed ? 64 : 220,
        background: '#0d1526',
        borderRight: '1px solid #1e293b',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s ease',
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, flexShrink: 0,
        }}>🧪</div>
        {!collapsed && (
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#f1f5f9', lineHeight: 1.2 }}>AB Testing</div>
            <div style={{ fontSize: '0.7rem', color: '#6366f1' }}>Educational Platform</div>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '0.5rem 0', overflowY: 'auto' }}>
        {NAV.map(item => {
          const active = currentPage === item.id
          const disabled = item.id === 'results' && !hasResults
          return (
            <button
              key={item.id}
              onClick={() => !disabled && onNavigate(item.id)}
              title={collapsed ? item.label : ''}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: collapsed ? '0.75rem' : '0.65rem 1rem',
                border: 'none',
                background: active ? 'rgba(99,102,241,0.15)' : 'transparent',
                borderLeft: active ? '3px solid #6366f1' : '3px solid transparent',
                cursor: disabled ? 'default' : 'pointer',
                opacity: disabled ? 0.35 : 1,
                transition: 'all 0.15s',
                justifyContent: collapsed ? 'center' : 'flex-start',
              }}
              onMouseEnter={e => { if (!active && !disabled) e.currentTarget.style.background = 'rgba(99,102,241,0.07)' }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
            >
              <span style={{ fontSize: collapsed ? 20 : 17, flexShrink: 0 }}>{item.icon}</span>
              {!collapsed && (
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: active ? 600 : 500, color: active ? '#a5b4fc' : '#94a3b8' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '0.68rem', color: '#475569' }}>{item.sub}</div>
                </div>
              )}
            </button>
          )
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(c => !c)}
        style={{
          margin: '0.5rem', padding: '0.6rem',
          background: '#1e293b', border: '1px solid #334155',
          borderRadius: 8, cursor: 'pointer', color: '#64748b',
          fontSize: '0.75rem', display: 'flex', alignItems: 'center',
          justifyContent: 'center', gap: 6, transition: 'all 0.15s',
        }}
      >
        {collapsed ? '→' : '← Collapse'}
      </button>
    </aside>
  )
}

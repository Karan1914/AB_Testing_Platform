import { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import HomePage from './pages/HomePage.jsx'
import ConfigurePage from './pages/ConfigurePage.jsx'
import SimulatePage from './pages/SimulatePage.jsx'
import ResultsPage from './pages/ResultsPage.jsx'
import GlossaryPage from './pages/GlossaryPage.jsx'
import URLComparison from './pages/URLComparison.jsx'

const DEFAULT_CONFIG = {
  testType: 'AB',
  metric: 'conversion',
  statisticalTest: 'z-test',
  hypothesis: 'two-tailed',
  confidence: 0.95,
  sampleSizePerGroup: 1000,
  variants: 2,
  baselineRate: 0.10,
  expectedLift: 0.20,
  variantNames: ['Control (A)', 'Variant (B)'],
}

export default function App() {
  const [page, setPage] = useState('home')
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const [results, setResults] = useState(null)
  const [prevSimPage, setPrevSimPage] = useState(null)

  const navigate = (p) => {
    if (p === 'simulate') setPrevSimPage(page)
    setPage(p)
  }

  const handleSimComplete = (r) => {
    setResults(r)
    setPage('results')
  }

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <HomePage onStart={() => navigate('configure')} />
      case 'configure':
        return (
          <ConfigurePage
            config={config}
            setConfig={setConfig}
            onSimulate={() => navigate('simulate')}
          />
        )
      case 'simulate':
        return <SimulatePage config={config} onComplete={handleSimComplete} />
      case 'results':
        return (
          <ResultsPage
            results={results}
            config={config}
            onReconfigure={() => navigate('configure')}
          />
        )
      case 'glossary':
        return <GlossaryPage />
      case 'comparison':
        return <URLComparison />
      default:
        return <HomePage onStart={() => navigate('configure')} />
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar currentPage={page} onNavigate={navigate} hasResults={!!results} />
        <main style={{ flex: 1, overflow: 'hidden' }}>
          {renderPage()}
        </main>
      </div>
      <footer style={{
        flexShrink: 0, padding: '0.4rem 1.5rem', background: '#0f172a',
        borderTop: '1px solid #1e293b', display: 'flex', alignItems: 'center',
        justifyContent: 'center', gap: 6, fontSize: '0.7rem', color: '#475569',
      }}>
        Built by&nbsp;<a href="https://github.com/Karan1914" target="_blank" rel="noopener noreferrer"
          style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}>Karan Chandra</a>
        &nbsp;&mdash;&nbsp;
        <a href="https://github.com/Karan1914/AB_Testing_Platform" target="_blank" rel="noopener noreferrer"
          style={{ color: '#6366f1', textDecoration: 'none' }}>GitHub</a>
      </footer>
    </div>
  )
}

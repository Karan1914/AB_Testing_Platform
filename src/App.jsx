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
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar currentPage={page} onNavigate={navigate} hasResults={!!results} />
      <main style={{ flex: 1, overflow: 'hidden' }}>
        {renderPage()}
      </main>
    </div>
  )
}

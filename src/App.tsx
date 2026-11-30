import Terminal from './terminal/Terminal'
import CertificatesPage from './components/CertificatesPage'

// shortcut: one extra page, so a path check instead of a router; add react-router if more pages come
function App() {
  return window.location.pathname.replace(/\/$/, '') === '/certificates' ? <CertificatesPage /> : <Terminal />
}

export default App

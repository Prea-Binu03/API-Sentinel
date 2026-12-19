
import { useState, useEffect } from 'react'
import './App.css'

// Vercel uses VITE_API_URL; local development falls back to localhost.
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [method, setMethod] = useState('GET')
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/posts')
  const [requestBody, setRequestBody] = useState(
    '{\n  "title": "API Sentinel Test",\n  "body": "Testing API",\n  "userId": 1\n}'
  )
  const [headersText, setHeadersText] = useState(
    '{\n  "Content-Type": "application/json"\n}'
  )
  const [activeTab, setActiveTab] = useState('Body')
  const [response, setResponse] = useState(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const [collections, setCollections] = useState([])
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [historyResponse, collectionsResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/requests`),
          fetch(`${API_BASE_URL}/api/collections`)
        ])

        const historyResult = await historyResponse.json()
        const collectionsResult = await collectionsResponse.json()

        if (historyResult.success) {
          setHistory(historyResult.data.map(item => ({
            ...item,
            id: item._id,
            time: item.responseTime,
            success: item.status >= 200 && item.status < 400
          })))
        }

        if (collectionsResult.success) {
          const savedRequests = collectionsResult.data.flatMap(collection =>
            (collection.requests || []).map((request, index) => ({
              id: `${collection._id}-${index}`,
              collectionId: collection._id,
              name: collection.name,
              method: request.method,
              url: request.url,
              requestBody: request.body ? JSON.stringify(request.body, null, 2) : '',
              headersText: JSON.stringify(request.headers || {}, null, 2)
            }))
          )
          setCollections(savedRequests)
        }
      } catch (error) {
        console.error('Failed to fetch data:', error)
      }
    }

    fetchData()
  }, [])

  const navigation = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'API Tester', icon: '⇄' },
    { name: 'History', icon: '◷' },
    { name: 'Collections', icon: '▤' },
    { name: 'Monitoring', icon: '◉' }
  ]

  const sendRequest = async () => {
    if (!url.trim()) {
      alert('Please enter an API URL')
      return
    }

    let parsedHeaders 

    try {
      parsedHeaders = JSON.parse(headersText || '{}')
    } catch {
      alert('Invalid Headers JSON. Please check your headers.')
      return
    }

    if (method !== 'GET' && method !== 'DELETE') {
      try {
        JSON.parse(requestBody)
      } catch {
        alert('Invalid JSON in request body.')
        return
      }
    }

    setLoading(true)
    setResponse(null)
    const startTime = performance.now()

    try {
      const options = {
        method,
        headers: parsedHeaders
      }

      if (method !== 'GET' && method !== 'DELETE') {
        options.body = requestBody
      }

      const result = await fetch(url, options)
      const data = await result.text()
      const elapsed = Math.round(performance.now() - startTime)

      const resultData = {
        status: result.status,
        time: elapsed,
        size: new Blob([data]).size,
        body: data,
        success: result.ok
      }

      setResponse(resultData)

      const historyResponse = await fetch(`${API_BASE_URL}/api/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method,
          url,
          status: result.status,
          responseTime: elapsed,
          responseBody: data
        })
      })
      const historyResult = await historyResponse.json()

      if (!historyResponse.ok || !historyResult.success) {
        throw new Error(historyResult.message || 'Could not save request history')
      }

      setHistory(prev => [{
        ...historyResult.data,
        id: historyResult.data._id,
        time: historyResult.data.responseTime,
        success: historyResult.data.status >= 200 && historyResult.data.status < 400
      }, ...prev])
    } catch (error) {
      const elapsed = Math.round(performance.now() - startTime)

      setResponse({
        status: 'Error',
        time: elapsed,
        size: 0,
        body: error.message,
        success: false
      })

      try {
        const historyResponse = await fetch(`${API_BASE_URL}/api/requests`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            method,
            url,
            status: 0,
            responseTime: elapsed,
            responseBody: error.message
          })
        })
        const historyResult = await historyResponse.json()

        if (historyResponse.ok && historyResult.success) {
          setHistory(prev => [{
            ...historyResult.data,
            id: historyResult.data._id,
            time: historyResult.data.responseTime,
            success: false,
            status: 'Error'
          }, ...prev])
        }
      } catch (saveError) {
        console.error('Could not save failed request history:', saveError)
      }
    } finally {
      setLoading(false)
    }
  }

  const saveCollection = async () => {
    if (!url.trim()) {
      alert('Enter an API URL before saving.')
      return
    }

    let parsedHeaders
    let parsedBody = null

    try {
      parsedHeaders = JSON.parse(headersText || '{}')
      if (method !== 'GET' && method !== 'DELETE' && requestBody.trim()) {
        parsedBody = JSON.parse(requestBody)
      }
    } catch {
      alert('Please check your Headers and Body JSON.')
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/collections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${method} - ${url}`,
          description: 'Saved API request',
          requests: [{ method, url, body: parsedBody, headers: parsedHeaders }]
        })
      })
      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not save collection')
      }

      const savedRequest = result.data.requests[0]
      setCollections(prev => [{
        id: `${result.data._id}-0`,
        collectionId: result.data._id,
        name: result.data.name,
        method: savedRequest.method,
        url: savedRequest.url,
        requestBody: savedRequest.body ? JSON.stringify(savedRequest.body, null, 2) : '',
        headersText: JSON.stringify(savedRequest.headers || {}, null, 2)
      }, ...prev])

      alert('Request saved to MongoDB Collections!')
    } catch (error) {
      alert(error.message)
    }
  }

  const loadCollection = item => {
    setMethod(item.method)
    setUrl(item.url)
    setRequestBody(item.requestBody)
    setHeadersText(item.headersText)
    setActivePage('API Tester')
    setResponse(null)
  }

  const averageTime = history.length
    ? Math.round(history.reduce((sum, item) => sum + (item.time || 0), 0) / history.length)
    : 0

  const successfulRequests = history.filter(item => item.success).length
  const failedRequests = history.length - successfulRequests

  const renderResponseBody = () => {
    if (!response) return ''

    try {
      return JSON.stringify(JSON.parse(response.body), null, 2)
    } catch {
      return response.body
    }
  }

  const renderDashboard = () => (
    <>
      <section className="welcome">
        <div>
          <span className="eyebrow">WORKSPACE OVERVIEW</span>
          <h1>Welcome to API Sentinel</h1>
          <p>Monitor, test and manage your APIs from one place.</p>
        </div>
        <button className="primary-btn" onClick={() => setActivePage('API Tester')}>
          + New Request
        </button>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <span>Total Requests</span>
          <h2>{history.length}</h2>
          <small>Requests this session</small>
        </div>
        <div className="stat-card">
          <span>Successful Requests</span>
          <h2>{successfulRequests}</h2>
          <small>Successful responses</small>
        </div>
        <div className="stat-card">
          <span>Failed Requests</span>
          <h2>{failedRequests}</h2>
          <small>Errors detected</small>
        </div>
        <div className="stat-card">
          <span>Avg. Response Time</span>
          <h2>{averageTime} ms</h2>
          <small>Average latency</small>
        </div>
      </section>

      <section className="content-panel">
        <div className="section-heading">
          <div>
            <h2>Recent Activity</h2>
            <p>Your latest API requests.</p>
          </div>
          <button className="secondary-btn" onClick={() => setActivePage('History')}>
            View All
          </button>
        </div>
        {history.length === 0 ? (
          <div className="empty-state">
            <span>⇄</span>
            <h3>No activity yet</h3>
            <p>Send your first API request to see activity here.</p>
            <button className="primary-btn" onClick={() => setActivePage('API Tester')}>
              Open API Tester
            </button>
          </div>
        ) : (
          <div className="history-list">
            {history.slice(0, 5).map(item => (
              <div className="history-row" key={item.id}>
                <strong className="method-label">{item.method}</strong>
                <span className="history-url">{item.url}</span>
                <span className={item.success ? 'success' : 'error'}>{item.status}</span>
                <span>{item.time} ms</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )

  const renderApiTester = () => (
    <section className="content-panel api-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">DEVELOPER TOOL</span>
          <h2>API Request Tester</h2>
          <p>Send HTTP requests and inspect API responses.</p>
        </div>
        <span className="live-badge">● LIVE TESTING</span>
      </div>

      <div className="request-bar">
        <select value={method} onChange={e => setMethod(e.target.value)}>
          <option>GET</option>
          <option>POST</option>
          <option>PUT</option>
          <option>DELETE</option>
        </select>

        <input
          type="text"
          value={url}
          onChange={e => setUrl(e.target.value)}
          placeholder="Enter API URL"
        />

        <button className="send-btn" onClick={sendRequest} disabled={loading}>
          {loading ? 'Sending...' : '▶ Send'}
        </button>
      </div>

      <div className="tabs">
        {['Body', 'Headers'].map(tab => (
          <button
            key={tab}
            className={activeTab === tab ? 'tab selected' : 'tab'}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Body' ? (
        <textarea
          className="request-editor"
          value={requestBody}
          onChange={e => setRequestBody(e.target.value)}
          spellCheck="false"
          placeholder="Enter JSON request body"
        />
      ) : (
        <textarea
          className="request-editor"
          value={headersText}
          onChange={e => setHeadersText(e.target.value)}
          spellCheck="false"
          placeholder='{"Content-Type": "application/json"}'
        />
      )}

      <div className="request-actions">
        <button className="secondary-btn" onClick={saveCollection}>
          + Save Request
        </button>
      </div>

      <div className="response-section">
        <h3>Response</h3>

        {response ? (
          <>
            <div className="response-meta">
              <span className={response.success ? 'success' : 'error'}>
                ● {response.status}
              </span>
              <span>{response.time} ms</span>
              <span>{response.size} bytes</span>
            </div>
            <pre className="response-editor">{renderResponseBody()}</pre>
          </>
        ) : (
          <div className="empty-response">
            <span>⇄</span>
            <p>Your API response will appear here.</p>
            <small>Enter an API URL and click Send.</small>
          </div>
        )}
      </div>
    </section>
  )

  const renderHistory = () => (
    <section className="content-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">REQUEST LOGS</span>
          <h2>Request History</h2>
          <p>Review API requests made during this session.</p>
        </div>
        <button className="secondary-btn" onClick={async () => {
          try {
            const result = await fetch(`${API_BASE_URL}/api/requests`, { method: 'DELETE' })
            const data = await result.json()
            if (!result.ok || !data.success) throw new Error(data.message || 'Could not clear history')
            setHistory([])
          } catch (error) {
            alert(error.message)
          }
        }}>
          Clear History
        </button>
      </div>

      {history.length === 0 ? (
        <div className="empty-state">
          <span>◷</span>
          <h3>No requests recorded</h3>
          <p>Your API request history will appear here.</p>
        </div>
      ) : (
        <div className="history-list">
          {history.map(item => (
            <div className="history-row" key={item.id}>
              <strong className="method-label">{item.method}</strong>
              <span className="history-url">{item.url}</span>
              <span className={item.success ? 'success' : 'error'}>{item.status}</span>
              <span>{item.time} ms</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )

  const renderCollections = () => (
    <section className="content-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">SAVED REQUESTS</span>
          <h2>Collections</h2>
          <p>Save and reuse your frequently used API requests.</p>
        </div>
        <button className="primary-btn" onClick={() => setActivePage('API Tester')}>
          + Create Request
        </button>
      </div>

      {collections.length === 0 ? (
        <div className="empty-state">
          <span>▤</span>
          <h3>No saved requests</h3>
          <p>Open API Tester and select Save Request to add one here.</p>
        </div>
      ) : (
        <div className="collection-list">
          {collections.map(item => (
            <div className="collection-row" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <p>{item.url}</p>
              </div>
              <div className="collection-actions">
                <button className="secondary-btn" onClick={() => loadCollection(item)}>
                  Load
                </button>
                <button
                  className="danger-btn"
                  onClick={async () => {
                    try {
                      const result = await fetch(`${API_BASE_URL}/api/collections/${item.collectionId}`, {
                        method: 'DELETE'
                      })
                      const data = await result.json()
                      if (!result.ok || !data.success) throw new Error(data.message || 'Delete failed')
                      setCollections(prev => prev.filter(saved => saved.collectionId !== item.collectionId))
                    } catch (error) {
                      alert(error.message)
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )

  const renderMonitoring = () => (
    <section className="content-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">API HEALTH</span>
          <h2>Monitoring</h2>
          <p>Review the current API testing and health overview.</p>
        </div>
        <span className="live-badge">● SESSION ACTIVE</span>
      </div>

      <div className="monitor-grid">
        <div className="stat-card">
          <span>Requests Tested</span>
          <h2>{history.length}</h2>
          <small>Current session</small>
        </div>
        <div className="stat-card">
          <span>Successful</span>
          <h2>{successfulRequests}</h2>
          <small>Successful responses</small>
        </div>
        <div className="stat-card">
          <span>Failed</span>
          <h2>{failedRequests}</h2>
          <small>Failed responses</small>
        </div>
        <div className="stat-card">
          <span>Average Latency</span>
          <h2>{averageTime} ms</h2>
          <small>Response time</small>
        </div>
      </div>

      <div className="info-note">
        <strong>Monitoring status</strong>
        <p>
          This page currently displays statistics from your testing session.
          Automated scheduled API monitoring will be added with the backend.
        </p>
      </div>
    </section>
  )

  const renderSettings = () => (
    <section className="content-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">PREFERENCES</span>
          <h2>Settings</h2>
          <p>Manage your API Sentinel workspace.</p>
        </div>
      </div>

      <div className="settings-card">
        <div>
          <strong>Application</strong>
          <p>API Sentinel – API Monitoring & Testing Platform</p>
        </div>
        <span className="settings-tag">Version 1.0</span>
      </div>

      <div className="settings-card">
        <div>
          <strong>Session data</strong>
          <p>Clear request history and saved collections from this session.</p>
        </div>
        <button
          className="danger-btn"
          onClick={async () => {
            try {
              const historyResult = await fetch(`${API_BASE_URL}/api/requests`, { method: 'DELETE' })
              if (!historyResult.ok) throw new Error('Could not clear request history')

              const collectionIds = [...new Set(collections.map(item => item.collectionId))]
              const deleteResults = await Promise.all(collectionIds.map(id =>
                fetch(`${API_BASE_URL}/api/collections/${id}`, { method: 'DELETE' })
              ))
              if (deleteResults.some(result => !result.ok)) throw new Error('Could not clear saved collections')

              setHistory([])
              setCollections([])
              setResponse(null)
            } catch (error) {
              alert(error.message)
            }
          }}
        >
          Clear Session Data
        </button>
      </div>
    </section>
  )

  const pageContent = {
    Dashboard: renderDashboard,
    'API Tester': renderApiTester,
    History: renderHistory,
    Collections: renderCollections,
    Monitoring: renderMonitoring,
    Settings: renderSettings
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">⬡</span>
          <span>API<span className="accent">Sentinel</span></span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="sidebar-nav">
          {navigation.map(item => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? 'active' : ''}`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.name}</span>
              {activePage === item.name && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-divider" />

        <button
          className={`nav-item ${activePage === 'Settings' ? 'active' : ''}`}
          onClick={() => setActivePage('Settings')}
        >
          <span className="nav-icon">⚙</span>
          <span>Settings</span>
          {activePage === 'Settings' && <span className="nav-indicator" />}
        </button>

        <div style={{ height: '20px' }} />

        <div className="profile">
          <div className="avatar">PS</div>
          <div className="profile-details">
            <strong>Project Admin</strong>
            <small>Developer</small>
          </div>
          <span className="profile-menu">•••</span>
        </div>

        <div className="sidebar-footer">API SENTINEL · 2026</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / {activePage}</p>
            <h2>{activePage}</h2>
          </div>
          <div className="top-right">
            <span className="online-dot" />
            <span>System Online</span>
            <div className="avatar small-avatar">PS</div>
          </div>
        </header>

        <div className="page-content">
          {pageContent[activePage]()}
        </div>

        <footer>
          API Sentinel © 2026 | API Monitoring & Testing Platform
        </footer>
      </main>
    </div>
  )
}

export default App

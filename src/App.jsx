import { useState, useEffect, useRef } from 'react'
import './App.css'

function App() {
  const [time, setTime] = useState(new Date().toUTCString())
  const [logs, setLogs] = useState([])
  const [prices, setPrices] = useState({})
  const [status, setStatus] = useState({ capital: 19.99, open_positions: 1, pnl: 0, mode: 'PAPER' })
  const [loading, setLoading] = useState(true)
  const logEndRef = useRef(null)

  const agents = [
    { name: 'CHIEF', role: 'المنسق الرئيسي' },
    { name: 'SCOUT', role: 'البحث عن فرص' },
    { name: 'SIGNAL', role: 'تقييم الإشارات' },
    { name: 'RISK', role: 'فحص المخاطر' },
    { name: 'RUG', role: 'كشف الـ rugs' },
    { name: 'WHALE', role: 'تتبع الحيتان' },
    { name: 'SNIPER', role: 'التنفيذ' },
    { name: 'EXIT', role: 'إدارة الخروج' },
    { name: 'JOURNAL', role: 'السجل والتدقيق' },
    { name: 'SHILL', role: 'تحليل السوشيال' },
  ]

  const watchList = ['BTC', 'ETH', 'SOL', 'PEPE', 'WIF', 'BONK', 'DOGE', 'SHIB', 'HYPE']

  const fetchPrices = async () => {
    try {
      const res = await fetch('https://api.hyperliquid.xyz/info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'allMids' })
      })
      const data = await res.json()
      setPrices(data)
    } catch (e) {
      console.error(e)
    }
  }

  const fetchStatus = async () => {
    try {
      const base = import.meta.env.BASE_URL || '/grok-desk-dashboard/'
      const res = await fetch(base + 'status.json?t=' + Date.now())
      if (!res.ok) throw new Error('status not found')
      const data = await res.json()
      setStatus(data)
      if (Array.isArray(data.logs)) {
        setLogs(data.logs.map(l => ({ ...l, time: l.time || new Date().toLocaleTimeString() })))
      }
      setLoading(false)
    } catch (e) {
      console.error(e)
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toUTCString()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    fetchPrices()
    fetchStatus()
    const p = setInterval(fetchPrices, 8000)
    const s = setInterval(fetchStatus, 12000)
    return () => { clearInterval(p); clearInterval(s) }
  }, [])

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  const formatPrice = (p) => {
    const n = parseFloat(p)
    if (isNaN(n)) return '—'
    if (n < 0.01) return n.toFixed(8)
    if (n < 1) return n.toFixed(6)
    if (n < 100) return n.toFixed(4)
    return n.toLocaleString(undefined, { maximumFractionDigits: 2 })
  }

  return (
    <div className="app">
      <header className="header">
        <h1>⚡ GROK TRADING DESK</h1>
        <div className="status-badge paper">{status.mode || 'PAPER'}</div>
        <div className="time">{time}</div>
      </header>

      <div className="metrics">
        <div className="metric-card">
          <div className="label">رأس المال</div>
          <div className="value">${status.capital ?? 19.99}</div>
        </div>
        <div className="metric-card">
          <div className="label">الصفقات المفتوحة</div>
          <div className="value">{status.open_positions ?? 1}</div>
        </div>
        <div className="metric-card">
          <div className="label">PnL غير محقق</div>
          <div className="value positive">${status.pnl ?? 0}</div>
        </div>
        <div className="metric-card">
          <div className="label">المصدر</div>
          <div className="value neutral">{loading ? '...' : 'Live'}</div>
        </div>
      </div>

      <div className="grid">
        <div className="panel position">
          <h2>📊 الصفقة المفتوحة</h2>
          <div className="position-details">
            <div className="pair">BTC Perp LONG <span className="leverage">1x</span></div>
            <div className="row"><span>الدخول</span><strong>49,320</strong></div>
            <div className="row"><span>السعر الحالي</span><strong className="positive">{prices.BTC ? formatPrice(prices.BTC) : '...'}</strong></div>
            <div className="row"><span>Stop</span><strong className="negative">41,922</strong></div>
            <div className="row"><span>Target</span><strong className="positive">73,980</strong></div>
            <div className="row"><span>Partial</span><strong>50% عند +50%</strong></div>
          </div>
        </div>

        <div className="panel markets">
          <h2>📈 أسعار حقيقية</h2>
          <div className="markets-list">
            {watchList.map(sym => (
              <div key={sym} className={`market-row ${['PEPE','WIF','BONK','DOGE','SHIB'].includes(sym) ? 'meme' : 'major'}`}>
                <span className="sym">{sym}</span>
                <span className="price">{prices[sym] ? formatPrice(prices[sym]) : '...'}</span>
                <span className="live-dot">●</span>
              </div>
            ))}
          </div>
          <div className="update-note">كل 8 ثواني</div>
        </div>

        <div className="panel log-panel">
          <h2>📝 Agent Log</h2>
          <div className="log-feed">
            {logs.length === 0 && <div className="log-entry info">كايجيب اللوجات...</div>}
            {logs.map((log, idx) => (
              <div key={idx} className={`log-entry ${log.type || 'info'}`}>
                <span className="log-time">{log.time}</span>
                <span className="log-agent">{log.agent}</span>
                <span className="log-msg">{log.msg}</span>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        </div>
      </div>

      <div className="panel agents-full">
        <h2>🤖 البوتات النشطة</h2>
        <div className="agents-grid">
          {agents.map(a => (
            <div key={a.name} className="agent-card">
              <span className="dot active"></span>
              <div>
                <div className="name">{a.name}</div>
                <div className="role">{a.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <footer>GROK Trading Desk • مربوط بـ status.json • Paper Mode</footer>
    </div>
  )
}

export default App

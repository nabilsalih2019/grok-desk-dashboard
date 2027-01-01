import { useState, useEffect, useRef } from 'react'
import './App.css'

function App() {
  const [time, setTime] = useState(new Date().toUTCString())
  const [logs, setLogs] = useState([])
  const [prices, setPrices] = useState({})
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

  const sampleLogs = [
    { agent: 'RUG', msg: '❌ رفض Graggle: المطور سحب السيولة', type: 'warn' },
    { agent: 'RISK', msg: '❌ رفض Bb4j: تركيز كبير للهولدرز', type: 'warn' },
    { agent: 'SNIPER', msg: '✅ دخول ورقي BTC LONG @ 49320', type: 'ok' },
    { agent: 'CHIEF', msg: '📋 قاعدة جديدة: موافقة CHIEF مطلوبة', type: 'info' },
    { agent: 'EXIT', msg: '👁 مراقبة trailing على BTC', type: 'info' },
    { agent: 'JOURNAL', msg: '📝 تسجيل الصفقة الورقية', type: 'ok' },
    { agent: 'WHALE', msg: '🐋 مراقبة محافظ كبيرة', type: 'warn' },
    { agent: 'SIGNAL', msg: '📊 BTC: إشارة محايدة', type: 'info' },
    { agent: 'SCOUT', msg: '🔍 مسح أسواق جديدة...', type: 'info' },
    { agent: 'SHILL', msg: '💬 نشاط سوشيال على الميمز', type: 'warn' },
  ]

  const fetchPrices = async () => {
    try {
      const res = await fetch('https://api.hyperliquid.xyz/info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'allMids' })
      })
      const data = await res.json()
      setPrices(data)
      setLoading(false)
    } catch (e) {
      console.error('Price fetch error', e)
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toUTCString()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    fetchPrices()
    const priceInterval = setInterval(fetchPrices, 10000)
    return () => clearInterval(priceInterval)
  }, [])

  useEffect(() => {
    let i = 0
    const interval = setInterval(() => {
      if (i < sampleLogs.length) {
        setLogs(prev => [...prev, { ...sampleLogs[i], time: new Date().toLocaleTimeString() }])
        i++
      } else {
        const random = sampleLogs[Math.floor(Math.random() * sampleLogs.length)]
        setLogs(prev => [...prev.slice(-15), { ...random, time: new Date().toLocaleTimeString() }])
      }
    }, 1800)
    return () => clearInterval(interval)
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
        <div className="status-badge paper">PAPER MODE</div>
        <div className="time">{time}</div>
      </header>

      <div className="metrics">
        <div className="metric-card">
          <div className="label">رأس المال</div>
          <div className="value">$19.99</div>
        </div>
        <div className="metric-card">
          <div className="label">الصفقات المفتوحة</div>
          <div className="value">1</div>
        </div>
        <div className="metric-card">
          <div className="label">PnL غير محقق</div>
          <div className="value positive">$0.00</div>
        </div>
        <div className="metric-card">
          <div className="label">مصدر الأسعار</div>
          <div className="value neutral">{loading ? '...' : 'Hyperliquid'}</div>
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
          <h2>📈 أسعار حقيقية (Hyperliquid)</h2>
          <div className="markets-list">
            {watchList.map(sym => {
              const price = prices[sym]
              const isMeme = ['PEPE', 'WIF', 'BONK', 'DOGE', 'SHIB'].includes(sym)
              return (
                <div key={sym} className={`market-row ${isMeme ? 'meme' : 'major'}`}>
                  <span className="sym">{sym}</span>
                  <span className="price">{price ? formatPrice(price) : '...'}</span>
                  <span className="live-dot">●</span>
                </div>
              )
            })}
          </div>
          <div className="update-note">يتحدث كل 10 ثواني</div>
        </div>

        <div className="panel log-panel">
          <h2>📝 Agent Log (مربوط بالـ desk)</h2>
          <div className="log-feed">
            {logs.map((log, idx) => (
              <div key={idx} className={`log-entry ${log.type}`}>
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

      <footer>
        GROK Trading Desk • مربوط بـ SNIPER / JOURNAL • Paper Mode
      </footer>
    </div>
  )
}

export default App

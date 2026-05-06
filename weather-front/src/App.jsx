import { useState, useEffect } from 'react'
import SearchInput from './components/SearchInput'
import ForecastList from './components/ForecastList'

export default function App() {
  const [forecast, setForecast] = useState(null)
  const [campName, setCampName] = useState('阿蘇山（初期表示）')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSearch = (name, lat, lng) => {
    setError(null)
    setLoading(true)
    setCampName(name)
    
    fetch(`https://ayato-campkit-weather.onrender.com//forecast?lat=${lat}&lon=${lng}&camp_name=${encodeURIComponent(name)}`)
      .then(res => {
        if (!res.ok) throw new Error("予報データの取得に失敗しました")
        return res.json()
      })
      .then(data => {
        setForecast(data.list)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    // 初回起動時は阿蘇山の座標を表示
    handleSearch('阿蘇山', 32.8841, 131.0829)
  }, [])

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
      <h1 style={{ color: '#2c3e50' }}>CampKit Weather</h1>

      <SearchInput onSearch={handleSearch} />
      
      {loading && <p style={{ marginTop: '20px', color: '#3498db' }}>データを取得中...</p>}

      {!loading && forecast && !error && (
        <h2 style={{ marginTop: '30px', fontSize: '1.2rem', color: '#34495e', borderBottom: '2px solid #3498db', paddingBottom: '5px', display: 'inline-block' }}>
          📍 {campName} の天気
        </h2>
      )}

      {error && <p style={{ color: 'red', fontWeight: 'bold', marginTop: '20px' }}>{error}</p>}
      
      {!loading && !error && forecast && <ForecastList forecast={forecast} />}
    </div>
  )
}
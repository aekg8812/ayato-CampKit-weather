import { useState, useEffect } from 'react'
import SearchInput from './components/SearchInput'
import ForecastList from './components/ForecastList' // 新しい部品をインポート

export default function App() {
  const [forecast, setForecast] = useState(null)
  const [city, setCity] = useState('Aso') // 山のキャンプ場が分かりやすいように初期値を阿蘇に変更
  const [error, setError] = useState(null)

  const fetchForecast = () => {
    setError(null) // 検索のたびにエラーをリセット
    
    // ▼ ここを /weather から /forecast に変更！
    fetch(`http://localhost:8000/forecast?city=${city}`)
      .then(res => {
        if (!res.ok) throw new Error("場所が見つかりませんでした")
        return res.json()
      })
      .then(data => setForecast(data))
      .catch(err => setError(err.message))
  }

  useEffect(() => { fetchForecast() }, [])

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ color: '#2c3e50' }}>CampKit Weather</h1>
      
      <SearchInput city={city} setCity={setCity} onSearch={fetchForecast} />
      
      {/* エラーがあれば赤い文字で表示 */}
      {error && <p style={{ color: 'red', fontWeight: 'bold' }}>{error}</p>}
      
      {/* エラーがなく、データがあればリストを表示 */}
      {!error && <ForecastList forecast={forecast} />}
    </div>
  )
}
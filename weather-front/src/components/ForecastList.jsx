export default function ForecastList({ forecast }) {
  // データがまだ届いていない場合は何も表示しない
  if (!forecast || !forecast.list) return null;

  // 最初のデータから標高を取り出す（どの時間帯も同じ場所なので0番目でOK）
  const elevation = forecast.list[0]?.camp_elevation || 0;

  return (
    <div style={{ marginTop: '20px' }}>
      <h2>{forecast.city.name} のキャンプ予報</h2>
      <p style={{ color: '#555', fontWeight: 'bold' }}>
        📍 推定標高: {elevation} m （気温補正済み）
      </p>
      
      {/* 横スクロールできるコンテナ */}
      <div style={{ display: 'flex', overflowX: 'auto', gap: '15px', padding: '10px 0' }}>
        
        {/* ここが魔法の .map() 関数！ 40個のデータをループしてカードを作る */}
        {forecast.list.map((item) => {
          // 降水確率（0.25などを 25% に直す）
          const popPercent = Math.round(item.pop * 100);
          
          // 日時を見やすくする (例: "2026-04-27 12:00:00" -> "27日 12:00")
          const dateObj = new Date(item.dt_txt);
          const dateStr = `${dateObj.getDate()}日 ${dateObj.getHours()}:00`;
          
          // OpenWeatherMapの公式アイコンURL
          const iconUrl = `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`;

          return (
            <div key={item.dt} style={{ 
              minWidth: '120px', border: '1px solid #ddd', borderRadius: '12px', 
              padding: '15px', textAlign: 'center', backgroundColor: '#f8f9fa' 
            }}>
              <p style={{ margin: '0 0 10px', fontSize: '14px', fontWeight: 'bold' }}>{dateStr}</p>
              <img src={iconUrl} alt="weather icon" style={{ width: '60px', height: '60px' }} />
              <p style={{ margin: '5px 0', fontSize: '20px', fontWeight: 'bold' }}>{item.main.temp}℃</p>
              <p style={{ margin: '0', fontSize: '14px', color: popPercent > 0 ? '#007BFF' : '#555' }}>
                ☔️ {popPercent}%
              </p>
            </div>
          );
        })}
        
      </div>
    </div>
  )
}
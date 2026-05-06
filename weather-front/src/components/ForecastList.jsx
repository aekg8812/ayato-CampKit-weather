import React from 'react';

export default function ForecastList({ forecast }) {
  if (!forecast || forecast.length === 0) return null;

  // バックエンドで計算された標高データを取り出す
  const campElevation = forecast[0].camp_elevation;

  return (
    <div style={{ marginTop: '20px' }}>
      <p style={{ fontWeight: 'bold', color: '#7f8c8d', marginBottom: '20px' }}>
        ※ 標高 {campElevation}m を考慮した予測気温です
      </p>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', 
        gap: '15px' 
      }}>
        {/* 直近の24時間分（8件）を表示 */}
        {forecast.slice(0, 8).map((item, index) => {
          const date = new Date(item.dt * 1000);
          const timeString = date.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
          const dateString = date.toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' });

          return (
            <div key={index} style={{ 
              border: '1px solid #ecf0f1', 
              borderRadius: '12px', 
              padding: '15px 10px', 
              backgroundColor: '#fdfdfd',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}>
              <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: '#95a5a6' }}>{dateString}</p>
              <p style={{ margin: '0 0 5px 0', fontSize: '16px', fontWeight: 'bold', color: '#34495e' }}>{timeString}</p>
              
              <img 
                src={`http://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`} 
                alt={item.weather[0].description} 
                style={{ width: '60px', height: '60px' }}
              />
              
              <p style={{ margin: '0', fontWeight: 'bold', fontSize: '22px', color: '#e74c3c' }}>
                {item.main.temp} <span style={{ fontSize: '14px' }}>℃</span>
              </p>
              <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#7f8c8d' }}>
                {item.weather[0].description}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  );
}
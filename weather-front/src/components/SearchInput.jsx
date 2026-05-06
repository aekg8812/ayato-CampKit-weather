import React from 'react';
import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from 'use-places-autocomplete';
import { useLoadScript } from '@react-google-maps/api';

const libraries = ['places'];

export default function SearchInput({ onSearch }) {
  //分割代入
  const { isLoaded, loadError } = useLoadScript({
    //オブジェクトを関数に代入
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries,
    language: 'ja',
    region: 'JP',
  });

  if (loadError) return <div style={{ color: 'red' }}>地図APIの読み込みに失敗しました</div>;
  if (!isLoaded) return <div>検索エンジンを準備中...</div>;

  return <SearchBox onSearch={onSearch} />;
}

function SearchBox({ onSearch }) {
  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      componentRestrictions: { country: 'jp' },
    },
    debounce: 300, 
  });

  const handleInput = (e) => {
    setValue(e.target.value);
  };

  const handleSelect = async (description) => {
    setValue(description, false);
    clearSuggestions();

    try {
      const results = await getGeocode({ address: description });
      const { lat, lng } = await getLatLng(results[0]);
      onSearch(description, lat, lng); // ここで正確な座標をApp.jsxに渡します
    } catch (error) {
      console.error("座標の取得に失敗しました: ", error);
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '500px', margin: '0 auto' }}>
      <input
        value={value}
        onChange={handleInput}
        disabled={!ready}
        placeholder="キャンプ場名を入力（例：モンベル五ヶ山）"
        style={{
          width: '100%',
          padding: '12px',
          fontSize: '16px',
          borderRadius: '8px',
          border: '1px solid #ccc',
          boxSizing: 'border-box'
        }}
      />
      
      {status === 'OK' && (
        <ul style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          backgroundColor: 'white',
          listStyle: 'none',
          padding: 0,
          margin: 0,
          border: '1px solid #ccc',
          borderRadius: '0 0 8px 8px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          zIndex: 10
        }}>
          {data.map(({ place_id, description }) => (
            <li
              key={place_id}
              onClick={() => handleSelect(description)}
              style={{
                padding: '12px',
                cursor: 'pointer',
                borderBottom: '1px solid #eee',
                fontSize: '14px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#f0f0f0'}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
            >
              {description}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
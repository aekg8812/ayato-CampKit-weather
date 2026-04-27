export default function SearchInput({ city, setCity, onSearch }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <input 
        type="text" 
        value={city} 
        onChange={(e) => setCity(e.target.value)} 
        placeholder="都市名を英語で入力"
        style={{ padding: '8px', fontSize: '16px' }}
      />
      <button onClick={onSearch} style={{ padding: '8px 16px', marginLeft: '10px' }}>
        検索
      </button>
    </div>
  )
}
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import HTTPException
import requests

app = FastAPI()

# Reactからの通信を許可する設定
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"], # React側のURLを許可
    allow_credentials=True,
    allow_methods=["*"], # 全てのメソッド(GET, POSTなど)を許可
    allow_headers=["*"], # 全てのヘッダーを許可
)

# Task 1で取得したAPIキー
API_KEY = "afdc8a7fa5694b288843d8a5030160a7"
# 天気を調べたい都市名（後からReact側で自由に変えられるようにしますが、今は固定します）
CITY = "Tokyo" 

@app.get("/")
def read_root():
    return {"message": "CampKit Weather API is running!"}

#weather関数は消してもよいが、シンプル版として、残しておくことにする
@app.get("/weather")
def get_weather(city: str = "Tokyo"): # ◀ カッコの中に「city」を追加（デフォルトはTokyo）
    # urlの中の {CITY} だった部分を {city} に変更
    url = f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={API_KEY}&units=metric&lang=ja"
    
    # requestsを使って天気APIに通信し、データを取得する
    response = requests.get(url)
    #josnという形式の文字列をpythonに適した辞書・リスト形式に書き換える
    weather_data = response.json()

    return weather_data
    
@app.get("/forecast")
def get_forecast(city: str = "Tokyo"):
    # 1. Geocoding API: 地名を「緯度・経度」に変換
    geo_url = f"http://api.openweathermap.org/geo/1.0/direct?q={city}&limit=1&appid={API_KEY}"
    geo_response = requests.get(geo_url)
    geo_data = geo_response.json()

    if not geo_data:
        raise HTTPException(status_code=404, detail="場所が見つかりませんでした")

    lat = geo_data[0]["lat"]
    lon = geo_data[0]["lon"]

    # ==========================================
    # 2. 【NEW】 標高API: 国土地理院から標高を取得
    # ==========================================
    elevation_url = f"https://cyberjapandata2.gsi.go.jp/general/dem/scripts/getelevation.php?lon={lon}&lat={lat}&outtype=JSON"
    elevation_response = requests.get(elevation_url)
    elevation_data = elevation_response.json()
    
    # 標高データを取り出す (データがない場所＝海の上などは0mとする)
    try:
        elevation = float(elevation_data.get("elevation", 0))
    except (ValueError, TypeError):
        elevation = 0.0

    # 3. Forecast API: 緯度・経度から予報を取得
    forecast_url = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={API_KEY}&units=metric&lang=ja"
    forecast_response = requests.get(forecast_url)
    forecast_data = forecast_response.json()

    # ==========================================
    # 4. 【NEW】 計算エンジン: 気温の補正処理
    # ==========================================
    if "list" in forecast_data:
        # 40個ある3時間ごとのデータを1つずつ取り出して処理する
        for item in forecast_data["list"]:
            original_temp = item["main"]["temp"]
            
            # 標高100mにつき0.6度下がる計算
            real_temp = original_temp - (elevation / 100 * 0.6)
            
            # 計算した「山の気温」で、元のデータを上書きする（小数点第1位で丸める）
            item["main"]["temp"] = round(real_temp, 1)
            
            # React側で「標高〇〇mの気温です」と表示できるよう、標高データもこっそり混ぜておく
            item["camp_elevation"] = round(elevation)

    # 補正済みのデータをReactへ返す
    return forecast_data
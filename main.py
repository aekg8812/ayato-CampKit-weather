from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import HTTPException
import os # ★追加：OSの機能を呼び出す
from dotenv import load_dotenv # ★追加：.envを読み込むツール
import requests

# ★追加：.env ファイルの中身を読み込む
load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "https://ayato-camp-kit-weather.vercel.app/"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ★変更：直接書くのをやめ、環境変数から取得する
API_KEY = os.getenv("OPEN_WEATHER_API_KEY")

@app.get("/")
def read_root():
    return {"message": "CampKit Weather API is running!"}

@app.get("/weather")
def get_weather(city: str = "Tokyo"):
    url = f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={API_KEY}&units=metric&lang=ja"
    response = requests.get(url)
    return response.json()

@app.get("/forecast")
def get_forecast(lat: float, lon: float, camp_name: str = "Unknown"):
    # 1. 標高API: 国土地理院から標高を取得
    elevation_url = f"https://cyberjapandata2.gsi.go.jp/general/dem/scripts/getelevation.php?lon={lon}&lat={lat}&outtype=JSON"
    elevation_response = requests.get(elevation_url)
    elevation_data = elevation_response.json()
    
    try:
        elevation = float(elevation_data.get("elevation", 0))
    except (ValueError, TypeError):
        elevation = 0.0

    # 2. Forecast API: 緯度・経度から予報を取得
    forecast_url = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={API_KEY}&units=metric&lang=ja"
    forecast_response = requests.get(forecast_url)
    forecast_data = forecast_response.json()

    if "list" not in forecast_data:
        raise HTTPException(status_code=500, detail="予報データの取得に失敗しました")

    # 3. 計算エンジン: 気温の補正処理
    for item in forecast_data["list"]:
        original_temp = item["main"]["temp"]
        # 標高100mにつき0.6度下がる計算
        real_temp = original_temp - (elevation / 100 * 0.6)
        
        # 計算した「山の気温」で上書き
        item["main"]["temp"] = round(real_temp, 1)
        item["camp_elevation"] = round(elevation)
        item["camp_name"] = camp_name

    return forecast_data
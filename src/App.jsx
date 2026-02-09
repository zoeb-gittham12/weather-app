import { useEffect, useState } from "react";
import {
  getWeather,
  getForecast,
  getAQI,
  getWeatherByCoords,
} from "./services/weatherApi";
import { Grid } from "ldrs/react";
import "ldrs/react/Grid.css";

function App() {
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [weather, setWeather] = useState(null);
  const [temp, setTemp] = useState(0);
  const [city, setCity] = useState("Mumbai");
  const [detectedCity, setDetectedCity] = useState(null);
  const [locationError, setLocationError] = useState(false);  const [search, setSearch] = useState("");
  const [forecast, setForecast] = useState([]);
  const [aqi, setAqi] = useState(null);
  const [theme, setTheme] = useState("default");
  const [welcomeEmoji, setWelcomeEmoji] = useState("🌤️");

  /* 🌈 Detect theme + emoji */
  const detectTheme = (data) => {
    const main = data.weather[0].main.toLowerCase();
    const isNight = data.weather[0].icon.includes("n");

    if (isNight) {
      setWelcomeEmoji("🌙");
      return "night";
    }
    if (main.includes("clear")) {
      setWelcomeEmoji("☀️");
      return "sunny";
    }
    if (main.includes("cloud")) {
      setWelcomeEmoji("☁️");
      return "cloudy";
    }
    if (main.includes("rain") || main.includes("drizzle")) {
      setWelcomeEmoji("🌧️");
      return "rainy";
    }
    if (main.includes("snow")) {
      setWelcomeEmoji("❄️");
      return "snowy";
    }

    setWelcomeEmoji("🌤️");
    return "default";
  };

  /* 🌍 Location weather for welcome screen */
  useEffect(() => {
    if (!started && !loading && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const data = await getWeatherByCoords(
              pos.coords.latitude,
              pos.coords.longitude
            );

            setDetectedCity(data.name);       // ✅ save city
            setTheme(detectTheme(data));      // 🎨 theme + emoji
            setLocationError(false);
          } catch {
            setLocationError(true);
          }
        },
        () => {
          setLocationError(true);             // ❌ permission denied
        }
      );
    }
  }, [started, loading]);

  /* 📊 Main dashboard fetch */
  useEffect(() => {
    if (loading) {
      getWeather(city)
        .then((weatherData) => {
          setWeather(weatherData);
          setTheme(detectTheme(weatherData));

          return Promise.all([
            getForecast(city),
            getAQI(weatherData.coord.lat, weatherData.coord.lon),
            weatherData,
          ]);
        })
        .then(([forecastData, aqiData, weatherData]) => {
          const daily = forecastData.list.filter((i) =>
            i.dt_txt.includes("12:00:00")
          );
          setForecast(daily);
          setAqi(aqiData.list[0].main.aqi);

          let t = 0;
          const target = Math.round(weatherData.main.temp);
          const interval = setInterval(() => {
            t++;
            setTemp(t);
            if (t >= target) {
              clearInterval(interval);
              setLoading(false);
              setStarted(true);
            }
          }, 40);
        })
        .catch(() => {
          alert("Failed to fetch data");
          setLoading(false);
        });
    }
  }, [loading, city]);

  const handleSearch = () => {
    if (!search) return;
    setCity(search);
    setSearch("");
    setStarted(false);
    setLoading(true);
  };

  return (
    <div className={`app theme-${theme}`}>
      {/* WELCOME */}
      <div className={`screen ${!started && !loading ? "show" : "hide"}`}>
        {(theme === "rainy" || theme === "snowy") && (
          <div className={`particles ${theme}`}></div>
        )}

        <div className="phone-frame">
          <div className="card pop">
            <div className="weather-icon">{welcomeEmoji}</div>
            <h1 className="title">Weather</h1>
            <h2 className="subtitle">Forecasts</h2>
            <p className="desc">Real-time weather updates</p>
            {/* LOCATION INFO */}
            {detectedCity && (
              <p className="location-hint">
                📍 Weather detected for <strong>{detectedCity}</strong>
              </p>
            )}

            {locationError && (
              <p className="location-error">
                📍 Location access denied — showing Mumbai by default
              </p>
            )}
            <button
              className="btn"
              onClick={() => {
                if (detectedCity) setCity(detectedCity); // 👈 use location city
                setLoading(true);
              }}
            >
            Get Started
          </button>
          </div>
        </div>
      </div>

      {/* LOADING */}
      <div className={`screen ${loading ? "show" : "hide"}`}>
        <div className="loader-box">
          <Grid size="100" speed="1.5" color="#FFD84D" />
          <p className="loader-text">Fetching weather…</p>
        </div>
      </div>

      {/* DASHBOARD */}
      <div className={`screen ${started ? "show" : "hide"}`}>
        {weather && (
          <div className="dashboard slide-up">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search city..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <button onClick={handleSearch}>🔍</button>
            </div>

            <div className="location-block">
              <h2 className="city-name">📍 {weather.name}</h2>
              <div className="time">
                {weather.weather[0].icon.includes("d") ? "🌞" : "🌙"}{" "}
                {new Date(
                  (weather.dt + weather.timezone) * 1000
                ).toUTCString().slice(17, 22)}
              </div>
            </div>

            <img
              className="weather-img"
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt=""
            />

            <div className="temp-block">
              <span className="temp-value">{temp}</span>
              <span className="temp-degree">°</span>
            </div>

            <p className="condition">{weather.weather[0].description}</p>

            <div className="details">
              <div className="detail-card">💨 Wind {weather.wind.speed} km/h</div>
              <div className="detail-card">
                💧 Humidity {weather.main.humidity}%
              </div>
              <div className="detail-card">
                🌡 Feels {weather.main.feels_like}°
              </div>
            </div>

            {aqi && (
              <div className="aqi-card">
                🌬 Air Quality
                <span className={`aqi level-${aqi}`}>
                  {["", "Good", "Fair", "Moderate", "Poor", "Very Poor"][aqi]}
                </span>
              </div>
            )}

            <div className="forecast-fade">
              <div className="forecast-wrapper">
                <div className="forecast">
                  {forecast.map((f, i) => (
                    <div className="forecast-card" key={i}>
                      <p className="day">
                        {new Date(f.dt_txt).toLocaleDateString("en-US", {
                          weekday: "short",
                        })}
                      </p>
                      <img
                        src={`https://openweathermap.org/img/wn/${f.weather[0].icon}@2x.png`}
                        alt=""
                      />
                      <p className="forecast-temp">
                        {Math.round(f.main.temp)}°
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

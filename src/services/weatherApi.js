const API_KEY = "ec237a15583184b5bb8bdabb81a20a7d";

const WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";
const AQI_URL = "https://api.openweathermap.org/data/2.5/air_pollution";

export async function getWeather(city) {
  const res = await fetch(
    `${WEATHER_URL}?q=${city}&units=metric&appid=${API_KEY}`
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}

export async function getWeatherByCoords(lat, lon) {
  const res = await fetch(
    `${WEATHER_URL}?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
  );
  const data = await res.json();
  if (!res.ok) throw new Error("Location weather failed");
  return data;
}

export async function getForecast(city) {
  const res = await fetch(
    `${FORECAST_URL}?q=${city}&units=metric&appid=${API_KEY}`
  );
  const data = await res.json();
  if (!res.ok) throw new Error("Forecast failed");
  return data;
}

export async function getAQI(lat, lon) {
  const res = await fetch(
    `${AQI_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}`
  );
  const data = await res.json();
  if (!res.ok) throw new Error("AQI failed");
  return data;
}

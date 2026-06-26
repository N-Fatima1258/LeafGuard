// services/weatherService.js
const axios = require('axios');

async function fetchWeather(lat, lon) {
  const API_KEY = process.env.OPENWEATHER_API_KEY;
  if (!API_KEY) throw new Error('OPENWEATHER_API_KEY is not set in .env');

  const [currentRes, forecastRes] = await Promise.all([
    axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`),
    axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&cnt=8&appid=${API_KEY}`),
  ]);

  const cur = currentRes.data;
  const fore = forecastRes.data;

  return {
    current: {
      temp:        Math.round(cur.main.temp),
      humidity:    cur.main.humidity,
      windSpeed:   Math.round(cur.wind.speed * 3.6),
      description: cur.weather[0].description,
      weatherId:   cur.weather[0].id,
      city:        cur.name,
    },
    forecast: fore.list.map(f => ({
      time:      new Date(f.dt * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      temp:      Math.round(f.main.temp),
      weatherId: f.weather[0].id,
      desc:      f.weather[0].main,
    })),
  };
}

module.exports = { fetchWeather };
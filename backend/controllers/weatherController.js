const axios = require("axios");
const User = require("../models/user");
const { runWeatherCheckForUser } = require("../jobs/weatherAlertjob");
// const { runWeatherCheckForUser } = require('../jobs/weatherAlertJob');

// @desc    Get current weather and 3-hour forecast
// @route   GET /api/weather?lat=XX&lon=YY
exports.getWeather = async (req, res) => {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    return res
      .status(400)
      .json({ error: "lat and lon query params are required" });
  }

  const API_KEY = process.env.OPENWEATHER_API_KEY;
  if (!API_KEY) {
    return res.status(500).json({
      error: "OPENWEATHER_API_KEY is not set in your .env file",
    });
  }

  try {
    const [currentRes, forecastRes] = await Promise.all([
      axios.get(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`,
      ),
      axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&cnt=5&appid=${API_KEY}`,
      ),
    ]);

    const cur = currentRes.data;
    const fore = forecastRes.data;

    res.json({
      current: {
        temp: Math.round(cur.main.temp),
        feelsLike: Math.round(cur.main.feels_like),
        humidity: cur.main.humidity,
        windSpeed: Math.round(cur.wind.speed * 3.6), // m/s → km/h
        visibility: Math.round((cur.visibility || 10000) / 1000),
        description: cur.weather[0].description,
        weatherId: cur.weather[0].id,
        city: cur.name,
      },
      forecast: fore.list.map((f) => ({
        time: new Date(f.dt * 1000).toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        temp: Math.round(f.main.temp),
        weatherId: f.weather[0].id,
        desc: f.weather[0].main,
      })),
    });
  } catch (err) {
    console.error("OpenWeatherMap error:", err.response?.data || err.message);
    res.status(502).json({
      error: "Failed to fetch weather from OpenWeatherMap",
      detail: err.response?.data?.message || err.message,
    });
  }
};

// @desc    Geocode a city name → lat/lon results
// @route   GET /api/weather/geocode?city=Islamabad
exports.geocodeCity = async (req, res) => {
  const { city } = req.query;

  if (!city) {
    return res.status(400).json({ error: "city query param is required" });
  }

  const API_KEY = process.env.OPENWEATHER_API_KEY;
  if (!API_KEY) {
    return res
      .status(500)
      .json({ error: "OPENWEATHER_API_KEY is not set in your .env file" });
  }

  try {
    const response = await axios.get(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=5&appid=${API_KEY}`,
    );

    const results = response.data.map((c) => ({
      name: c.name,
      country: c.country,
      state: c.state || "",
      lat: c.lat,
      lon: c.lon,
    }));

    res.json(results);
  } catch (err) {
    console.error("Geocode error:", err.response?.data || err.message);
    res.status(502).json({
      error: "Geocoding failed",
      detail: err.response?.data?.message || err.message,
    });
  }
};

// @desc    Save the logged-in user's location for background weather alerts
// @route   POST /api/weather/location
exports.saveLocation = async (req, res) => {
  try {
    const { lat, lon, city } = req.body;
    if (lat == null || lon == null) {
      return res
        .status(400)
        .json({ success: false, error: "lat and lon are required" });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { location: { lat, lon, city: city || "", updatedAt: new Date() } },
      { new: true },
    );
    if (!user)
      return res.status(404).json({ success: false, error: "User not found" });

    // Immediate check so the user gets instant feedback (like opening a weather app).
    runWeatherCheckForUser(user).catch((e) =>
      console.error("Immediate weather check failed:", e.message),
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

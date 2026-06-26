// jobs/weatherAlertJob.js
const cron = require('node-cron');
const User = require('../models/user');
const { fetchWeather } = require('../services/weatherService');
const { createWeatherNotification } = require('../controllers/notificationController');
const { getGeneralWeatherAlert } = require('../config/weatherRules');

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

// Check one user and create a weather notification if needed.
async function runWeatherCheckForUser(user) {
  const loc = user.location;
  if (!loc || loc.lat == null || loc.lon == null) return;

  let weatherData;
  try {
    weatherData = await fetchWeather(loc.lat, loc.lon);
  } catch (e) {
    console.error(`[weatherJob] fetch failed for ${user.email}:`, e.message);
    return;
  }
  const { current, forecast } = weatherData;

  const alert = getGeneralWeatherAlert(current, forecast);
  if (!alert) return; // calm weather → stay quiet (like a phone)

  // Dedup: one alert per user per severity per 6-hour block
  const block = Math.floor(Date.now() / SIX_HOURS_MS);
  const dedupeKey = `weather:${user._id}:${alert.severity}:${block}`;

  await createWeatherNotification({
    user,
    title: alert.title,
    message: alert.line,
    link: '/user-dashboard/weather',
    dedupeKey,
    dedupeWindowMs: SIX_HOURS_MS,
  });
}

async function runWeatherCheckForAllUsers() {
  const users = await User.find({
    role: 'user',
    'location.lat': { $ne: null },
    'location.lon': { $ne: null },
  }).lean();

  console.log(`[weatherJob] checking ${users.length} user(s)…`);
  for (const u of users) {
    try { await runWeatherCheckForUser(u); }
    catch (e) { console.error(`[weatherJob] error for ${u.email}:`, e.message); }
  }
}

function startWeatherAlertCron() {
  // Every 3 hours, on the hour (OpenWeather forecast steps are 3h).
  cron.schedule('0 */3 * * *', () => {
    runWeatherCheckForAllUsers().catch(e => console.error('[weatherJob] run failed:', e.message));
  });
  console.log('🌦️  Weather alert cron scheduled (every 3 hours).');

  // Run once ~20s after boot so you can see it working without waiting.
  setTimeout(() => {
    runWeatherCheckForAllUsers().catch(e => console.error('[weatherJob] boot run failed:', e.message));
  }, 20000);
}

module.exports = { startWeatherAlertCron, runWeatherCheckForUser, runWeatherCheckForAllUsers };
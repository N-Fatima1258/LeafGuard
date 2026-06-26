// config/weatherRules.js
// General "phone-style" weather alerts only — no crop/disease logic.

function getGeneralWeatherAlert(current, forecast = []) {
  if (!current) return null;
  const { temp, windSpeed, weatherId, city } = current;
  const place = city ? ` in ${city}` : '';

  // Thunderstorm right now
  if (weatherId >= 200 && weatherId < 300) {
    return { severity: 'danger', title: 'Thunderstorm Warning',
      line: `⛈️ Thunderstorm conditions${place} right now. Stay safe.` };
  }

  // Rain / storm coming up in the forecast
  const wet = forecast.find(f =>
    (f.weatherId >= 200 && f.weatherId < 300) || (f.weatherId >= 500 && f.weatherId < 600));
  if (wet) {
    const isStorm = wet.weatherId < 300;
    return {
      severity: isStorm ? 'danger' : 'warning',
      title: isStorm ? 'Storm Expected' : 'Rain Expected',
      line: `🌧️ ${isStorm ? 'A storm' : 'Rain'} is expected around ${wet.time}${place}.`,
    };
  }

  // Extreme heat
  if (temp >= 40) {
    return { severity: 'danger', title: 'Extreme Heat Advisory',
      line: `🔥 Extreme heat${place} (${temp}°C). Stay hydrated.` };
  }
  if (temp >= 36) {
    return { severity: 'warning', title: 'High Temperature',
      line: `🌡️ High temperature${place} (${temp}°C).` };
  }

  // Cold / frost
  if (temp <= 2) {
    return { severity: 'warning', title: 'Frost Risk',
      line: `❄️ Near-freezing temperatures${place} (${temp}°C).` };
  }

  // Strong wind
  if (windSpeed >= 40) {
    return { severity: 'warning', title: 'Strong Winds',
      line: `💨 Strong winds${place} (${windSpeed} km/h).` };
  }

  return null;
}

module.exports = { getGeneralWeatherAlert };
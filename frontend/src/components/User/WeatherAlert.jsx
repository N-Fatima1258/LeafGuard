import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AppContext } from '../../context/AppContext';
import {
  FaCloudSun, FaCloud, FaCloudRain, FaSnowflake, FaBolt,
  FaSun, FaWind, FaTint, FaEye,
  FaLeaf, FaCheckCircle, FaExclamationTriangle, FaInfoCircle,
  FaSpinner, FaMapMarkerAlt, FaHistory, FaSeedling,
  FaSearch, FaTimes, FaBiohazard, FaShieldAlt
} from 'react-icons/fa';

// ─────────────────────────────────────────────────────────────────────────────
// DISEASE → WEATHER RISK DATABASE
// ─────────────────────────────────────────────────────────────────────────────
const DISEASE_WEATHER_RULES = {
  'tomato late blight': {
    crop: 'Tomato', display: 'Late Blight',
    risks: {
      highHumidity: { level: 'danger',  msg: '🚨 Late Blight thrives above 80% humidity. Your scans already detected this disease — apply mancozeb or chlorothalonil fungicide immediately and improve air circulation.' },
      rain:         { level: 'danger',  msg: '🚨 Rain greatly accelerates Late Blight spread. Remove and destroy infected leaves NOW. Apply copper-based fungicide before the next rain if possible.' },
      lowTemp:      { level: 'warning', msg: 'Cool temperatures (below 15°C) combined with wet conditions are perfect for Late Blight. Monitor plants daily and keep foliage dry.' },
      ideal:        { level: 'good',    msg: 'Current dry conditions slow Late Blight spread. Continue fungicide schedule and monitor new leaf growth.' },
    },
  },
  'tomato early blight': {
    crop: 'Tomato', display: 'Early Blight',
    risks: {
      highHumidity: { level: 'warning', msg: 'High humidity encourages Early Blight spore germination. Avoid overhead watering and remove lower infected leaves.' },
      rain:         { level: 'warning', msg: 'Wet weather spreads Early Blight spores. Apply azoxystrobin or mancozeb fungicide after rain clears.' },
      highTemp:     { level: 'warning', msg: 'Warm humid weather accelerates Early Blight. Ensure good plant spacing for airflow.' },
      ideal:        { level: 'good',    msg: 'Lower humidity slows Early Blight. Keep up removal of affected leaves and preventive spraying.' },
    },
  },
  'tomato bacterial spot': {
    crop: 'Tomato', display: 'Bacterial Spot',
    risks: {
      rain:         { level: 'danger',  msg: '🚨 Rain splashes Bacterial Spot bacteria between plants. Avoid working in field when wet. Apply copper bactericide before forecasted rain.' },
      highHumidity: { level: 'warning', msg: 'Humid conditions promote Bacterial Spot. Switch to drip irrigation and avoid wetting foliage.' },
      highTemp:     { level: 'warning', msg: 'Warm wet weather is ideal for Bacterial Spot. Inspect plants daily for new lesions.' },
      ideal:        { level: 'good',    msg: 'Dry conditions limit Bacterial Spot spread. Continue monitoring and avoid overhead irrigation.' },
    },
  },
  'tomato leaf mold': {
    crop: 'Tomato', display: 'Leaf Mold',
    risks: {
      highHumidity: { level: 'danger',  msg: '🚨 Leaf Mold requires humidity above 85% to spread — current levels are dangerous. Ventilate greenhouse/tunnel immediately. Apply fungicide today.' },
      lowTemp:      { level: 'warning', msg: 'Cool humid nights accelerate Leaf Mold. Ensure night ventilation and avoid leaf wetness.' },
      rain:         { level: 'warning', msg: 'Wet weather raises humidity. Keep plants sheltered and improve drainage around roots.' },
      ideal:        { level: 'good',    msg: 'Current humidity is below Leaf Mold threshold. Maintain ventilation to keep it that way.' },
    },
  },
  'tomato septoria leaf spot': {
    crop: 'Tomato', display: 'Septoria Leaf Spot',
    risks: {
      rain:         { level: 'danger',  msg: '🚨 Rain is the primary spreader of Septoria spores. Remove infected lower leaves and apply mancozeb or chlorothalonil fungicide immediately.' },
      highHumidity: { level: 'warning', msg: 'High humidity extends the period spores remain viable. Prune for better air circulation.' },
      ideal:        { level: 'good',    msg: 'Dry weather limits Septoria spread. Maintain mulch to prevent soil splash onto leaves.' },
    },
  },
  'tomato mosaic virus': {
    crop: 'Tomato', display: 'Mosaic Virus',
    risks: {
      highTemp: { level: 'warning', msg: 'High temperatures stress virus-infected plants further. Increase irrigation and provide afternoon shade if possible.' },
      ideal:    { level: 'good',    msg: 'Weather is not directly worsening Mosaic Virus. Focus on controlling aphid/whitefly vectors to prevent spread.' },
    },
  },
  'tomato spider mites': {
    crop: 'Tomato', display: 'Spider Mites',
    risks: {
      highTemp:    { level: 'danger', msg: '🚨 Hot dry conditions (above 30°C) cause Spider Mite populations to explode. Apply miticide (abamectin or bifenazate) and increase irrigation to raise humidity.' },
      lowHumidity: { level: 'danger', msg: '🚨 Low humidity accelerates Spider Mite breeding. Mist plants in the morning and apply neem oil or insecticidal soap.' },
      ideal:       { level: 'good',  msg: 'Moderate temperatures slow Spider Mite reproduction. Continue monitoring leaf undersides for new colonies.' },
    },
  },
  'tomato healthy': {
    crop: 'Tomato', display: 'Healthy',
    risks: {
      highTemp:     { level: 'warning', msg: 'Temperatures above 30°C can cause blossom drop. Ensure consistent watering and consider mulching.' },
      highHumidity: { level: 'warning', msg: 'High humidity may invite fungal diseases. Monitor leaves regularly and ensure good airflow.' },
      rain:         { level: 'warning', msg: 'Prolonged rain increases fungal disease risk. Apply preventive copper spray before extended wet periods.' },
      ideal:        { level: 'good',    msg: '✅ Your tomatoes are healthy and weather conditions are ideal. Maintain regular care and monitoring.' },
    },
  },
  'potato late blight': {
    crop: 'Potato', display: 'Late Blight',
    risks: {
      highHumidity: { level: 'danger',  msg: '🚨 CRITICAL: Potato Late Blight detected + high humidity = rapid field destruction risk. Apply mancozeb or metalaxyl fungicide within 24 hours. Remove all visibly infected foliage.' },
      rain:         { level: 'danger',  msg: '🚨 CRITICAL: Rain will spread Late Blight spores across your entire crop. Harvest early-maturing tubers if possible. Apply systemic fungicide before rain arrives.' },
      lowTemp:      { level: 'danger',  msg: '🚨 Cool wet conditions are peak Late Blight weather. Inspect every plant row daily. Destroy (do not compost) infected haulm.' },
      ideal:        { level: 'warning', msg: 'Current conditions are less favorable for spread, but your field is infected. Continue 7-day fungicide schedule and monitor for new lesions.' },
    },
  },
  'potato early blight': {
    crop: 'Potato', display: 'Early Blight',
    risks: {
      highTemp:     { level: 'warning', msg: 'Warm weather accelerates Early Blight on older/stressed potato leaves. Apply mancozeb and ensure adequate potassium nutrition.' },
      highHumidity: { level: 'warning', msg: 'Humid conditions favour Early Blight spore spread. Improve row spacing for air circulation.' },
      ideal:        { level: 'good',    msg: 'Dry mild weather slows Early Blight. Maintain fungicide schedule and remove lower infected leaves.' },
    },
  },
  'potato healthy': {
    crop: 'Potato', display: 'Healthy',
    risks: {
      highHumidity: { level: 'warning', msg: 'High humidity is the main risk factor for Potato Late Blight. Apply preventive fungicide even while plants look healthy.' },
      rain:         { level: 'warning', msg: 'Ensure field drainage is clear. Waterlogged soil causes tuber rot even in healthy plants.' },
      highTemp:     { level: 'warning', msg: 'Temperatures above 26°C reduce tuber formation. Increase irrigation frequency during heat.' },
      ideal:        { level: 'good',    msg: '✅ Your potato plants are healthy and conditions are good. Apply preventive fungicide every 10-14 days as precaution.' },
    },
  },
  'pepper bacterial spot': {
    crop: 'Bell Pepper', display: 'Bacterial Spot',
    risks: {
      rain:         { level: 'danger',  msg: '🚨 Rain spreads Bacterial Spot bacteria rapidly. Apply copper hydroxide bactericide before rain. Remove and bag all infected fruit and leaves.' },
      highHumidity: { level: 'warning', msg: 'High humidity keeps leaf surfaces wet, aiding Bacterial Spot infection. Switch to drip irrigation immediately.' },
      highTemp:     { level: 'warning', msg: 'Warm wet weather is optimal for Bacterial Spot. Inspect plants every 2 days for new lesions.' },
      ideal:        { level: 'good',    msg: 'Dry conditions limit Bacterial Spot spread. Continue copper bactericide applications on schedule.' },
    },
  },
  'pepper healthy': {
    crop: 'Bell Pepper', display: 'Healthy',
    risks: {
      highTemp:     { level: 'warning', msg: 'Above 35°C causes pepper flower drop. Provide shade cloth during peak afternoon heat (12–4pm).' },
      highHumidity: { level: 'warning', msg: 'Monitor for Bacterial Spot and Phytophthora root rot in humid conditions.' },
      rain:         { level: 'warning', msg: 'Ensure drainage around pepper roots. Wet feet cause Phytophthora rot.' },
      ideal:        { level: 'good',    msg: '✅ Your peppers are healthy and conditions are suitable. Maintain consistent watering and nutrient schedule.' },
    },
  },
};

const extractDiseasesFromHistory = (scans) => {
  const diseaseMap = {};
  scans.forEach(scan => {
    const raw       = (scan.prediction || '').toLowerCase().trim();
    const isHealthy = scan.is_healthy === true;
    let matchedKey = null;
    for (const key of Object.keys(DISEASE_WEATHER_RULES)) {
      if (raw.includes(key) || key.includes(raw)) { matchedKey = key; break; }
    }
    if (!matchedKey) matchedKey = raw;
    if (!diseaseMap[matchedKey]) {
      const rule = DISEASE_WEATHER_RULES[matchedKey];
      diseaseMap[matchedKey] = {
        key: matchedKey,
        display:   rule?.display || scan.prediction || raw,
        crop:      rule?.crop    || 'Unknown Crop',
        count:     0,
        lastSeen:  scan.createdAt,
        isHealthy,
        hasRule:   !!rule,
      };
    }
    diseaseMap[matchedKey].count += 1;
    if (new Date(scan.createdAt) > new Date(diseaseMap[matchedKey].lastSeen))
      diseaseMap[matchedKey].lastSeen = scan.createdAt;
  });
  return Object.values(diseaseMap).sort((a, b) => {
    if (a.isHealthy !== b.isHealthy) return a.isHealthy ? 1 : -1;
    return b.count - a.count;
  });
};

const getWeatherRecs = (diseaseKey, weather) => {
  const rule = DISEASE_WEATHER_RULES[diseaseKey];
  if (!rule || !weather) return [];
  const { temp, humidity, weatherId } = weather;
  const isRaining    = weatherId >= 500 && weatherId < 600;
  const isThunder    = weatherId >= 200 && weatherId < 300;
  const isActualRain = isRaining || isThunder;
  const highTemp     = temp > 30;
  const lowTemp      = temp < 12;
  const highHumidity = humidity > 78;
  const lowHumidity  = humidity < 35;
  const recs = [];
  if (isActualRain && rule.risks.rain)         recs.push(rule.risks.rain);
  if (highHumidity && rule.risks.highHumidity) recs.push(rule.risks.highHumidity);
  if (lowHumidity  && rule.risks.lowHumidity)  recs.push(rule.risks.lowHumidity);
  if (highTemp     && rule.risks.highTemp)     recs.push(rule.risks.highTemp);
  if (lowTemp      && rule.risks.lowTemp)      recs.push(rule.risks.lowTemp);
  if (recs.length === 0 && rule.risks.ideal)   recs.push(rule.risks.ideal);
  return recs;
};

// ── Save the user's location so the SERVER can send weather alerts in the
//    background (like a phone weather app), even when this page is closed ──
const saveLocationToServer = async (lat, lon, cityLabel) => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return;
    await axios.post(
      'http://localhost:3000/api/weather/location',
      { lat, lon, city: cityLabel || '' },
      { headers: { Authorization: `Bearer ${token}` } }
    );
  } catch (err) {
    console.error('Failed to save location for weather alerts:', err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────
const WeatherIcon = ({ id, size = 40 }) => {
  if (!id)                   return <FaCloudSun  size={size} />;
  if (id >= 200 && id < 300) return <FaBolt      size={size} />;
  if (id >= 300 && id < 600) return <FaCloudRain size={size} />;
  if (id >= 600 && id < 700) return <FaSnowflake size={size} />;
  if (id >= 700 && id < 800) return <FaCloud     size={size} />;
  if (id === 800)             return <FaSun       size={size} />;
  return <FaCloudSun size={size} />;
};

const RecBadge = ({ level, msg }) => {
  const cfg = {
    good:    { wrap: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',     icon: <FaCheckCircle        className="text-green-500 flex-shrink-0 mt-0.5"  size={12} />, text: 'text-green-700 dark:text-green-300'   },
    warning: { wrap: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800', icon: <FaExclamationTriangle className="text-yellow-500 flex-shrink-0 mt-0.5" size={12} />, text: 'text-yellow-700 dark:text-yellow-300' },
    danger:  { wrap: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',             icon: <FaExclamationTriangle className="text-red-500 flex-shrink-0 mt-0.5"    size={12} />, text: 'text-red-700 dark:text-red-300'     },
  };
  const c = cfg[level] || cfg.warning;
  return (
    <div className={`flex items-start gap-2 rounded-xl p-2.5 border ${c.wrap}`}>
      {c.icon}
      <p className={`text-[10.5px] sm:text-[11px] leading-relaxed break-words min-w-0 ${c.text}`}>{msg}</p>
    </div>
  );
};

const SeverityDot = ({ recs }) => {
  if (!recs || !recs.length) return null;
  if (recs.some(r => r.level === 'danger'))  return <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0 inline-block" />;
  if (recs.some(r => r.level === 'warning')) return <span className="w-2 h-2 rounded-full bg-yellow-400 flex-shrink-0 inline-block" />;
  return <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0 inline-block" />;
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const WeatherAlert = () => {
  const { t, language } = useContext(AppContext);
  const isRTL = language === 'ur';

  const [weather, setWeather]             = useState(null);
  const [forecast, setForecast]           = useState([]);
  const [scanHistory, setScanHistory]     = useState([]);
  const [loading, setLoading]             = useState(true);
  const [weatherError, setWeatherError]   = useState(null);
  const [locationName, setLocationName]   = useState('');
  const [activeDisease, setActiveDisease] = useState(null);

  const [cityInput, setCityInput]             = useState('');
  const [searchLoading, setSearchLoading]     = useState(false);
  const [searchError, setSearchError]         = useState('');
  const [suggestions, setSuggestions]         = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const fetchScanHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:3000/api/scans/history', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) return res.data.scans;
    } catch (err) { console.error('Scan history fetch error:', err); }
    return [];
  };

  const fetchWeatherByCoords = async (lat, lon) => {
    const token = localStorage.getItem('token');
    const res = await axios.get(
      `http://localhost:3000/api/weather?lat=${lat}&lon=${lon}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
  };

  const geocodeCity = async (cityName) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(
        `http://localhost:3000/api/weather/geocode?city=${encodeURIComponent(cityName)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return res.data;
    } catch {
      const API_KEY = import.meta.env.VITE_OPENWEATHER_KEY || '';
      if (!API_KEY) throw new Error('No API key.');
      const res = await axios.get(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(cityName)}&limit=5&appid=${API_KEY}`
      );
      return res.data.map(c => ({ name: c.name, country: c.country, state: c.state || '', lat: c.lat, lon: c.lon }));
    }
  };

  // City autocomplete — all setState calls are deferred so none run
  // synchronously inside the effect body itself.
  useEffect(() => {
    const trimmed = cityInput.trim();

    if (trimmed.length < 2) {
      const clearTimer = setTimeout(() => {
        setSuggestions([]);
        setShowSuggestions(false);
      }, 0);
      return () => clearTimeout(clearTimer);
    }

    const timer = setTimeout(async () => {
      try {
        const r = await geocodeCity(trimmed);
        setSuggestions(r);
        setShowSuggestions(r.length > 0);
      } catch {
        setSuggestions([]);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [cityInput]);

  const loadWeatherForCity = async (lat, lon, displayName) => {
    setSearchLoading(true); setSearchError(''); setShowSuggestions(false); setWeatherError(null);
    try {
      const data = await fetchWeatherByCoords(lat, lon);
      setWeather(data.current); setForecast(data.forecast || []);
      setLocationName(displayName || data.current?.city || '');

      // 💾 Save this location so the background job can alert us later
      saveLocationToServer(lat, lon, displayName || data.current?.city || '');
    } catch (err) { setSearchError('Could not load weather for this city.'); console.error(err); }
    finally { setSearchLoading(false); }
  };

  const handleSuggestionClick = (s) => {
    const name = s.state ? `${s.name}, ${s.state}, ${s.country}` : `${s.name}, ${s.country}`;
    setCityInput(name); setSuggestions([]); setShowSuggestions(false);
    loadWeatherForCity(s.lat, s.lon, name);
  };

  const handleSearch = async () => {
    if (!cityInput.trim()) return;
    setSearchLoading(true); setSearchError('');
    try {
      const results = await geocodeCity(cityInput.trim());
      if (!results.length) { setSearchError(`City "${cityInput}" not found.`); setSearchLoading(false); return; }
      const first = results[0];
      const name = first.state ? `${first.name}, ${first.state}, ${first.country}` : `${first.name}, ${first.country}`;
      setCityInput(name);
      await loadWeatherForCity(first.lat, first.lon, name);
    } catch { setSearchError('Search failed.'); setSearchLoading(false); }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const scans = await fetchScanHistory();
      setScanHistory(scans);
      const diseases = extractDiseasesFromHistory(scans);
      if (diseases.length > 0) setActiveDisease(diseases[0].key);
      const DEFAULT_CITY = 'Rawalpindi, Punjab, PK';
      const DEFAULT_LAT  = 33.6007;
      const DEFAULT_LON  = 73.0679;
      try {
        const data = await fetchWeatherByCoords(DEFAULT_LAT, DEFAULT_LON);
        setWeather(data.current); setForecast(data.forecast || []);
        setLocationName(DEFAULT_CITY); setCityInput(DEFAULT_CITY);

        // 💾 Save location for background weather alerts
        saveLocationToServer(DEFAULT_LAT, DEFAULT_LON, DEFAULT_CITY);
      } catch (err) {
        setWeatherError('Could not load weather. Please search for a city above.');
        console.error(err);
      } finally { setLoading(false); }
    };
    init();
  }, []);

  const diseases       = extractDiseasesFromHistory(scanHistory);
  const activeRecs     = activeDisease && weather ? getWeatherRecs(activeDisease, weather) : [];
  const activeInfo     = diseases.find(d => d.key === activeDisease);
  const totalScans     = scanHistory.length;
  const unhealthyCount = diseases.filter(d => !d.isHealthy).length;

  const overallLevel = diseases.some(d => getWeatherRecs(d.key, weather).some(r => r.level === 'danger'))
    ? 'danger'
    : diseases.some(d => getWeatherRecs(d.key, weather).some(r => r.level === 'warning'))
    ? 'warning' : 'good';

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <div className="text-center">
        <FaSpinner className="text-blue-500 animate-spin mx-auto mb-4" size={32} />
        <p className="text-gray-500 dark:text-gray-400 font-semibold text-sm">Loading weather & scan history...</p>
      </div>
    </div>
  );

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="w-full max-w-full overflow-hidden box-border space-y-2.5 sm:space-y-6"
      style={{ contain: 'layout' }}
    >

      {/* ── Header ── */}
      <div className="bg-gradient-to-r from-blue-600 to-sky-500 rounded-xl sm:rounded-3xl p-2.5 sm:p-8 text-white overflow-hidden">
        <div className="flex items-start justify-between gap-2">

          <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
            <div className="p-2 sm:p-3 bg-white/15 rounded-lg sm:rounded-2xl flex-shrink-0">
              <FaCloudSun size={18} className="sm:hidden" />
              <FaCloudSun size={26} className="hidden sm:block" />
            </div>
            <div className="min-w-0 overflow-hidden">
              <h1 className="text-[13px] sm:text-3xl font-black leading-tight truncate">
                {t('userNav_weather') || 'Weather Alerts'}
              </h1>
              <p className="text-blue-100 text-[10px] sm:text-sm flex items-center gap-1 mt-0.5">
                <FaMapMarkerAlt size={8} className="flex-shrink-0" />
                <span className="truncate min-w-0 block">{locationName || 'Search a city below'}</span>
              </p>
            </div>
          </div>

          {totalScans > 0 && (
            <div className={`flex-shrink-0 self-start flex items-center gap-1 px-1.5 py-1 rounded-lg text-[9px] font-bold ${
              overallLevel === 'danger'  ? 'bg-red-500/80'    :
              overallLevel === 'warning' ? 'bg-yellow-500/80' :
              'bg-white/15'
            }`}>
              <FaHistory size={7} />
              <span className="whitespace-nowrap">{totalScans}sc · {unhealthyCount}🦠</span>
            </div>
          )}
        </div>
      </div>

      {/* ── City Search ── */}
      <div className="relative w-full overflow-hidden">
        <div className="flex gap-2 w-full">

          <div className="relative flex-1 min-w-0 overflow-hidden">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none z-10">
              <FaMapMarkerAlt className="text-gray-400" size={11} />
            </div>
            <input
              type="text"
              value={cityInput}
              onChange={e => setCityInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              placeholder="Search city..."
              className="w-full min-w-0 pl-7 pr-7 py-2 sm:py-3.5 rounded-lg sm:rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 font-medium text-[11px] sm:text-sm transition-colors box-border"
            />
            {cityInput && (
              <button
                onClick={() => { setCityInput(''); setSuggestions([]); setShowSuggestions(false); setSearchError(''); }}
                className="absolute inset-y-0 right-2.5 flex items-center text-gray-400 hover:text-gray-600"
              >
                <FaTimes size={10} />
              </button>
            )}
          </div>

          <button
            onClick={handleSearch}
            disabled={searchLoading || !cityInput.trim()}
            className="flex-shrink-0 flex items-center justify-center gap-1.5 px-2.5 sm:px-6 py-2 sm:py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold rounded-lg sm:rounded-2xl transition-colors text-xs cursor-pointer disabled:cursor-not-allowed"
          >
            {searchLoading ? <FaSpinner className="animate-spin" size={12} /> : <FaSearch size={12} />}
            <span className="hidden sm:inline">{searchLoading ? 'Searching...' : 'Search'}</span>
          </button>
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border-2 border-gray-200 dark:border-slate-700 rounded-xl sm:rounded-2xl shadow-xl z-50 overflow-hidden">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => handleSuggestionClick(s)}
                className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-blue-50 dark:hover:bg-slate-800 text-left transition-colors border-b border-gray-100 dark:border-slate-800 last:border-0 cursor-pointer"
              >
                <FaMapMarkerAlt className="text-blue-400 flex-shrink-0" size={10} />
                <div className="min-w-0 overflow-hidden">
                  <p className="font-bold text-slate-800 dark:text-white text-xs truncate">{s.name}</p>
                  <p className="text-[10px] text-gray-400 truncate">{[s.state, s.country].filter(Boolean).join(', ')}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {searchError && (
          <p className="mt-2 text-[11px] text-red-500 flex items-center gap-1.5">
            <FaExclamationTriangle size={9} /> {searchError}
          </p>
        )}
      </div>

      {/* ── Weather error ── */}
      {weatherError && (
        <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-xl p-3 flex items-start gap-2 overflow-hidden">
          <FaExclamationTriangle className="text-red-500 flex-shrink-0 mt-0.5" size={13} />
          <div className="min-w-0">
            <p className="font-bold text-red-700 dark:text-red-400 text-xs mb-0.5">Weather Unavailable</p>
            <p className="text-[11px] text-red-600 dark:text-red-400 break-words">{weatherError}</p>
          </div>
        </div>
      )}

      {weather && (
        <>
          {/* ── Current weather card ── */}
          <div className="bg-gradient-to-br from-sky-400 via-blue-500 to-blue-600 rounded-xl sm:rounded-3xl p-3 sm:p-8 text-white shadow-xl overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-3xl sm:text-6xl font-black leading-none">{weather.temp}°C</div>
                <p className="text-blue-100 capitalize text-xs sm:text-lg font-semibold mt-2 leading-tight truncate">
                  {weather.description}
                </p>
                <p className="text-blue-200 text-[10px] sm:text-sm mt-0.5">Feels like {weather.feelsLike}°C</p>
              </div>
              <div className="text-white/80 flex-shrink-0">
                <WeatherIcon id={weather.weatherId} size={36} />
              </div>
            </div>

            {/* Stats — 3 equal cols, labels always visible below value */}
            <div className="grid grid-cols-3 gap-1 mt-4 pt-3 border-t border-white/20">
              {[
                { icon: <FaTint size={10} />, label: 'Humidity',   val: `${weather.humidity}%`     },
                { icon: <FaWind size={10} />, label: 'Wind',       val: `${weather.windSpeed}km/h` },
                { icon: <FaEye  size={10} />, label: 'Visibility', val: `${weather.visibility}km`  },
              ].map(s => (
                <div key={s.label} className="text-center overflow-hidden">
                  <div className="flex items-center justify-center gap-0.5 text-blue-200 mb-0.5">{s.icon}</div>
                  <p className="font-black text-xs sm:text-lg truncate">{s.val}</p>
                  <p className="text-[9px] text-blue-200/80">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Forecast strip ── */}
          {forecast.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl border border-gray-100 dark:border-slate-800 p-2.5 sm:p-5 overflow-hidden">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Upcoming Forecast</h3>
              <div className="overflow-x-auto">
                <div className="flex gap-2 pb-1" style={{ width: 'max-content' }}>
                  {forecast.map((f, i) => (
                    <div
                      key={i}
                      className="flex flex-col items-center gap-1 bg-gray-50 dark:bg-slate-800 rounded-xl p-2 sm:p-4"
                      style={{ width: '52px' }}
                    >
                      <span className="text-[9px] font-bold text-gray-400 truncate w-full text-center">{f.time}</span>
                      <div className="text-blue-500 dark:text-blue-400"><WeatherIcon id={f.weatherId} size={13} /></div>
                      <span className="font-black text-xs sm:text-base text-slate-700 dark:text-white">{f.temp}°</span>
                      <span className="text-[8px] text-gray-400 font-semibold text-center leading-tight w-full break-words">{f.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── DISEASE RECOMMENDATIONS ── */}
          {diseases.length === 0 ? (
            <div className="bg-gray-50 dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-4 sm:p-6 text-center overflow-hidden">
              <FaSeedling className="text-gray-300 dark:text-gray-600 mx-auto mb-3" size={28} />
              <p className="font-bold text-gray-500 dark:text-gray-400 mb-1 text-xs">No Scan History Yet</p>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Go to <strong>Scan Crop</strong> and scan your plants. Weather recommendations will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-5">

              <div className="flex items-center gap-2 overflow-hidden">
                <FaLeaf className="text-green-500 flex-shrink-0" size={12} />
                <h2 className="text-xs sm:text-lg font-black text-slate-800 dark:text-white truncate flex-1 min-w-0">
                  Weather Impact on Your Detected Diseases
                </h2>
                <div className="w-6 sm:flex-1 h-px bg-gray-200 dark:bg-slate-700 flex-shrink-0" />
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-3 flex items-start gap-2 overflow-hidden">
                <FaInfoCircle className="text-blue-500 flex-shrink-0 mt-0.5" size={11} />
                <p className="text-[10px] sm:text-xs text-blue-700 dark:text-blue-300 leading-relaxed break-words min-w-0">
                  From your <strong>{totalScans} scan{totalScans !== 1 ? 's' : ''}</strong>. Select a tab to see how today's weather in <strong>{locationName}</strong> affects it.
                </p>
              </div>

              <div className="max-w-full overflow-hidden">
                <div className="max-w-full overflow-x-auto overflow-y-hidden" dir="ltr">
                  <div className="flex w-max max-w-full gap-1.5 pb-1">
                    {diseases.map(d => {
                      const recs = getWeatherRecs(d.key, weather);
                      return (
                        <button
                          key={d.key}
                          onClick={() => setActiveDisease(d.key)}
                          dir={isRTL ? 'rtl' : 'ltr'}
                          className={`flex max-w-[72vw] sm:max-w-none min-w-0 items-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-bold transition-all cursor-pointer border-2 flex-shrink-0 overflow-hidden ${
                            activeDisease === d.key
                              ? 'bg-slate-800 dark:bg-white text-white dark:text-slate-900 border-slate-800 dark:border-white shadow-md'
                              : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-slate-700 hover:border-blue-300'
                          }`}
                        >
                          {d.isHealthy
                            ? <FaShieldAlt size={9} className={`flex-shrink-0 ${activeDisease === d.key ? '' : 'text-green-500'}`} />
                            : <FaBiohazard  size={9} className={`flex-shrink-0 ${activeDisease === d.key ? '' : 'text-red-400'}`} />
                          }
                          <span className="min-w-0 truncate">{d.display}</span>
                          <span className="flex-shrink-0"><SeverityDot recs={recs} /></span>
                          <span className={`flex-shrink-0 text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                            activeDisease === d.key ? 'bg-white/20' : 'bg-gray-100 dark:bg-slate-700 text-gray-500'
                          }`}>{d.count}×</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Active disease detail card */}
              {activeInfo && (
                <div className="bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl border border-gray-100 dark:border-slate-800 p-2.5 sm:p-6 overflow-hidden">

                  <div className="flex items-start gap-2 mb-3 pb-3 border-b border-gray-100 dark:border-slate-800">
                    <div className={`w-8 h-8 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      activeInfo.isHealthy ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'
                    }`}>
                      {activeInfo.isHealthy
                        ? <FaShieldAlt className="text-green-600" size={12} />
                        : <FaBiohazard  className="text-red-500"   size={12} />
                      }
                    </div>

                    <div className="flex-1 min-w-0 overflow-hidden">
                      <div className="flex flex-wrap items-center gap-1 min-w-0">
                        <span className="font-black text-slate-800 dark:text-white text-xs sm:text-base leading-tight">
                          {activeInfo.display}
                        </span>
                        <span className="text-[10px] font-bold text-gray-400 bg-gray-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                          {activeInfo.crop}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-0.5 truncate">
                        {activeInfo.count} scan{activeInfo.count !== 1 ? 's' : ''} · Last:{' '}
                        {new Date(activeInfo.lastSeen).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>

                    {activeRecs.length > 0 && (() => {
                      const hasDanger  = activeRecs.some(r => r.level === 'danger');
                      const hasWarning = activeRecs.some(r => r.level === 'warning');
                      return (
                        <span className={`flex-shrink-0 self-start text-[9px] sm:text-[10px] font-black px-2 py-1 rounded-lg whitespace-nowrap ${
                          hasDanger  ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                          hasWarning ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                          'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                        }`}>
                          {hasDanger ? '⚠ High' : hasWarning ? '⚡ Mod' : '✓ Low'}
                        </span>
                      );
                    })()}
                  </div>

                  <div className="space-y-2">
                    {activeRecs.length > 0
                      ? activeRecs.map((rec, i) => <RecBadge key={i} level={rec.level} msg={rec.msg} />)
                      : <RecBadge level="good" msg={`Current weather has no major impact on ${activeInfo.display}. Continue your regular monitoring schedule.`} />
                    }
                  </div>

                  {!activeInfo.hasRule && (
                    <p className="mt-3 text-[10px] text-gray-400 flex items-center gap-1.5">
                      <FaInfoCircle size={9} /> Detailed weather rules for this condition are not yet in the database. General monitoring advised.
                    </p>
                  )}
                </div>
              )}

              {/* Summary grid */}
              {diseases.length > 1 && (
                <div className="bg-gray-50 dark:bg-slate-800/50 rounded-xl sm:rounded-2xl border border-gray-200 dark:border-slate-700 p-2.5 sm:p-5 overflow-hidden">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">All Conditions — Risk Summary</h3>
                  <div className="space-y-1.5">
                    {diseases.map(d => {
                      const recs = getWeatherRecs(d.key, weather);
                      const hasDanger  = recs.some(r => r.level === 'danger');
                      const hasWarning = recs.some(r => r.level === 'warning');
                      return (
                        <button
                          key={d.key}
                          onClick={() => setActiveDisease(d.key)}
                          className="w-full flex items-center gap-2 p-2.5 bg-white dark:bg-slate-900 rounded-xl hover:shadow-sm transition-shadow text-left cursor-pointer border border-gray-100 dark:border-slate-800 overflow-hidden"
                        >
                          <SeverityDot recs={recs} />
                          <span className="font-bold text-xs text-slate-700 dark:text-white flex-1 truncate min-w-0">{d.display}</span>
                          <span className={`flex-shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-lg whitespace-nowrap ${
                            hasDanger  ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                            hasWarning ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          }`}>
                            {hasDanger ? 'High' : hasWarning ? 'Moderate' : 'Low Risk'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          )}
        </>
      )}
    </div>
  );
};

export default WeatherAlert;
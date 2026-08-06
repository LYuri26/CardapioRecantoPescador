/* ====================================================
   RECANTO PESCADOR - RECOMENDAÇÃO POR CLIMA & CIDADE
   ==================================================== */

const WEATHER_CACHE_KEY = "recanto_weather_cache";
const CACHE_DURATION_MS = 45 * 60 * 1000; // 45 Minutos de Cache

// Tabela de Sugestões Inteligentes por Clima e Horário
const RECOMMENDATIONS = {
  HOT_DAY: {
    badge: "☀️ Dia Ensolarado & Quente",
    title: "Chopp Antarctica + Tilápia Crocante",
    desc: "Dia perfeito para tomar aquele chopp trincando de gelado com nossa tilápia crocante!",
    itemName: "Porção de Tilápia",
    itemType: "portion",
    iconClass: "fa-solid fa-sun text-warning",
  },
  WARM_DAY: {
    badge: "🌤️ Clima Ameno & Agradável",
    title: "Caipirinha + Batata Cheddar & Bacon",
    desc: "A combinação ideal para curtir a tarde relaxando no Recanto!",
    itemName: "Batata Cheddar & Bacon",
    itemType: "portion",
    iconClass: "fa-solid fa-cloud-sun text-warning",
  },
  COLD: {
    badge: "❄️ Clima Fresquinho",
    title: "Parmegiana de Tilápia + Tropeiro",
    desc: "Nada melhor para aquecer o apetite do que um prato À La Carte bem quentinho e saboroso.",
    itemName: "Parmegiana de Tilápia",
    itemType: "single",
    iconClass: "fa-solid fa-snowflake text-info",
  },
  RAIN: {
    badge: "🌧️ Clima Chuvoso & Aconchegante",
    title: "Bolinho Caipira + Torresmo",
    desc: "Petisco crocante e bem temperado feito na hora para acompanhar seu momento!",
    itemName: "Bolinho Caipira de Peixe",
    itemType: "portion",
    iconClass: "fa-solid fa-cloud-showers-heavy text-primary",
  },
  HOT_NIGHT: {
    badge: "🌙 Noite Caliente & Refrescante",
    title: "Chopp Antarctica + Alcatra Acebolada",
    desc: "Noite agradável pede um chopp gelado e uma porção farta na mesa!",
    itemName: "Alcatra Acebolada c/ Mandioca",
    itemType: "portion",
    iconClass: "fa-solid fa-moon text-warning",
  },
  NIGHT: {
    badge: "🌙 Noite de Sabor no Recanto",
    title: "Alcatra Acebolada c/ Mandioca",
    desc: "Para fechar a noite com chave de ouro e muita fartura na mesa!",
    itemName: "Alcatra Acebolada c/ Mandioca",
    itemType: "portion",
    iconClass: "fa-solid fa-moon text-warning",
  },
};

document.addEventListener("DOMContentLoaded", function () {
  initWeatherRecommendation();
});

function initWeatherRecommendation() {
  const cachedData = getCachedWeather();

  if (cachedData) {
    applyRecommendation(
      cachedData.temp,
      cachedData.isRain,
      cachedData.cityName,
    );
    return;
  }

  // Pega localização do celular/navegador
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        // Busca Clima e Nome da Cidade em Paralelo
        const [weatherData, cityName] = await Promise.all([
          fetchWeatherData(lat, lon),
          fetchCityName(lat, lon),
        ]);

        if (weatherData) {
          saveCachedWeather(
            weatherData.temp,
            weatherData.isRain,
            weatherData.code,
            cityName,
          );
          applyRecommendation(weatherData.temp, weatherData.isRain, cityName);
        } else {
          fallbackByTimeOfDay(cityName);
        }
      },
      (error) => {
        // Se usuário negar a localização
        fallbackByTimeOfDay(null);
      },
      { timeout: 5000 },
    );
  } else {
    fallbackByTimeOfDay(null);
  }
}

// 1. API DO CLIMA (Open-Meteo)
async function fetchWeatherData(lat, lon) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
    const response = await fetch(url);
    const data = await response.json();

    if (data && data.current_weather) {
      const temp = Math.round(data.current_weather.temperature);
      const code = data.current_weather.weathercode;
      const isRain = code >= 51; // Códigos de chuva no Open-Meteo
      return { temp, isRain, code };
    }
  } catch (e) {
    console.warn("Erro ao buscar clima:", e);
  }
  return null;
}

// 2. API DO NOME DA CIDADE (BigDataCloud - Free & Sem Key)
async function fetchCityName(lat, lon) {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=pt`;
    const response = await fetch(url);
    const data = await response.json();

    return data.city || data.locality || data.principalSubdivision || null;
  } catch (e) {
    console.warn("Erro ao buscar nome da cidade:", e);
    return null;
  }
}

// 3. LÓGICA DE APLICAÇÃO (DIA vs NOITE vs CHUVA vs TEMPERATURA)
function applyRecommendation(temp, isRain, cityName) {
  const banner = document.getElementById("weatherBanner");
  const icon = document.getElementById("weatherIcon");
  const badge = document.getElementById("weatherBadge");
  const tempText = document.getElementById("weatherTempText");
  const title = document.getElementById("weatherTitle");
  const desc = document.getElementById("weatherDesc");
  const btn = document.getElementById("weatherAddBtn");

  if (!banner) return;

  const currentHour = new Date().getHours();
  // Noite é definida de 18:00 até 04:59
  const isNight = currentHour >= 18 || currentHour < 5;

  let rec = RECOMMENDATIONS.HOT_DAY;

  if (isRain) {
    rec = RECOMMENDATIONS.RAIN;
  } else if (isNight) {
    rec = temp >= 24 ? RECOMMENDATIONS.HOT_NIGHT : RECOMMENDATIONS.NIGHT;
  } else {
    // É DIA (05:00 até 17:59)
    if (temp < 20) {
      rec = RECOMMENDATIONS.COLD;
    } else if (temp >= 20 && temp <= 25) {
      rec = RECOMMENDATIONS.WARM_DAY;
    } else {
      rec = RECOMMENDATIONS.HOT_DAY;
    }
  }

  // Atualiza Interface
  if (icon) icon.className = rec.iconClass;
  if (badge) badge.textContent = rec.badge;

  if (tempText) {
    if (temp && cityName) {
      tempText.textContent = `${temp}°C em ${cityName}`;
    } else if (temp) {
      tempText.textContent = `${temp}°C na sua cidade`;
    } else {
      tempText.textContent = "Sugestão do Dia";
    }
  }

  if (title) title.textContent = rec.title;
  if (desc) desc.textContent = rec.desc;

  if (btn) {
    btn.setAttribute("data-name", rec.itemName);
    btn.setAttribute("data-type", rec.itemType);
  }

  banner.style.display = "block";
}

function fallbackByTimeOfDay(cityName) {
  const currentHour = new Date().getHours();
  const isNight = currentHour >= 18 || currentHour < 5;
  const temp = isNight ? 22 : 26;

  applyRecommendation(temp, false, cityName);
}

// Helpers LocalStorage
function getCachedWeather() {
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.timestamp > CACHE_DURATION_MS) {
      localStorage.removeItem(WEATHER_CACHE_KEY);
      return null;
    }
    return parsed;
  } catch (e) {
    return null;
  }
}

function saveCachedWeather(temp, isRain, weatherCode, cityName) {
  try {
    const payload = {
      temp,
      isRain,
      weatherCode,
      cityName,
      timestamp: Date.now(),
    };
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn(e);
  }
}


const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");

const weatherContent = document.getElementById("weather-content");
const emptyState = document.getElementById("empty-state");
const message = document.getElementById("message");

// Descrição dos códigos meteorológicos da API
function getWeatherInfo(code) {
    const weather = {
        0: ["Céu limpo", "☀️"],
        1: ["Predominantemente limpo", "🌤️"],
        2: ["Parcialmente nublado", "⛅"],
        3: ["Nublado", "☁️"],
        45: ["Neblina", "🌫️"],
        48: ["Nevoeiro", "🌫️"],
        51: ["Garoa leve", "🌦️"],
        53: ["Garoa moderada", "🌦️"],
        55: ["Garoa intensa", "🌧️"],
        56: ["Garoa congelante leve", "🌧️"],
        57: ["Garoa congelante intensa", "🌧️"],
        61: ["Chuva leve", "🌧️"],
        63: ["Chuva moderada", "🌧️"],
        65: ["Chuva intensa", "🌧️"],
        66: ["Chuva congelante leve", "🌧️"],
        67: ["Chuva congelante intensa", "🌧️"],
        71: ["Neve leve", "🌨️"],
        73: ["Neve moderada", "🌨️"],
        75: ["Neve intensa", "❄️"],
        77: ["Grãos de neve", "❄️"],
        80: ["Pancadas de chuva leves", "🌦️"],
        81: ["Pancadas de chuva moderadas", "🌧️"],
        82: ["Pancadas de chuva fortes", "⛈️"],
        85: ["Pancadas de neve leves", "🌨️"],
        86: ["Pancadas de neve fortes", "❄️"],
        95: ["Trovoadas", "⛈️"],
        96: ["Trovoadas com granizo leve", "⛈️"],
        99: ["Trovoadas com granizo forte", "⛈️"]
    };

    return weather[code] || ["Condição desconhecida", "🌤️"];
}

// Formata os dias da semana
function formatDay(dateString, index) {
    if (index === 0) return "Hoje";
    if (index === 1) return "Amanhã";

    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("pt-BR", {
        weekday: "long"
    });
}

// Pesquisa a cidade
async function searchCity(city) {
    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Não foi possível pesquisar a cidade.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("Cidade não encontrada. Tente novamente.");
    }

    return data.results[0];
}

// Consulta a previsão meteorológica
async function getWeather(latitude, longitude) {
    const url = new URL("https://api.open-meteo.com/v1/forecast");

    url.search = new URLSearchParams({
        latitude,
        longitude,
        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "is_day",
            "precipitation",
            "weather_code",
            "wind_speed_10m"
        ].join(","),
        hourly: [
            "temperature_2m",
            "precipitation_probability",
            "weather_code"
        ].join(","),
        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "sunrise",
            "sunset"
        ].join(","),
        timezone: "auto",
        forecast_days: "7"
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Não foi possível carregar a previsão.");
    }

    return await response.json();
}

// Exibe as informações atuais
function displayCurrentWeather(city, data) {
    const current = data.current;
    const daily = data.daily;

    const [description, icon] =
        getWeatherInfo(current.weather_code);

    document.getElementById("city-name").textContent =
        `${city.name}, ${city.admin1 || city.country}`;

    const [year, month, day] = current.time.split("T")[0]
        .split("-").map(Number);

    const currentDate = new Date(year, month - 1, day);

    document.getElementById("current-date").textContent =
        currentDate.toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });

    document.getElementById("temperature").textContent =
        `${Math.round(current.temperature_2m)}°`;

    document.getElementById("weather-icon").textContent = icon;

    document.getElementById("weather-description").textContent =
        description;

    document.getElementById("feels-like").textContent =
        `Sensação térmica: ${Math.round(current.apparent_temperature)}°C`;

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("wind").textContent =
        `${current.wind_speed_10m} km/h`;

    document.getElementById("precipitation").textContent =
        `${current.precipitation} mm`;

    document.getElementById("current-range").textContent =
        `${Math.round(daily.temperature_2m_min[0])}° / ${Math.round(daily.temperature_2m_max[0])}°`;

    document.getElementById("sunrise").textContent =
        daily.sunrise[0].split("T")[1];

    document.getElementById("sunset").textContent =
        daily.sunset[0].split("T")[1];
}

// Exibe a previsão das próximas horas
function displayHourlyForecast(data) {
    const container = document.getElementById("hourly-forecast");
    const hourly = data.hourly;

    container.innerHTML = "";

    const currentTime = data.current.time.slice(0, 16);

    let startIndex = hourly.time.findIndex(
        time => time >= currentTime
    );

    if (startIndex === -1) startIndex = 0;

    for (let i = startIndex; i < startIndex + 6; i++) {
        if (i >= hourly.time.length) break;

        const [description, icon] =
            getWeatherInfo(hourly.weather_code[i]);

        const hour = hourly.time[i].split("T")[1].slice(0, 5);

        const card = document.createElement("div");
        card.className = "hour-card";

        const time = document.createElement("small");
        time.textContent = hour;

        const weatherIcon = document.createElement("span");
        weatherIcon.className = "icon";
        weatherIcon.textContent = icon;
        weatherIcon.title = description;

        const temperature = document.createElement("strong");
        temperature.textContent =
            `${Math.round(hourly.temperature_2m[i])}°`;

        const rain = document.createElement("span");
        rain.className = "rain";
        rain.textContent =
            `💧 ${hourly.precipitation_probability[i]}%`;

        card.append(time, weatherIcon, temperature, rain);
        container.appendChild(card);
    }
}

// Exibe a previsão dos próximos 7 dias
function displayDailyForecast(data) {
    const container = document.getElementById("daily-forecast");
    const daily = data.daily;

    container.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {
        const [description, icon] =
            getWeatherInfo(daily.weather_code[i]);

        const row = document.createElement("div");
        row.className = "day-row";

        const day = document.createElement("span");
        day.className = "day-name";
        day.textContent = formatDay(daily.time[i], i);

        const weather = document.createElement("span");
        weather.className = "day-weather";
        weather.textContent = description;

        const weatherIcon = document.createElement("span");
        weatherIcon.className = "day-icon";
        weatherIcon.textContent = icon;
        weatherIcon.title = description;

        const temperatures = document.createElement("div");
        temperatures.className = "day-temperatures";

        const max = document.createElement("strong");
        max.textContent = `${Math.round(daily.temperature_2m_max[i])}°`;

        const min = document.createElement("span");
        min.textContent = `${Math.round(daily.temperature_2m_min[i])}°`;

        temperatures.append(max, min);
        row.append(day, weather, weatherIcon, temperatures);

        container.appendChild(row);
    }
}

// Atualiza o aplicativo
async function loadWeather(cityName) {
    message.textContent = "";
    searchButton.disabled = true;
    searchButton.textContent = "Buscando...";

    try {
        const city = await searchCity(cityName);

        const weather = await getWeather(
            city.latitude,
            city.longitude
        );

        displayCurrentWeather(city, weather);
        displayHourlyForecast(weather);
        displayDailyForecast(weather);

        emptyState.classList.add("hidden");
        weatherContent.classList.remove("hidden");

    } catch (error) {
        message.textContent = error.message;
    } finally {
        searchButton.disabled = false;
        searchButton.textContent = "Buscar";
    }
}

// Evento de pesquisa
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city) {
        loadWeather(city);
    }
});

const suggestions = document.getElementById("suggestions");

let searchTimeout;
let selectedCity = null;

// Busca sugestões de cidades
async function getCitySuggestions(query) {
    if (query.length < 2) {
        suggestions.classList.add("hidden");
        return;
    }

    try {
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=pt&format=json`;

        const response = await fetch(url);

        if (!response.ok) return;

        const data = await response.json();

        // Evita mostrar resultados de pesquisas antigas
        if (cityInput.value.trim() !== query) return;

        showSuggestions(data.results || []);

    } catch (error) {
        console.error("Erro ao buscar sugestões:", error);
    }
}

// Mostra as sugestões na tela
function showSuggestions(cities) {
    suggestions.innerHTML = "";

    if (cities.length === 0) {
        suggestions.classList.add("hidden");
        return;
    }

    cities.forEach(city => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "suggestion-item";

        const name = document.createElement("span");
        name.textContent = city.name;

        const location = document.createElement("small");
        location.textContent = [
            city.admin1,
            city.country
        ].filter(Boolean).join(", ");

        button.append(name, location);

        button.addEventListener("click", () => {
            selectedCity = city;
            cityInput.value = city.name;

            suggestions.classList.add("hidden");

            loadWeatherForCity(city);
        });

        suggestions.appendChild(button);
    });

    suggestions.classList.remove("hidden");
}

// Detecta quando o usuário digita
cityInput.addEventListener("input", () => {
    selectedCity = null;

    clearTimeout(searchTimeout);

    const query = cityInput.value.trim();

    if (query.length < 2) {
        suggestions.classList.add("hidden");
        return;
    }

    searchTimeout = setTimeout(() => {
        getCitySuggestions(query);
    }, 350);
});

// Fecha sugestões ao clicar fora
document.addEventListener("click", (event) => {
    if (
        !event.target.closest(".search-box")
    ) {
        suggestions.classList.add("hidden");
    }
});

// Carrega o clima da cidade selecionada
async function loadWeatherForCity(city) {
    suggestions.classList.add("hidden");

    message.textContent = "";
    searchButton.disabled = true;
    searchButton.textContent = "Buscando...";

    try {
        const weather = await getWeather(
            city.latitude,
            city.longitude
        );

        displayCurrentWeather(city, weather);
        displayHourlyForecast(weather);
        displayDailyForecast(weather);

        emptyState.classList.add("hidden");
        weatherContent.classList.remove("hidden");

    } catch (error) {
        message.textContent = error.message;
    } finally {
        searchButton.disabled = false;
        searchButton.textContent = "Buscar";
    }
}

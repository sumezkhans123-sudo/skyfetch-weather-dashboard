const API_KEY = "1b1e339d6b7c7f15f796dbf6570d9530";
const API_URL = "https://api.openweathermap.org/data/2.5/weather";

const weatherDisplay = document.getElementById("weather-display");
const searchBtn = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");

/* ---------- UI HELPERS ---------- */

function showLoading() {
    weatherDisplay.innerHTML = `
        <div class="loading-container">
            <div class="spinner"></div>
            <p>Loading weather...</p>
        </div>
    `;
}

function showError(message) {
    weatherDisplay.innerHTML = `
        <div class="error-message">
            <h3>⚠️ Error</h3>
            <p>${message}</p>
        </div>
    `;
}

/* ---------- DISPLAY WEATHER ---------- */

function displayWeather(data) {
    const cityName = data.name;
    const temperature = Math.round(data.main.temp);
    const description = data.weather[0].description;
    const icon = data.weather[0].icon;

    const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;

    weatherDisplay.innerHTML = `
        <div class="weather-info">
            <h2 class="city-name">${cityName}</h2>
            <img src="${iconUrl}" class="weather-icon"/>
            <div class="temperature">${temperature}°C</div>
            <p class="description">${description}</p>
        </div>
    `;

    cityInput.focus();
}

/* ---------- API CALL ---------- */

async function getWeather(city) {
    showLoading();
    searchBtn.disabled = true;

    const url = `${API_URL}?q=${city}&appid=${API_KEY}&units=metric`;

    try {
        const response = await axios.get(url);
        displayWeather(response.data);
    } catch (error) {
        if (error.response && error.response.status === 404) {
            showError("City not found. Please try again.");
        } else {
            showError("Something went wrong.");
        }
    } finally {
        searchBtn.disabled = false;
    }
}

/* ---------- EVENTS ---------- */

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if (!city) {
        showError("Please enter a city name.");
        return;
    }

    if (city.length < 2) {
        showError("City name too short.");
        return;
    }

    getWeather(city);
    cityInput.value = "";
});

cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchBtn.click();
});

/* ---------- WELCOME MESSAGE ---------- */

weatherDisplay.innerHTML = `
    <p class="tagline">Enter a city name to get started 🌍</p>
`;

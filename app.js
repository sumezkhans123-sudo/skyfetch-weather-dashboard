/* =========================================
   SKYFETCH WEATHER DASHBOARD - FINAL VERSION
   OOP + FORECAST + LOCALSTORAGE + AUTLOAD
========================================= */

function WeatherApp(apiKey) {
    this.apiKey = apiKey;
    this.apiUrl = "https://api.openweathermap.org/data/2.5/weather";
    this.forecastUrl = "https://api.openweathermap.org/data/2.5/forecast";

    // DOM refs
    this.weatherDisplay = document.getElementById("weather-display");
    this.searchBtn = document.getElementById("search-btn");
    this.cityInput = document.getElementById("city-input");
    this.recentSearchesSection = document.getElementById("recent-searches-section");
    this.recentSearchesContainer = document.getElementById("recent-searches-container");

    // storage
    this.recentSearches = [];
    this.maxRecentSearches = 5;

    this.init();
}

/* ===============================
   INIT
================================= */
WeatherApp.prototype.init = function () {
    this.searchBtn.addEventListener("click", this.handleSearch.bind(this));

    this.cityInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") this.handleSearch();
    });

    const clearBtn = document.getElementById("clear-history-btn");
    if (clearBtn) clearBtn.addEventListener("click", this.clearHistory.bind(this));

    this.loadRecentSearches();
    this.loadLastCity();
};

/* ===============================
   SEARCH HANDLER
================================= */
WeatherApp.prototype.handleSearch = function () {
    const city = this.cityInput.value.trim();

    if (!city) return this.showError("Please enter a city name.");
    if (city.length < 2) return this.showError("City name too short.");

    this.getWeather(city);
    this.cityInput.value = "";
};

/* ===============================
   WEATHER + FORECAST FETCH
================================= */
WeatherApp.prototype.getWeather = async function (city) {
    this.showLoading();
    this.searchBtn.disabled = true;

    const weatherUrl = `${this.apiUrl}?q=${city}&appid=${this.apiKey}&units=metric`;

    try {
        const [weatherRes, forecastRes] = await Promise.all([
            axios.get(weatherUrl),
            this.getForecast(city),
        ]);

        this.displayWeather(weatherRes.data);
        this.displayForecast(forecastRes);

        this.saveRecentSearch(city);
        localStorage.setItem("lastCity", city);
    } catch (error) {
        if (error.response && error.response.status === 404) {
            this.showError("City not found.");
        } else {
            this.showError("Something went wrong.");
        }
    } finally {
        this.searchBtn.disabled = false;
    }
};

/* ===============================
   FORECAST FETCH
================================= */
WeatherApp.prototype.getForecast = async function (city) {
    const url = `${this.forecastUrl}?q=${city}&appid=${this.apiKey}&units=metric`;
    const response = await axios.get(url);
    return response.data;
};

/* ===============================
   DISPLAY WEATHER
================================= */
WeatherApp.prototype.displayWeather = function (data) {
    const icon = data.weather[0].icon;

    this.weatherDisplay.innerHTML = `
        <div class="weather-info">
            <h2>${data.name}</h2>
            <img src="https://openweathermap.org/img/wn/${icon}@2x.png">
            <h3>${Math.round(data.main.temp)}°C</h3>
            <p>${data.weather[0].description}</p>
        </div>
    `;
};

/* ===============================
   PROCESS FORECAST
================================= */
WeatherApp.prototype.processForecastData = function (data) {
    return data.list.filter((i) => i.dt_txt.includes("12:00:00")).slice(0, 5);
};

/* ===============================
   DISPLAY FORECAST
================================= */
WeatherApp.prototype.displayForecast = function (data) {
    const days = this.processForecastData(data);

    const cards = days
        .map((d) => {
            const date = new Date(d.dt * 1000);
            const day = date.toLocaleDateString("en-US", { weekday: "short" });

            return `
                <div class="forecast-card">
                    <h4>${day}</h4>
                    <img src="https://openweathermap.org/img/wn/${d.weather[0].icon}.png">
                    <p>${Math.round(d.main.temp)}°C</p>
                    <small>${d.weather[0].description}</small>
                </div>
            `;
        })
        .join("");

    this.weatherDisplay.innerHTML += `
        <div class="forecast-section">
            <h3>5-Day Forecast</h3>
            <div class="forecast-container">${cards}</div>
        </div>
    `;
};

/* ===============================
   LOADING
================================= */
WeatherApp.prototype.showLoading = function () {
    this.weatherDisplay.innerHTML = `
        <div class="loading-container">
            <div class="spinner"></div>
            <p>Loading weather...</p>
        </div>
    `;
};

/* ===============================
   ERROR
================================= */
WeatherApp.prototype.showError = function (msg) {
    this.weatherDisplay.innerHTML = `
        <div class="error-message">
            <h3>⚠️ Error</h3>
            <p>${msg}</p>
        </div>
    `;
};

/* ===============================
   LOCAL STORAGE METHODS
================================= */
WeatherApp.prototype.loadRecentSearches = function () {
    const saved = localStorage.getItem("recentSearches");
    if (saved) this.recentSearches = JSON.parse(saved);
    this.displayRecentSearches();
};

WeatherApp.prototype.saveRecentSearch = function (city) {
    const name = city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();

    const index = this.recentSearches.indexOf(name);
    if (index > -1) this.recentSearches.splice(index, 1);

    this.recentSearches.unshift(name);

    if (this.recentSearches.length > this.maxRecentSearches) {
        this.recentSearches.pop();
    }

    localStorage.setItem("recentSearches", JSON.stringify(this.recentSearches));
    this.displayRecentSearches();
};

WeatherApp.prototype.displayRecentSearches = function () {
    if (!this.recentSearchesContainer) return;

    this.recentSearchesContainer.innerHTML = "";

    if (this.recentSearches.length === 0) {
        this.recentSearchesSection.style.display = "none";
        return;
    }

    this.recentSearchesSection.style.display = "block";

    this.recentSearches.forEach((city) => {
        const btn = document.createElement("button");
        btn.className = "recent-search-btn";
        btn.textContent = city;

        btn.addEventListener("click", () => this.getWeather(city));
        this.recentSearchesContainer.appendChild(btn);
    });
};

WeatherApp.prototype.loadLastCity = function () {
    const last = localStorage.getItem("lastCity");
    if (last) this.getWeather(last);
    else this.showWelcome();
};

WeatherApp.prototype.clearHistory = function () {
    if (confirm("Clear history?")) {
        this.recentSearches = [];
        localStorage.removeItem("recentSearches");
        this.displayRecentSearches();
    }
};

/* ===============================
   WELCOME
================================= */
WeatherApp.prototype.showWelcome = function () {
    this.weatherDisplay.innerHTML = `
        <p class="tagline">Search for a city to get started 🌍</p>
    `;
};

/* ===============================
   CREATE INSTANCE
================================= */
const app = new WeatherApp("1b1e339d6b7c7f15f796dbf6570d9530");

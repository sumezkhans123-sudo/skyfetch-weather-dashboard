/* ===============================
   SKYFETCH WEATHER DASHBOARD - PART 3
   OOP + PROTOTYPES + 5 DAY FORECAST
================================= */

function WeatherApp(apiKey) {
    this.apiKey = apiKey;
    this.apiUrl = "https://api.openweathermap.org/data/2.5/weather";
    this.forecastUrl = "https://api.openweathermap.org/data/2.5/forecast";

    this.weatherDisplay = document.getElementById("weather-display");
    this.searchBtn = document.getElementById("search-btn");
    this.cityInput = document.getElementById("city-input");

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

    this.showWelcome();
};

/* ===============================
   WELCOME
================================= */
WeatherApp.prototype.showWelcome = function () {
    this.weatherDisplay.innerHTML = `
        <p class="tagline">Enter a city name to get weather & forecast 🌍</p>
    `;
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
    } catch (error) {
        if (error.response && error.response.status === 404) {
            this.showError("City not found. Please try again.");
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
   DISPLAY CURRENT WEATHER
================================= */
WeatherApp.prototype.displayWeather = function (data) {
    const icon = data.weather[0].icon;

    this.weatherDisplay.innerHTML = `
        <div class="weather-info">
            <h2 class="city-name">${data.name}</h2>
            <img src="https://openweathermap.org/img/wn/${icon}@2x.png" class="weather-icon"/>
            <div class="temperature">${Math.round(data.main.temp)}°C</div>
            <p class="description">${data.weather[0].description}</p>
        </div>
    `;
};

/* ===============================
   PROCESS FORECAST DATA
================================= */
WeatherApp.prototype.processForecastData = function (data) {
    return data.list
        .filter((item) => item.dt_txt.includes("12:00:00"))
        .slice(0, 5);
};

/* ===============================
   DISPLAY FORECAST
================================= */
WeatherApp.prototype.displayForecast = function (data) {
    const days = this.processForecastData(data);

    const cards = days
        .map((day) => {
            const date = new Date(day.dt * 1000);
            const name = date.toLocaleDateString("en-US", { weekday: "short" });

            return `
                <div class="forecast-card">
                    <h4>${name}</h4>
                    <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
                    <p>${Math.round(day.main.temp)}°C</p>
                    <small>${day.weather[0].description}</small>
                </div>
            `;
        })
        .join("");

    this.weatherDisplay.innerHTML += `
        <div class="forecast-section">
            <h3 class="forecast-title">5-Day Forecast</h3>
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
WeatherApp.prototype.showError = function (message) {
    this.weatherDisplay.innerHTML = `
        <div class="error-message">
            <h3>⚠️ Error</h3>
            <p>${message}</p>
        </div>
    `;
};

/* ===============================
   CREATE APP INSTANCE
================================= */
const app = new WeatherApp("1b1e339d6b7c7f15f796dbf6570d9530");

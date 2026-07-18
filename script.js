
const apiKey = "e7c915c13f96298a7279632167c9847b";
const apiUrl = "https://api.openweathermap.org/data/2.5/weather?units=metric&q=";

function getIconUrl(condition) {
    if (condition == "Clouds") return "https://i.ibb.co/6c8PRXjd/cloudy.jpg";
    if (condition == "Clear") return "https://i.ibb.co/5WgSxzwM/OIP-1.jpg";
    if (condition == "Rain") return "https://i.ibb.co/nq3RgJBx/rain.jpg";
    if (condition == "Thunderstorm") return "https://i.ibb.co/XkYrC3kz/storm.png";
    if (condition == "Mist") return "https://i.ibb.co/KxwkgLMF/fog.png";
    if (condition == "Drizzle") return "https://i.ibb.co/N2M8zBhK/rainy-day.png";
    return "https://i.ibb.co/5WgSxzwM/OIP-1.jpg";
}


const searchBox = document.querySelector(".search input");
const searchBtn = document.querySelector(".search button");
const weatherIcon = document.querySelector(".weather-icon");

async function checkWeather(city) {
    const res = await fetch(apiUrl + city + `&appid=${apiKey}`);

    if (res.status == 404) {
        document.querySelector(".error").style.display = "block";
        document.querySelector(".weather").style.display = "none";
    } else {
        var data = await res.json();
        renderWeather(data);
    }
}

async function checkWeatherByCoords(lat, lon) {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`);
    var data = await res.json();
    renderWeather(data);
}

function renderWeather(data) {
    document.querySelector(".city").innerHTML = data.name;
    document.querySelector(".temp").innerHTML = Math.round(data.main.temp) + "°c";
    document.querySelector(".humidity").innerHTML = data.main.humidity + "%";
    document.querySelector(".wind").innerHTML = data.wind.speed + "km/hr";
    document.querySelector(".error").style.display = "none";
    document.querySelector(".weather").style.display = "block";
    setWeatherIcon(data.weather[0].main);
    saveToHistory(data.name);
    updateDateTime();
}

function setWeatherIcon(condition) {
    if (condition == "Clouds") {
        weatherIcon.src = "https://i.ibb.co/6c8PRXjd/cloudy.jpg";
    } else if (condition == "Clear") {
        weatherIcon.src = "https://i.ibb.co/5WgSxzwM/OIP-1.jpg";
    } else if (condition == "Rain") {
        weatherIcon.src = "https://i.ibb.co/nq3RgJBx/rain.jpg";
    } else if (condition == "Thunderstorm") {
        weatherIcon.src = "https://i.ibb.co/XkYrC3kz/storm.png";
    } else if (condition == "Mist") {
        weatherIcon.src = "https://i.ibb.co/KxwkgLMF/fog.png";
    } else if (condition == "Drizzle") {
        weatherIcon.src = "https://i.ibb.co/N2M8zBhK/rainy-day.png";
    }
}

searchBtn.addEventListener("click", () => {
    checkWeather(searchBox.value);
});

window.addEventListener("load", () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                checkWeatherByCoords(position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                console.log("Location access denied, loading default city");
                checkWeather("London");
            }
        );
    } else {
        checkWeather("London");
    }
});
const menuBtn = document.querySelector(".menu-btn");
const dropdown = document.querySelector(".dropdown");
const historyList = document.querySelector(".history-list");
const clearHistoryBtn = document.querySelector(".clear-history");

// Dropdown toggle
menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    dropdown.classList.toggle("active");
    renderHistory();
});

// Dropdown ke bahar click karne par band ho jaye
document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target) && e.target !== menuBtn) {
        dropdown.classList.remove("active");
    }
});

function getHistory() {
    return JSON.parse(localStorage.getItem("weatherHistory")) || [];
}

function saveToHistory(city) {
    let history = getHistory();
    // duplicate hatao, naya top pe
    history = history.filter(item => item.toLowerCase() !== city.toLowerCase());
    history.unshift(city);
    if (history.length > 10) history.pop(); // max 10 entries
    localStorage.setItem("weatherHistory", JSON.stringify(history));
}

function renderHistory() {
    const history = getHistory();
    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.innerHTML = `<div class="history-empty">No search history</div>`;
        return;
    }

    history.forEach(city => {
        const li = document.createElement("li");
        li.textContent = city;
        li.addEventListener("click", () => {
            searchBox.value = city;
            checkWeather(city);
            dropdown.classList.remove("active");
        });
        historyList.appendChild(li);
    });
}

clearHistoryBtn.addEventListener("click", () => {
    localStorage.removeItem("weatherHistory");
    renderHistory();
});

//

const popularCities = ["Ahmedabad","Bengaluru","Bhopal","Chandigarh","chennai","Jaipur","Kolkata","Delhi"];
async function loadCitiesList() {
    const citiesListEl = document.querySelector(".cities-list");
    citiesListEl.innerHTML = "";

    const results = await Promise.all(
        popularCities.map(city =>
            fetch(apiUrl + city + `&appid=${apiKey}`).then(res => res.json())
        )
    );

    results.forEach(data => {
        const li = document.createElement("li");
        li.innerHTML = `
            <span class="city-name">${data.name}</span>
            <div class="city-right">
                <img src="${getIconUrl(data.weather[0].main)}">
                <span class="city-temp">${Math.round(data.main.temp)}°</span>
            </div>
        `;

        li.addEventListener("click", () => {
            searchBox.value = data.name;
            checkWeather(data.name);
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        citiesListEl.appendChild(li);
    });
}

function updateDateTime(){
    const now = new Date();
    const options={weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'};
    document.querySelector(".date-time").innerHTML=now.toLocaleDateString('en-US',options);
}
window.addEventListener("load", () => {
    loadCitiesList();
});
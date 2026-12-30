// Mobile navigation and appointment request form
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

// Prevent selecting a date in the past.
const dateInput = document.querySelector("#appointment-date");
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);
dateInput.min = localToday;

const form = document.querySelector("#appointment-form");
const message = document.querySelector("#form-message");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  message.className = "form-message";

  if (!form.checkValidity()) {
    message.textContent = "Please complete all required fields with valid details.";
    message.classList.add("error");
    form.reportValidity();
    return;
  }

  const phone = form.elements.phone.value.trim();
  if (!/^[0-9]{10}$/.test(phone)) {
    message.textContent = "Please enter a valid 10-digit phone number.";
    message.classList.add("error");
    form.elements.phone.focus();
    return;
  }

  const selectedDate = new Date(`${dateInput.value}T00:00:00`);
  const chosenDepartment = form.elements.department.value;
  message.textContent = `Thank you, ${form.elements.name.value.trim()}! Your ${chosenDepartment} appointment request for ${selectedDate.toLocaleDateString("en-IN")} has been recorded in this demo.`;
  message.classList.add("success");
  form.reset();
  dateInput.min = localToday;
});

document.querySelector("#year").textContent = new Date().getFullYear();


// Day 10 — asynchronous Fetch API integration (Open-Meteo, no API key required).
const weatherForm = document.querySelector("#weather-form");
const weatherCityInput = document.querySelector("#weather-city");
const weatherMessage = document.querySelector("#weather-message");
const weatherGrid = document.querySelector("#weather-grid");
const weatherRetry = document.querySelector("#weather-retry");

function weatherDescription(code) {
  if (code === 0) return { label: "Clear sky", icon: "☀️" };
  if (code <= 3) return { label: "Partly cloudy", icon: "⛅" };
  if (code <= 48) return { label: "Foggy", icon: "🌫️" };
  if (code <= 67) return { label: "Rain", icon: "🌧️" };
  if (code <= 77) return { label: "Snow", icon: "❄️" };
  if (code <= 82) return { label: "Rain showers", icon: "🌦️" };
  return { label: "Thunderstorms", icon: "⛈️" };
}

async function loadWeather(city) {
  const cleanCity = typeof city === "string" ? city.trim() : "";
  weatherGrid.replaceChildren();
  weatherGrid.classList.add("is-loading");
  weatherRetry.hidden = true;
  if (!cleanCity || cleanCity.length > 60) {
    weatherMessage.textContent = "Enter a city name between 1 and 60 characters.";
    weatherGrid.classList.remove("is-loading");
    weatherRetry.hidden = false;
    showToast("Enter a city", weatherMessage.textContent, "error");
    return;
  }
  weatherMessage.textContent = "Loading the latest forecast…";
  try {
    const geocodingURL = new URL("https://geocoding-api.open-meteo.com/v1/search");
    geocodingURL.searchParams.set("name", cleanCity);
    geocodingURL.searchParams.set("count", "1");
    geocodingURL.searchParams.set("language", "en");
    geocodingURL.searchParams.set("format", "json");

    const locationResponse = await fetch(geocodingURL, { headers: { Accept: "application/json" } });
    if (!locationResponse.ok) throw new Error("City lookup failed. Please try again.");
    const locationData = await locationResponse.json();
    const place = locationData.results?.[0];
    if (!place) throw new Error("City not found. Check the spelling and try again.");

    const forecastURL = new URL("https://api.open-meteo.com/v1/forecast");
    forecastURL.searchParams.set("latitude", String(place.latitude));
    forecastURL.searchParams.set("longitude", String(place.longitude));
    forecastURL.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max");
    forecastURL.searchParams.set("timezone", "auto");
    forecastURL.searchParams.set("forecast_days", "5");

    const forecastResponse = await fetch(forecastURL, { headers: { Accept: "application/json" } });
    if (!forecastResponse.ok) throw new Error("Weather service is temporarily unavailable.");
    const forecastData = await forecastResponse.json();
    const daily = forecastData.daily;
    if (!daily?.time?.length || !Array.isArray(daily.temperature_2m_max)) {
      throw new Error("The weather service returned incomplete forecast data.");
    }

    weatherMessage.textContent = `Five-day forecast for ${place.name}${place.admin1 ? `, ${place.admin1}` : ""}`;
    const cards = daily.time.map((date, index) => {
      const condition = weatherDescription(daily.weather_code[index]);
      const card = document.createElement("article");
      card.className = "weather-card";
      const day = document.createElement("span");
      day.className = "weather-day";
      day.textContent = new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
      const icon = document.createElement("span");
      icon.className = "weather-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = condition.icon;
      const temperature = document.createElement("strong");
      const high = Math.round(daily.temperature_2m_max[index]);
      const low = Math.round(daily.temperature_2m_min[index]);
      temperature.textContent = `${high}° `;
      const lowText = document.createElement("small");
      lowText.textContent = `/ ${low}°C`;
      temperature.append(lowText);
      const description = document.createElement("span");
      description.className = "weather-condition";
      description.textContent = condition.label;
      const rain = document.createElement("span");
      rain.className = "weather-rain";
      const probability = daily.precipitation_probability_max?.[index];
      rain.textContent = `Rain chance: ${Number.isFinite(probability) ? probability : "—"}%`;
      card.append(day, icon, temperature, description, rain);
      return card;
    });
    weatherGrid.replaceChildren(...cards);
    weatherGrid.classList.remove("is-loading");
    showToast("Forecast updated", `Weather for ${place.name} is ready.`, "success");
  } catch (error) {
    weatherMessage.textContent = error instanceof TypeError
      ? "Network error. Check your internet connection and try again."
      : error.message;
    weatherGrid.classList.remove("is-loading");
    weatherRetry.hidden = false;
    showToast("Weather unavailable", weatherMessage.textContent, "error");
  }
}

weatherForm.addEventListener("submit", (event) => {
  event.preventDefault();
  loadWeather(weatherCityInput.value);
});
weatherRetry.addEventListener("click", () => loadWeather(weatherCityInput.value));
loadWeather(weatherCityInput.value);


// Day 10 Task 2 — polished micro-interactions and animated feedback.
const toastRegion = document.querySelector("#toast-region");

function showToast(title, detail, type = "success") {
  if (!toastRegion) return;
  const toast = document.createElement("section");
  toast.className = `toast toast-${type}`;
  toast.setAttribute("role", type === "error" ? "alert" : "status");
  const icon = document.createElement("span");
  icon.className = "toast-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = type === "success" ? "✓" : type === "error" ? "!" : "i";
  const content = document.createElement("div");
  content.className = "toast-content";
  const heading = document.createElement("strong");
  heading.textContent = title;
  const text = document.createElement("p");
  text.textContent = detail;
  content.append(heading, text);
  const close = document.createElement("button");
  close.className = "toast-close";
  close.type = "button";
  close.setAttribute("aria-label", "Dismiss notification");
  close.textContent = "×";
  toast.append(icon, content, close);
  toastRegion.append(toast);
  const dismiss = () => {
    toast.classList.add("toast-leave");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
    window.setTimeout(() => toast.remove(), 450);
  };
  close.addEventListener("click", dismiss);
  const timer = window.setTimeout(dismiss, 4800);
  close.addEventListener("click", () => window.clearTimeout(timer), { once: true });
}

// Animate the booking submit button and show clear validation feedback.
const submitButton = form.querySelector(".submit-button");
const submitLabel = submitButton.innerHTML;
form.addEventListener("submit", () => {
  if (!form.checkValidity()) {
    showToast("Check your details", "Please complete the required fields correctly.", "error");
    return;
  }
  submitButton.disabled = true;
  submitButton.classList.add("is-loading");
  submitButton.innerHTML = '<span class="button-spinner" aria-hidden="true"></span> Sending request…';
  window.setTimeout(() => {
    submitButton.disabled = false;
    submitButton.classList.remove("is-loading");
    submitButton.innerHTML = submitLabel;
    showToast("Request received", "Your demo appointment request has been recorded.", "success");
  }, 900);
}, true);

// Subtle entrance reveal as content scrolls into view.
const revealItems = document.querySelectorAll(
  ".quick-info > div, .service-card, .booking-copy, .booking-form, .weather-card, .doctor-banner"
);
revealItems.forEach((item) => item.classList.add("reveal-ready"));
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// Lightweight ripple feedback for primary actions.
document.querySelectorAll(".button, .nav-cta").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    if (button.disabled) return;
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "button-ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    button.append(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  });
});

// Give the user a small confirmation when the mobile menu opens.
menuButton.addEventListener("click", () => {
  if (menuButton.getAttribute("aria-expanded") === "true") {
    showToast("Menu opened", "Choose a section to continue.", "info");
  }
});

// Apply a page-ready class after the initial document has been parsed.
document.documentElement.classList.add("page-ready");

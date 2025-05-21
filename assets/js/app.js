// app.js

// Corrected all import statements to include the .js extension
import { fetchData, url } from "./api.js";
import * as module from "./module.js";
// Assuming toggleSearch and addEventOnElements are defined in route.js
// If they are global or imported from route.js, ensure those imports also have .js
// For now, we'll assume `addEventOnElements` is available globally or imported correctly elsewhere,
// and `toggleSearch` is managed by `route.js`'s logic.

// Declare variables to hold DOM elements, but don't assign them immediately.
// They will be assigned once the DOM is fully loaded.
let searchField;
let searchResult;
let container;
let loading;
let currentLocationBTN;
let errorContent;
let currentWeatherSection;
let highlightSection;
let hourlySection;
let forecastSection;

let searchTimeout = null;
const searchTimeoutDuration = 500;

console.log("Script loaded");

// --- Function to initialize all DOM elements ---
// This function will be called once the DOM is ready.
const initializeDOMElements = () => {
  // Assign values to the variables here
  searchField = document.querySelector("[data-search-field]");
  searchResult = document.querySelector("[data-search-result]");
  container = document.querySelector("[data-container]");
  loading = document.querySelector("[data-loading]");
  currentLocationBTN = document.querySelector("[data-current-location-btn]");
  errorContent = document.querySelector("[data-error-content]");

  currentWeatherSection = document.querySelector("[data-current-weather]");
  highlightSection = document.querySelector("[data-highlights]");
  hourlySection = document.querySelector("[data-hourly-forecast]");
  forecastSection = document.querySelector("[data-5-day-forecast]");

  // Verification logs - these should now show elements, not null
  console.log("--- DOM Elements Initialized ---");
  console.log("searchField:", searchField);
  console.log("searchResult:", searchResult);
  console.log("container:", container);
  console.log("loading:", loading);
  console.log("currentLocationBTN:", currentLocationBTN);
  console.log("errorContent:", errorContent);
  console.log("currentWeatherSection:", currentWeatherSection);
  console.log("highlightSection:", highlightSection);
  console.log("hourlySection:", hourlySection);
  console.log("forecastSection:", forecastSection);
  console.log("--------------------------------");

  // After elements are initialized, add event listeners
  if (searchField) {
    // Defensive check
    searchField.addEventListener("input", () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }

      if (!searchField.value) {
        if (searchResult) searchResult.classList.remove("active");
        if (searchResult) searchResult.innerHTML = "";
        searchField.classList.remove("searching");
      } else {
        searchField.classList.add("searching");
      }

      if (searchField.value) {
        searchTimeout = setTimeout(() => {
          fetchData(url.geocode(searchField.value), (locations) => {
            searchField.classList.remove("searching");
            if (searchResult) {
              if (locations.length > 0) {
                searchResult.classList.add("active");
              } else {
                searchResult.classList.remove("active");
              }
              searchResult.innerHTML = `<ul class="view-list" data-search-list></ul>`;

              const items = [];
              const searchListElement =
                searchResult.querySelector("[data-search-list]");

              if (searchListElement) {
                for (const { name, lat, lon, country, state } of locations) {
                  const searchItem = document.createElement("li");
                  searchItem.classList.add("view-item");
                  searchItem.innerHTML = `
                                        <span class="m-icon">location_on</span>
                                        <div>
                                            <p class="item-title">${name}</p>
                                            <p class="label-2">${
                                              state ? state + ", " : ""
                                            }${country}</p>
                                        </div>
                                        <a href="#/weather?lat=${lat}&lon=${lon}" class="item-link has-state" aria-label='${name} weather' data-search-toggler></a>`;
                  searchListElement.appendChild(searchItem);
                  const searchToggler = searchItem.querySelector(
                    "[data-search-toggler]"
                  );
                  if (searchToggler) {
                    items.push(searchToggler);
                  }
                }
                // Assuming addEventOnElements and toggleSearch are imported or globally available
                if (typeof addEventOnElements !== "undefined") {
                  addEventOnElements(items, "click", () => {
                    if (typeof toggleSearch !== "undefined") toggleSearch();
                    if (searchResult) searchResult.classList.remove("active");
                    searchField.value = "";
                  });
                } else {
                  console.warn(
                    "addEventOnElements function not found. Search results might not be clickable."
                  );
                }
              } else {
                console.warn(
                  "Search list element [data-search-list] not found inside searchResult."
                );
              }
            } else {
              console.warn(
                "searchResult element [data-search-result] not found."
              );
            }
          });
        }, searchTimeoutDuration);
      }
    });
  } else {
    console.warn("searchField element [data-search-field] not found.");
  }
};

// --- Exported functions ---

export const updateWeather = (lat, lon) => {
  // Defensive check: If elements are still null, something is fundamentally wrong,
  // but try to re-initialize or warn.
  if (
    !loading ||
    !container ||
    !errorContent ||
    !currentWeatherSection ||
    !highlightSection ||
    !hourlySection ||
    !forecastSection
  ) {
    console.warn(
      "Essential DOM elements are null before updateWeather. Attempting re-initialization. Ensure DOMContentLoaded runs first."
    );
    initializeDOMElements(); // Try to initialize them here as a fallback
    if (
      !loading ||
      !container ||
      !errorContent ||
      !currentWeatherSection ||
      !highlightSection ||
      !hourlySection ||
      !forecastSection
    ) {
      console.error(
        "CRITICAL ERROR: Essential DOM elements still null after re-initialization attempt. Cannot proceed with weather update."
      );
      error404(); // Display 404 or a fallback error
      return;
    }
  }

  if (loading) loading.style.display = "grid";
  if (container) {
    container.style.overflowY = "hidden";
    container.classList.remove("fade-in");
  }
  if (errorContent) errorContent.style.display = "none";

  // Clear previous content
  if (currentWeatherSection) currentWeatherSection.innerHTML = "";
  if (highlightSection) highlightSection.innerHTML = "";
  if (hourlySection) hourlySection.innerHTML = "";
  if (forecastSection) forecastSection.innerHTML = "";

  // Disable/Enable current location button based on route
  if (currentLocationBTN) {
    if (window.location.hash === "#/current-location") {
      currentLocationBTN.setAttribute("disabled", "");
    } else {
      currentLocationBTN.removeAttribute("disabled");
    }
  }

  // current weather section
  fetchData(url.currentWeather(lat, lon), function (currentWeather) {
    console.log("Current Weather API Response:", currentWeather);

    if (
      !currentWeather ||
      !currentWeather.weather ||
      !Array.isArray(currentWeather.weather) ||
      currentWeather.weather.length === 0
    ) {
      console.error(
        "Failed to fetch current weather data or 'weather' array is missing/empty."
      );
      error404();
      return;
    }
    const {
      weather,
      dt: dateUnix,
      sys: { sunrise: sunriseUnixUTC, sunset: sunsetUnixUTC },
      main: { temp, feels_like, pressure, humidity },
      visibility,
      timezone,
    } = currentWeather;

    // Changed from destructuring array to direct access
    const icon = weather[0].icon;
    const description = weather[0].description;

    const card = document.createElement("div");
    card.classList.add("card", "card-lg", "current-weather-card");

    card.innerHTML = `
            <h2 class="title-2 card-title">Now</h2>
            <div class="weapper">
                <p class="heading">${parseInt(temp)}°<sup>c</sup></p>
                <img
                    src="./assets/images/weather_icons/${icon}.png"
                    alt="${description}"
                    width="64"
                    height="64"
                    class="weather-icon"
                />
            </div>
            <p class="body-3">${description}</p>
            <ul class="meta-list">
                <li class="meta-item">
                    <span class="m-icon">calendar_today</span>
                    <p class="title-3 meta-text">${module.getDate(
                      dateUnix,
                      timezone
                    )}</p>
                </li>
                <li class="meta-item">
                    <span class="m-icon">location_on</span>
                    <p class="title-3 meta-text" data-location></p>
                </li>
            </ul>
        `;

    fetchData(url.reverseGeoCode(lat, lon), ([{ name, country }]) => {
      const locationElement = card.querySelector("[data-location]");
      if (locationElement) {
        locationElement.innerHTML = `${name}, ${country}`;
      }
    });

    if (currentWeatherSection) {
      currentWeatherSection.appendChild(card);
    } else {
      console.error("currentWeatherSection element not found to append card.");
    }

    // todays highlight
    fetchData(url.airPollution(lat, lon), function (airPollution) {
      console.log("Air Pollution API Response:", airPollution);
      if (
        !airPollution ||
        !airPollution.list ||
        airPollution.list.length === 0 ||
        !airPollution.list[0] ||
        !airPollution.list[0].main ||
        !airPollution.list[0].components // Ensure components object exists
      ) {
        console.error(
          "Failed to fetch air pollution data or data is empty/malformed."
        );
        return;
      }
      const [
        {
          main: { aqi },
          components: { no2, o3, so2, pm2_5 },
        },
      ] = airPollution.list;

      const card = document.createElement("div");
      card.classList.add("card", "card-lg");

      card.innerHTML = `
                <h2 class="title-2" id="highlights-label">Today's Highlights</h2>
                <div class="highlight-list">
                    <div class="card card-sm highlight-card one">
                        <h3 class="title-3">Air Quality Index</h3>
                        <div class="wrapper">
                            <span class="m-icon">air</span>
                            <ul class="card-list">
                                <li class="card-item">
                                    <p class="title-1">${pm2_5.toPrecision(
                                      3
                                    )}</p>
                                    <p class="label-1">PM<sub>2.5</sub></p>
                                </li>
                                <li class="card-item">
                                    <p class="title-1">${so2}</p>
                                    <p class="label-1">SO<sub>2</sub></p>
                                </li>
                                <li class="card-item">
                                    <p class="title-1">${no2.toPrecision(3)}</p>
                                    <p class="label-1">NO<sub>2</sub></p>
                                </li>
                                <li class="card-item">
                                    <p class="title-1">${o3.toPrecision(3)}</p>
                                    <p class="label-1">O<sub>3</sub></p>
                                </li>
                            </ul>
                        </div>
                        <span class="badge aqi-${aqi} label-${aqi}" title="${
        module.airQualityLevels[aqi].message
      }"
                            >${module.airQualityLevels[aqi].level}</span
                        >
                    </div>
                    <div class="card card-sm highlight-card two">
                        <h3 class="title-3">Sunrise & Sunset</h3>
                        <div class="card-list">
                            <div class="card-item">
                                <span class="m-icon">clear_day</span>
                                <div>
                                    <p class="label-1">Sunrise</p>
                                    <p class="label-1">${module.getTime(
                                      sunriseUnixUTC,
                                      timezone
                                    )}</p>
                                </div>
                            </div>
                            <div class="card-item">
                                <span class="m-icon">clear_night</span>
                                <div>
                                    <p class="label-1">Sunset</p>
                                    <p class="label-1">${module.getTime(
                                      sunsetUnixUTC,
                                      timezone
                                    )}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="card card-sm highlight-card">
                        <h3 class="title-3">Humidity</h3>
                        <div class="wrapper">
                            <span class="m-icon">humidity_percentage</span>
                            <p class="title-1">${humidity}%</p>
                        </div>
                    </div>
                    <div class="card card-sm highlight-card">
                        <h3 class="title-3">Pressure</h3>
                        <div class="wrapper">
                            <span class="m-icon">airwave</span>
                            <p class="title-1">${pressure}hPa</p>
                        </div>
                    </div>
                    <div class="card card-sm highlight-card">
                        <h3 class="title-3">Visibility</h3>
                        <div class="wrapper">
                            <span class="m-icon">visibility</span>
                            <p class="title-1">${visibility / 1000}KM</p> </div>
                    </div>
                    <div class="card card-sm highlight-card">
                        <h3 class="title-3">Feels like</h3>
                        <div class="wrapper">
                            <span class="m-icon">thermostat</span>
                            <p class="title-1">${parseInt(
                              feels_like
                            )}&deg;<sup>c</sup></p>
                        </div>
                    </div>
                </div>
            `;

      if (highlightSection) {
        highlightSection.appendChild(card);
      } else {
        console.error("highlightSection element not found to append card.");
      }
    });

    // 24H forecast section
    fetchData(url.forecast(lat, lon), (forecast) => {
      console.log("Forecast API Response:", forecast);
      if (!forecast || !forecast.list || forecast.list.length === 0) {
        console.error("Failed to fetch forecast data or data is empty.");
        // Optionally call error404 here if forecast data is critical
        return;
      }
      const {
        list: forecastList,
        city: { timezone },
      } = forecast;

      if (hourlySection) {
        hourlySection.innerHTML = `
                    <h2 class="title-2">Today AT</h2>
                    <div class="slider-container">
                        <ul class="slider-list" data-temp>
                        </ul>
                        <ul class="slider-list" data-wind>
                        </ul>
                    </div>
                `;
      } else {
        console.error("hourlySection element not found.");
        return;
      }

      const hourlyTempList = hourlySection.querySelector("[data-temp]");
      const hourlyWindList = hourlySection.querySelector("[data-wind]");

      if (!hourlyTempList || !hourlyWindList) {
        console.error(
          "Hourly forecast lists (data-temp or data-wind) not found."
        );
        return;
      }

      for (const [index, data] of forecastList.entries()) {
        if (index > 7) break; // Only show first 8 entries for 24-hour forecast

        // *** ROBUST CHECKS ***
        // Ensure 'weather' is an array and has at least one element before accessing
        if (
          !data.weather ||
          !Array.isArray(data.weather) ||
          data.weather.length === 0
        ) {
          console.warn(
            `Forecast item at index ${index} is missing or has empty 'weather' array. Skipping this item.`
          );
          continue; // Skip to the next item in the loop
        }
        // Ensure 'wind' data exists if you're destructuring from it
        if (!data.wind) {
          console.warn(
            `Forecast item at index ${index} is missing 'wind' data. Skipping this item.`
          );
          continue;
        }
        // Ensure 'main' and 'temp' exist for temperature
        if (!data.main || typeof data.main.temp === "undefined") {
          console.warn(
            `Forecast item at index ${index} is missing 'main.temp' data. Skipping this item.`
          );
          continue;
        }

        const {
          dt: dateTimeUnix,
          main: { temp },
          weather, // `weather` should now be guaranteed to be a non-empty array
          wind: { deg: windDirection, speed: windSpeed },
        } = data;

        // *** CRITICAL FIX: Explicitly access icon and description ***
        const icon = weather[0].icon;
        const description = weather[0].description;

        const tempLi = document.createElement("li");
        tempLi.classList.add("slider-item");
        tempLi.innerHTML = `
                    <div class="card card-sm slider-card">
                        <p class="body-3">${module.getHours(
                          dateTimeUnix,
                          timezone
                        )}</p>
                        <img
                            src="./assets/images/weather_icons/${icon}.png"
                            height="48"
                            width="48"
                            loading="lazy"
                            class="weather-icon"
                            alt="${description}"
                        />
                        <p class="body-3">${parseInt(temp)}&deg;</p>
                    </div>
                `;

        hourlyTempList.appendChild(tempLi);

        const windli = document.createElement("li");
        windli.classList.add("slider-item");

        windli.innerHTML = `
                <div class="card card-sm slider-card">
                            <p class="body-3">${module.getHours(
                              dateTimeUnix,
                              timezone
                            )}</p> <img
                                src="./assets/images/weather_icons/direction.png"
                                height="48"
                                width="48"
                                loading="lazy"
                                class="weather-icon"
                                alt="direction"
                                style='transform: rotate(${
                                  windDirection - 180
                                }deg)'
                            />
                            <p class="body-3">${parseInt(
                              module.mps_to_kms(windSpeed)
                            )} KM/h</p>
                        </div>
                `;

        hourlyWindList.appendChild(windli);
      }

      // 5 day forecast
      if (forecastSection) {
        forecastSection.innerHTML = `
                    <h2 class="title-2" id="forecast-label">5 Days forecast</h2>
                    <div class="card card-lg forecast-card">
                        <ul data-forecast-list>
                        </ul>
                    </div>
                `;
      } else {
        console.error("forecastSection element not found.");
        return;
      }

      const forecastListElement = forecastSection.querySelector(
        "[data-forecast-list]"
      );

      if (!forecastListElement) {
        console.error("Forecast list element [data-forecast-list] not found.");
        return;
      }

      // Filter to get one entry per day for 5-day forecast
      const fiveDayForecasts = {};
      for (const data of forecastList) {
        const date = new Date((data.dt + timezone) * 1000);
        // Use a simple date string for uniqueness per day, ignoring time
        const dateString = date.toLocaleDateString("en-CA"); // 'YYYY-MM-DD' for consistent key
        if (!fiveDayForecasts[dateString]) {
          fiveDayForecasts[dateString] = data; // Take the first entry for that day
        }
      }

      // Ensure we only process up to 5 unique days
      const uniqueDays = Object.values(fiveDayForecasts).slice(0, 5);

      for (const data of uniqueDays) {
        // *** ROBUST CHECKS FOR 5-DAY FORECAST SECTION ***
        if (
          !data.weather ||
          !Array.isArray(data.weather) ||
          data.weather.length === 0
        ) {
          console.warn(
            `5-day forecast item is missing or has empty 'weather' array. Skipping this item.`
          );
          continue;
        }
        if (!data.main || typeof data.main.temp_max === "undefined") {
          console.warn(
            `5-day forecast item is missing 'main.temp_max' data. Skipping this item.`
          );
          continue;
        }

        const {
          main: { temp_max },
          weather,
          dt: dateTimeUnix,
        } = data;
        // *** CRITICAL FIX: Explicitly access icon and description ***
        const icon = weather[0].icon;
        const description = weather[0].description;

        const date = new Date((dateTimeUnix + timezone) * 1000);

        const li = document.createElement("li");
        li.classList.add("card-item");

        li.innerHTML = `
                    <div class="icon-wrapper">
                        <img
                            src="./assets/images/weather_icons/${icon}.png"
                            alt=${description}
                            width="36"
                            height="36"
                            loading="lazy"
                            class="weather-icon"
                            title='${description}'
                        />
                        <span class="span">
                            <p class="title-2">${parseInt(temp_max)}&deg;</p>
                        </span>
                    </div>
                    <p class="label-1">${date.getUTCDate()} ${
          module.monthName[date.getUTCMonth()]
        }</p>
                    <p class="label-1">${
                      module.weekDayNames[date.getUTCDay()]
                    }</p>
                `;

        forecastListElement.appendChild(li);
      }
      // Once all data is loaded and rendered, hide loading and show container
      if (loading) loading.style.display = "none";
      if (container) {
        container.style.overflowY = "overlay";
        container.classList.add("fade-in");
      }
    });
  });
};

export const error404 = () => {
  // Attempt to re-initialize elements if they are null, but this should ideally
  // have been handled by DOMContentLoaded.
  if (!errorContent || !loading || !container) {
    console.warn(
      "Attempting to re-initialize DOM elements within error404 as fallback. Ensure DOMContentLoaded runs first."
    );
    initializeDOMElements(); // Fallback re-initialization
    if (!errorContent || !loading || !container) {
      console.error(
        "Critical: Cannot display 404. Essential elements (errorContent, loading, container) are still null after fallback init."
      );
      return; // Cannot proceed if critical elements are missing
    }
  }
  // Show 404 content
  if (errorContent) errorContent.style.display = "flex";
  console.log("Error 404 content displayed.");

  // Hide loading and ensure container is scrollable
  if (loading) loading.style.display = "none";
  if (container) container.style.overflowY = "overlay";
};

// --- CRITICAL FIX: Ensure initializeDOMElements runs ONLY after the entire HTML document is loaded. ---
document.addEventListener("DOMContentLoaded", initializeDOMElements);

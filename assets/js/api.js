/**
 * @license MIT
 * @fileoverview All api related stuff like api_key, api request etc.
 * @copyright codewithsadee 2023 All rights reserved
 * @author codewithsadee <mohammadsadee24@gmail.com>
 */

"use strict";

/*
@param {string} URL api url
@param {function} callback callback
*/
const api_key = "99cb11e5b1ccf4783cf07accbf91d4fd";

export const fetchData = function (URL, callBack) {
  fetch(`${URL}`) // Remove &appid=${api_key} here, it's already in the URL objects
    .then((res) => {
      if (!res.ok) {
        // Add error handling for fetch
        console.error(`HTTP error! status: ${res.status} for URL: ${URL}`);
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.json();
    })
    .then((data) => callBack(data))
    .catch((error) => {
      console.error("Fetch error:", error);
      // You might want to call error404() here or pass the error to the callback
      // For now, let's just log it.
    });
};

export const url = {
  currentWeather(lat, lon) {
    return `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${api_key}&units=metric`;
  },
  // CORRECTED: Changed to the correct forecast endpoint
  forecast(lat, lon) {
    return `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${api_key}`;
  },
  airPollution(lat, lon) {
    return `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${api_key}`;
  },
  reverseGeoCode(lat, lon) {
    return `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=5&appid=${api_key}`;
  },
  geocode(query) {
    return `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${api_key}`; // Increased limit for search results
  },
};

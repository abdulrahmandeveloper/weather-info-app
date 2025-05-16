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
  fetch(`${URL}&appid=${api_key}`)
    .then((res) => res.json())
    .then((data) => callBack(data));
};

export const url = {
  currentWeather(lat, lon) {
    return `https://api.openweathermap.org/data/2.5/weather?${lat}&${lon}&appid=${api_key}&units=metric`;
  },
  forecast(lat, lon) {
    return `https://api.openweathermap.org/geo/1.0/reverse?${lat}&${lon}&limit=1&appid=${api_key}`;
  },
  airPollution(lat, lon) {
    return `https://api.openweathermap.org/data/2.5/air_pollution?${lat}&${lon}&appid=${api_key}`;
  },
  reverseGeoCode(lat, lon) {
    return `https://api.openweathermap.org/geo/1.0/reverse?${lat}&${lon}&limit=5&appid=${api_key}`;
  },
  geocode(query) {
    return `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=1&appid=${api_key}`;
  },
};

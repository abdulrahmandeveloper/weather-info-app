/**
 * @license MIT
 * @fileoverview Menage all routes
 * @copyright codewithsadee 2023 All rights reserved
 * @author codewithsadee <mohammadsadee24@gmail.com>
 */

"use strict";

import { updateWeather, error404 } from "./app.js";

// Note: The default location provided is for Erbil.
const defaultLocation = "#/weather?lat=36.1906&lon=44.0089";

const currentLocation = function () {
  window.navigator.geolocation.getCurrentPosition(
    (res) => {
      const { latitude, longitude } = res.coords;
      // CORRECTED: Pass numeric lat and lon
      updateWeather(latitude, longitude);
    },
    (err) => {
      // If geolocation fails, redirect to default location
      console.error("Geolocation error:", err);
      window.location.hash = defaultLocation;
    }
  );
};

// This function now correctly extracts numeric lat and lon from the query string
const searchLocation = (query) => {
  const params = new URLSearchParams(query);
  const lat = parseFloat(params.get("lat"));
  const lon = parseFloat(params.get("lon"));

  if (isNaN(lat) || isNaN(lon)) {
    console.error(
      "Invalid latitude or longitude in searchLocation query:",
      query
    );
    error404(); // Call error if parameters are not numbers
    return;
  }
  updateWeather(lat, lon);
};

const routes = new Map([
  ["/current-location", currentLocation],
  ["/weather", searchLocation],
]);

const checkHash = function () {
  const requestURL = window.location.hash.slice(1);

  // CORRECTED: Fix for checking `includes`
  // `includes` is a method on strings, not a property.
  const [route, query] = requestURL.includes("?")
    ? requestURL.split("?")
    : [requestURL, ""]; // Ensure query is an empty string if no '?'

  // Add console.log to see which route and query are being processed
  console.log("Processing route:", route, "Query:", query);

  if (routes.has(route)) {
    routes.get(route)(query);
  } else {
    error404();
  }
};

window.addEventListener("hashchange", checkHash);
window.addEventListener("load", () => {
  if (!window.location.hash) {
    window.location.hash = "#/current-location"; // This will trigger hashchange
  } else {
    checkHash();
  }
});

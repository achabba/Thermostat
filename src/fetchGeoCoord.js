import { URL } from "url";

export function urlSearchQ(query) {
  // creates url
  const searchURL = new URL("https://220.maxkuechen.com/geoCoord/search");
  searchURL.searchParams.append("q", query);
  return searchURL.toString();
}

export function maxScore(arr) {
  //max number in the array
  let max = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > max) {
      max = arr[i];
    }
  }
  return max;
}

export function geoCoord(lat, lon, imp) {
  //return geocoord object
  return { lat: lat, lon: lon, importances: imp };
}

export function fetchGeoCoord(query) {
  //fetched geoCoord from query
  const url = urlSearchQ(query);

  return (
    fetch(url)
      //error in response
      .then(res => (res.ok ? res.json() : Promise.reject(new Error(`Error in response: ${res.statusText}`))))
      .then(json =>
        Array.isArray(json) && json.length > 0 // This API returns an object with a "results" field as an array of objects
          ? json[0] // Resolve with the first object if present, an object with a url, name, and id
          : Promise.reject(new Error("No results found."))
      )
      .then(data => geoCoord(Number.parseFloat(data.lat), Number.parseFloat(data.lon), data.importances))
  );
}

export function locationImportantEnough(place, importanceThreshold) {
  // checks if max is more than the threshold
  return fetchGeoCoord(place)
    .then(obj => obj.importances)
    .then(data => maxScore(data) > importanceThreshold);
}

export function fetchCurrentTemperature(coords) {
  const url = new URL("https://220.maxkuechen.com/currentTemperature/forecast");
  url.searchParams.set("latitude", coords.lat);
  url.searchParams.set("longitude", coords.lon);
  url.searchParams.set("hourly", "temperature_2m");
  url.searchParams.set("temperature_unit", "fahrenheit");

  return fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error(response.statusText);
      }
      return response.json();
    })
    .then(data => {
      return {
        time: data.hourly.time,
        temperature_2m: data.hourly.temperature_2m,
      };
    });
}

export function tempAvgAboveAtCoords(coords, temp) {
  return fetchCurrentTemperature(coords).then(reading => {
    const temps = reading.temperature_2m;
    const avg = temps.reduce((sum, t) => sum + t, 0) / temps.length;
    return avg > temp;
  });
}

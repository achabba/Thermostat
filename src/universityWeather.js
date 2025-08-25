// Do not directly import these from your files. This allows the autograder to evaluate the functions in this
// file against the sample solution.
import { fetchCurrentTemperature, fetchGeoCoord, fetchUniversities } from "../include/exports.js";

// Fetch average temperatures for universities matching a query
export function fetchUniversityWeather(universityQuery, transformName) {
  return fetchUniversities(universityQuery).then(universities => {
    if (universities.length === 0) {
      throw new Error("No results found for query.");
    }

    return Promise.all(
      universities.map(name => {
        const queryName = transformName ? transformName(name) : name;
        return fetchGeoCoord(queryName)
          .then(coords => fetchCurrentTemperature(coords))
          .then(reading => {
            const temps = reading.temperature_2m;
            const avg = temps.reduce((sum, t) => sum + t, 0) / temps.length;
            return { name, avg };
          });
      })
    ).then(results => {
      const resultObj = {};
      const totalSum = results.reduce((sum, { name, avg }) => {
        resultObj[name] = avg;
        return sum + avg;
      }, 0);
      resultObj.totalAverage = totalSum / results.length;
      return resultObj;
    });
  });
}

// Fetch average temperature for UMass system
export function fetchUMassWeather() {
  return fetchUniversityWeather("University of Massachusetts", s => s.replace(" at ", " "));
}

// Fetch average temperature for UMich system
export function fetchUMichWeather() {
  return fetchUniversityWeather("University of Michigan");
}

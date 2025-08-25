// Working Example
/* This asks the user for the show they are interested in. Then based of the show it will ask for a season */
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import fetch from "node-fetch";

const rl = readline.createInterface({ input, output });

const showName = await rl.question("Enter TV show Name: ");
const keyword = await rl.question("Enter a keyword (or type 'skip'):");

const searchUrl = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(showName)}`;

const showData = await fetch(searchUrl)
  .then(res => (res.ok ? res.json() : Promise.reject(new Error(`Error in response: ${res.statusText}`))))
  .then(json =>
    Array.isArray(json) && json.length > 0 // This API returns an object with a "results" field as an array of objects
      ? json[0].show // Resolve with the first object if present, an object with a url, name, and id
      : Promise.reject(new Error("No results found."))
  )
  .catch(err => {
    console.error("Error", err.message);
    rl.close();
    process.exit(1);
  });

const showID = showData.id;
const seasonUrl = `https://api.tvmaze.com/shows/${showID}/seasons`;

const seasons = await fetch(seasonUrl)
  .then(res => (res.ok ? res.json() : Promise.reject(new Error(`Error in response: ${res.statusText}`))))
  .catch(err => {
    console.error("Error", err.message);
    rl.close();
    process.exit(1);
  });

console.log("Seasons for " + showData.name);

const seasonDates = {};
seasons.forEach(season => {
  const label = "Season " + season.number;
  const premiere = season.premiereDate ?? "unknown";
  seasonDates[label] = premiere;
  console.log(`${label}: ${premiere}`);
});

if (keyword.toLowerCase() !== "skip") {
  let count = 0;
  for (const date of Object.values(seasonDates)) {
    if (date.toLowerCase().includes(keyword.toLowerCase())) {
      count++;
    }
  }
  console.log(`\n ${count} of ${seasons.length} seasons include "${keyword}" in the premiere date.`);
}
rl.close();

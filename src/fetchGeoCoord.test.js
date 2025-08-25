import { jest } from "@jest/globals";
import { fetchGeoCoord, locationImportantEnough } from "./fetchGeoCoord.js";
import fetchMock from "jest-fetch-mock";

const SECOND = 1000;
jest.setTimeout(10 * SECOND);

describe("fetchGeoCoord", () => {
  it("should throw an error for an unsuccsesful fetch", () => {
    const promise = fetchGeoCoord("fakecity");
    return expect(promise).rejects.toThrow(new Error("No results found."));
  });
  it("should create a new object with the correct values and types", () => {
    const promise = fetchGeoCoord("Paris");
    return promise.then(result => {
      expect(typeof result).toBe("object");
      expect(Object.keys(result).length).toBe(3);
      expect(Array.isArray(result.importances)).toBe(true);
      expect(typeof result.lat).toBe("number");
      expect(typeof result.lon).toBe("number");
    });
  });
  it("should make sure the lat and lon are the correct values", () => {
    const promise = fetchGeoCoord("Chicago, Cook County, Illinois, United States");
    return promise.then(result => {
      expect(result.lat).toBe(41.8755616);
      expect(result.lon).toBe(-87.6244212);
    });
  });
});

describe("locationImportantEnough", () => {
  beforeEach(() => {
    fetchMock.enableMocks();
    fetchMock.resetMocks();
  });

  const mock = [
    {
      place_id: 321855935,
      licence: "Data © OpenStreetMap contributors, ODbL 1.0. https://osm.org/copyright",
      osm_type: "relation",
      osm_id: 2315704,
      boundingbox: ["42.2279112", "42.3969775", "-71.1912442", "-70.8044881"],
      lat: "42.3554334",
      lon: "-71.060511",
      display_name: "Boston, Suffolk County, Massachusetts, United States",
      class: "boundary",
      type: "administrative",
      importances: [0.132350433697829, 0.216884378973217, 0.130408538171321, 0.183540388097624, 0.210773819600969],
    },
  ];
  it("should return true if max is more than the threshold", async () => {
    fetchMock.mockResponseOnce(JSON.stringify(mock));

    const result = await locationImportantEnough("Boston", 0.1);
    expect(result).toBe(true);
  });
  it("should return false if max is less than the threshold", async () => {
    fetchMock.mockResponseOnce(JSON.stringify(mock));

    const result = await locationImportantEnough("Boston", 0.5);
    expect(result).toBe(false);
  });
  it("should return and error when fetch unsuccessful", async () => {
    fetchMock.mockResponseOnce(JSON.stringify([]));

    const result = locationImportantEnough("fakecity", 0.5);
    expect(result).rejects.toThrow(new Error("No results found."));
  });
});

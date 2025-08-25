import { jest } from "@jest/globals";
import { fetchUMichWeather, fetchUMassWeather, fetchUniversityWeather } from "./universityWeather.js";

// Mock the exports module
jest.unstable_mockModule("../include/exports.js", () => ({
  fetchUniversities: jest.fn(),
  fetchGeoCoord: jest.fn(),
  fetchCurrentTemperature: jest.fn(),
}));

const { fetchUniversities, fetchGeoCoord, fetchCurrentTemperature } = await import("../include/exports.js");

const SECOND = 1000;
jest.setTimeout(40 * SECOND);

beforeEach(() => {
  jest.clearAllMocks();
});

describe("fetchUniversityWeather", () => {
  it("throws an error when no universities match the query", async () => {
    fetchUniversities.mockResolvedValue([]);

    await expect(fetchUniversityWeather("Nonexistent", null)).rejects.toThrow("No results found for query.");
  });

  it("fetches and returns correct weather averages for matching universities", async () => {
    fetchUniversities.mockResolvedValue(["Uni A", "Uni B"]);
    fetchGeoCoord.mockImplementation(() => Promise.resolve({ lat: 0, lon: 0 }) // Dummy coords
    );
    fetchCurrentTemperature.mockImplementation(() => Promise.resolve({ temperature_2m: [50, 60] }) // Avg = 55
    );

    const result = await fetchUniversityWeather("Uni", null);
    expect(result).toEqual({
      "Uni A": 55,
      "Uni B": 55,
      totalAverage: 55,
    });

    expect(fetchUniversities).toHaveBeenCalledWith("Uni");
    expect(fetchGeoCoord).toHaveBeenCalledTimes(2);
    expect(fetchCurrentTemperature).toHaveBeenCalledTimes(2);
  });

  it("applies transformName if provided", async () => {
    fetchUniversities.mockResolvedValue(["UMass at Amherst"]);
    fetchGeoCoord.mockImplementation(name => {
      expect(name).toBe("UMass Amherst");
      return Promise.resolve({ lat: 0, lon: 0 });
    });
    fetchCurrentTemperature.mockResolvedValue({ temperature_2m: [60, 70] }); // Avg = 65

    const result = await fetchUniversityWeather("UMass", s => s.replace(" at ", " "));
    expect(result).toEqual({
      "UMass at Amherst": 65,
      totalAverage: 65,
    });
  });
});

describe("fetchUMassWeather", () => {
  it("uses the correct transform and returns average temperatures", async () => {
    fetchUniversities.mockResolvedValue(["UMass at Amherst", "UMass at Boston"]);
    fetchGeoCoord.mockResolvedValue({ lat: 0, lon: 0 });
    fetchCurrentTemperature.mockResolvedValue({ temperature_2m: [60, 70] }); // Avg = 65

    const result = await fetchUMassWeather();
    expect(result).toEqual({
      "UMass at Amherst": 65,
      "UMass at Boston": 65,
      totalAverage: 65,
    });
  });
});

describe("fetchUMichWeather", () => {
  it("calls fetchUniversityWeather without a transform", async () => {
    fetchUniversities.mockResolvedValue(["University of Michigan - Ann Arbor"]);
    fetchGeoCoord.mockResolvedValue({ lat: 0, lon: 0 });
    fetchCurrentTemperature.mockResolvedValue({ temperature_2m: [40, 50] }); // Avg = 45

    const result = await fetchUMichWeather();
    expect(result).toEqual({
      "University of Michigan - Ann Arbor": 45,
      totalAverage: 45,
    });
  });
});

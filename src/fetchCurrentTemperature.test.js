import { jest } from "@jest/globals";
import fetchMock from "jest-fetch-mock";
import { fetchCurrentTemperature, tempAvgAboveAtCoords } from "./fetchCurrentTemperature.js";

const SECOND = 1000;
jest.setTimeout(30 * SECOND);

describe("fetchCurrentTemperature", () => {
  beforeEach(() => {
    fetchMock.enableMocks();
  });

  afterEach(() => {
    fetchMock.resetMocks();
    fetchMock.disableMocks();
  });

  it("returns time and temperature_2m from the API response", async () => {
    const mockResponse = {
      hourly: {
        time: ["2024-04-30T00:00", "2024-04-30T01:00"],
        temperature_2m: [50, 52],
      },
    };

    fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

    const coords = { lat: 42.3868, lon: -72.5301 };
    const result = await fetchCurrentTemperature(coords);

    expect(result).toEqual({
      time: mockResponse.hourly.time,
      temperature_2m: mockResponse.hourly.temperature_2m,
    });

    // Check correct URL was built
    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.hostname).toBe("220.maxkuechen.com");
    expect(url.searchParams.get("latitude")).toBe(coords.lat.toString());
    expect(url.searchParams.get("longitude")).toBe(coords.lon.toString());
    expect(url.searchParams.get("hourly")).toBe("temperature_2m");
    expect(url.searchParams.get("temperature_unit")).toBe("fahrenheit");
  });

  it("throws an error if the fetch response is not ok", async () => {
    fetchMock.mockResponseOnce("Internal Server Error", { status: 500 });

    const coords = { lat: 42, lon: -72 };

    await expect(fetchCurrentTemperature(coords)).rejects.toThrow("Internal Server Error");
  });
});

describe("tempAvgAboveAtCoords", () => {
  beforeEach(() => {
    fetchMock.enableMocks();
  });

  afterEach(() => {
    fetchMock.resetMocks();
    fetchMock.disableMocks();
  });

  it("returns true when average temperature is above threshold", async () => {
    const mockResponse = {
      hourly: {
        time: ["2024-04-30T00:00", "2024-04-30T01:00"],
        temperature_2m: [60, 70], // avg = 65
      },
    };

    fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

    const coords = { lat: 42, lon: -72 };
    const threshold = 64;
    const result = await tempAvgAboveAtCoords(coords, threshold);

    expect(result).toBe(true);
  });

  it("returns false when average temperature is below threshold", async () => {
    const mockResponse = {
      hourly: {
        time: ["2024-04-30T00:00", "2024-04-30T01:00"],
        temperature_2m: [50, 54], // avg = 52
      },
    };

    fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

    const coords = { lat: 42, lon: -72 };
    const threshold = 55;
    const result = await tempAvgAboveAtCoords(coords, threshold);

    expect(result).toBe(false);
  });
});

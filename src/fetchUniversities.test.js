import { jest } from "@jest/globals";
import { fetchUniversities, universityNameLengthOrderAscending } from "./fetchUniversities.js";
import fetchMock from "jest-fetch-mock";

const SECOND = 1000;
jest.setTimeout(10 * SECOND);

describe("fetchUniversities", () => {
  beforeEach(() => {
    fetchMock.enableMocks();
  });
  afterEach(() => {
    fetchMock.resetMocks();
    fetchMock.disableMocks();
  });
  it("Returns an array of strings for a known query without a mock", async () => {
    fetchMock.disableMocks();
    const names = await fetchUniversities("Massachusetts");
    expect(Array.isArray(names)).toBe(true);
    expect(names.length).toBeGreaterThan(0);
    names.forEach(name => expect(typeof name).toBe("string"));
  });
  it("Resolves to an array of names with a mock", async () => {
    const mockData = [{ name: "University 1" }, { name: "University 2" }, { name: "University 3" }];
    fetchMock.mockResponseOnce(JSON.stringify(mockData));
    const names = await fetchUniversities("Test");
    expect(names).toEqual(["University 1", "University 2", "University 3"]);
  });
  it("Resolves to an empty array", async () => {
    fetchMock.mockResponseOnce(JSON.stringify([]));
    const names = await fetchUniversities("emptyPlace");
    expect(names).toEqual([]);
  });
});

describe("universityNameLengthOrderAscending", () => {
  beforeEach(() => {
    fetchMock.enableMocks();
  });
  afterEach(() => {
    fetchMock.resetMocks();
    fetchMock.disableMocks();
  });
  it("Resolves to a boolean for a known query", async () => {
    fetchMock.disableMocks();
    const result = await universityNameLengthOrderAscending("Massachusetts");
    expect(typeof result).toBe("boolean");
  });
  it("Returns true when the name lengths are ascending", async () => {
    fetchMock.mockResponseOnce(JSON.stringify([{ name: "A1" }, { name: "BB2" }, { name: "CCC3" }]));
    await expect(universityNameLengthOrderAscending("ABC")).resolves.toBe(true);
  });
  it("Returns false when the name lengths are not ascending", async () => {
    fetchMock.mockResponseOnce(JSON.stringify([{ name: "1" }, { name: "2" }, { name: "3" }]));
    await expect(universityNameLengthOrderAscending("123")).resolves.toBe(false);
  });
});

export function fetchUniversities(query) {
  return fetch(`https://220.maxkuechen.com/universities/search?name=${query}`)
    .then(response => {
      if (!response.ok) throw new Error(response.statusText);
      return response.json();
    })
    .then(data => {
      return data.map(university => university.name);
    });
}

export function universityNameLengthOrderAscending(query) {
  return fetchUniversities(query).then(universities => {
    const lengths = universities.map(university => university.length);
    for (let i = 1; i < lengths.length; i++) {
      if (lengths[i] <= lengths[i - 1]) return false;
    }
    return true;
  });
}

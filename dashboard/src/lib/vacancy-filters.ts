export const vacancyStatuses = ["draft", "published", "paused", "expired"] as const;

// Only list filters may travel through the editor and its save redirect.
export function vacancyQuery(query: URLSearchParams) {
  const filters = new URLSearchParams();
  for (const key of ["q", "country", "status"]) {
    const value = query.get(key);
    if (value) filters.set(key, value);
  }
  const encoded = filters.toString();
  return encoded ? "?" + encoded : "";
}

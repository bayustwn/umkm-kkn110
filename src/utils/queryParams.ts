export function getListParam(params: URLSearchParams, key: string): string[] {
  const seen = new Set<string>();
  const values: string[] = [];

  for (const raw of params.getAll(key)) {
    const value = raw.trim();
    if (!value || seen.has(value)) continue;
    seen.add(value);
    values.push(value);
  }

  return values;
}

export function setSearchParam(params: URLSearchParams, key: string, value: string): void {
  if (value.trim()) {
    params.set(key, value);
  } else {
    params.delete(key);
  }
}

export function setListParam(params: URLSearchParams, key: string, values: string[]): void {
  params.delete(key);
  const seen = new Set<string>();

  for (const raw of values) {
    const value = raw.trim();
    if (!value || seen.has(value)) continue;
    seen.add(value);
    params.append(key, value);
  }
}

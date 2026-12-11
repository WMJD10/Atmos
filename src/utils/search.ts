export const countryAliases = new Map<string, string>([
  ["usa", "US"],
  ["us", "US"],
  ["america", "US"],
  ["united states of america", "US"],
  ["uk", "GB"],
  ["britain", "GB"],
  ["great britain", "GB"],
  ["uae", "AE"],
  ["ksa", "SA"],
  ["drc", "CD"],
  ["car", "CF"],
]);

export function getLevenshteinDistance(
  firstWord: string,
  secondWord: string,
): number {
  const first = firstWord.toLowerCase().trim();
  const second = secondWord.toLowerCase().trim();

  if (first === second) return 0;
  if (first.length === 0) return second.length;
  if (second.length === 0) return first.length;

  let previousRow = Array.from(
    { length: second.length + 1 },
    (_, index) => index,
  );

  for (let i = 1; i <= first.length; i += 1) {
    const currentRow = [i];

    for (let j = 1; j <= second.length; j += 1) {
      const insertion = currentRow[j - 1] + 1;
      const deletion = previousRow[j] + 1;
      const substitution =
        previousRow[j - 1] + (first[i - 1] === second[j - 1] ? 0 : 1);

      currentRow[j] = Math.min(insertion, deletion, substitution);
    }

    previousRow = currentRow;
  }

  return previousRow[second.length];
}

export function getCitySearchVariants(query: string): string[] {
  const trimmedQuery = query.trim();
  const variants = [trimmedQuery];

  for (let length = trimmedQuery.length - 1; length >= 3; length -= 1) {
    variants.push(trimmedQuery.slice(0, length));
  }

  return [...new Set(variants)];
}

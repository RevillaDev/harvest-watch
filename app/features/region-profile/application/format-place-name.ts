const LOWER_CASE_CONNECTORS = new Set(["de", "del", "la", "las", "los", "el", "y", "e", "en", "a"]);

export function formatPlaceName(ineiName: string): string {
  return ineiName
    .toLocaleLowerCase("es")
    .split(" ")
    .filter((word) => word !== "")
    .map((word, index) =>
      index > 0 && LOWER_CASE_CONNECTORS.has(word)
        ? word
        : word.charAt(0).toLocaleUpperCase("es") + word.slice(1),
    )
    .join(" ");
}

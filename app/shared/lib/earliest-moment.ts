export function findEarliestMoment(moments: readonly (number | null)[]): number | null {
  const knownMoments = moments.filter((moment) => moment !== null);
  return knownMoments.length === 0 ? null : Math.min(...knownMoments);
}

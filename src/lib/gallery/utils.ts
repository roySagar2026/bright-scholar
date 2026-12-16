export const wrapIndex = (index: number, length: number): number =>
  length <= 0 ? 0 : ((index % length) + length) % length;

export const uniqueIds = (ids: string[]): string[] => [...new Set(ids)];

const MIN_FILL_TIME_MS = 2000;

export function isBotSubmission(args: {
  website: string;
  startedAt: number;
  now?: number;
}): boolean {
  const now = args.now ?? Date.now();
  return args.website.trim() !== "" || now - args.startedAt < MIN_FILL_TIME_MS;
}

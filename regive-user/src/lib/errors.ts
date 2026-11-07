export function getErrorMessage(error: unknown, fallback: string): string {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error.trim() : '';
  if (!message || /network\s*error|failed to fetch|ERR_|ECONN|timeout|status code 5\d\d/i.test(message)) return fallback;
  return message;
}

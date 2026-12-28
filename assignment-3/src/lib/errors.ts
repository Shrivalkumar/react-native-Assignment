// Turns low-level fetch failures into a message a shopper can act on, keeping real
// database/permission messages (e.g. "permission denied for table products") as they are.
export function describeRequestError(message: string | null | undefined): string {
  const text = message ?? 'Unknown error';
  if (/failed to fetch|network request failed|network ?error|load failed|internet/i.test(text)) {
    return 'You appear to be offline or the store server is unreachable. Check your connection and try again.';
  }
  return text;
}

export function cn(...c: unknown[]): string {
  return c.filter(Boolean).join(" ");
}

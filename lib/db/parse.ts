// SQLite has no native scalar lists, so array fields are stored as JSON
// strings. These helpers serialize / deserialize them safely.
//
// If you switch to PostgreSQL you can replace these with identity functions
// and type the fields as String[] in schema.prisma.

export function parseStringList(raw: string | string[] | null | undefined): string[] {
  if (Array.isArray(raw)) return raw.filter(Boolean);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function toJsonList(items: string[]): string {
  return JSON.stringify(items ?? []);
}

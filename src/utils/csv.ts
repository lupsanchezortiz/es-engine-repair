/** Escape one CSV cell (RFC-style quoting for commas, quotes, newlines). */
function escapeCell(value: unknown): string {
  const s = value == null ? "" : String(value);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Download rows as a CSV file. Uses union of keys from all rows if lengths differ.
 */
export function exportToCsv(filename: string, rows: Record<string, unknown>[]): void {
  if (rows.length === 0) {
    return;
  }

  const keySet = new Set<string>();
  for (const row of rows) {
    Object.keys(row).forEach((k) => keySet.add(k));
  }
  const keys = [...keySet];

  const header = keys.map((k) => escapeCell(k)).join(",");
  const lines = rows.map((row) => keys.map((k) => escapeCell(row[k])).join(","));
  const csv = [header, ...lines].join("\r\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename.toLowerCase().endsWith(".csv") ? filename : `${filename}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

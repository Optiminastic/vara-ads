export interface CsvTable {
  filename: string
  headers: string[]
  rows: string[][]
}

/**
 * Quote a cell. Cells starting with = + - @ (or a tab/CR) get a leading ' so a
 * campaign named "=HYPERLINK(...)" can't run as a formula in Excel or Sheets.
 */
export function csvCell(v: string): string {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
  return `"${safe.replace(/"/g, '""')}"`
}

export function toCsv({ headers, rows }: Pick<CsvTable, 'headers' | 'rows'>): string {
  return [headers, ...rows].map(r => r.map(csvCell).join(',')).join('\n')
}

/** Download a table as `<filename>-YYYY-MM-DD.csv` (browser only). */
export function downloadCsv(table: CsvTable): void {
  // The BOM makes Excel read ₹ and other non-ASCII text as UTF-8.
  const blob = new Blob(['﻿', toCsv(table)], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${table.filename}-${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

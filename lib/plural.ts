/** `1 country`, `3 countries`, `0 days` (audit #43). `many` defaults to `one` + "s". */
export function plural(count: number, one: string, many: string = `${one}s`): string {
  return `${count.toLocaleString('en-IN')} ${count === 1 ? one : many}`
}

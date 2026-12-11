export interface WindowOption {
  value: string
  label: string
}

// Time windows offered for a frequency cap, in hours (the API accepts 1-720).
const WINDOWS: WindowOption[] = [
  { value: '1', label: 'Per hour' },
  { value: '6', label: 'Per 6 hours' },
  { value: '12', label: 'Per 12 hours' },
  { value: '24', label: 'Per day' },
  { value: '72', label: 'Per 3 days' },
  { value: '168', label: 'Per week' },
  { value: '720', label: 'Per 30 days' },
]

/** The window choices, plus the current value when it isn't one of them (older campaigns). */
export function frequencyWindowOptions(current: string): WindowOption[] {
  if (!current || WINDOWS.some(w => w.value === current)) return WINDOWS
  return [...WINDOWS, { value: current, label: `Per ${current} hours` }]
}

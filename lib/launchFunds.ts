import { inrToMicros } from '@/lib/money'

export interface LaunchFunds {
  /** null while the wallet is loading or couldn't be read. */
  availableMicros: number | null
  /** What launching reserves from the wallet: the whole budget. */
  neededMicros: number
  /** True only when the wallet is known to be too low to launch. */
  short: boolean
}

/** Whether the wallet can cover the budget that launching reserves. */
export function launchFunds(budgetInr: string, availableMicros: number | null): LaunchFunds {
  const budget = parseFloat(budgetInr)
  const neededMicros = Number.isFinite(budget) && budget > 0 ? inrToMicros(budget) : 0
  return {
    availableMicros,
    neededMicros,
    short: availableMicros !== null && neededMicros > availableMicros,
  }
}

/** True when an API error is the server refusing to launch for lack of funds. */
export function isInsufficientFunds(message: string): boolean {
  return message.startsWith('Insufficient funds')
}

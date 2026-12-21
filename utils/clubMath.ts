/** Pure maths for the flying club calculators. Money in dollars, hours per year. */

export type ShareInput = {
  /** Low and high aircraft value. Pass the same number twice for a single figure. */
  valueLow: number
  valueHigh: number
  reserves: number
  loans: number
  shares: number
}

export type ShareResult = {
  equityLow: number
  equityHigh: number
  shareLow: number
  shareHigh: number
}

/** Aircraft value + cash reserves - loans, split across equal shares. */
export function shareValue(input: ShareInput): ShareResult | null {
  const shares = Math.floor(input.shares)
  const low = Math.min(input.valueLow, input.valueHigh)
  const high = Math.max(input.valueLow, input.valueHigh)
  if (!(shares >= 1) || !(low > 0)) return null
  const equityLow = low + input.reserves - input.loans
  const equityHigh = high + input.reserves - input.loans
  return {
    equityLow,
    equityHigh,
    shareLow: equityLow / shares,
    shareHigh: equityHigh / shares,
  }
}

export type CostInput = {
  planeValue: number
  /** Hangar, insurance, annual inspection, subscriptions. */
  fixedYearly: number
  /** Fuel, oil, routine maintenance, engine reserve. */
  hourly: number
  /** Loan interest, or what the cash would earn elsewhere. */
  moneyCostPct: number
  owners: number
  clubMonthly: number
  clubHourly: number
  clubJoinFee: number
  clubYears: number
}

export type CostOption = { id: 'alone' | 'partners' | 'club'; label: string; fixed: number; hourly: number }

export function costOptions(input: CostInput): CostOption[] {
  const owners = Math.max(2, Math.floor(input.owners) || 2)
  const years = Math.max(1, input.clubYears || 1)
  const planeFixed = input.fixedYearly + input.planeValue * (input.moneyCostPct / 100)
  return [
    { id: 'alone', label: 'Buy alone', fixed: planeFixed, hourly: input.hourly },
    { id: 'partners', label: `Split ${owners} ways`, fixed: planeFixed / owners, hourly: input.hourly },
    { id: 'club', label: 'Join a club', fixed: input.clubMonthly * 12 + input.clubJoinFee / years, hourly: input.clubHourly },
  ]
}

export function yearlyCost(option: CostOption, hours: number) {
  return option.fixed + option.hourly * hours
}

/** Hours a year above which owning alone costs less than the club, or null if it never does. */
export function aloneBeatsClubAt(options: CostOption[]) {
  const alone = options.find((o) => o.id === 'alone')
  const club = options.find((o) => o.id === 'club')
  if (!alone || !club) return null
  if (alone.fixed <= club.fixed) return alone.hourly <= club.hourly ? 0 : null
  if (club.hourly <= alone.hourly) return null
  return (alone.fixed - club.fixed) / (club.hourly - alone.hourly)
}

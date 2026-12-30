export type TrustedPartner = {
  name: string
  url: string
  tip: string
}

export const TRUSTED_PARTNERS: TrustedPartner[] = [
  {
    name: 'AirLogbooks',
    url: 'https://airlogbooks.com/?utm_source=smallplanevalue&utm_medium=partner&utm_campaign=valuation_loader',
    tip: 'Did you know? Digitized logbooks often make aircraft easier to sell — and protect value.',
  },
]

export function partnerHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

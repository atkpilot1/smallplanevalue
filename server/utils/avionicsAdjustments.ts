// Deterministic avionics value engine.
//
// No AI guesses a price here — every
// figure traces to the coefficients below, which you control.
//
// Installed cost is the starting invoice, not the resale add:
//   resale_add = installedCost
//              * MAX( floorPct, retainedNew * (1 - annualDecay)^yearsSinceInstall )
//
// Rules on top of the per-item table:
//   1) ADS-B Out gate: penalty if no ADS-B Out source is present.
//   2) IFR capability bundle: +$2,500 if an LPV navigator AND a coupled AP both present,
//      unless that bundle is already factory equipment.
//   3) Airframe cap: total positive avionics value capped at a % of base airframe value.
//   4) Factory panel: equipment already included in a factory panel is $0, not an upgrade.
//   5) Integration: a glass display without a coupled navigator/autopilot suite recovers less.

import {
  inferSubjectCirrusPanel,
  isCirrusAircraft,
} from '../data/cirrusComparables'

export interface AvionicsRow {
  /** Display name as surfaced to the user / matched from the form. */
  item: string
  category: string
  installedCost: number
  retainedNew: number
  annualDecay: number
  floorPct: number
  /** Default assumed age (years since install) when the listing gives no date. */
  yearsSinceInstall: number
  lpvWaas: boolean
  adsbOut: boolean
  adsbIn: boolean
  coupledAp: boolean
  glassPfd: boolean
  /** Form avionics display-name strings (from page.html avIds) that map to this row. */
  aliases: string[]
}

// Coefficients copied from the "Avionics Adjustments" sheet. Tune freely.
export const AVIONICS_ROWS: AvionicsRow[] = [
  // Navigators
  { item: 'Garmin GTN 750Xi', category: 'Navigator', installedCost: 26000, retainedNew: 0.6, annualDecay: 0.05, floorPct: 0.35, yearsSinceInstall: 3, lpvWaas: true, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['GTN 750Xi'] },
  { item: 'Garmin GTN 650Xi', category: 'Navigator', installedCost: 19000, retainedNew: 0.6, annualDecay: 0.05, floorPct: 0.35, yearsSinceInstall: 3, lpvWaas: true, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['GTN 650Xi'] },
  { item: 'Garmin GTN 750 (legacy)', category: 'Navigator', installedCost: 18000, retainedNew: 0.45, annualDecay: 0.06, floorPct: 0.25, yearsSinceInstall: 8, lpvWaas: true, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['GTN 750', 'GNS 750', 'Garmin 750', 'Garmin GTN 750', 'Garmin GNS 750'] },
  { item: 'Garmin GTN 650 (legacy)', category: 'Navigator', installedCost: 13000, retainedNew: 0.45, annualDecay: 0.06, floorPct: 0.25, yearsSinceInstall: 8, lpvWaas: true, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['GTN 650'] },
  { item: 'Garmin GNS 530W', category: 'Navigator', installedCost: 11000, retainedNew: 0.4, annualDecay: 0.06, floorPct: 0.2, yearsSinceInstall: 15, lpvWaas: true, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['GNS 530W WAAS'] },
  { item: 'Garmin GNS 430W', category: 'Navigator', installedCost: 8000, retainedNew: 0.4, annualDecay: 0.06, floorPct: 0.2, yearsSinceInstall: 15, lpvWaas: true, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['GNS 430W WAAS'] },
  { item: 'Garmin GNX 375', category: 'Navigator', installedCost: 13000, retainedNew: 0.5, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 3, lpvWaas: true, adsbOut: true, adsbIn: true, coupledAp: false, glassPfd: false, aliases: ['Garmin GNX 375'] },
  { item: 'Garmin GPS 175', category: 'Navigator', installedCost: 9000, retainedNew: 0.48, annualDecay: 0.06, floorPct: 0.28, yearsSinceInstall: 3, lpvWaas: true, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['Garmin GPS 175'] },
  { item: 'Avidyne IFD540', category: 'Navigator', installedCost: 16000, retainedNew: 0.45, annualDecay: 0.06, floorPct: 0.25, yearsSinceInstall: 6, lpvWaas: true, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['Avidyne IFD 540/550'] },
  { item: 'Avidyne IFD440', category: 'Navigator', installedCost: 12000, retainedNew: 0.45, annualDecay: 0.06, floorPct: 0.25, yearsSinceInstall: 6, lpvWaas: true, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['Avidyne IFD 440'] },

  // Glass PFD/MFD
  { item: 'Garmin G500 TXi 10.6"', category: 'Glass', installedCost: 19000, retainedNew: 0.55, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Garmin G500 TXi', 'Garmin G500 TXi 10.6"'] },
  { item: 'Garmin G500 TXi 7"', category: 'Glass', installedCost: 14000, retainedNew: 0.55, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Garmin G500 TXi 7"'] },
  { item: 'Garmin G600 TXi 10.6"', category: 'Glass', installedCost: 26000, retainedNew: 0.55, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Garmin G600 TXi', 'Garmin G600 TXi 10.6"'] },
  { item: 'Garmin G600 TXi 7"', category: 'Glass', installedCost: 18000, retainedNew: 0.55, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Garmin G600 TXi 7"'] },
  { item: 'Garmin G3X Touch', category: 'Glass', installedCost: 22000, retainedNew: 0.55, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 3, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Garmin G3X Touch'] },
  { item: 'Garmin GI 275 (each)', category: 'Glass', installedCost: 6000, retainedNew: 0.5, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 3, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Garmin GI 275'] },
  { item: 'Garmin G5 (each)', category: 'Glass', installedCost: 5500, retainedNew: 0.5, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Garmin G5'] },
  { item: 'Aspen Evolution E5', category: 'Glass', installedCost: 8000, retainedNew: 0.45, annualDecay: 0.07, floorPct: 0.25, yearsSinceInstall: 5, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Aspen E5'] },
  { item: 'Aspen Evolution Pro Max', category: 'Glass', installedCost: 13000, retainedNew: 0.45, annualDecay: 0.07, floorPct: 0.25, yearsSinceInstall: 5, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Aspen Pro 1000 MAX', 'Aspen 2500 MAX', 'Aspen MFD 500/1000'] },
  { item: 'Dynon SkyView HDX (STC)', category: 'Glass', installedCost: 16000, retainedNew: 0.45, annualDecay: 0.07, floorPct: 0.25, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Dynon SkyView HDX', 'Dynon SkyView SE'] },
  { item: 'Garmin G1000 NXi', category: 'Glass', installedCost: 90000, retainedNew: 0.4, annualDecay: 0.05, floorPct: 0.3, yearsSinceInstall: 5, lpvWaas: true, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Garmin G1000 NXi'] },
  { item: 'Garmin G1000', category: 'Glass', installedCost: 70000, retainedNew: 0.35, annualDecay: 0.05, floorPct: 0.25, yearsSinceInstall: 12, lpvWaas: true, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Garmin G1000'] },
  { item: 'Garmin G500', category: 'Glass', installedCost: 14000, retainedNew: 0.4, annualDecay: 0.06, floorPct: 0.22, yearsSinceInstall: 10, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Garmin G500'] },
  { item: 'Avidyne Entegra R9', category: 'Glass', installedCost: 30000, retainedNew: 0.35, annualDecay: 0.06, floorPct: 0.2, yearsSinceInstall: 12, lpvWaas: true, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['Avidyne Entegra R9'] },

  // Autopilots
  { item: 'Garmin GFC 500 (2-axis)', category: 'Autopilot', installedCost: 18000, retainedNew: 0.6, annualDecay: 0.05, floorPct: 0.35, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: true, glassPfd: false, aliases: ['Garmin GFC 500'] },
  { item: 'Garmin GFC 600', category: 'Autopilot', installedCost: 30000, retainedNew: 0.6, annualDecay: 0.05, floorPct: 0.35, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: true, glassPfd: false, aliases: ['Garmin GFC 600'] },
  { item: 'Garmin GFC 700', category: 'Autopilot', installedCost: 35000, retainedNew: 0.55, annualDecay: 0.05, floorPct: 0.35, yearsSinceInstall: 8, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: true, glassPfd: false, aliases: ['Garmin GFC 700'] },
  { item: 'Genesys S-TEC 3100', category: 'Autopilot', installedCost: 20000, retainedNew: 0.58, annualDecay: 0.05, floorPct: 0.33, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: true, glassPfd: false, aliases: ['S-TEC 3100', 'STEC 3100', 'STEC3100', 'S-TEC3100'] },
  { item: 'Avidyne DFC100', category: 'Autopilot', installedCost: 15000, retainedNew: 0.5, annualDecay: 0.06, floorPct: 0.28, yearsSinceInstall: 7, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: true, glassPfd: false, aliases: ['Avidyne DFC 100'] },
  { item: 'Avidyne DFC90', category: 'Autopilot', installedCost: 10000, retainedNew: 0.45, annualDecay: 0.06, floorPct: 0.25, yearsSinceInstall: 9, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: true, glassPfd: false, aliases: ['Avidyne DFC 90'] },
  { item: 'Genesys S-TEC 55X', category: 'Autopilot', installedCost: 15000, retainedNew: 0.45, annualDecay: 0.06, floorPct: 0.25, yearsSinceInstall: 12, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: true, glassPfd: false, aliases: ['S-TEC 55X'] },
  { item: 'Genesys S-TEC (other legacy)', category: 'Autopilot', installedCost: 14000, retainedNew: 0.45, annualDecay: 0.06, floorPct: 0.25, yearsSinceInstall: 12, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: true, glassPfd: false, aliases: ['S-TEC 65', 'S-TEC 60', 'S-TEC 60-2', 'S-TEC 50', 'S-TEC 40', 'S-TEC 30', 'S-TEC other', 'S-TEC'] },
  { item: 'Bendix/King KFC 150/200', category: 'Autopilot', installedCost: 7000, retainedNew: 0.3, annualDecay: 0.05, floorPct: 0.15, yearsSinceInstall: 25, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: true, glassPfd: false, aliases: ['King KFC 150/200/225'] },

  // Transponder / ADS-B
  { item: 'Garmin GTX 345 (1090ES In/Out)', category: 'ADS-B', installedCost: 6500, retainedNew: 0.45, annualDecay: 0.07, floorPct: 0.2, yearsSinceInstall: 4, lpvWaas: false, adsbOut: true, adsbIn: true, coupledAp: false, glassPfd: false, aliases: ['GTX 345 ADS-B'] },
  { item: 'Garmin GDL 88 (978 In/Out)', category: 'ADS-B', installedCost: 4500, retainedNew: 0.35, annualDecay: 0.08, floorPct: 0.15, yearsSinceInstall: 8, lpvWaas: false, adsbOut: true, adsbIn: true, coupledAp: false, glassPfd: false, aliases: ['Garmin GDL 88'] },
  { item: 'ADS-B Out (generic)', category: 'ADS-B', installedCost: 5000, retainedNew: 0.42, annualDecay: 0.07, floorPct: 0.18, yearsSinceInstall: 4, lpvWaas: false, adsbOut: true, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['ADS-B Out'] },

  // Engine monitors
  { item: 'JPI EDM', category: 'Engine Monitor', installedCost: 5500, retainedNew: 0.5, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['JPI EDM'] },
  { item: 'EI CGR-30P', category: 'Engine Monitor', installedCost: 5000, retainedNew: 0.5, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['EI CGR-30P'] },
  { item: 'EI monitor', category: 'Engine Monitor', installedCost: 3500, retainedNew: 0.45, annualDecay: 0.07, floorPct: 0.25, yearsSinceInstall: 5, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['EI monitor'] },

  // Audio panels
  { item: 'Garmin GMA 345 (Bluetooth)', category: 'Audio Panel', installedCost: 3500, retainedNew: 0.4, annualDecay: 0.07, floorPct: 0.2, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['GMA 345 audio'] },
  { item: 'Garmin GMA 350/35c', category: 'Audio Panel', installedCost: 3000, retainedNew: 0.4, annualDecay: 0.07, floorPct: 0.2, yearsSinceInstall: 6, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['Garmin GMA 350'] },
  { item: 'PS Engineering PMA 8000', category: 'Audio Panel', installedCost: 2500, retainedNew: 0.35, annualDecay: 0.07, floorPct: 0.18, yearsSinceInstall: 8, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['PS Engineering PMA 8000'] },
  { item: 'PS Engineering PMA 450B', category: 'Audio Panel', installedCost: 3200, retainedNew: 0.4, annualDecay: 0.07, floorPct: 0.2, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['PS Engineering PMA 450B'] },
  { item: 'PS Engineering PMA 6000/7000', category: 'Audio Panel', installedCost: 1800, retainedNew: 0.3, annualDecay: 0.07, floorPct: 0.15, yearsSinceInstall: 12, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['PS Engineering PMA 6000/7000'] },

  // Standby instruments
  { item: 'L3 ESI-500 electronic standby', category: 'Standby Instrument', installedCost: 9000, retainedNew: 0.45, annualDecay: 0.06, floorPct: 0.25, yearsSinceInstall: 5, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['L3 ESI-500'] },
  { item: 'Garmin GI 275 standby', category: 'Standby Instrument', installedCost: 6000, retainedNew: 0.5, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 3, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['Garmin GI 275 standby'] },

  // Integration / adapters
  { item: 'Garmin GAD 43e autopilot adapter', category: 'Integration', installedCost: 2500, retainedNew: 0.4, annualDecay: 0.06, floorPct: 0.2, yearsSinceInstall: 5, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['Garmin GAD 43e'] },

  // uAvionix (mostly experimental)
  { item: 'uAvionix skyBeacon', category: 'ADS-B', installedCost: 2000, retainedNew: 0.45, annualDecay: 0.07, floorPct: 0.25, yearsSinceInstall: 4, lpvWaas: false, adsbOut: true, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['skyBeacon'] },
  { item: 'uAvionix tailBeacon', category: 'ADS-B', installedCost: 2000, retainedNew: 0.45, annualDecay: 0.07, floorPct: 0.25, yearsSinceInstall: 4, lpvWaas: false, adsbOut: true, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['tailBeacon'] },
  { item: 'uAvionix echoUAT', category: 'ADS-B', installedCost: 1500, retainedNew: 0.4, annualDecay: 0.07, floorPct: 0.2, yearsSinceInstall: 5, lpvWaas: false, adsbOut: true, adsbIn: true, coupledAp: false, glassPfd: false, aliases: ['echoUAT'] },
  { item: 'uAvionix tailBeaconX', category: 'ADS-B', installedCost: 2500, retainedNew: 0.5, annualDecay: 0.06, floorPct: 0.25, yearsSinceInstall: 2, lpvWaas: false, adsbOut: true, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['tailBeaconX'] },
  { item: 'uAvionix AV-30', category: 'Glass', installedCost: 2200, retainedNew: 0.5, annualDecay: 0.06, floorPct: 0.25, yearsSinceInstall: 3, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: true, aliases: ['uAvionix AV-30', 'AV-30-C', 'AV-30-E'] },
  { item: 'uAvionix AvLink', category: 'Integration', installedCost: 250, retainedNew: 0.4, annualDecay: 0.08, floorPct: 0.2, yearsSinceInstall: 3, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['AvLink'] },
  { item: 'uAvionix BeaconX', category: 'ADS-B', installedCost: 2500, retainedNew: 0.5, annualDecay: 0.06, floorPct: 0.25, yearsSinceInstall: 2, lpvWaas: false, adsbOut: true, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['uAvionix BeaconX', 'BeaconX'] },

  // Traffic
  { item: 'Active traffic (TAS/Skywatch)', category: 'Traffic', installedCost: 10000, retainedNew: 0.35, annualDecay: 0.08, floorPct: 0.15, yearsSinceInstall: 8, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['Traffic TAS'] },

  // Comfort & environment
  { item: 'Air conditioning', category: 'Comfort', installedCost: 20000, retainedNew: 0.55, annualDecay: 0.04, floorPct: 0.35, yearsSinceInstall: 10, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['Air conditioning'] },

  // Safety & awareness (do not double-count SVT bundled in G1000 NXi / Perspective+)
  { item: 'Angle of attack (AOA)', category: 'Safety', installedCost: 4000, retainedNew: 0.5, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 5, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['Angle of attack (AOA)'] },
  { item: 'FIKI certified (known ice)', category: 'Safety', installedCost: 28000, retainedNew: 0.55, annualDecay: 0.04, floorPct: 0.35, yearsSinceInstall: 8, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['FIKI certified (known ice)'] },
  { item: 'Known ice / inadvertent TKS', category: 'Safety', installedCost: 12000, retainedNew: 0.45, annualDecay: 0.05, floorPct: 0.25, yearsSinceInstall: 10, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['Known ice / inadvertent TKS'] },
  { item: 'TAWS (terrain awareness)', category: 'Safety', installedCost: 11000, retainedNew: 0.42, annualDecay: 0.06, floorPct: 0.25, yearsSinceInstall: 8, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['TAWS (terrain awareness)'] },
  { item: 'Synthetic vision (add-on)', category: 'Safety', installedCost: 5500, retainedNew: 0.48, annualDecay: 0.06, floorPct: 0.3, yearsSinceInstall: 4, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['Synthetic vision'] },

  // Pedigree (experimental/homebuilt market — modest on certified production aircraft)
  { item: 'Oshkosh / EAA award winner', category: 'Pedigree', installedCost: 10000, retainedNew: 0.6, annualDecay: 0.03, floorPct: 0.4, yearsSinceInstall: 5, lpvWaas: false, adsbOut: false, adsbIn: false, coupledAp: false, glassPfd: false, aliases: ['Oshkosh / EAA award winner'] },
]

const ADSB_NONCOMPLIANT_PENALTY = -7000
const IFR_BUNDLE_BONUS = 2500
const DEFAULT_AIRFRAME_CAP_PCT = 0.4
/** Glass that is not integrated with an LPV navigator and coupled autopilot. */
const PARTIAL_INTEGRATION_FACTOR = 0.9

const FACTORY_PACKAGES = new Set([
  'Avidyne Entegra',
  'Factory avionics plus ADS-B',
  'Factory Cirrus Perspective plus ADS-B',
])

/** Max factory quantity treated as baseline, keyed by table item name. */
const FACTORY_PACKAGE_ITEMS: Record<string, Record<string, number>> = {
  'Avidyne Entegra': {
    'Avidyne Entegra R9': 1,
    'Garmin GNS 430W': 2,
    'Genesys S-TEC 55X': 1,
  },
  'Factory avionics plus ADS-B': {
    'Avidyne Entegra R9': 1,
    'Garmin GNS 430W': 2,
    'Genesys S-TEC 55X': 1,
    'Garmin GTX 345 (1090ES In/Out)': 1,
  },
  'Factory Cirrus Perspective plus ADS-B': {
    'Garmin G1000': 1,
    'Garmin G1000 NXi': 1,
    'Garmin GFC 700': 1,
    'Garmin GTX 345 (1090ES In/Out)': 1,
  },
}

const FACTORY_PACKAGE_ADSB = new Set([
  'Factory avionics plus ADS-B',
  'Factory Cirrus Perspective plus ADS-B',
])

export interface AvionicsLineItem {
  item: string
  category: string
  qty: number
  valueAdd: number
  factoryBaseline?: boolean
}

export interface AvionicsContext {
  baseAirframeValue?: number
  make?: string
  model?: string
  year?: string | number
  avionicsPackage?: string
  installYear?: string | number | null
  installQuality?: string | null
}

export interface AvionicsResult {
  lineItems: AvionicsLineItem[]
  sumAdds: number
  ifrBundleBonus: number
  adsbPenalty: number
  rawValue: number
  cap: number | null
  appliedValue: number
  hasAdsbOut: boolean
  hasLpvNav: boolean
  hasCoupledAp: boolean
  /** Human-readable summary suitable for injecting into the LLM prompt. */
  summary: string
}

export const INSTALL_QUALITY_FACTORS: Record<string, number> = {
  Unknown: 1,
  'Excellent — documented shop install': 1.1,
  'Good — typical professional install': 1,
  'Fair — mixed or incomplete paperwork': 0.85,
  'Poor — questionable install': 0.7,
}

const PACKAGE_BASELINE_AGE = 4
const PACKAGE_ANNUAL_DECAY = 0.05
const PACKAGE_FLOOR_PCT = 0.35

export function parseInstallYear(value: string | number | null | undefined): number | null {
  const year = typeof value === 'number' ? value : parseInt(String(value || '').replace(/[^0-9]/g, ''), 10)
  const now = new Date().getFullYear()
  if (!Number.isFinite(year) || year < 1930 || year > now) return null
  return year
}

export function yearsSinceInstallYear(installYear: string | number | null | undefined): number | null {
  const year = parseInstallYear(installYear)
  if (year == null) return null
  return Math.max(0, new Date().getFullYear() - year)
}

export function installQualityFactor(quality: string | null | undefined): number {
  const key = (quality || '').trim()
  if (!key) return 1
  return INSTALL_QUALITY_FACTORS[key] ?? 1
}

/** Per-item retained-value decay → current resale dollar add, not installed cost. */
export function itemValueAdd(row: AvionicsRow, yearsSinceInstall?: number | null): number {
  const years = yearsSinceInstall == null ? row.yearsSinceInstall : Math.max(0, yearsSinceInstall)
  const retained = Math.max(
    row.floorPct,
    row.retainedNew * Math.pow(1 - row.annualDecay, years),
  )
  return Math.round(row.installedCost * retained)
}

/** Age and quality adjust a package resale preset. Blank year keeps the table age. */
export function adjustedPackageValue(
  packageValue: number,
  installYear?: string | number | null,
  installQuality?: string | null,
): number {
  if (packageValue <= 0) return 0
  const years = yearsSinceInstallYear(installYear)
  let aged = packageValue
  if (years != null) {
    const baseline = Math.pow(1 - PACKAGE_ANNUAL_DECAY, PACKAGE_BASELINE_AGE)
    const retained = Math.max(PACKAGE_FLOOR_PCT, Math.pow(1 - PACKAGE_ANNUAL_DECAY, years))
    aged = Math.round(packageValue * (retained / baseline))
  }
  return Math.round(aged * installQualityFactor(installQuality))
}

export function isFactoryAvionicsPackage(pkg: string | undefined | null): boolean {
  return FACTORY_PACKAGES.has((pkg || '').trim())
}

/** Cap a positive avionics add at a share of the aircraft's own value. */
export function capPositiveAvionicsValue(
  positiveValue: number,
  baseAirframeValue?: number,
): { cap: number | null; capped: number } {
  if (!baseAirframeValue || baseAirframeValue <= 0) {
    return { cap: null, capped: positiveValue }
  }
  const cap = Math.round(baseAirframeValue * DEFAULT_AIRFRAME_CAP_PCT)
  return { cap, capped: Math.min(positiveValue, cap) }
}

function factoryQuota(context: AvionicsContext, selected: string[]): Map<string, number> {
  const quota = new Map<string, number>()
  const pkg = (context.avionicsPackage || '').trim()
  const packageItems = FACTORY_PACKAGE_ITEMS[pkg]
  if (packageItems) {
    for (const [item, qty] of Object.entries(packageItems)) quota.set(item, qty)
    return quota
  }

  if (!isCirrusAircraft(context.make || '', context.model || '')) return quota
  const panel = inferSubjectCirrusPanel({
    make: context.make || '',
    model: context.model || '',
    year: context.year,
    avionics: selected,
    avionicsPackage: context.avionicsPackage,
  })
  if (panel === 'avidyne') {
    quota.set('Avidyne Entegra R9', 1)
    quota.set('Garmin GNS 430W', 1)
  } else if (panel === 'perspective') {
    quota.set('Garmin G1000', 1)
    quota.set('Garmin G1000 NXi', 1)
    quota.set('Garmin GFC 700', 1)
  }
  return quota
}

function factoryProvidesIfr(quota: Map<string, number>, context: AvionicsContext): boolean {
  if (isFactoryAvionicsPackage(context.avionicsPackage)) return true
  return quota.size > 0
}

function factoryProvidesAdsb(context: AvionicsContext): boolean {
  return FACTORY_PACKAGE_ADSB.has((context.avionicsPackage || '').trim())
}

/** Find the adjustment row matching a form avionics display-name string. */
export function findAvionicsRow(name: string): AvionicsRow | undefined {
  const n = name.trim().toLowerCase()
  return AVIONICS_ROWS.find((r) =>
    r.item.toLowerCase() === n || r.aliases.some((a) => a.toLowerCase() === n),
  )
}

function findRow(name: string): AvionicsRow | undefined {
  return findAvionicsRow(name)
}

export function selectedHasGlassPfd(selected: string[]): boolean {
  return selected.some((name) => findAvionicsRow(name)?.glassPfd)
}

const NO_GLASS_RE = /no glass|steam(?:\s+gauge)?|round[-\s]?gauge|a\/c only|ac only/i

export function hybridGlassVerdict(selected: string[]): string {
  const glass = selected.filter((name) => findAvionicsRow(name)?.glassPfd)
  const uniqueGlass = [...new Set(glass)]
  const nav = selected.find((name) => findAvionicsRow(name)?.category === 'Navigator')
  const ap = selected.find((name) => findAvionicsRow(name)?.coupledAp)
  const parts = [
    uniqueGlass.length > 1 || glass.length > 1 ? `dual ${uniqueGlass[0] || 'glass'}` : uniqueGlass[0],
    nav,
    ap,
  ].filter(Boolean)
  return parts.length ? `Hybrid glass (${parts.join(' + ')})` : 'Hybrid glass panel'
}

export function correctNoGlassCopy(text: string, selected: string[]): string {
  if (!text || !selectedHasGlassPfd(selected) || !NO_GLASS_RE.test(text)) return text
  return hybridGlassVerdict(selected)
}

export function mentionsNoGlass(text: string): boolean {
  return NO_GLASS_RE.test(text || '')
}

/**
 * Compute the deterministic avionics value adjustment from the list of selected
 * avionics display-name strings (as produced by the valuation form).
 *
 * @param selected  Avionics display names (e.g. ["GTN 750Xi", "Garmin GFC 500"]).
 * @param baseOrContext  Optional base airframe value, or aircraft/package context.
 */
export function computeAvionicsAdjustment(
  selected: string[],
  baseOrContext?: number | AvionicsContext,
): AvionicsResult {
  const context: AvionicsContext =
    typeof baseOrContext === 'number'
      ? { baseAirframeValue: baseOrContext }
      : baseOrContext || {}
  const baseAirframeValue = context.baseAirframeValue

  const counts = new Map<string, number>()
  for (const s of selected) {
    const row = findRow(s)
    if (!row) continue
    counts.set(row.item, (counts.get(row.item) || 0) + 1)
  }

  // FIKI supersedes inadvertent/known-ice TKS — do not stack both.
  if (counts.has('FIKI certified (known ice)') && counts.has('Known ice / inadvertent TKS')) {
    counts.delete('Known ice / inadvertent TKS')
  }

  const quota = factoryQuota(context, selected)
  const factoryIfr = factoryProvidesIfr(quota, context)
  const installYears = yearsSinceInstallYear(context.installYear)
  const qualityFactor = installQualityFactor(context.installQuality)

  const pending: Array<AvionicsLineItem & { glassPfd: boolean }> = []
  let hasAdsbOut = factoryProvidesAdsb(context)
  let hasLpvNav = false
  let hasCoupledAp = false
  let upgradeLpv = false
  let upgradeAp = false

  for (const [item, qty] of counts) {
    const row = AVIONICS_ROWS.find((r) => r.item === item)!
    const factoryQty = Math.min(qty, quota.get(row.item) || 0)
    const upgradeQty = qty - factoryQty
    if (row.adsbOut) hasAdsbOut = true
    if (row.lpvWaas) hasLpvNav = true
    if (row.coupledAp) hasCoupledAp = true
    if (upgradeQty > 0 && row.lpvWaas) upgradeLpv = true
    if (upgradeQty > 0 && row.coupledAp) upgradeAp = true

    if (factoryQty > 0) {
      pending.push({
        item: row.item,
        category: row.category,
        qty: factoryQty,
        valueAdd: 0,
        factoryBaseline: true,
        glassPfd: row.glassPfd,
      })
    }
    if (upgradeQty > 0) {
      pending.push({
        item: row.item,
        category: row.category,
        qty: upgradeQty,
        valueAdd: itemValueAdd(row, installYears) * upgradeQty,
        glassPfd: row.glassPfd,
      })
    }
  }

  // Incomplete integration: glass without both an LPV navigator and a coupled AP.
  const integrated = hasLpvNav && hasCoupledAp
  const lineItems: AvionicsLineItem[] = []
  let sumAdds = 0
  let integrationHaircut = false
  for (const li of pending) {
    let valueAdd = li.valueAdd
    if (li.glassPfd && !li.factoryBaseline && !integrated && valueAdd > 0) {
      valueAdd = Math.round(valueAdd * PARTIAL_INTEGRATION_FACTOR)
      integrationHaircut = true
    }
    if (!li.factoryBaseline && valueAdd > 0 && qualityFactor !== 1) {
      valueAdd = Math.round(valueAdd * qualityFactor)
    }
    sumAdds += valueAdd
    lineItems.push({
      item: li.item,
      category: li.category,
      qty: li.qty,
      valueAdd,
      factoryBaseline: li.factoryBaseline,
    })
  }

  // Rule 1: ADS-B Out gate — penalty if no ADS-B Out source present.
  // A factory-package selection already prices the panel as baseline, including
  // the package-path treatment that does not add this itemized penalty.
  const adsbPenalty =
    hasAdsbOut || isFactoryAvionicsPackage(context.avionicsPackage)
      ? 0
      : ADSB_NONCOMPLIANT_PENALTY
  // Rule 2: IFR capability bundle — LPV navigator + coupled AP, unless factory.
  const ifrBundleBonus =
    hasLpvNav && hasCoupledAp && (!factoryIfr || upgradeLpv || upgradeAp)
      ? Math.round(IFR_BUNDLE_BONUS * qualityFactor)
      : 0

  const rawValue = sumAdds + ifrBundleBonus + adsbPenalty

  // Rule 3: airframe cap — cap positive avionics value at a % of base airframe.
  let cap: number | null = null
  let appliedValue = rawValue
  if (baseAirframeValue && baseAirframeValue > 0) {
    const capped = capPositiveAvionicsValue(Math.max(0, sumAdds + ifrBundleBonus), baseAirframeValue)
    cap = capped.cap
    // Only cap the positive portion; a penalty should still apply in full.
    appliedValue = capped.capped + adsbPenalty
  }

  const fmt = (n: number) => (n < 0 ? '-$' : '+$') + Math.abs(n).toLocaleString('en-US')
  const lines = lineItems
    .map((li) => {
      const qty = li.qty > 1 ? ` x${li.qty}` : ''
      const factory = li.factoryBaseline ? ' (factory baseline, already in comps)' : ''
      return `- ${li.item}${qty}: ${fmt(li.valueAdd)}${factory}`
    })
    .join('\n')
  const ruleLines: string[] = []
  if (ifrBundleBonus) ruleLines.push(`- IFR capability bundle (LPV nav + coupled AP): ${fmt(ifrBundleBonus)}`)
  if (adsbPenalty) ruleLines.push(`- ADS-B Out NON-COMPLIANT penalty: ${fmt(adsbPenalty)}`)
  if (installYears != null) {
    ruleLines.push(`- Depreciated from install year ${parseInstallYear(context.installYear)} (${installYears} years)`)
  }
  if (qualityFactor !== 1) {
    ruleLines.push(`- Install quality (${(context.installQuality || '').trim()}): ${Math.round(qualityFactor * 100)}% of table resale`)
  }
  if (integrationHaircut) {
    ruleLines.push('- Partial integration: glass without LPV nav + coupled AP recovers 90% of table resale')
  }
  if (cap !== null && rawValue > cap) ruleLines.push(`- Airframe cap applied (40% of base = ${fmt(cap)})`)

  const summary =
    'DETERMINISTIC AVIONICS RESALE VALUE (depreciated market add, not installed cost; use these exact figures; do not re-estimate avionics):\n' +
    (lines || '- (no recognized avionics with table coefficients)') +
    (ruleLines.length ? '\n' + ruleLines.join('\n') : '') +
    `\nTotal avionics adjustment to apply: ${fmt(appliedValue)}\n`

  return {
    lineItems,
    sumAdds,
    ifrBundleBonus,
    adsbPenalty,
    rawValue,
    cap,
    appliedValue,
    hasAdsbOut,
    hasLpvNav,
    hasCoupledAp,
    summary,
  }
}

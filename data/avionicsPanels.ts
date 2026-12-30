export interface AvionicsPhoto {
  src: string
  title: string
  credit: string
  license: string
  sourceUrl: string
}

export interface AvionicsPanelChoice {
  value: string
  label: string
  shortName: string
  photo: AvionicsPhoto
}

const steamPhoto: AvionicsPhoto = {
  src: '/avionics-photos/panels/steam.jpg',
  title: 'Steam / round-gauge cockpit',
  credit: 'Cjp24',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cessna_172_Skyhawk_II_-_Cockpit.jpg',
}

const basicIfrPhoto: AvionicsPhoto = {
  src: '/avionics-photos/panels/basic-ifr.jpg',
  title: 'Basic IFR cockpit with GPS',
  credit: 'Jacek Rużyczka',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cessna_172_D-EDRN_cockpit.jpg',
}

const entegraPhoto: AvionicsPhoto = {
  src: '/avionics-photos/panels/entegra.jpg',
  title: 'Avidyne Entegra cockpit',
  credit: 'Vectorstofinal',
  license: 'CC BY 3.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cirrus_SR22_N307A_Cockpit.jpg',
}

const entegraAdsbPhoto: AvionicsPhoto = {
  src: '/avionics-photos/panels/entegra-adsb.jpg',
  title: 'Factory Avidyne Entegra panel',
  credit: 'MKFI',
  license: 'Public domain',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Patria_pilot_training_OH-GSC_Malmi_3.JPG',
}

const perspectivePhoto: AvionicsPhoto = {
  src: '/avionics-photos/panels/perspective.jpg',
  title: 'Cirrus Perspective cockpit',
  credit: 'Millz311',
  license: 'CC BY-SA 3.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:SR22TN_Perspective_Cockpit.jpg',
}

const singleGlassPhoto: AvionicsPhoto = {
  src: '/avionics-photos/panels/single-glass.jpg',
  title: 'Aspen Evolution glass displays',
  credit: 'FlugKerl2',
  license: 'CC BY-SA 3.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:AspenEvolution.jpg',
}

const modernGarminPhoto: AvionicsPhoto = {
  src: '/avionics-photos/panels/modern-garmin.jpg',
  title: 'Garmin G5, GI 275, and GMC 507 panel',
  credit: 'Matti Blume',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Garmin_VFR,_AERO_2025,_Friedrichshafen_(P1046570).jpg',
}

const latestGarminPhoto: AvionicsPhoto = {
  src: '/avionics-photos/panels/latest-garmin.jpg',
  title: 'Garmin G3000 cockpit',
  credit: 'Moonpb',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Avionik_Garmin_G3000.jpg',
}

export const AVIONICS_PANELS: AvionicsPanelChoice[] = [
  {
    value: 'Steam / round-gauge (basic)',
    label: 'Steam / round-gauge (basic)',
    shortName: 'Steam / round-gauge',
    photo: steamPhoto,
  },
  {
    value: 'Basic IFR (GPS + ADS-B)',
    label: 'Basic IFR — WAAS GPS + ADS-B',
    shortName: 'Basic IFR',
    photo: basicIfrPhoto,
  },
  {
    value: 'Avidyne Entegra',
    label: 'Avidyne Entegra — 2003–2007 factory; 2008 if still Entegra',
    shortName: 'Avidyne Entegra',
    photo: entegraPhoto,
  },
  {
    value: 'Factory avionics plus ADS-B',
    label: 'Factory avionics plus ADS-B — 2007 Entegra, dual GNS 430W, S-TEC 55X',
    shortName: 'Factory + ADS-B',
    photo: entegraAdsbPhoto,
  },
  {
    value: 'Factory Cirrus Perspective plus ADS-B',
    label: 'Factory Cirrus Perspective plus ADS-B — 2008 option, 2009–2016 standard',
    shortName: 'Cirrus Perspective',
    photo: perspectivePhoto,
  },
  {
    value: 'Single glass upgrade (Aspen / G5 / GI 275)',
    label: 'Single glass upgrade — Aspen / G5 / GI 275',
    shortName: 'Single glass',
    photo: singleGlassPhoto,
  },
  {
    value: 'Modern Garmin suite (GTN + glass + GFC autopilot)',
    label: 'Modern Garmin suite — GTN + glass + GFC autopilot',
    shortName: 'Modern Garmin',
    photo: modernGarminPhoto,
  },
  {
    value: 'Full glass + autopilot (latest Garmin suite)',
    label: 'Full glass + autopilot — latest Garmin suite',
    shortName: 'Latest Garmin',
    photo: latestGarminPhoto,
  },
]

const sixPackPhoto: AvionicsPhoto = {
  src: '/avionics-photos/items/sixpack.jpg',
  title: 'Standard six-pack flight instruments',
  credit: 'Mawilson',
  license: 'CC BY-SA 3.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Six_Pack_flight_instruments.jpg',
}

const kx125Photo: AvionicsPhoto = {
  src: '/avionics-photos/items/kx125.jpg',
  title: 'Bendix/King KX 125 NAV/COM',
  credit: 'Bin im Garten',
  license: 'CC BY-SA 3.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:NAV_Ger%C3%A4te_im_Cockpit_einer_C172_1212_VOR_Transponder_ADF.JPG',
}

const dualKxPhoto: AvionicsPhoto = {
  src: '/avionics-photos/items/dual-kx.jpg',
  title: 'Dual Bendix/King KX 155A NAV/COM radios',
  credit: 'Nenyedi',
  license: 'CC BY 2.5',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:AvionicsStack.JPG',
}

const adfPhoto: AvionicsPhoto = {
  src: '/avionics-photos/items/adf.jpg',
  title: 'Bendix/King ADF receiver',
  credit: 'Nenyedi',
  license: 'CC BY 2.5',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:AvionicsStack.JPG',
}

const kx155Photo: AvionicsPhoto = {
  src: '/avionics-photos/items/kx155.jpg',
  title: 'Bendix/King KX 155 NAV/COM',
  credit: 'Pilotguy',
  license: 'CC BY-SA 3.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:AMD_Alarus_console.JPG',
}

const g5Photo: AvionicsPhoto = {
  src: '/avionics-photos/items/g5.jpg',
  title: 'Garmin G5',
  credit: 'Matti Blume',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Garmin_VFR,_AERO_2025,_Friedrichshafen_(P1046570).jpg',
}

const gi275Photo: AvionicsPhoto = {
  src: '/avionics-photos/items/gi275.jpg',
  title: 'Garmin GI 275',
  credit: 'Matti Blume',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Garmin_VFR,_AERO_2025,_Friedrichshafen_(P1046570).jpg',
}

const g1000Photo: AvionicsPhoto = {
  src: '/avionics-photos/items/g1000.jpg',
  title: 'Garmin G1000 primary flight display',
  credit: 'Kyle Harmon',
  license: 'CC BY 2.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Primary_Flight_Display_Garmin_G1000.jpg',
}

const g1000NxiPhoto: AvionicsPhoto = {
  src: '/avionics-photos/items/g1000nxi.jpg',
  title: 'Garmin G1000 NXi demo panel',
  credit: 'Matti Blume',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:AERO_Friedrichshafen_2018,_Friedrichshafen_(1X7A4514).jpg',
}

const g3xPhoto: AvionicsPhoto = {
  src: '/avionics-photos/items/g3x-cockpit.jpg',
  title: 'Garmin G3X Touch',
  credit: 'Matti Blume',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:AERO_2025,_Friedrichshafen_(P1046444).jpg',
}

const gns430Photo: AvionicsPhoto = {
  src: '/avionics-photos/items/gns430.jpg',
  title: 'Garmin GNS 430',
  credit: 'Pilotguy',
  license: 'CC BY-SA 3.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:AMD_Alarus_console.JPG',
}

const gns530Photo: AvionicsPhoto = {
  src: '/avionics-photos/items/gns530.jpg',
  title: 'Garmin GNS 530',
  credit: 'Shawn',
  license: 'CC BY-SA 2.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_coolest_GPS_ever!_(104931620).jpg',
}

const gfc500Photo: AvionicsPhoto = {
  src: '/avionics-photos/items/gfc500.jpg',
  title: 'Garmin GMC 507 autopilot controller (GFC 500)',
  credit: 'Matti Blume',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Garmin_VFR,_AERO_2025,_Friedrichshafen_(P1046570).jpg',
}

const gtx345Photo: AvionicsPhoto = {
  src: '/avionics-photos/items/gtx345.jpg',
  title: 'Garmin GTX 345',
  credit: 'Matti Blume',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Garmin_VFR,_AERO_2025,_Friedrichshafen_(P1046570).jpg',
}

const aspenPhoto: AvionicsPhoto = {
  src: '/avionics-photos/items/aspen.jpg',
  title: 'Aspen Evolution glass displays',
  credit: 'FlugKerl2',
  license: 'CC BY-SA 3.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:AspenEvolution.jpg',
}

const entegraItemPhoto: AvionicsPhoto = {
  src: '/avionics-photos/items/entegra.jpg',
  title: 'Avidyne Entegra PFD/MFD',
  credit: 'Vectorstofinal',
  license: 'CC BY 3.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cirrus_SR22_N307A_Cockpit.jpg',
}

const ifd440Photo: AvionicsPhoto = {
  src: '/avionics-photos/items/ifd440.jpg',
  title: 'Avidyne IFD 440',
  credit: 'Matti Blume',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:AERO_Friedrichshafen_2018,_Friedrichshafen_(1X7A4782).jpg',
}

const ifd540Photo: AvionicsPhoto = {
  src: '/avionics-photos/items/ifd540.jpg',
  title: 'Avidyne IFD 540',
  credit: 'Matti Blume',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:AERO_Friedrichshafen_2018,_Friedrichshafen_(1X7A4782).jpg',
}

const dynonPhoto: AvionicsPhoto = {
  src: '/avionics-photos/items/dynon-skyview.jpg',
  title: 'Dynon SkyView panel',
  credit: 'FlugKerl2',
  license: 'CC BY-SA 4.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Merlin_LSA_Panel.jpg',
}

export const AVIONICS_ITEM_THUMBS: Record<string, AvionicsPhoto> = {
  'av-sixpack': sixPackPhoto,
  'av-nav1': kx125Photo,
  'av-nav2': dualKxPhoto,
  'av-adf': adfPhoto,
  'av-kx155': kx155Photo,
  'av-g5': g5Photo,
  'av-gi275': gi275Photo,
  'av-g1000': g1000Photo,
  'av-g1000nxi': g1000NxiPhoto,
  'av-g3x': g3xPhoto,
  'av-gns430': gns430Photo,
  'av-gns430w': {
    ...gns430Photo,
    title: 'Garmin GNS 430 (same faceplate family as the GNS 430W)',
  },
  'av-gns530': gns530Photo,
  'av-gns530w': {
    ...gns530Photo,
    title: 'Garmin GNS 530 (same faceplate family as the GNS 530W)',
  },
  'av-gfc500': gfc500Photo,
  'av-gi275-standby': {
    ...gi275Photo,
    title: 'Garmin GI 275 standby instrument',
  },
  'av-gtx345': gtx345Photo,
  'av-aspen-pro': {
    ...aspenPhoto,
    title: 'Aspen Evolution Pro 1000',
  },
  'av-aspen-mfd': {
    ...aspenPhoto,
    title: 'Aspen Evolution MFD',
  },
  'av-aspen-2500': {
    ...aspenPhoto,
    title: 'Aspen Evolution 2500 panel',
  },
  'av-avr9': entegraItemPhoto,
  'av-ifd440': ifd440Photo,
  'av-ifd550': {
    ...ifd540Photo,
    title: 'Avidyne IFD 540 (same faceplate family as the IFD 550)',
  },
  'av-dynon-se': {
    ...dynonPhoto,
    title: 'Dynon SkyView SE',
  },
}

export function avionicsItemPhoto(id: string): AvionicsPhoto | undefined {
  return AVIONICS_ITEM_THUMBS[id]
}
